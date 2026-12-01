import { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, Loader2, ScanLine, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

type Account = { id: string; account_name: string; account_number: string; account_type: string };
type SlipRow = { code: string; account_id: string; amount: number; memo: string | null };
type Dep = { id: string; amount: number; status: string; created_at: string; review_note: string | null };
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function Side({ label, file, onFile }: { label: string; file: File | null; onFile: (f: File) => void }) {
  const cam = useRef<HTMLInputElement>(null);
  const lib = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => { if (!file) return; const u = URL.createObjectURL(file); setUrl(u); return () => URL.revokeObjectURL(u); }, [file]);
  const pick = (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; };
  return (
    <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-3">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="flex aspect-[2.2/1] items-center justify-center overflow-hidden rounded-xl bg-background">
        {url ? <img src={url} alt={`${label} of check`} className="h-full w-full object-cover" /> : <ScanLine className="h-8 w-8 text-muted-foreground/60" />}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Button type="button" size="sm" variant="secondary" onClick={() => cam.current?.click()}><Camera className="mr-1.5 h-4 w-4" />Take photo</Button>
        <Button type="button" size="sm" variant="outline" onClick={() => lib.current?.click()}><ImagePlus className="mr-1.5 h-4 w-4" />From photos</Button>
      </div>
      <input ref={cam} type="file" accept="image/*" capture="environment" className="hidden" onChange={pick} />
      <input ref={lib} type="file" accept="image/*" className="hidden" onChange={pick} />
    </div>
  );
}

export function MobileCheckDeposit() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountId, setAccountId] = useState("");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [front, setFront] = useState<File | null>(null);
  const [back, setBack] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<Dep[]>([]);
  const [uid, setUid] = useState("");
  const [slips, setSlips] = useState<SlipRow[]>([]);
  const [slipCode, setSlipCode] = useState("");

  const load = async (id: string) => {
    await supabase.rpc("escalate_stale_check_deposits");
    const { data } = await supabase.from("check_deposits").select("id,amount,status,created_at,review_note").eq("user_id", id).order("created_at", { ascending: false }).limit(10);
    setHistory((data as Dep[]) || []);
    const sl = await supabase.from("deposit_slips").select("code,account_id,amount,memo").eq("user_id", id).eq("status", "issued").order("created_at", { ascending: false });
    setSlips((sl.data as SlipRow[]) || []);
  };
  const pickSlip = (code: string) => {
    setSlipCode(code);
    const s = slips.find(x => x.code === code);
    if (s) { setAmount(String(s.amount)); setAccountId(s.account_id); setMemo(s.memo || ""); }
  };
  useEffect(() => { (async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setUid(user.id);
    const { data } = await supabase.from("accounts").select("id,account_name,account_number,account_type").eq("user_id", user.id).neq("account_type", "credit").eq("is_frozen", false);
    setAccounts(data || []);
    if (data?.[0]) setAccountId(data[0].id);
    load(user.id);
  })(); }, []);

  const submit = async () => {
    const amt = Number(amount);
    if (!accountId || !(amt > 0)) return toast.error("Choose an account and enter the check amount");
    if (!front || !back) return toast.error("Add photos of the front and back of the check");
    setBusy(true);
    try {
      const stamp = Date.now();
      const paths: string[] = [];
      for (const [side, f] of [["front", front], ["back", back]] as const) {
        const p = `${uid}/${stamp}-${side}.${(f.name.split(".").pop() || "jpg").toLowerCase()}`;
        const { error } = await supabase.storage.from("check-images").upload(p, f, { contentType: f.type });
        if (error) throw error;
        paths.push(p);
      }
      const { data: inserted, error } = await supabase.from("check_deposits").insert({ user_id: uid, created_by: uid, account_id: accountId, amount: Math.round(amt * 100) / 100, memo: memo || null, verification_code: slipCode || null, front_path: paths[0], back_path: paths[1] }).select("id").single();
      if (error) throw error;
      if (inserted) void supabase.functions.invoke("check-ai-review", { body: { id: inserted.id } });
      toast.success("Check submitted for review");
      setAmount(""); setMemo(""); setSlipCode(""); setFront(null); setBack(null);
      load(uid);
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not submit check"); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-4 rounded-3xl border border-border/60 bg-card p-4 md:p-6" data-testid="check-deposit">
      <div>
        <h2 className="font-display text-xl font-bold text-secondary">Deposit a check</h2>
        <p className="text-sm text-muted-foreground">Sign the back and write "For mobile deposit only". Funds appear in your balance once our team approves it.</p>
      </div>
      {slips.length > 0 && (
        <div><Label>BoA deposit slip (optional)</Label>
          <Select value={slipCode || "none"} onValueChange={v => pickSlip(v === "none" ? "" : v)}>
            <SelectTrigger><SelectValue placeholder="Choose a slip" /></SelectTrigger>
            <SelectContent><SelectItem value="none">Regular check</SelectItem>{slips.map(s => <SelectItem key={s.code} value={s.code}>{s.code} · {usd.format(s.amount)}</SelectItem>)}</SelectContent>
          </Select></div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <div><Label>Deposit to</Label>
          <Select value={accountId} onValueChange={setAccountId}>
            <SelectTrigger><SelectValue placeholder="Choose account" /></SelectTrigger>
            <SelectContent>{accounts.map(a => <SelectItem key={a.id} value={a.id}>{a.account_name} ••{a.account_number.slice(-4)}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div><Label htmlFor="chk-amt">Check amount (USD)</Label><Input id="chk-amt" readOnly={!!slipCode} inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" /></div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Side label="Front" file={front} onFile={setFront} />
        <Side label="Back" file={back} onFile={setBack} />
      </div>
      <div><Label htmlFor="chk-memo">Memo (optional)</Label><Input id="chk-memo" value={memo} onChange={e => setMemo(e.target.value)} /></div>
      <Button className="w-full" onClick={submit} disabled={busy}>{busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}Submit check</Button>
      {history.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase text-muted-foreground">Recent check deposits</p>
          {history.map(h => (
            <div key={h.id} className="flex items-center justify-between rounded-xl border border-border/60 p-3 text-sm">
              <div><p className="font-semibold">{usd.format(h.amount)}</p><p className="text-xs text-muted-foreground">{new Date(h.created_at).toLocaleString()}{h.review_note ? ` · ${h.review_note}` : ""}</p></div>
              <Badge variant={h.status === "approved" ? "default" : h.status === "rejected" ? "destructive" : "secondary"} className="capitalize">{h.status === "pending" ? "In review" : h.status}</Badge>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
