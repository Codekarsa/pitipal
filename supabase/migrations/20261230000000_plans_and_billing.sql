-- Access is a 30-day trial, prepaid QRIS time, or a live card subscription.
-- Without any of them an account is on the free plan. Nothing here deletes or
-- hides stored records: limits only stop new use of paid features.
CREATE TABLE public.user_plans (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  trial_ends_at timestamptz NOT NULL DEFAULT now() + interval '30 days',
  paid_until timestamptz,
  -- Pocket lineages the owner chose to keep usable on the free plan.
  free_pocket_ids uuid[] NOT NULL DEFAULT '{}'
);

-- One row per QRIS payment link. The id is the order_id sent to Sumopod.
CREATE TABLE public.billing_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount integer NOT NULL CHECK (amount > 0),
  days integer NOT NULL CHECK (days > 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'expired')),
  payment_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);
CREATE INDEX billing_orders_user_id_idx ON public.billing_orders(user_id, created_at DESC);

-- Latest known state of each Polar subscription, keyed by Polar's id.
CREATE TABLE public.billing_subscriptions (
  id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL,
  current_period_end timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  event_at timestamptz NOT NULL
);
CREATE INDEX billing_subscriptions_user_id_idx ON public.billing_subscriptions(user_id);

-- Owners can read their billing records. Only the edge functions write them:
-- profiles are owner-editable, so plan state must not live there.
ALTER TABLE public.user_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_subscriptions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.user_plans, public.billing_orders, public.billing_subscriptions FROM anon, authenticated;
GRANT SELECT ON public.user_plans, public.billing_orders, public.billing_subscriptions TO authenticated;
GRANT ALL ON public.user_plans, public.billing_orders, public.billing_subscriptions TO service_role;
CREATE POLICY "Users can view their own plan" ON public.user_plans
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can view their own billing orders" ON public.billing_orders
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can view their own billing subscriptions" ON public.billing_subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- Existing accounts get the full trial from the day this migration is applied.
INSERT INTO public.user_plans(user_id) SELECT id FROM auth.users;

CREATE FUNCTION public.start_trial() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.user_plans(user_id) VALUES (NEW.id) ON CONFLICT DO NOTHING;
  RETURN NEW;
END $$;
CREATE TRIGGER start_trial AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.start_trial();

-- past_due keeps access while Polar retries the card. Polar sends a final
-- canceled or unpaid status when it gives up.
CREATE FUNCTION public.has_full_access(p_user_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_plans
    WHERE user_id = p_user_id AND greatest(trial_ends_at, paid_until) > now())
  OR EXISTS (SELECT 1 FROM public.billing_subscriptions
    WHERE user_id = p_user_id AND status IN ('active', 'trialing', 'past_due'))
$$;

-- Free accounts keep 3 spending pockets a month. The owner's choices come
-- first, then the oldest pockets, so there is always a valid set of 3.
CREATE FUNCTION public.locked_pockets(p_user_id uuid, p_month text) RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT ranked.id FROM (
    SELECT p.id, row_number() OVER (ORDER BY
      coalesce(coalesce(p.parent_pocket_id, p.id) = ANY(u.free_pocket_ids), false) DESC,
      coalesce(root.created_at, p.created_at), p.id) AS position
    FROM public.budget_pockets p
    LEFT JOIN public.budget_pockets root ON root.id = p.parent_pocket_id
    LEFT JOIN public.user_plans u ON u.user_id = p.user_id
    WHERE p.user_id = p_user_id AND p.month_year = p_month AND p.is_active
      AND NOT coalesce(p.is_template, false) AND p.pocket_type = 'expense'
  ) ranked
  WHERE ranked.position > 3 AND NOT public.has_full_access(p_user_id)
$$;
REVOKE ALL ON FUNCTION public.start_trial(), public.has_full_access(uuid),
  public.locked_pockets(uuid, text) FROM PUBLIC, anon, authenticated;

-- The app's single read of plan state, so the browser never repeats the rule.
CREATE FUNCTION public.get_my_plan() RETURNS json
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT json_build_object(
    'full_access', public.has_full_access(auth.uid()),
    'trial_ends_at', (SELECT trial_ends_at FROM public.user_plans WHERE user_id = auth.uid()),
    'paid_until', (SELECT paid_until FROM public.user_plans WHERE user_id = auth.uid()),
    'subscription', (SELECT json_build_object('status', status, 'current_period_end', current_period_end,
        'cancel_at_period_end', cancel_at_period_end)
      FROM public.billing_subscriptions
      WHERE user_id = auth.uid() AND status IN ('active', 'trialing', 'past_due')
      ORDER BY current_period_end DESC NULLS LAST LIMIT 1))
$$;

CREATE FUNCTION public.get_my_locked_pockets(target_month text) RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.locked_pockets(auth.uid(), target_month)
$$;

