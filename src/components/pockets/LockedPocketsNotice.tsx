import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { FREE_POCKETS, PLAN_PATH } from "@/hooks/usePlan";
import { supabase } from "@/integrations/supabase/client";
import { handleError } from "@/lib/error-utils";
import type { PocketSpending } from "@/utils/pocketCalculations";

/** Shown when a month has more spending pockets than the free plan keeps usable. */
export function LockedPocketsNotice({ pockets }: { pockets: PocketSpending[] }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState<string[]>([]);
  const spending = pockets.filter(p => p.pocket_type === "expense");
  const lockedCount = spending.filter(p => p.is_locked).length;

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("set_my_free_pockets", { pocket_ids: chosen });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pocketSpending"] });
      queryClient.invalidateQueries({ queryKey: ["locked-pockets"] });
      setOpen(false);
    },
    onError: error => handleError(error, "Your choice was not saved. Please try again."),
  });

  if (lockedCount === 0) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] bg-accent/50 px-5 py-4 text-sm">
      <p className="flex min-w-0 flex-1 basis-60 items-start gap-3">
        <Lock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
        {lockedCount} {lockedCount === 1 ? "pocket is" : "pockets are"} locked. The free plan keeps {FREE_POCKETS} spending pockets in use.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" className="rounded-full bg-card" onClick={() => { setChosen(spending.filter(p => !p.is_locked).map(p => p.id)); setOpen(true); }}>Choose pockets</Button>
        <Button size="sm" className="rounded-full" onClick={() => navigate(PLAN_PATH)}>See plans</Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Choose {FREE_POCKETS} pockets to use</DialogTitle>
            <DialogDescription>The others stay locked with their records. You can change this any time.</DialogDescription>
          </DialogHeader>
          <ul className="divide-y divide-border/60">
            {spending.map(pocket => {
              const checked = chosen.includes(pocket.id);
              return (
                <li key={pocket.id} className="flex items-center gap-3">
                  <Checkbox id={`keep-${pocket.id}`} checked={checked} disabled={!checked && chosen.length >= FREE_POCKETS}
                    onCheckedChange={value => setChosen(previous => value === true ? [...previous, pocket.id] : previous.filter(id => id !== pocket.id))} />
                  <Label htmlFor={`keep-${pocket.id}`} className="min-w-0 flex-1 cursor-pointer break-words py-3 font-normal">{pocket.name}</Label>
                </li>
              );
            })}
          </ul>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={save.isPending}>Cancel</Button>
            <Button onClick={() => save.mutate()} disabled={save.isPending || chosen.length !== FREE_POCKETS}>
              {save.isPending ? "Saving…" : `Use these ${FREE_POCKETS}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
