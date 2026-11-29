CREATE TABLE public.check_deposits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  account_id uuid NOT NULL REFERENCES public.accounts(id),
  amount numeric NOT NULL CHECK (amount > 0),
  memo text,
  front_path text,
  back_path text,
  status text NOT NULL DEFAULT 'pending',
  created_by uuid NOT NULL DEFAULT auth.uid(),
  reviewed_by uuid,
  reviewed_at timestamptz,
  review_note text,
  transaction_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.check_deposits TO authenticated;
GRANT ALL ON public.check_deposits TO service_role;
ALTER TABLE public.check_deposits ENABLE ROW LEVEL SECURITY;
CREATE INDEX check_deposits_user_idx ON public.check_deposits(user_id, created_at DESC);
CREATE INDEX check_deposits_account_idx ON public.check_deposits(account_id);
CREATE POLICY "Own or admin read checks" ON public.check_deposits FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()),'admin')));
CREATE POLICY "Members submit own checks" ON public.check_deposits FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) AND created_by = (select auth.uid()) AND status = 'pending'
    AND reviewed_by IS NULL AND transaction_id IS NULL
    AND EXISTS (SELECT 1 FROM public.accounts a WHERE a.id = account_id AND a.user_id = (select auth.uid()) AND a.account_type <> 'credit' AND NOT a.is_frozen));

CREATE OR REPLACE FUNCTION public.admin_create_check_deposit(p_account uuid, p_amount numeric, p_memo text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_user uuid; v_id uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin only'; END IF;
  IF p_amount IS NULL OR p_amount <= 0 OR p_amount <> round(p_amount,2) THEN RAISE EXCEPTION 'Enter a valid amount'; END IF;
  SELECT user_id INTO v_user FROM public.accounts WHERE id = p_account AND account_type <> 'credit';
  IF v_user IS NULL THEN RAISE EXCEPTION 'Choose a checking or savings account'; END IF;
  INSERT INTO public.check_deposits(user_id, account_id, amount, memo, created_by)
  VALUES (v_user, p_account, p_amount, p_memo, auth.uid()) RETURNING id INTO v_id;
  PERFORM public.log_staff_action('check.create','check_deposit', v_id, jsonb_build_object('user_id', v_user,'amount',p_amount));
  RETURN v_id;
END $$;

CREATE OR REPLACE FUNCTION public.admin_review_check_deposit(p_id uuid, p_approve boolean, p_note text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE c RECORD; v_tx uuid; v_bal numeric;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin only'; END IF;
  SELECT * INTO c FROM public.check_deposits WHERE id = p_id FOR UPDATE;
  IF c.id IS NULL THEN RAISE EXCEPTION 'Check not found'; END IF;
  IF c.status <> 'pending' THEN RAISE EXCEPTION 'Check already reviewed'; END IF;
  IF NOT p_approve THEN
    UPDATE public.check_deposits SET status='rejected', reviewed_by=auth.uid(), reviewed_at=now(), review_note=p_note WHERE id=p_id;
    PERFORM public.log_staff_action('check.reject','check_deposit', p_id, jsonb_build_object('note',p_note));
    RETURN 'rejected';
  END IF;
  v_tx := gen_random_uuid();
  PERFORM public.fund_admin_credit_from_reserve(c.account_id, c.amount, v_tx);
  v_bal := public.apply_balance_delta(c.account_id, c.amount);
  INSERT INTO public.transactions(id, account_id, user_id, transaction_type, category, description, amount, balance_after, status, reference_number, currency)
  VALUES (v_tx, c.account_id, c.user_id, 'credit', 'Deposit', 'Mobile check deposit', c.amount, v_bal, 'completed',
          'CHK' || upper(substr(replace(v_tx::text,'-',''),1,10)), 'USD');
  UPDATE public.check_deposits SET status='approved', reviewed_by=auth.uid(), reviewed_at=now(), review_note=p_note, transaction_id=v_tx WHERE id=p_id;
  PERFORM public.log_staff_action('check.approve','check_deposit', p_id, jsonb_build_object('amount',c.amount,'tx',v_tx));
  RETURN 'approved';
END $$;
REVOKE ALL ON FUNCTION public.admin_create_check_deposit(uuid,numeric,text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_review_check_deposit(uuid,boolean,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_create_check_deposit(uuid,numeric,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_review_check_deposit(uuid,boolean,text) TO authenticated;

CREATE POLICY "Check images own upload" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'check-images' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Check images own or admin read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'check-images' AND ((storage.foldername(name))[1] = (select auth.uid())::text OR (select public.has_role((select auth.uid()),'admin'))));