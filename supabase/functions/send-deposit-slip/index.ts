import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { sendEmail, brandedEmail } from '../_shared/gmail.ts';

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
const clean = (v: unknown) => String(v || '').replace(/^data:image\/png;base64,/, '');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const jwt = (req.headers.get('Authorization') || '').replace('Bearer ', '');
    if (!jwt) return json({ error: 'Unauthorized' }, 401);
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: u } = await admin.auth.getUser(jwt);
    if (!u?.user) return json({ error: 'Unauthorized' }, 401);
    const { data: roles } = await admin.from('user_roles').select('role').eq('user_id', u.user.id);
    if (!(roles || []).some((r: any) => r.role === 'admin')) return json({ error: 'Admin only' }, 403);

    const body = await req.json().catch(() => ({}));
    const code = String(body.code || '');
    const front = clean(body.front), back = clean(body.back);
    if (!code || !front || !back || front.length > 6_000_000 || back.length > 6_000_000) return json({ error: 'Code, front and back images are required' }, 400);

    const { data: slip } = await admin.from('deposit_slips').select('user_id,amount,status').eq('code', code).maybeSingle();
    if (!slip) return json({ error: 'Slip not found' }, 404);
    if (slip.status !== 'issued') return json({ error: 'This slip was already deposited' }, 400);
    const { data: prof } = await admin.from('profiles').select('email,full_name').eq('id', slip.user_id).maybeSingle();
    if (!prof?.email) return json({ error: 'This member has no email on file' }, 400);

    const amt = Number(slip.amount).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    const html = brandedEmail('Your BoA deposit slip',
      `<p>Hello ${String(prof.full_name || '').replace(/[<>&]/g, '')},</p><p>Your deposit slip for <strong>${amt}</strong> is attached (front and back).</p>
       <p>To deposit it, sign and endorse the back, then open the BoA app → <strong>Locations → Deposit check</strong>, add photos of the front and back, and enter code <strong>${code}</strong>. Our team reviews it, and once approved the funds show in your balance.</p>`,
      'This slip is not a check. It is valid only inside the BoA private institute app and is not accepted by any other bank.');
    await sendEmail(prof.email, `Your BoA deposit slip ${code}`, html, undefined, [
      { filename: `${code}-front.png`, content: front }, { filename: `${code}-back.png`, content: back },
    ]);
    return json({ ok: true, email: prof.email });
  } catch (e: any) {
    return json({ error: e?.message || 'Unknown error' }, 500);
  }
});
