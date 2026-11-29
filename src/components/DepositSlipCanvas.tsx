import { useEffect, useRef } from "react";
import logoUrl from "@/assets/logo.png";

export type Slip = { code: string; member: string; account: string; amount: number; memo: string | null; date: string };

const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
function chunk(n: number): string {
  const h = Math.floor(n / 100), r = n % 100;
  const t = r < 20 ? ones[r] : `${tens[Math.floor(r / 10)]}${r % 10 ? "-" + ones[r % 10] : ""}`;
  return [h ? `${ones[h]} Hundred` : "", t].filter(Boolean).join(" ");
}
export function amountInWords(amount: number): string {
  const d = Math.floor(amount), c = Math.round((amount - d) * 100);
  const scales = ["", "Thousand", "Million", "Billion"];
  const parts: string[] = []; let n = d, i = 0;
  if (n === 0) parts.push("Zero");
  while (n > 0) { const k = n % 1000; if (k) parts.unshift(`${chunk(k)} ${scales[i]}`.trim()); n = Math.floor(n / 1000); i++; }
  return `${parts.join(" ")} and ${String(c).padStart(2, "0")}/100 Dollars`;
}

const W = 1500, H = 680;
const NAVY = "#0b1f4d", RED = "#c8102e", GOLD = "#b8892b";

function paper(x: CanvasRenderingContext2D, img: HTMLImageElement) {
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#f4f1e4"); g.addColorStop(0.5, "#eaf0f4"); g.addColorStop(1, "#f6efe2");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // guilloche-style wave lines
  x.lineWidth = 1;
  for (let k = 0; k < 46; k++) {
    x.strokeStyle = k % 2 ? "rgba(11,31,77,0.10)" : "rgba(200,16,46,0.08)";
    x.beginPath();
    for (let px = 0; px <= W; px += 6) {
      const y = H / 2 + Math.sin(px / 70 + k * 0.35) * (40 + k * 5) * Math.cos(px / 330 + k * 0.1);
      px === 0 ? x.moveTo(px, y) : x.lineTo(px, y);
    }
    x.stroke();
  }
  x.globalAlpha = 0.12; x.drawImage(img, W / 2 - 230, H / 2 - 230, 460, 460); x.globalAlpha = 1;
  x.save(); x.translate(W / 2, H / 2); x.rotate(-0.22); x.globalAlpha = 0.08; x.fillStyle = NAVY; x.textAlign = "center";
  x.font = "bold 74px sans-serif"; x.fillText("INTERNAL BoA CREDIT", 0, -10); x.font = "bold 54px sans-serif"; x.fillText("NOT A CHECK · NOT NEGOTIABLE", 0, 60); x.restore(); x.globalAlpha = 1;
  x.strokeStyle = NAVY; x.lineWidth = 8; x.strokeRect(14, 14, W - 28, H - 28);
  x.strokeStyle = GOLD; x.lineWidth = 2; x.strokeRect(28, 28, W - 56, H - 56);
}
function micro(x: CanvasRenderingContext2D, text: string, x0: number, y: number, w: number) {
  x.fillStyle = "rgba(11,31,77,0.55)"; x.font = "9px monospace"; x.textAlign = "left";
  const rep = (text + " ").repeat(Math.ceil(w / 40)); x.fillText(rep.slice(0, Math.floor(w / 5.4)), x0, y);
}