CREATE FUNCTION public.set_my_free_pockets(pocket_ids uuid[]) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE lineages uuid[];
BEGIN
  SELECT array_agg(DISTINCT coalesce(parent_pocket_id, id)) INTO lineages
    FROM public.budget_pockets
    WHERE id = ANY(pocket_ids) AND user_id = auth.uid() AND pocket_type = 'expense';
  IF coalesce(cardinality(lineages), 0) NOT BETWEEN 1 AND 3 THEN
    RAISE EXCEPTION 'Choose 1 to 3 of your spending pockets.' USING ERRCODE = 'PT402';
  END IF;
  UPDATE public.user_plans SET free_pocket_ids = lineages WHERE user_id = auth.uid();
END $$;
REVOKE ALL ON FUNCTION public.get_my_plan(), public.get_my_locked_pockets(text),
  public.set_my_free_pockets(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_plan(), public.get_my_locked_pockets(text),
  public.set_my_free_pockets(uuid[]) TO authenticated;

-- Limits apply to requests made by a signed-in user, including the SECURITY
-- DEFINER budget RPCs. The rollover job (service_role) is never limited, so
-- locked pockets keep repeating and are ready the moment someone upgrades.
CREATE FUNCTION public.enforce_pocket_limits() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  used integer;
  -- The next month starts up to 14 hours early in the earliest time zone.
  this_month text := to_char((now() AT TIME ZONE 'UTC') + interval '14 hours', 'YYYY-MM');
BEGIN
  IF coalesce(auth.role(), '') <> 'authenticated' OR public.has_full_access(NEW.user_id) THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.base_budget_amount IS DISTINCT FROM OLD.base_budget_amount AND NEW.month_year > this_month THEN
      RAISE EXCEPTION 'Planning future months is part of the paid plan.' USING ERRCODE = 'PT402';
    END IF;
    IF (NEW.name, NEW.base_budget_amount, NEW.pocket_type, NEW.month_year, NEW.recurring_rule)
        IS DISTINCT FROM (OLD.name, OLD.base_budget_amount, OLD.pocket_type, OLD.month_year, OLD.recurring_rule) THEN
      IF OLD.pocket_type = 'investment' THEN
        RAISE EXCEPTION 'Investment tracking is part of the paid plan.' USING ERRCODE = 'PT402';
      END IF;
      IF OLD.id IN (SELECT public.locked_pockets(OLD.user_id, OLD.month_year)) THEN
        RAISE EXCEPTION 'This pocket is locked on the free plan. Upgrade to use all your pockets.' USING ERRCODE = 'PT402';
      END IF;
    END IF;
    IF (NEW.is_active, NEW.pocket_type, NEW.month_year, NEW.is_template)
        IS NOT DISTINCT FROM (OLD.is_active, OLD.pocket_type, OLD.month_year, OLD.is_template) THEN
      RETURN NEW;
    END IF;
  END IF;

  IF NOT NEW.is_active THEN RETURN NEW; END IF;
  IF NEW.pocket_type = 'investment' THEN
    RAISE EXCEPTION 'Investment tracking is part of the paid plan.' USING ERRCODE = 'PT402';
  END IF;
  IF coalesce(NEW.is_template, false) THEN RETURN NEW; END IF;
  IF NEW.month_year > this_month THEN
    RAISE EXCEPTION 'Planning future months is part of the paid plan.' USING ERRCODE = 'PT402';
  END IF;
  -- Preparing the month of a pocket that already repeats is not a new pocket.
  -- It takes a slot only by rank, so extra ones arrive locked.
  IF NEW.pocket_type <> 'expense' OR (TG_OP = 'INSERT' AND EXISTS (SELECT 1 FROM public.budget_pockets
      WHERE id = NEW.parent_pocket_id AND created_at < now())) THEN
    RETURN NEW;
  END IF;
  -- Serialize with the budget RPCs so two requests cannot both take the last slot.
  PERFORM pg_advisory_xact_lock(hashtextextended(NEW.user_id::text, 61121));
  SELECT count(*) INTO used FROM public.budget_pockets
    WHERE user_id = NEW.user_id AND month_year = NEW.month_year AND id <> NEW.id
      AND is_active AND NOT coalesce(is_template, false) AND pocket_type = 'expense';
  IF used >= 3 THEN
    RAISE EXCEPTION 'The free plan includes 3 spending pockets. Upgrade to add more.' USING ERRCODE = 'PT402';
  END IF;
  RETURN NEW;
END $$;
-- Trigger names run alphabetically: this follows monthly_budget_sync_amounts.
CREATE TRIGGER plan_pocket_limits BEFORE INSERT OR UPDATE ON public.budget_pockets
FOR EACH ROW EXECUTE FUNCTION public.enforce_pocket_limits();

CREATE FUNCTION public.enforce_transaction_limits() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE changed boolean := TG_OP = 'INSERT'; month text;
BEGIN
  IF coalesce(auth.role(), '') <> 'authenticated' OR public.has_full_access(NEW.user_id) THEN
    RETURN NEW;
  END IF;
  -- Correcting an older record stays possible while its links are unchanged.
  IF (changed OR (NEW.type, NEW.credit_card_account_id, NEW.investment_account_id)
        IS DISTINCT FROM (OLD.type, OLD.credit_card_account_id, OLD.investment_account_id))
    AND (NEW.type = 'investment' OR NEW.credit_card_account_id IS NOT NULL OR NEW.investment_account_id IS NOT NULL) THEN
    RAISE EXCEPTION 'Credit card and investment tracking are part of the paid plan.' USING ERRCODE = 'PT402';
  END IF;
  IF NEW.pocket_id IS NOT NULL AND (changed OR NEW.pocket_id IS DISTINCT FROM OLD.pocket_id) THEN
    SELECT month_year INTO month FROM public.budget_pockets WHERE id = NEW.pocket_id;
    IF NEW.pocket_id IN (SELECT public.locked_pockets(NEW.user_id, month)) THEN
      RAISE EXCEPTION 'This pocket is locked on the free plan. Upgrade to use all your pockets.' USING ERRCODE = 'PT402';
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER plan_transaction_limits BEFORE INSERT OR UPDATE ON public.transactions
FOR EACH ROW EXECUTE FUNCTION public.enforce_transaction_limits();

-- Existing cards and investments stay readable and deletable on the free plan.
CREATE FUNCTION public.require_full_access() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.role() = 'authenticated' AND NOT public.has_full_access(auth.uid()) THEN
    RAISE EXCEPTION 'Credit card and investment tracking are part of the paid plan.' USING ERRCODE = 'PT402';
  END IF;
  RETURN NEW;
END $$;
-- Correcting an old card transaction also adjusts the card's current_balance, so that column stays open.
CREATE TRIGGER plan_requires_full_access BEFORE INSERT OR UPDATE OF account_name, institution_name, card_type,
  credit_limit, minimum_payment, apr, due_date, account_number, notes, is_active ON public.credit_card_accounts
FOR EACH ROW EXECUTE FUNCTION public.require_full_access();
CREATE TRIGGER plan_requires_full_access BEFORE INSERT OR UPDATE ON public.investment_accounts
FOR EACH ROW EXECUTE FUNCTION public.require_full_access();
CREATE TRIGGER plan_requires_full_access BEFORE INSERT OR UPDATE ON public.investment_transactions
FOR EACH ROW EXECUTE FUNCTION public.require_full_access();
CREATE TRIGGER plan_requires_full_access BEFORE INSERT OR UPDATE ON public.assets
FOR EACH ROW EXECUTE FUNCTION public.require_full_access();
REVOKE ALL ON FUNCTION public.enforce_pocket_limits(), public.enforce_transaction_limits(),
  public.require_full_access() FROM PUBLIC, anon, authenticated;

-- Webhooks can arrive twice, so completing an order adds its days only once.
-- Paying early never loses time: days start after any trial or paid time left.
CREATE FUNCTION public.complete_billing_order(p_order_id uuid, p_payment_id text, p_amount integer) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o public.billing_orders%ROWTYPE;
BEGIN
  SELECT * INTO o FROM public.billing_orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;
  IF o.status = 'completed' THEN RETURN true; END IF;
  IF p_amount IS NULL OR p_amount < o.amount THEN
    RAISE EXCEPTION 'Paid amount % is below the order amount %', p_amount, o.amount;
  END IF;
  UPDATE public.billing_orders SET status = 'completed', payment_id = p_payment_id, completed_at = now()
    WHERE id = p_order_id;
  UPDATE public.user_plans
    SET paid_until = greatest(now(), trial_ends_at, paid_until) + make_interval(days => o.days)
    WHERE user_id = o.user_id;
  RETURN true;
END $$;

-- Subscription events can arrive out of order; an older one never wins.
CREATE FUNCTION public.save_billing_subscription(p_id text, p_user_id uuid, p_status text,
  p_period_end timestamptz, p_cancel_at_period_end boolean, p_event_at timestamptz) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO public.billing_subscriptions AS s
    VALUES (p_id, p_user_id, p_status, p_period_end, p_cancel_at_period_end, p_event_at)
  ON CONFLICT (id) DO UPDATE SET status = EXCLUDED.status, current_period_end = EXCLUDED.current_period_end,
    cancel_at_period_end = EXCLUDED.cancel_at_period_end, event_at = EXCLUDED.event_at
  WHERE s.event_at <= EXCLUDED.event_at
$$;
REVOKE ALL ON FUNCTION public.complete_billing_order(uuid, text, integer),
  public.save_billing_subscription(text, uuid, text, timestamptz, boolean, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.complete_billing_order(uuid, text, integer),
  public.save_billing_subscription(text, uuid, text, timestamptz, boolean, timestamptz) TO service_role;

NOTIFY pgrst, 'reload schema';
