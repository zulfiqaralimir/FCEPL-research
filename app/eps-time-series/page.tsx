// app/eps-time-series/page.tsx
import { getFinancials, getQuote, fmt } from "@/lib/psx";
import { BarChart, Card, LineChart, PageHero, Stat, pctChange, signed, tone } from "@/components/TimeSeries";

export const revalidate = 3600; // refresh from PSX at most once an hour

export default async function EpsTimeSeriesPage() {
  const [f, q] = await Promise.all([getFinancials(), getQuote()]);

  const annual = [...f.annual].reverse(); // oldest to newest
  const quarterly = [...f.quarterly].reverse();
  const latest = f.annual[0];
  const prev = f.annual[1];
  const nine = f.quarterly.filter((p) => p.label.endsWith("2026") && /^Q[123]/.test(p.label));
  const nineEps = nine.reduce((s, p) => s + p.eps, 0);

  return (
    <div>
      <PageHero
        eyebrow="Stock · EPS time series"
        title="Earnings per share over time"
        intro="Basic earnings per share for FrieslandCampina Engro Pakistan Limited, by year and by quarter. PKR per share."
      >
        <Stat label={`EPS ${latest.label}`} value={`PKR ${fmt(latest.eps)}`} sub={`${signed(pctChange(latest.eps, prev.eps))} vs ${prev.label}`} tone={latest.eps >= prev.eps ? "up" : "down"} />
        <Stat label="EPS 2026, Q1 to Q3" value={`PKR ${fmt(nineEps)}`} sub="Sum of the 2026 quarters reported" />
        <Stat label="P/E ratio (TTM)" value={fmt(q.pe)} sub={`At PKR ${fmt(q.price)} · ${q.asOf}`} />
      </PageHero>

      <div className="mx-auto max-w-6xl space-y-10 px-6 py-14">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Annual EPS" sub="PKR per share">
            <LineChart points={annual.map((p) => ({ label: p.label, value: p.eps }))} format={(n) => n.toFixed(2)} />
          </Card>
          <Card title="Quarterly EPS" sub="PKR per share, quarters reported by PSX">
            <BarChart points={quarterly.map((p) => ({ label: p.label, value: p.eps }))} format={(n) => n.toFixed(2)} barClass="bg-gradient-to-t from-sky-500 to-sky-300" />
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm tabular-nums">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr><th className="px-5 py-3 text-left">Year</th><th className="px-5 py-3 text-right">EPS (PKR)</th><th className="px-5 py-3 text-right">Change</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {f.annual.map((p, i) => {
                  const before = f.annual[i + 1];
                  const ch = before ? pctChange(p.eps, before.eps) : null;
                  return (
                    <tr key={p.label} className="hover:bg-emerald-50/40">
                      <td className="px-5 py-3 font-medium text-slate-900">{p.label}</td>
                      <td className="px-5 py-3 text-right font-semibold text-slate-900">{fmt(p.eps)}</td>
                      <td className={`px-5 py-3 text-right font-medium ${ch === null ? "text-slate-400" : tone(ch)}`}>{ch === null ? "-" : signed(ch)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm tabular-nums">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr><th className="px-5 py-3 text-left">Quarter</th><th className="px-5 py-3 text-right">EPS (PKR)</th><th className="px-5 py-3 text-right">Profit after tax (PKR m)</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {f.quarterly.map((p) => (
                  <tr key={p.label} className="hover:bg-emerald-50/40">
                    <td className="px-5 py-3 font-medium text-slate-900">{p.label}</td>
                    <td className="px-5 py-3 text-right font-semibold text-slate-900">{fmt(p.eps)}</td>
                    <td className="px-5 py-3 text-right text-slate-600">{fmt(p.pat / 1000, 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-sm text-slate-500">
          Source: PSX data portal (financials tab), refreshes hourly{!f.live && " · PSX unreachable, showing last saved snapshot"}. PSX lists only
          some quarters (Q4 2025 is not shown), so the quarterly chart has a gap there. Nine-month 2026 EPS of PKR 8.43 matches the filed Q3 report.
        </p>
      </div>
    </div>
  );
}
