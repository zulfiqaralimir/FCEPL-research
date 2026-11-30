// app/financials/page.tsx
import type { ReactNode } from "react";
import { BarsIcon, FileIcon, TrendIcon } from "@/components/Icons";
import GrowthTables from "@/components/GrowthTables";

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

// Nine months ended 30 Sep 2026 vs 2025 (PKR million except EPS).
// Source: Directors' Report, 3rd Quarterly Report 2026 (filed with PSX on Oct 30, 2026)
const nine = [
  { name: "Net sales", y26: "88,356", y25: "80,232", change: "+10.1%" },
  { name: "Operating profit", y26: "10,668", y25: "6,957", change: "+53.3%" },
  { name: "Operating profit, % of sales", y26: "12.1%", y25: "8.7%", change: "+340 bps" },
  { name: "Profit after tax", y26: "6,463", y25: "2,091", change: "+209%" },
  { name: "Profit after tax, % of sales", y26: "7.3%", y25: "2.6%", change: "+470 bps" },
  { name: "Earnings per share (PKR)", y26: "8.43", y25: "2.73", change: "+208.8%" },
];
// Third quarter (Jul-Sep) 2026 vs 2025, PKR million except EPS. Source: unaudited results filed Oct 2026
const q3 = [
  { name: "Net sales", y26: "29,495", y25: "27,745", change: "+6.3%" },
  { name: "Gross profit", y26: "6,396", y25: "4,612", change: "+38.7%" },
  { name: "Operating profit", y26: "3,383", y25: "2,223", change: "+52.2%" },
  { name: "Finance costs", y26: "112", y25: "295", change: "-61.9%" },
  { name: "Profit after tax", y26: "2,066", y25: "774", change: "+167.0%" },
  { name: "Earnings per share (PKR)", y26: "2.69", y25: "1.01", change: "+166.3%" },
];
// Balance sheet at Sep 30, 2026 vs Dec 31, 2025, PKR million
const bs = [
  { name: "Total assets", now: "41,434", prev: "37,511" },
  { name: "Total equity", now: "20,747", prev: "16,966" },
  { name: "Cash, bank and short-term investments", now: "5,731", prev: "1,345" },
  { name: "Short-term borrowings", now: "0.07", prev: "746" },
];
const segments = [
  { name: "Dairy-Based Products", value: "PKR 76.1B", note: "+9% revenue growth. Olper's Cream and Flavored Milk continued to grow." },
  { name: "Frozen Desserts (Omore)", value: "PKR 12.2B", note: "+18.3% revenue growth, driven by seasonal innovations." },
  { name: "Gross margin", value: "+400 bps", note: "Efficiency initiatives across sourcing and manufacturing." },
];

const payouts = [
  { date: "October 23, 2026", period: "30/09/2026 (9M)", details: "Nil cash dividend, nil bonus/right shares", closure: "n/a" },
  { date: "February 14, 2025 – 4:02 PM", period: "31/12/2024 (YR)", details: "28% (F) (D)", closure: "15/04/2025 – 21/04/2025" },
];

const n = (v: number) => v.toLocaleString("en-US");
const growth = (a: number, b: number) => ((a - b) / Math.abs(b)) * 100;
const bn = (v: number) => (v / 1_000_000).toFixed(1); // thousands -> PKR billion

function Kpi({ label, value, sub, delta, vs = "2023" }: { label: string; value: string; sub: string; delta: number; vs?: string }) {
  const up = delta >= 0;
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className="mt-3 font-[family-name:var(--font-display)] text-4xl text-white">{value}</p>
      <p className="mt-1 text-sm text-slate-400">{sub}</p>
      <span className={`mt-4 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${up ? "bg-emerald-400/15 text-emerald-300" : "bg-rose-400/15 text-rose-300"}`}>
        {up ? "▲" : "▼"} {Math.abs(delta).toFixed(1)}% vs {vs}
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
            FrieslandCampina Engro Pakistan Limited. Latest nine-month results to September 2026, three-year annual results, key ratios and dividend payouts.
          </p>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <Kpi label="Net sales, 9M 2026" value="PKR 88.4B" sub="Nine months to 30 Sep 2026" delta={10.1} vs="9M 2025" />
            <Kpi label="Profit after tax, 9M 2026" value="PKR 6.5B" sub="Nine months to 30 Sep 2026" delta={209} vs="9M 2025" />
            <Kpi label="EPS, 9M 2026" value="PKR 8.43" sub="Nine months to 30 Sep 2026" delta={208.8} vs="9M 2025" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-14 px-6 py-14">
        {/* Nine months 2026 */}
        <section>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">Latest results · Oct 30, 2026</p>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl text-slate-900">Nine months ended September 30, 2026</h2>
          <p className="mt-1 text-sm text-slate-500">PKR million, except EPS. Source: Directors&apos; Report, 3rd Quarterly Report 2026.</p>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr><Th left>Metric</Th><Th>9M 2026</Th><Th>9M 2025</Th><Th>Change</Th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {nine.map((r) => (
                  <tr key={r.name} className="hover:bg-emerald-50/40">
                    <td className="px-5 py-4 font-medium text-slate-900">{r.name}</td>
                    <td className="px-5 py-4 text-right font-semibold text-slate-900">{r.y26}</td>
                    <td className="px-5 py-4 text-right text-slate-600">{r.y25}</td>
                    <td className="px-5 py-4 text-right font-medium text-emerald-600">{r.change}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {segments.map((g) => (
              <div key={g.name} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-wider text-slate-500">{g.name}</p>
                <p className="mt-2 font-[family-name:var(--font-display)] text-2xl text-slate-900">{g.value}</p>
                <p className="mt-1 text-sm text-slate-600">{g.note}</p>
              </div>
            ))}
          </div>
        </section>

        <GrowthTables />

        {/* Q3 and balance sheet */}
        <section className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Third quarter 2026</h2>
            <p className="mt-1 text-sm text-slate-500">July to September, PKR million, unaudited. Approved by the Board on October 23, 2026.</p>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr><Th left>Metric</Th><Th>Q3 2026</Th><Th>Q3 2025</Th><Th>Change</Th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {q3.map((r) => (
                    <tr key={r.name} className="hover:bg-emerald-50/40">
                      <td className="px-5 py-3 font-medium text-slate-900">{r.name}</td>
                      <td className="px-5 py-3 text-right font-semibold text-slate-900">{r.y26}</td>
                      <td className="px-5 py-3 text-right text-slate-600">{r.y25}</td>
                      <td className={`px-5 py-3 text-right font-medium ${r.change.startsWith("-") ? "text-slate-600" : "text-emerald-600"}`}>{r.change}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Balance sheet</h2>
            <p className="mt-1 text-sm text-slate-500">PKR million. Sep 30, 2026 (unaudited) vs Dec 31, 2025 (audited).</p>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr><Th left>Item</Th><Th>Sep 30, 2026</Th><Th>Dec 31, 2025</Th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {bs.map((r) => (
                    <tr key={r.name} className="hover:bg-emerald-50/40">
                      <td className="px-5 py-3 font-medium text-slate-900">{r.name}</td>
                      <td className="px-5 py-3 text-right font-semibold text-slate-900">{r.now}</td>
                      <td className="px-5 py-3 text-right text-slate-600">{r.prev}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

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
