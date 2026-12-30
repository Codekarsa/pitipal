import { useQuery } from "@tanstack/react-query";
import { format, subMonths } from "date-fns";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/components/auth/useAuth";
import { ToastAction } from "@/components/ui/toast";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export const FREE_POCKETS = 3;
export const PLAN_PATH = "/settings?tab=plan";
/** The oldest month the free plan shows: this month and the 2 before it. */
export const oldestFreeMonth = () => format(subMonths(new Date(), 2), "yyyy-MM");

export interface Plan {
  full_access: boolean;
  trial_ends_at: string | null;
  paid_until: string | null;
  subscription: { status: string; current_period_end: string | null; cancel_at_period_end: boolean } | null;
}

export function usePlan() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: plan, isError, refetch } = useQuery({
    queryKey: ["plan", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_my_plan");
      if (error) throw error;
      return data as unknown as Plan;
    },
    enabled: !!user,
    refetchInterval: 5 * 60 * 1000, // Access can run out while the app stays open.
  });
  // The database enforces the limits, so a slow or failed read never blocks a paying user.
  const fullAccess = plan?.full_access ?? true;

  /** Returns false, and explains why with a link to the plans, when the free plan does not cover this. */
  const requireFullAccess = (reason: string) => {
    if (fullAccess) return true;
    toast({
      title: "Part of the paid plan",
      description: reason,
      action: <ToastAction altText="See plans" onClick={() => navigate(PLAN_PATH)}>See plans</ToastAction>,
    });
    return false;
  };

  return { plan, isError, refetch, fullAccess, requireFullAccess };
}
