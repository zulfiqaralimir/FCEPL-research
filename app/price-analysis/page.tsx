// app/price-analysis/page.tsx
import { getQuote, fmt } from "@/lib/psx";
import { getFullHistory } from "@/lib/history";
import PriceHistory from "@/components/PriceHistory";

export const revalidate = 3600; // refresh from PSX at most once an hour

const pct = (v: number, lo: number, hi: number) => ((v - lo) / (hi - lo)) * 100;

function Range({ title, lo, hi, mark, label }: { title: string; lo: number; hi: number; mark: number; label: string }) {
  const p = Math.max(0, Math.min(100, pct(mark, lo, hi)));
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-baseline justify-between">
        <h3 className="font-[family-name:var(--font-display)] text-lg text-slate-900">{title}</h3>
        <span className="text-sm text-emerald-600">{label}</span>
      </div>
      <div className="relative mt-6 h-2 rounded-full bg-gradient-to-r from-rose-300 via-amber-200 to-emerald-300">
        <span className="absolute -top-1.5 h-5 w-5 -translate-x-1/2 rounded-full border-4 border-white bg-slate-900 shadow" style={{ left: `${p}%` }} />
      </div>
      <div className="mt-3 flex justify-between text-sm text-slate-500">
        <span>{lo.toFixed(2)}</span>
        <span>{hi.toFixed(2)}</span>
      </div>
    </div>
  );
}

export default async function PriceAnalysisPage() {
  const q = await getQuote();
  const bars = await getFullHistory();
  const { price, low52, high52, dayLow, dayHigh, cbLow: cbLow, cbHigh } = q;
  return (
    <div className="mx-auto max-w-[1600px] px-4 py-14 md:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">Price analysis</p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl tracking-tight text-slate-900">
        Where FCEPL trades in its range
      </h1>
      <p className="mt-3 max-w-2xl text-slate-600">
        Last traded price of {fmt(price)} PKR (PSX, as of {q.asOf}). Refreshes hourly.{!q.live && " PSX unreachable, showing last saved snapshot."}
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <Range title="52-week range" lo={low52} hi={high52} mark={price} label={`${pct(price, low52, high52).toFixed(0)}% of range`} />
        <Range title="Day range" lo={dayLow} hi={dayHigh} mark={price} label={`${pct(price, dayLow, dayHigh).toFixed(0)}% of range`} />
        <Range title="Circuit breaker band" lo={cbLow} hi={cbHigh} mark={price} label={`${pct(price, cbLow, cbHigh).toFixed(0)}% of band`} />
      </div>

      <div className="mt-6 grid gap-4 rounded-2xl bg-slate-950 p-6 text-slate-200 md:grid-cols-3">
        <div><p className="text-sm text-slate-400">Below 52-week high</p><p className="text-2xl text-white">{(((high52 - price) / high52) * 100).toFixed(1)}%</p></div>
        <div><p className="text-sm text-slate-400">Above 52-week low</p><p className="text-2xl text-white">{(((price - low52) / low52) * 100).toFixed(1)}%</p></div>
        <div><p className="text-sm text-slate-400">Day range width</p><p className="text-2xl text-white">{(((dayHigh - dayLow) / price) * 100).toFixed(1)}%</p></div>
      </div>
      {bars ? <PriceHistory bars={bars} /> : <p className="mt-10 text-slate-500">Daily price history is unavailable right now.</p>}
    </div>
  );
}
