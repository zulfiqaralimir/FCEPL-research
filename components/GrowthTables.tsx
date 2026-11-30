import { getFinancials, fmt } from "@/lib/psx";
import { getDividends } from "@/lib/history";

const sign = (n: number, d = 1) => `${n > 0 ? "+" : ""}${n.toFixed(d)}`;
const tone = (n: number | null) => (n === null ? "text-slate-400" : n > 0 ? "text-emerald-700" : n < 0 ? "text-rose-600" : "text-slate-600");

// Nine months to Sep 30, 2026 vs 2025, from the Q3 2026 report (PKR million). Gross margin is gross profit / revenue from the
// condensed profit and loss account (19,423,266 / 88,356,116 and 14,394,020 / 80,232,209, PKR thousand).
const nine = [
  { name: "Net sales (PKR m)", a: 88356, b: 80232, kind: "pct" as const },
  { name: "Profit after tax (PKR m)", a: 6463, b: 2091, kind: "pct" as const },
  { name: "EPS (PKR)", a: 8.43, b: 2.73, kind: "pct" as const },
  { name: "Gross margin (%)", a: 21.98, b: 17.94, kind: "pts" as const },
  { name: "Operating margin (%)", a: 12.1, b: 8.7, kind: "pts" as const },
  { name: "Net margin (%)", a: 7.3, b: 2.6, kind: "pts" as const },
];

export default async function GrowthTables() {
  const [f, divs] = await Promise.all([getFinancials(), getDividends()]);
  const years = [...f.annual].reverse(); // oldest to newest: 2022..2025
  const row = (name: string) => f.ratios.find((r) => r.name === name);
  const ry = f.ratioYears;
  const ratio = (name: string, year: string) => {
    const r = row(name);
    const i = ry.indexOf(year);
    return r && i >= 0 ? r.values[i] : null;
  };
  // dividend declared for a financial year is paid (ex-dividend) in the following year
  const dps = (year: string) => (divs ?? []).filter((d) => d.date.startsWith(String(Number(year) + 1))).reduce((a, d) => a + d.amount, 0);

  type R = { name: string; vals: (number | null)[]; fmt: (n: number) => string };
  const levels: R[] = [
    { name: "Sales (PKR million)", vals: years.map((y) => y.sales / 1000), fmt: (n) => fmt(n, 0) },
    { name: "Profit after tax (PKR million)", vals: years.map((y) => y.pat / 1000), fmt: (n) => fmt(n, 0) },
    { name: "EPS (PKR)", vals: years.map((y) => y.eps), fmt: (n) => fmt(n) },
    { name: "Dividend per share (PKR)", vals: years.map((y) => dps(y.label)), fmt: (n) => (n === 0 ? "Nil" : fmt(n)) },
    { name: "Gross margin (%)", vals: years.map((y) => ratio("Gross Profit Margin (%)", y.label)), fmt: (n) => fmt(n) },
    { name: "Net margin (%)", vals: years.map((y) => ratio("Net Profit Margin (%)", y.label)), fmt: (n) => fmt(n) },
  ];
  const growth = (vals: (number | null)[], kind: "pct" | "pts") =>
    vals.map((v, i) => {
      if (i === 0 || v === null || vals[i - 1] === null) return null;
      const p = vals[i - 1] as number;
      if (kind === "pts") return v - p;
      if (p === 0) return null; // growth from nil is undefined
      return ((v - p) / Math.abs(p)) * 100;
    });
  const growthRows = [
    { name: "Sales growth", g: growth(levels[0].vals, "pct"), unit: "%" },
    { name: "Profit after tax growth", g: growth(levels[1].vals, "pct"), unit: "%" },
    { name: "EPS growth", g: growth(levels[2].vals, "pct"), unit: "%" },
    { name: "Dividend per share growth", g: growth(levels[3].vals, "pct"), unit: "%" },
    { name: "Gross margin change", g: growth(levels[4].vals, "pts"), unit: " pts" },
    { name: "Net margin change", g: growth(levels[5].vals, "pts"), unit: " pts" },
  ];

  const th = "px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500";
  return (
    <section className="space-y-8">
      <div>
        <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Growth and margins</h2>
        <p className="mt-1 text-sm text-slate-500">
          Annual figures from the PSX financials tab (refreshed hourly), dividends from Yahoo Finance. Growth is year on year; margin changes are in percentage points.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm tabular-nums">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className={`${th} text-left`}>Metric</th>
                {years.map((y) => (
                  <th key={y.label} className={`${th} text-right`}>{y.label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {levels.map((r) => (
                <tr key={r.name} className="hover:bg-emerald-50/40">
                  <td className="px-4 py-3 font-medium text-slate-900">{r.name}</td>
                  {r.vals.map((v, i) => (
                    <td key={i} className={`px-4 py-3 text-right ${i === r.vals.length - 1 ? "font-semibold text-slate-900" : "text-slate-600"}`}>
                      {v === null ? "-" : r.fmt(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm tabular-nums">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className={`${th} text-left`}>Year-on-year</th>
                {years.map((y) => (
                  <th key={y.label} className={`${th} text-right`}>{y.label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {growthRows.map((r) => (
                <tr key={r.name} className="hover:bg-emerald-50/40">
                  <td className="px-4 py-3 font-medium text-slate-900">{r.name}</td>
                  {r.g.map((v, i) => (
                    <td key={i} className={`px-4 py-3 text-right font-medium ${tone(v)}`}>
                      {v === null ? (i === 0 ? "-" : "n/a") : `${sign(v)}${r.unit}`}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h3 className="font-[family-name:var(--font-display)] text-xl text-slate-900">Nine months to September 2026 vs 2025</h3>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm tabular-nums">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className={`${th} text-left`}>Metric</th>
                <th className={`${th} text-right`}>9M 2026</th>
                <th className={`${th} text-right`}>9M 2025</th>
                <th className={`${th} text-right`}>Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {nine.map((r) => {
                const ch = r.kind === "pct" ? ((r.a - r.b) / r.b) * 100 : r.a - r.b;
                return (
                  <tr key={r.name} className="hover:bg-emerald-50/40">
                    <td className="px-4 py-3 font-medium text-slate-900">{r.name}</td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900">{fmt(r.a, r.a > 100 ? 0 : 2)}</td>
                    <td className="px-4 py-3 text-right text-slate-600">{fmt(r.b, r.b > 100 ? 0 : 2)}</td>
                    <td className={`px-4 py-3 text-right font-medium ${tone(ch)}`}>
                      {sign(ch)}
                      {r.kind === "pct" ? "%" : " pts"}
                    </td>
                  </tr>
                );
              })}
              <tr className="hover:bg-emerald-50/40">
                <td className="px-4 py-3 font-medium text-slate-900">Dividend</td>
                <td className="px-4 py-3 text-right font-semibold text-slate-900">Nil so far</td>
                <td className="px-4 py-3 text-right text-slate-600">-</td>
                <td className="px-4 py-3 text-right text-slate-400">Board recommended no interim dividend on Oct 23, 2026</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Dividend per share is assigned to the financial year it was declared for (paid in the following year): FY2024 PKR 2.80 and FY2025 PKR 3.50, with no cash dividend for 2022 and
        2023. Growth from a nil dividend is shown as n/a. Gross margin for the nine months is gross profit divided by revenue from the filed accounts; the operating and net
        margins are as stated in the Directors&apos; Report. 2022 growth needs 2021 figures, which are not in this data.
      </p>
    </section>
  );
}
