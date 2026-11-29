ALTER TABLE public.check_deposits DROP CONSTRAINT IF EXISTS check_deposits_verification_code_key;
CREATE INDEX IF NOT EXISTS check_deposits_code_idx ON public.check_deposits(verification_code);
CREATE INDEX IF NOT EXISTS deposit_slips_account_idx ON public.deposit_slips(account_id);