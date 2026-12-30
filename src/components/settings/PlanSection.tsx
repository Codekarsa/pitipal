import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { Check, CreditCard, Loader2, Minus, QrCode } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "@/components/auth/useAuth";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePlan } from "@/hooks/usePlan";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { formatCurrency } from "@/lib/utils";

const periods = {
  month: { name: "Monthly", per: "per month" },
  year: { name: "Yearly", per: "per year" },
};
type Period = keyof typeof periods;

// Every option for the same period costs the same; only the way to pay differs.
const optionDetails: Record<string, { period: Period; method: string; note: string; icon: typeof QrCode }> = {
  qris_30_days: { period: "month", method: "QRIS", note: "One payment for 30 days. It does not renew.", icon: QrCode },
  qris_1_year: { period: "year", method: "QRIS", note: "One payment for 1 year. It does not renew.", icon: QrCode },
  card_1_month_idr: { period: "month", method: "Card", note: "Renews every month until you cancel.", icon: CreditCard },
  card_1_month_usd: { period: "month", method: "Card", note: "Renews every month until you cancel.", icon: CreditCard },
  card_1_year_idr: { period: "year", method: "Card", note: "Renews every year until you cancel.", icon: CreditCard },
  card_1_year_usd: { period: "year", method: "Card", note: "Renews every year until you cancel.", icon: CreditCard },
};

const features: [name: string, free: string | boolean, paid: string | boolean][] = [
  ["Spending pockets", "3 a month", "Unlimited"],
  ["History", "3 months", "Everything"],
  ["Transactions, one at a time", "Unlimited", "Unlimited"],
  ["Add multiple and CSV import", false, true],
  ["Plan future months", false, true],
  ["Credit card and investment tracking", "View only", true],
  ["Export your data", true, true],
];

async function callBilling<T>(body: { action: string; option?: string }): Promise<T> {
  const { data, error } = await supabase.functions.invoke("billing", { body });
  if (!error) return data as T;
  const reply = error.context instanceof Response ? await error.context.json().catch(() => null) : null;
  throw new Error(reply?.error ?? "Check your connection and try again.");
}

const day = (date: string) => format(parseISO(date), "d MMMM yyyy");

function FeatureValue({ value }: { value: string | boolean }) {
  if (typeof value === "string") return <>{value}</>;
  const Icon = value ? Check : Minus;
  return <><Icon aria-hidden="true" className={`h-4 w-4 ${value ? "text-success" : "text-muted-foreground"}`} /><span className="sr-only">{value ? "Included" : "Not included"}</span></>;
}