export function drawFront(c: HTMLCanvasElement, slip: Slip, img: HTMLImageElement) {
  c.width = W; c.height = H; const x = c.getContext("2d")!; paper(x, img);
  x.drawImage(img, 60, 56, 96, 96);
  x.textAlign = "left"; x.fillStyle = NAVY; x.font = "bold 44px Georgia, serif"; x.fillText("BoA private institute", 175, 100);
  x.fillStyle = RED; x.font = "bold 17px sans-serif"; x.fillText("BUSINESS OF ASSOCIATIONS · PRIVATE BANKING", 177, 128);
  x.fillStyle = "#475569"; x.font = "15px sans-serif"; x.fillText("Internal deposit slip · valid only inside the BoA app", 177, 152);
  x.textAlign = "right"; x.fillStyle = NAVY; x.font = "bold 28px monospace"; x.fillText(slip.code, W - 70, 92);
  x.font = "18px sans-serif"; x.fillStyle = "#334155"; x.fillText(`Date  ${slip.date}`, W - 70, 128);
  micro(x, "BOA PRIVATE INSTITUTE · INTERNAL USE ONLY · NOT A CHECK", 60, 178, W - 120);
  // pay to
  x.textAlign = "left"; x.fillStyle = "#334155"; x.font = "bold 18px sans-serif"; x.fillText("CREDIT TO THE ORDER OF", 70, 262);
  x.fillStyle = "#0f172a"; x.font = "italic bold 40px Georgia, serif"; x.fillText(slip.member, 70, 312);
  x.strokeStyle = "#334155"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(70, 324); x.lineTo(W - 450, 324); x.stroke();
  // amount box
  x.fillStyle = "rgba(255,255,255,0.8)"; x.fillRect(W - 400, 268, 330, 76); x.strokeStyle = NAVY; x.lineWidth = 3; x.strokeRect(W - 400, 268, 330, 76);
  x.fillStyle = NAVY; x.font = "bold 20px sans-serif"; x.textAlign = "left"; x.fillText("USD $", W - 388, 316);
  x.font = "bold 44px monospace"; x.textAlign = "right"; x.fillText(slip.amount.toLocaleString("en-US", { minimumFractionDigits: 2 }), W - 84, 322);
  // words
  x.textAlign = "left"; x.fillStyle = "#0f172a"; x.font = "italic 28px Georgia, serif"; x.fillText(amountInWords(slip.amount), 70, 400);
  x.beginPath(); x.moveTo(70, 414); x.lineTo(W - 70, 414); x.stroke();
  // account / memo
  x.fillStyle = "#334155"; x.font = "bold 16px sans-serif"; x.fillText("TO ACCOUNT", 70, 470); x.fillText("MEMO", 560, 470);
  x.fillStyle = "#0f172a"; x.font = "24px sans-serif"; x.fillText(slip.account, 70, 504); x.fillText(slip.memo || "—", 560, 504);
  x.beginPath(); x.moveTo(70, 516); x.lineTo(500, 516); x.moveTo(560, 516); x.lineTo(960, 516); x.stroke();
  // signature
  x.fillStyle = NAVY; x.font = "italic 38px 'Brush Script MT', cursive"; x.fillText("BoA private institute", W - 470, 500);
  x.beginPath(); x.moveTo(W - 480, 516); x.lineTo(W - 70, 516); x.stroke();
  x.fillStyle = "#334155"; x.font = "13px sans-serif"; x.fillText("AUTHORIZED · BoA PRIVATE INSTITUTE", W - 480, 534);
  // bottom band instead of a bank routing line
  x.fillStyle = RED; x.fillRect(60, 570, W - 120, 56);
  x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "bold 20px sans-serif";
  x.fillText("NOT A CHECK · VALID ONLY IN THE BoA PRIVATE INSTITUTE APP · NOT ACCEPTED BY ANY OTHER BANK", W / 2, 604);
}

export function drawBack(c: HTMLCanvasElement, slip: Slip, img: HTMLImageElement) {
  c.width = W; c.height = H; const x = c.getContext("2d")!; paper(x, img);
  x.textAlign = "left"; x.fillStyle = NAVY; x.font = "bold 30px Georgia, serif"; x.fillText("BoA private institute · Deposit slip", 70, 90);
  x.fillStyle = "#475569"; x.font = "16px monospace"; x.fillText(`Slip ${slip.code}`, 70, 120);
  // endorsement
  x.fillStyle = "rgba(255,255,255,0.75)"; x.fillRect(70, 160, 760, 330); x.strokeStyle = NAVY; x.lineWidth = 2.5; x.strokeRect(70, 160, 760, 330);
  x.fillStyle = NAVY; x.font = "bold 18px sans-serif"; x.fillText("ENDORSE HERE", 92, 195);
  x.strokeStyle = "#94a3b8"; x.lineWidth = 1;
  for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(92, 250 + i * 48); x.lineTo(808, 250 + i * 48); x.stroke(); }
  x.fillStyle = RED; x.font = "bold 15px sans-serif"; x.fillText("Sign above and write: FOR BoA APP DEPOSIT ONLY", 92, 478);
  // instructions
  x.fillStyle = NAVY; x.font = "bold 22px sans-serif"; x.fillText("How to deposit", 880, 195);
  x.fillStyle = "#1e293b"; x.font = "19px sans-serif";
  ["1. Sign and endorse the back.", "2. Open the BoA app → Locations →", "    Deposit check.", "3. Photograph the front and the back,", `    enter the code ${slip.code}`, "    and the exact amount.", "4. Our team reviews it. Once approved,", "    the funds show in your balance."]
    .forEach((l, i) => x.fillText(l, 880, 235 + i * 32));
  x.fillStyle = RED; x.fillRect(60, 570, W - 120, 56);
  x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "bold 20px sans-serif";
  x.fillText("USE ONLY INSIDE THE BoA APP · NOT A CHECK · CANNOT BE DEPOSITED AT ANY OTHER BANK", W / 2, 604);
}

export function DepositSlipCanvas({ slip, onReady }: { slip: Slip; onReady?: (front: HTMLCanvasElement, back: HTMLCanvasElement) => void }) {
  const f = useRef<HTMLCanvasElement>(null);
  const b = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const img = new Image(); img.src = logoUrl;
    img.onload = () => {
      if (!f.current || !b.current) return;
      drawFront(f.current, slip, img); drawBack(b.current, slip, img);
      onReady?.(f.current, b.current);
    };
  }, [slip, onReady]);
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <canvas ref={f} className="w-full rounded-lg shadow" aria-label="Deposit slip front" />
      <canvas ref={b} className="w-full rounded-lg shadow" aria-label="Deposit slip back" />
    </div>
  );
}
