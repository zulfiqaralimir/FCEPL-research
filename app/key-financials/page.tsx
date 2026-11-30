// app/key-financials/page.tsx
import Link from "next/link";
import { getFinancials, fmt } from "@/lib/psx";
import { PageHero, Stat, pctChange, signed } from "@/components/TimeSeries";
import GrowthTables from "@/components/GrowthTables";

export const revalidate = 3600; // refresh from PSX at most once an hour

const bn = (thousands: number) => (thousands / 1_000_000).toFixed(1);

const Th = ({ children, left }: { children?: React.ReactNode; left?: boolean }) => (
  <th className={`px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 ${left ? "text-left" : "text-right"}`}>{children}</th>
);

export default async function KeyFinancialsPage() {
  const f = await getFinancials();
  const a = f.annual[0];
  const b = f.annual[1];

  return (
    <div>
      <PageHero
        eyebrow="Stock · Key financials"
        title="Key financials at a glance"
        intro="Headline numbers for FrieslandCampina Engro Pakistan Limited from the PSX data portal. PKR."
      >
        <Stat label={`Net sales ${a.label}`} value={`PKR ${bn(a.sales)}B`} sub={`${signed(pctChange(a.sales, b.sales))} vs ${b.label}`} tone={a.sales >= b.sales ? "up" : "down"} />
        <Stat label={`Profit after tax ${a.label}`} value={`PKR ${bn(a.pat)}B`} sub={`${signed(pctChange(a.pat, b.pat))} vs ${b.label}`} tone={a.pat >= b.pat ? "up" : "down"} />
        <Stat label={`EPS ${a.label}`} value={`PKR ${fmt(a.eps)}`} sub={`${signed(pctChange(a.eps, b.eps))} vs ${b.label}`} tone={a.eps >= b.eps ? "up" : "down"} />
      </PageHero>

      <div className="mx-auto max-w-6xl space-y-12 px-6 py-14">
        <section>
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Annual</h2>
          <p className="mt-1 text-sm text-slate-500">PKR in thousands (000s), except EPS</p>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm tabular-nums">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr><Th left>Metric</Th>{f.annual.map((p) => <Th key={p.label}>{p.label}</Th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { name: "Sales", v: f.annual.map((p) => fmt(p.sales, 0)) },
                  { name: "Profit after taxation", v: f.annual.map((p) => fmt(p.pat, 0)) },
                  { name: "EPS (PKR)", v: f.annual.map((p) => fmt(p.eps)) },
                ].map((r) => (
                  <tr key={r.name} className="hover:bg-emerald-50/40">
                    <td className="px-5 py-4 font-medium text-slate-900">{r.name}</td>
                    {r.v.map((x, i) => <td key={i} className={`px-5 py-4 text-right ${i === 0 ? "font-semibold text-slate-900" : "text-slate-600"}`}>{x}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Quarterly</h2>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm tabular-nums">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr><Th left>Metric</Th>{f.quarterly.map((p) => <Th key={p.label}>{p.label}</Th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { name: "Sales", v: f.quarterly.map((p) => fmt(p.sales, 0)) },
                  { name: "Profit after taxation", v: f.quarterly.map((p) => fmt(p.pat, 0)) },
                  { name: "EPS (PKR)", v: f.quarterly.map((p) => fmt(p.eps)) },
                ].map((r) => (
                  <tr key={r.name} className="hover:bg-emerald-50/40">
                    <td className="px-5 py-4 font-medium text-slate-900">{r.name}</td>
                    {r.v.map((x, i) => <td key={i} className={`px-5 py-4 text-right ${i === 0 ? "font-semibold text-slate-900" : "text-slate-600"}`}>{x}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Ratios</h2>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm tabular-nums">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr><Th left>Ratio</Th>{f.ratioYears.map((y) => <Th key={y}>{y}</Th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {f.ratios.map((r) => (
                  <tr key={r.name} className="hover:bg-emerald-50/40">
                    <td className="px-5 py-4 font-medium text-slate-900">{r.name}</td>
                    {r.values.map((x, i) => (
                      <td key={i} className={`px-5 py-4 text-right ${x < 0 ? "font-medium text-rose-600" : i === 0 ? "font-semibold text-slate-900" : "text-slate-600"}`}>{fmt(x)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <GrowthTables />

        <div className="flex flex-wrap gap-4">
          <Link href="/eps-time-series" className="rounded-full bg-gradient-to-r from-emerald-400 to-sky-500 px-6 py-3 font-medium text-slate-950">EPS time series</Link>
          <Link href="/sales-time-series" className="rounded-full border border-slate-300 px-6 py-3 text-slate-700 hover:border-emerald-400">Sales time series</Link>
          <Link href="/financials" className="rounded-full border border-slate-300 px-6 py-3 text-slate-700 hover:border-emerald-400">Full financials</Link>
        </div>

        <p className="text-sm text-slate-500">
          Source: PSX data portal (financials tab), refreshes hourly{!f.live && " · PSX unreachable, showing last saved snapshot"}.
        </p>
      </div>
    </div>
  );
}
