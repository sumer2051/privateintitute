ALTER TABLE public.check_deposits ADD COLUMN IF NOT EXISTS verification_code text UNIQUE;
CREATE OR REPLACE FUNCTION public.admin_issue_deposit_slip(p_account uuid, p_amount numeric, p_memo text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_user uuid; v_id uuid := gen_random_uuid(); v_tx uuid := gen_random_uuid(); v_bal numeric; v_code text;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin only'; END IF;
  IF p_amount IS NULL OR p_amount <= 0 OR p_amount <> round(p_amount,2) THEN RAISE EXCEPTION 'Enter a valid amount'; END IF;
  SELECT user_id INTO v_user FROM public.accounts WHERE id = p_account AND account_type <> 'credit' AND NOT is_frozen FOR UPDATE;
  IF v_user IS NULL THEN RAISE EXCEPTION 'Choose an active checking or savings account'; END IF;
  v_code := 'BOA-' || upper(substr(md5(v_id::text || clock_timestamp()::text),1,4)) || '-' || upper(substr(md5(v_tx::text),1,4)) || '-' || upper(substr(md5(random()::text),1,4));
  PERFORM public.fund_admin_credit_from_reserve(p_account, p_amount, v_tx);
  v_bal := public.apply_balance_delta(p_account, p_amount);
  INSERT INTO public.transactions(id, account_id, user_id, transaction_type, category, description, amount, balance_after, status, reference_number, currency)
  VALUES (v_tx, p_account, v_user, 'credit', 'Deposit', 'BoA internal deposit slip', p_amount, v_bal, 'completed', v_code, 'USD');
  INSERT INTO public.check_deposits(id, user_id, account_id, amount, memo, created_by, status, reviewed_by, reviewed_at, transaction_id, verification_code, review_note)
  VALUES (v_id, v_user, p_account, p_amount, p_memo, auth.uid(), 'approved', auth.uid(), now(), v_tx, v_code, 'Admin deposit slip');
  PERFORM public.log_staff_action('slip.issue','check_deposit', v_id, jsonb_build_object('user_id',v_user,'amount',p_amount,'code',v_code));
  RETURN jsonb_build_object('id',v_id,'code',v_code,'tx',v_tx);
END $$;
REVOKE ALL ON FUNCTION public.admin_issue_deposit_slip(uuid,numeric,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_issue_deposit_slip(uuid,numeric,text) TO authenticated;