ALTER TABLE public.check_deposits ADD COLUMN ai_verdict text, ADD COLUMN ai_review text, ADD COLUMN ai_reviewed_at timestamptz, ADD COLUMN escalated_at timestamptz;
DROP POLICY "Members submit own checks" ON public.check_deposits;
CREATE POLICY "Members submit own checks" ON public.check_deposits FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) AND created_by = (select auth.uid()) AND status = 'pending'
    AND reviewed_by IS NULL AND transaction_id IS NULL AND ai_verdict IS NULL AND ai_review IS NULL AND escalated_at IS NULL
    AND EXISTS (SELECT 1 FROM public.accounts a WHERE a.id = account_id AND a.user_id = (select auth.uid()) AND a.account_type <> 'credit' AND NOT a.is_frozen));

CREATE OR REPLACE FUNCTION public.escalate_stale_check_deposits()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE c RECORD; s RECORD; v_tx uuid; v_bal numeric; n integer := 0;
BEGIN
  IF auth.uid() IS NULL THEN RETURN 0; END IF;
  FOR c IN SELECT * FROM public.check_deposits
    WHERE status = 'pending' AND ai_verdict = 'ok' AND created_at < now() - interval '10 minutes'
    ORDER BY created_at LIMIT 50 FOR UPDATE SKIP LOCKED
  LOOP
    IF c.verification_code IS NOT NULL THEN
      SELECT * INTO s FROM public.deposit_slips WHERE code = c.verification_code FOR UPDATE;
      IF s.code IS NULL OR s.status <> 'issued' OR s.user_id <> c.user_id OR s.amount <> c.amount THEN CONTINUE; END IF;
      UPDATE public.deposit_slips SET status='deposited', used_at=now(), check_deposit_id=c.id WHERE code=c.verification_code;
    END IF;
    SELECT balance INTO v_bal FROM public.accounts WHERE id = c.account_id;
    v_tx := gen_random_uuid();
    INSERT INTO public.transactions(id, account_id, user_id, transaction_type, category, description, amount, balance_after, status, reference_number, currency)
    VALUES (v_tx, c.account_id, c.user_id, 'credit', 'Pending Deposit',
      CASE WHEN c.verification_code IS NULL THEN 'Mobile check deposit' ELSE 'BoA deposit slip' END, c.amount, v_bal, 'pending',
      COALESCE(c.verification_code, 'CHK' || upper(substr(replace(v_tx::text,'-',''),1,10))), 'USD');
    UPDATE public.check_deposits SET status='escalated', escalated_at=now(), transaction_id=v_tx,
      review_note = COALESCE(review_note, 'AI moved to pending after 10 minutes without admin review') WHERE id = c.id;
    INSERT INTO public.staff_audit_log(actor_id, action, target_type, target_id, meta)
    VALUES (NULL, 'check.ai_escalate', 'check_deposit', c.id, jsonb_build_object('tx', v_tx, 'amount', c.amount));
    n := n + 1;
  END LOOP;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.escalate_stale_check_deposits() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.escalate_stale_check_deposits() TO authenticated;