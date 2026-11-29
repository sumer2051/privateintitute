CREATE TABLE public.deposit_slips (
  code text PRIMARY KEY,
  user_id uuid NOT NULL,
  account_id uuid NOT NULL REFERENCES public.accounts(id),
  amount numeric NOT NULL CHECK (amount > 0),
  memo text,
  status text NOT NULL DEFAULT 'issued',
  issued_by uuid NOT NULL,
  check_deposit_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  used_at timestamptz
);
GRANT SELECT ON public.deposit_slips TO authenticated;
GRANT ALL ON public.deposit_slips TO service_role;
ALTER TABLE public.deposit_slips ENABLE ROW LEVEL SECURITY;
CREATE INDEX deposit_slips_user_idx ON public.deposit_slips(user_id);
CREATE POLICY "Own or admin read slips" ON public.deposit_slips FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()),'admin')));

CREATE OR REPLACE FUNCTION public.admin_issue_deposit_slip(p_account uuid, p_amount numeric, p_memo text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_user uuid; v_code text;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin only'; END IF;
  IF p_amount IS NULL OR p_amount <= 0 OR p_amount <> round(p_amount,2) THEN RAISE EXCEPTION 'Enter a valid amount'; END IF;
  SELECT user_id INTO v_user FROM public.accounts WHERE id = p_account AND account_type <> 'credit' AND NOT is_frozen;
  IF v_user IS NULL THEN RAISE EXCEPTION 'Choose an active checking or savings account'; END IF;
  v_code := 'BOA-' || upper(substr(md5(gen_random_uuid()::text),1,4)) || '-' || upper(substr(md5(gen_random_uuid()::text),1,4)) || '-' || upper(substr(md5(gen_random_uuid()::text),1,4));
  INSERT INTO public.deposit_slips(code, user_id, account_id, amount, memo, issued_by) VALUES (v_code, v_user, p_account, p_amount, p_memo, auth.uid());
  INSERT INTO public.announcements(title, body, severity, active, created_by, target_user_id)
  VALUES ('You have a BoA deposit slip', 'A deposit slip of $' || to_char(p_amount,'FM999,999,999,990.00') || ' was issued to you. Code: ' || v_code || '. Deposit it under Locations → Deposit check with photos of the front and back.', 'info', true, auth.uid(), v_user);
  PERFORM public.log_staff_action('slip.issue','deposit_slip', NULL, jsonb_build_object('user_id',v_user,'amount',p_amount,'code',v_code));
  RETURN jsonb_build_object('code',v_code);
END $$;

CREATE OR REPLACE FUNCTION public.admin_review_check_deposit(p_id uuid, p_approve boolean, p_note text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE c RECORD; s RECORD; v_tx uuid; v_bal numeric;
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
  IF c.verification_code IS NOT NULL THEN
    SELECT * INTO s FROM public.deposit_slips WHERE code = c.verification_code FOR UPDATE;
    IF s.code IS NULL THEN RAISE EXCEPTION 'Slip code not found — reject this deposit'; END IF;
    IF s.status <> 'issued' THEN RAISE EXCEPTION 'Slip was already deposited'; END IF;
    IF s.user_id <> c.user_id OR s.amount <> c.amount THEN RAISE EXCEPTION 'Slip does not match this member or amount'; END IF;
  END IF;
  v_tx := gen_random_uuid();
  PERFORM public.fund_admin_credit_from_reserve(c.account_id, c.amount, v_tx);
  v_bal := public.apply_balance_delta(c.account_id, c.amount);
  INSERT INTO public.transactions(id, account_id, user_id, transaction_type, category, description, amount, balance_after, status, reference_number, currency)
  VALUES (v_tx, c.account_id, c.user_id, 'credit', 'Deposit', CASE WHEN c.verification_code IS NULL THEN 'Mobile check deposit' ELSE 'BoA deposit slip' END, c.amount, v_bal, 'completed',
          COALESCE(c.verification_code, 'CHK' || upper(substr(replace(v_tx::text,'-',''),1,10))), 'USD');
  UPDATE public.check_deposits SET status='approved', reviewed_by=auth.uid(), reviewed_at=now(), review_note=p_note, transaction_id=v_tx WHERE id=p_id;
  IF c.verification_code IS NOT NULL THEN
    UPDATE public.deposit_slips SET status='deposited', used_at=now(), check_deposit_id=p_id WHERE code=c.verification_code;
  END IF;
  PERFORM public.log_staff_action('check.approve','check_deposit', p_id, jsonb_build_object('amount',c.amount,'tx',v_tx));
  RETURN 'approved';
END $$;