export function PlanSection() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const { plan, isError, refetch } = usePlan();
  // Set by the payment pages' return link: "card", or the id of a QRIS order.
  const checkout = searchParams.get("checkout");

  const options = useQuery({
    queryKey: ["billing-options"],
    queryFn: () => callBilling<{ options: { id: string; currency: string; amount: number }[] }>({ action: "options" }),
    enabled: !!user,
  });

  // Access follows the provider's webhook, which can land after the customer returns.
  const payment = useQuery({
    queryKey: ["billing-payment", checkout],
    queryFn: async () => {
      if (checkout === "card") {
        const { data, error } = await supabase.from("billing_subscriptions").select("id").in("status", ["active", "trialing"]).limit(1);
        if (error) throw error;
        return data.length ? "completed" : "pending";
      }
      const { data, error } = await supabase.from("billing_orders").select("status").eq("id", checkout!).maybeSingle();
      if (error) throw error;
      return data?.status ?? "failed";
    },
    enabled: !!user && !!checkout,
    // A payment can still complete after its link was reported expired.
    refetchInterval: query => query.state.data === "completed" ? false : 3000,
  });
  useEffect(() => {
    if (payment.data !== "completed") return;
    queryClient.invalidateQueries({ queryKey: ["plan"] });
    queryClient.invalidateQueries({ queryKey: ["pocketSpending"] });
  }, [payment.data, queryClient]);

  const open = useMutation({
    mutationFn: (body: { action: string; option?: string }) => callBilling<{ url: string }>(body),
    onSuccess: ({ url }) => window.location.assign(url),
    onError: error => toast({ title: "Payment page did not open", description: error.message, variant: "destructive" }),
  });
  const opening = open.isPending || open.isSuccess;

  const [period, setPeriod] = useState<Period>("month");
  const [choosingMethod, setChoosingMethod] = useState(false);
  const optionsFor = (wanted: Period) => options.data?.options.filter(option => optionDetails[option.id]?.period === wanted) ?? [];
  const price = (option?: { currency: string; amount: number }) => option && formatCurrency(option.amount, option.currency);

  if (isError) {
    return (
      <section className="rounded-[1.75rem] bg-card p-5 sm:p-6">
        <p role="alert" className="text-sm">We couldn't load your plan.</p>
        <Button variant="outline" className="mt-4 rounded-full" onClick={() => refetch()}>Try again</Button>
      </section>
    );
  }
  if (!plan) return <div role="status" aria-label="Loading your plan" className="h-64 animate-pulse rounded-[1.75rem] bg-card" />;

  const { subscription } = plan;
  const paid = !!plan.paid_until && parseISO(plan.paid_until) > new Date();
  const [title, detail] = subscription
    ? ["Paid plan", subscription.status === "past_due"
      ? "Your last card payment failed. Update your card to keep the paid plan."
      : subscription.current_period_end && `${subscription.cancel_at_period_end ? "Ends" : subscription.status === "trialing" ? "Your card is first charged" : "Renews"} on ${day(subscription.current_period_end)}.`]
    : paid ? ["Paid plan", `Paid until ${day(plan.paid_until!)}. QRIS does not renew by itself, so pay again to add more time.`]
    : plan.full_access ? ["Free trial", `You can use everything until ${day(plan.trial_ends_at!)}. After that you move to the free plan and keep all your records.`]
    : ["Free plan", "Your older records are kept. Upgrade to see and use everything again."];

  return (
    <div className="space-y-4">
      {payment.isError ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] bg-accent/50 px-5 py-4 text-sm">
          <p>We couldn't check your payment. If you paid, your plan still updates by itself.</p>
          <Button variant="outline" size="sm" className="rounded-full bg-card" disabled={payment.isFetching} onClick={() => payment.refetch()}>Check again</Button>
        </div>
      ) : payment.data && (
        <p role="status" className="flex items-center gap-3 rounded-[1.5rem] bg-accent/50 px-5 py-4 text-sm">
          {payment.data === "completed" ? <><Check aria-hidden="true" className="h-4 w-4 shrink-0 text-success" />Payment received. Thank you!</>
            : payment.data === "pending" ? <><Loader2 aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin" />Confirming your payment. This can take a few minutes, and you can keep using Pitipal.</>
            : "This payment was not completed. You can try again below."}
        </p>
      )}

      <section aria-labelledby="current-plan" className="rounded-[1.75rem] bg-sky-100 bg-[radial-gradient(at_0%_100%,hsl(174_75%_77%)_0%,transparent_65%),radial-gradient(at_100%_0%,hsl(202_95%_74%)_0%,transparent_65%)] p-5 text-slate-900 sm:p-6">
        <p className="text-sm font-medium">Your plan</p>
        <h2 id="current-plan" className="mt-4 text-3xl font-semibold tracking-tight">{title}</h2>
        <p className="mt-2 max-w-xl text-sm text-slate-700">{detail}</p>
        {subscription && (
          <Button variant="ghost" disabled={opening} onClick={() => open.mutate({ action: "portal" })} className="mt-5 rounded-full bg-white/60 px-4 text-slate-900 hover:bg-white/90 hover:text-slate-900">
            Manage card or cancel
          </Button>
        )}
      </section>

      {!subscription && (
        <section aria-labelledby="pay-title" className="rounded-[1.75rem] bg-card p-5 sm:p-6">
          <h2 id="pay-title" className="text-lg font-semibold">{paid ? "Add more time" : "Get the paid plan"}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{plan.full_access ? "New time starts after the days you have left, so paying early loses nothing." : "It starts as soon as your payment is confirmed."}</p>
          {options.isPending ? <div role="status" aria-label="Loading payment options" className="mt-5 h-40 animate-pulse rounded-2xl bg-muted" />
            : options.isError ? (
              <div className="mt-5">
                <p role="alert" className="text-sm">We couldn't load the payment options.</p>
                <Button variant="outline" className="mt-3 rounded-full" onClick={() => options.refetch()}>Try again</Button>
              </div>
            ) : options.data.options.length === 0 ? <p className="mt-5 text-sm">Payments are not open yet. Please check back soon.</p>
            : (
              <>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {(["month", "year"] as const).filter(key => optionsFor(key).length > 0).map(key => (
                  <li key={key} className="flex flex-col rounded-2xl border border-border/60 p-5">
                    <h3 className="text-sm font-medium">{periods[key].name}</h3>
                    <p className="mt-4 text-2xl font-semibold tracking-tight tabular-nums">{price(optionsFor(key)[0])}</p>
                    <p className="text-sm text-muted-foreground">{periods[key].per}</p>
                    {key === "year" && <p className="mt-2 text-xs font-medium text-success">50% off 12 monthly payments</p>}
                    <div className="mt-auto pt-5">
                      <Button className="w-full rounded-full" onClick={() => { setPeriod(key); setChoosingMethod(true); }}>Choose {periods[key].name.toLowerCase()}</Button>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-muted-foreground">Prices follow the <Link to="/settings?tab=general" className="underline">currency in your settings</Link>: rupiah, or US dollars for every other currency.</p>
              </>
            )}

          <Dialog open={choosingMethod} onOpenChange={next => {
            if (open.isPending) return;
            open.reset(); // Lets someone who came back from the payment page choose again.
            setChoosingMethod(next);
          }}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>How do you want to pay?</DialogTitle>
                <DialogDescription>{periods[period].name} plan, {price(optionsFor(period)[0])} {periods[period].per}</DialogDescription>
              </DialogHeader>
              <ul className="space-y-3">
                {optionsFor(period).map(option => {
                  const { method, note, icon: Icon } = optionDetails[option.id];
                  return (
                    <li key={option.id}>
                      <Button variant="outline" disabled={opening} className="h-auto w-full justify-start gap-4 whitespace-normal rounded-2xl p-4 text-left" onClick={() => open.mutate({ action: "checkout", option: option.id })}>
                        <Icon aria-hidden="true" />
                        <span>
                          <span className="block font-medium">{opening && open.variables?.option === option.id ? "Opening…" : method}</span>
                          <span className="mt-1 block text-xs font-normal opacity-80">{note}</span>
                        </span>
                      </Button>
                    </li>
                  );
                })}
              </ul>
            </DialogContent>
          </Dialog>
        </section>
      )}

      <section aria-labelledby="compare-title" className="rounded-[1.75rem] bg-card p-5 sm:p-6">
        <h2 id="compare-title" className="text-lg font-semibold">What you get</h2>
        <table className="mt-4 w-full text-left text-sm">
          <thead>
            <tr className="text-muted-foreground"><th className="py-2 font-normal"><span className="sr-only">Feature</span></th><th className="w-[27%] py-2 font-medium">Free</th><th className="w-[27%] py-2 font-medium">Paid and trial</th></tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {features.map(([name, free, full]) => (
              <tr key={name}><th scope="row" className="py-3 pr-3 font-normal">{name}</th><td className="py-3 pr-2 text-muted-foreground"><FeatureValue value={free} /></td><td className="py-3"><FeatureValue value={full} /></td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
