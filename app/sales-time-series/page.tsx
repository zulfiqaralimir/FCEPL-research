// app/sales-time-series/page.tsx
import { getFinancials, fmt } from "@/lib/psx";
import { BarChart, Card, LineChart, PageHero, Stat, pctChange, signed, tone } from "@/components/TimeSeries";

export const revalidate = 3600; // refresh from PSX at most once an hour

const bn = (thousands: number) => thousands / 1_000_000; // PKR thousands -> PKR billion

export default async function SalesTimeSeriesPage() {
  const f = await getFinancials();

  const annual = [...f.annual].reverse(); // oldest to newest
  const quarterly = [...f.quarterly].reverse();
  const latest = f.annual[0];
  const prev = f.annual[1];
  const first = f.annual[f.annual.length - 1];
  const years = f.annual.length - 1;
  const cagr = (Math.pow(latest.sales / first.sales, 1 / years) - 1) * 100;
  const q3 = f.quarterly.find((p) => p.label === "Q3 2026");
  const q3prev = f.quarterly.find((p) => p.label === "Q3 2025");

  return (
    <div>
      <PageHero
        eyebrow="Stock · Sales time series"
        title="Net sales over time"
        intro="Net sales for FrieslandCampina Engro Pakistan Limited, by year and by quarter. PKR billion."
      >
        <Stat label={`Sales ${latest.label}`} value={`PKR ${bn(latest.sales).toFixed(1)}B`} sub={`${signed(pctChange(latest.sales, prev.sales))} vs ${prev.label}`} tone={latest.sales >= prev.sales ? "up" : "down"} />
        {q3 && q3prev ? (
          <Stat label="Sales, Q3 2026" value={`PKR ${bn(q3.sales).toFixed(1)}B`} sub={`${signed(pctChange(q3.sales, q3prev.sales))} vs Q3 2025`} tone={q3.sales >= q3prev.sales ? "up" : "down"} />
        ) : (
          <Stat label="Latest quarter" value={`PKR ${bn(f.quarterly[0].sales).toFixed(1)}B`} sub={f.quarterly[0].label} />
        )}
        <Stat label={`Sales CAGR ${first.label} to ${latest.label}`} value={signed(cagr)} sub="Compound annual growth, calculated" tone={cagr >= 0 ? "up" : "down"} />
      </PageHero>

      <div className="mx-auto max-w-6xl space-y-10 px-6 py-14">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Annual net sales" sub="PKR billion">
            <LineChart points={annual.map((p) => ({ label: p.label, value: bn(p.sales) }))} format={(n) => n.toFixed(1)} color="#0ea5e9" />
          </Card>
          <Card title="Quarterly net sales" sub="PKR billion, quarters reported by PSX">
            <BarChart points={quarterly.map((p) => ({ label: p.label, value: bn(p.sales) }))} format={(n) => n.toFixed(1)} barClass="bg-gradient-to-t from-emerald-500 to-emerald-300" />
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm tabular-nums">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr><th className="px-5 py-3 text-left">Year</th><th className="px-5 py-3 text-right">Sales (PKR 000s)</th><th className="px-5 py-3 text-right">Change</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {f.annual.map((p, i) => {
                  const before = f.annual[i + 1];
                  const ch = before ? pctChange(p.sales, before.sales) : null;
                  return (
                    <tr key={p.label} className="hover:bg-emerald-50/40">
                      <td className="px-5 py-3 font-medium text-slate-900">{p.label}</td>
                      <td className="px-5 py-3 text-right font-semibold text-slate-900">{fmt(p.sales, 0)}</td>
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
                <tr><th className="px-5 py-3 text-left">Quarter</th><th className="px-5 py-3 text-right">Sales (PKR 000s)</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {f.quarterly.map((p) => (
                  <tr key={p.label} className="hover:bg-emerald-50/40">
                    <td className="px-5 py-3 font-medium text-slate-900">{p.label}</td>
                    <td className="px-5 py-3 text-right font-semibold text-slate-900">{fmt(p.sales, 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-sm text-slate-500">
          Source: PSX data portal (financials tab), refreshes hourly{!f.live && " · PSX unreachable, showing last saved snapshot"}. PSX lists only
          some quarters (Q4 2025 is not shown), so the quarterly chart has a gap there.
        </p>
      </div>
    </div>
  );
}
