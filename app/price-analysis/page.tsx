// app/price-analysis/page.tsx
// Figures below are the snapshot shown on the Stock page; update both together.
const low52 = 57.12;
const high52 = 100.0;
const ldcp = 85.05;
const dayLow = 84.05;
const dayHigh = 87.5;
const cbLow = 76.55;
const cbHigh = 93.56;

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

export default function PriceAnalysisPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">Price analysis</p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl tracking-tight text-slate-900">
        Where FCEPL trades in its range
      </h1>
      <p className="mt-3 max-w-2xl text-slate-600">
        Reference price is the last day close (LDCP) of {ldcp.toFixed(2)} PKR.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <Range title="52-week range" lo={low52} hi={high52} mark={ldcp} label={`${pct(ldcp, low52, high52).toFixed(0)}% of range`} />
        <Range title="Day range" lo={dayLow} hi={dayHigh} mark={ldcp} label={`${pct(ldcp, dayLow, dayHigh).toFixed(0)}% of range`} />
        <Range title="Circuit breaker band" lo={cbLow} hi={cbHigh} mark={ldcp} label={`${pct(ldcp, cbLow, cbHigh).toFixed(0)}% of band`} />
      </div>

      <div className="mt-6 grid gap-4 rounded-2xl bg-slate-950 p-6 text-slate-200 md:grid-cols-3">
        <div><p className="text-sm text-slate-400">Below 52-week high</p><p className="text-2xl text-white">{(((high52 - ldcp) / high52) * 100).toFixed(1)}%</p></div>
        <div><p className="text-sm text-slate-400">Above 52-week low</p><p className="text-2xl text-white">{(((ldcp - low52) / low52) * 100).toFixed(1)}%</p></div>
        <div><p className="text-sm text-slate-400">Day range width</p><p className="text-2xl text-white">{(((dayHigh - dayLow) / ldcp) * 100).toFixed(1)}%</p></div>
      </div>
    </div>
  );
}
