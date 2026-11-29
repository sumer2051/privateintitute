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
  return `${parts.join(" ")} Dollars and ${String(c).padStart(2, "0")}/100`;
}

export function DepositSlipCanvas({ slip, onReady }: { slip: Slip; onReady?: (c: HTMLCanvasElement) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const x = c.getContext("2d")!; const W = 1400, H = 820; c.width = W; c.height = H;
    const img = new Image(); img.src = logoUrl;
    img.onload = () => {
      const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#0b1f3a"); g.addColorStop(1, "#1d0f3d");
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.strokeStyle = "#d4a84b"; x.lineWidth = 6; x.strokeRect(24, 24, W - 48, H - 48);
      x.lineWidth = 1.5; x.strokeRect(40, 40, W - 80, H - 80);
      x.globalAlpha = 0.08; x.drawImage(img, W / 2 - 260, H / 2 - 260, 520, 520); x.globalAlpha = 1;
      x.save(); x.translate(W / 2, H / 2); x.rotate(-0.35); x.globalAlpha = 0.1; x.fillStyle = "#fff";
      x.font = "bold 70px sans-serif"; x.textAlign = "center"; x.fillText("INTERNAL BoA CREDIT · NOT A CHECK", 0, 0); x.restore(); x.globalAlpha = 1;
      x.drawImage(img, 80, 70, 90, 90);
      x.fillStyle = "#d4a84b"; x.font = "bold 40px serif"; x.textAlign = "left"; x.fillText("BoA private institute", 190, 115);
      x.fillStyle = "#cbd5e1"; x.font = "20px sans-serif"; x.fillText("Certificate of Internal Deposit", 190, 148);
      x.textAlign = "right"; x.fillText(slip.date, W - 80, 110); x.fillStyle = "#d4a84b"; x.font = "bold 22px monospace"; x.fillText(slip.code, W - 80, 148);
      x.textAlign = "center"; x.fillStyle = "#94a3b8"; x.font = "22px sans-serif"; x.fillText("This certifies that", W / 2, 270);
      x.fillStyle = "#fff"; x.font = "bold 52px serif"; x.fillText(slip.member, W / 2, 335);
      x.fillStyle = "#94a3b8"; x.font = "22px sans-serif"; x.fillText(`was credited to ${slip.account}`, W / 2, 380);
      x.fillStyle = "#d4a84b"; x.font = "bold 80px sans-serif"; x.fillText(`$${slip.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}`, W / 2, 485);
      x.fillStyle = "#e2e8f0"; x.font = "italic 24px serif"; x.fillText(amountInWords(slip.amount), W / 2, 530);
      if (slip.memo) { x.fillStyle = "#94a3b8"; x.font = "20px sans-serif"; x.fillText(`Memo: ${slip.memo}`, W / 2, 575); }
      x.fillStyle = "#f87171"; x.font = "bold 20px sans-serif";
      x.fillText("Valid only inside the BoA private institute app. Not negotiable. Not accepted by any other bank.", W / 2, 690);
      x.fillStyle = "#94a3b8"; x.font = "18px sans-serif"; x.fillText(`Verify code ${slip.code} under Admin → Check review`, W / 2, 725);
      onReady?.(c);
    };
  }, [slip, onReady]);
  return <canvas ref={ref} className="w-full rounded-lg shadow" aria-label="Deposit slip" />;
}
