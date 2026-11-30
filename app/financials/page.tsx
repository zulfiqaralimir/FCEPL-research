// app/financials/page.tsx
import type { ReactNode } from "react";
import { BarsIcon, FileIcon, TrendIcon } from "@/components/Icons";

const years = ["2024", "2023", "2022"] as const;

// PKR thousands (000s), except EPS
const sales = [107051450, 100235403, 73473687];
const pat = [2203128, 1508786, 2465673];
const eps = [2.87, 1.97, 3.22];

const ratioYears = ["2024", "2023", "2022", "2021"];
const ratios = [
  { name: "Gross Profit Margin (%)", v: [15.91, 14.37, 16.48, 16.96] },
  { name: "Net Profit Margin (%)", v: [2.06, 1.51, 3.36, 3.46] },
  { name: "EPS Growth (%)", v: [45.69, -38.82, 37.02, 921.74] },
  { name: "PEG", v: [0.68, -1.07, 0.55, 0.04] },
];

const payouts = [
  { date: "February 14, 2025 – 4:02 PM", period: "31/12/2024 (YR)", details: "28% (F) (D)", closure: "15/04/2025 – 21/04/2025" },
];

const n = (v: number) => v.toLocaleString("en-US");
const growth = (a: number, b: number) => ((a - b) / Math.abs(b)) * 100;
const bn = (v: number) => (v / 1_000_000).toFixed(1); // thousands -> PKR billion

function Kpi({ label, value, sub, delta }: { label: string; value: string; sub: string; delta: number }) {
  const up = delta >= 0;
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className="mt-3 font-[family-name:var(--font-display)] text-4xl text-white">{value}</p>
      <p className="mt-1 text-sm text-slate-400">{sub}</p>
      <span className={`mt-4 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${up ? "bg-emerald-400/15 text-emerald-300" : "bg-rose-400/15 text-rose-300"}`}>
        {up ? "▲" : "▼"} {Math.abs(delta).toFixed(1)}% vs 2023
      </span>
    </div>
  );
}

function Bars({ title, unit, data, color }: { title: string; unit: string; data: number[]; color: string }) {
  const max = Math.max(...data);
  const order = [2, 1, 0]; // oldest to newest
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="font-[family-name:var(--font-display)] text-lg text-slate-900">{title}</h3>
      <p className="text-xs text-slate-500">{unit}</p>
      <div className="mt-6 flex h-44 items-end gap-5">
        {order.map((i) => (
          <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className="text-sm font-medium text-slate-700">{unit.startsWith("PKR b") ? bn(data[i]) : data[i].toFixed(2)}</span>
            <div className={`w-full rounded-t-lg ${color}`} style={{ height: `${(data[i] / max) * 80}%` }} />
            <span className="text-xs text-slate-500">{years[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const Th = ({ children, left }: { children?: ReactNode; left?: boolean }) => (
  <th className={`px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 ${left ? "text-left" : "text-right"}`}>{children}</th>
);

export default function FinancialsPage() {
  return (
    <div>
      {/* Header band */}
      <section className="relative isolate overflow-hidden bg-slate-950 text-white">
        <div className="hero-grid absolute inset-0 -z-10" />
        <div className="float-slow absolute -top-24 right-1/4 -z-10 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
            <BarsIcon className="h-4 w-4" /> Financials
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl tracking-tight md:text-6xl">
            Annual financial performance
          </h1>
          <p className="mt-4 max-w-2xl text-slate-400">
            FrieslandCampina Engro Pakistan Limited. Three-year results, key ratios and dividend payouts.
          </p>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <Kpi label="Net sales 2024" value={`PKR ${bn(sales[0])}B`} sub="Revenue for the year" delta={growth(sales[0], sales[1])} />
            <Kpi label="Profit after tax 2024" value={`PKR ${bn(pat[0])}B`} sub="Net profit for the year" delta={growth(pat[0], pat[1])} />
            <Kpi label="EPS 2024" value={`PKR ${eps[0].toFixed(2)}`} sub="Earnings per share" delta={growth(eps[0], eps[1])} />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-14 px-6 py-14">
        {/* Charts */}
        <section className="grid gap-6 md:grid-cols-3">
          <Bars title="Net sales" unit="PKR billion" data={sales} color="bg-gradient-to-t from-emerald-500 to-emerald-300" />
          <Bars title="Profit after tax" unit="PKR billion" data={pat} color="bg-gradient-to-t from-sky-500 to-sky-300" />
          <Bars title="Earnings per share" unit="PKR" data={eps} color="bg-gradient-to-t from-slate-700 to-slate-500" />
        </section>

        {/* Annual table */}
        <section>
          <div className="flex items-center gap-3 text-emerald-600">
            <TrendIcon className="h-5 w-5" />
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Annual results</h2>
          </div>
          <p className="mt-1 text-sm text-slate-500">PKR in thousands (000s), except EPS</p>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr><Th left>Metric</Th>{years.map((y) => <Th key={y}>{y}</Th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {[
                  { name: "Sales", v: sales.map(n) },
                  { name: "Profit after taxation", v: pat.map(n) },
                  { name: "EPS (PKR)", v: eps.map((e) => e.toFixed(2)) },
                ].map((r) => (
                  <tr key={r.name} className="hover:bg-emerald-50/40">
                    <td className="px-5 py-4 font-medium text-slate-900">{r.name}</td>
                    {r.v.map((x, i) => (
                      <td key={i} className={`px-5 py-4 text-right ${i === 0 ? "font-semibold text-slate-900" : "text-slate-600"}`}>{x}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Ratios */}
        <section>
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Key ratios</h2>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr><Th left>Ratio</Th>{ratioYears.map((y) => <Th key={y}>{y}</Th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {ratios.map((r) => (
                  <tr key={r.name} className="hover:bg-emerald-50/40">
                    <td className="px-5 py-4 font-medium text-slate-900">{r.name}</td>
                    {r.v.map((x, i) => (
                      <td key={i} className={`px-5 py-4 text-right ${x < 0 ? "font-medium text-rose-600" : i === 0 ? "font-semibold text-slate-900" : "text-slate-600"}`}>
                        {x.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Payouts */}
        <section>
          <div className="flex items-center gap-3 text-emerald-600">
            <FileIcon className="h-5 w-5" />
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Payouts</h2>
          </div>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr><Th left>Announced</Th><Th left>Financial results</Th><Th left>Details</Th><Th left>Book closure</Th></tr>
              </thead>
              <tbody>
                {payouts.map((p) => (
                  <tr key={p.date} className="hover:bg-emerald-50/40">
                    <td className="px-5 py-4 text-slate-700">{p.date}</td>
                    <td className="px-5 py-4 text-slate-700">{p.period}</td>
                    <td className="px-5 py-4"><span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">{p.details}</span></td>
                    <td className="px-5 py-4 text-slate-700">{p.closure}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
