// app/stock/page.tsx
import { getQuote, fmt } from "@/lib/psx";

export const revalidate = 3600; // refresh from PSX at most once an hour

// up = green, down = red, unchanged = blue
const tone = (n: number) => (n > 0 ? "text-green-600" : n < 0 ? "text-red-600" : "text-blue-600");
const sign = (n: number) => (n > 0 ? "+" : "");

export default async function StockPage() {
  const q = await getQuote();
  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <h1 className="text-2xl font-bold mb-1">FCEPL Stock Overview</h1>
      <p className="mb-4 text-sm text-slate-500">
        Last price: <strong className={tone(q.change)}>{fmt(q.price)} PKR</strong>{" "}
        <span className={tone(q.change)}>({sign(q.change)}{fmt(q.change)}, {sign(q.changePct)}{fmt(q.changePct)}%)</span>{" "}
        · as of {q.asOf} · Source: PSX · refreshes hourly
        {!q.live && " · (PSX unreachable, showing last saved snapshot)"}
      </p>

      <div className="grid grid-cols-1 gap-4 rounded-md bg-white p-6 shadow-md sm:grid-cols-2">
        <div><strong>Open:</strong> {fmt(q.open)} PKR</div>
        <div><strong>High:</strong> {fmt(q.high)} PKR</div>
        <div><strong>Low:</strong> {fmt(q.low)} PKR</div>
        <div><strong>Volume:</strong> {fmt(q.volume, 0)}</div>
        <div><strong>Day Range:</strong> {fmt(q.dayLow)} – {fmt(q.dayHigh)} PKR</div>
        <div><strong>52-Week Range:</strong> {fmt(q.low52)} – {fmt(q.high52)} PKR</div>
        <div><strong>Circuit Breaker:</strong> {fmt(q.cbLow)} – {fmt(q.cbHigh)} PKR</div>
        <div><strong>LDCP:</strong> {fmt(q.ldcp)} PKR</div>
        <div><strong>P/E Ratio (TTM):</strong> {fmt(q.pe)}</div>
        <div><strong>1-Year Change:</strong> <span className={tone(q.oneYearPct)}>{sign(q.oneYearPct)}{fmt(q.oneYearPct)}%</span></div>
        <div><strong>YTD Change:</strong> <span className={tone(q.ytdPct)}>{sign(q.ytdPct)}{fmt(q.ytdPct)}%</span></div>
      </div>
    </div>
  );
}
