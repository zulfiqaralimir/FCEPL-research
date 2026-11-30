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

// Pakistan real GDP growth by fiscal year (July to June), National Accounts Committee: FY2023 -0.2 (Economic Survey), FY2024 2.62 (final),
// FY2025 3.11 (revised at the 118th meeting), FY2026 3.65 (provisional). FY2022 was not in the sources I read.
// KSE-100 calendar-year change: 2023 about +55%, 2024 +84% (close 115,127), 2025 +51.2% (174,054). 2026 to date: PSX 176,885.38 on Nov 30 vs 174,054.
// 2022 was not in the sources I read.
const gdp: (number | null)[] = [null, -0.2, 2.62, 3.11, 3.65];
const kse: (number | null)[] = [null, 55, 84, 51.2, ((176885.38 - 174054) / 174054) * 100];

// From the Annual Report 2025 (PKR thousand): note 24 (export running finance), note 25 (collateral for provisional release of imported raw
// materials), note 18 (imported plant and machinery under charge), note 14 (foreign-currency bank account), note 42 (related parties).
const trade = [
  { name: "Export running finance, loan against export sales (PKR m)", a: 169.325, b: 46.174, note: "SBP FE-25 scheme; shows export sales exist, but their value is not disclosed" },
  { name: "Collateral for provisional release of imported raw materials (PKR m)", a: 352.586, b: 224.742, note: "Court-held guarantee, a rough marker of import volumes" },
  { name: "Imported plant and machinery under charge (PKR m)", a: 668.774, b: null as number | null, note: "Security over imported machinery; 2024 not stated" },
  { name: "Foreign-currency bank account (PKR m)", a: 610.017, b: 475.5, note: "Current account held in foreign currency" },
  { name: "Sale of goods to associated companies (PKR m)", a: 2114.942, b: 3666.949, note: "Related-party sales; the report does not say if they are cross-border" },
  { name: "Purchase of goods and services from associated companies (PKR m)", a: 316.304, b: 126.395, note: "Related-party purchases; may include imports, not specified" },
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
        <h3 className="font-[family-name:var(--font-display)] text-xl text-slate-900">Pakistan economy and the market, for comparison</h3>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm tabular-nums">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className={`${th} text-left`}>Growth, %</th>
                {[...years.map((y) => y.label), "2026"].map((y) => (
                  <th key={y} className={`${th} text-right`}>{y}{y === "2026" ? " (to date)" : ""}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                { name: "Pakistan real GDP (fiscal year to June)", v: gdp },
                { name: "KSE-100 index (calendar year)", v: kse },
                { name: "FCEPL sales", v: [...growthRows[0].g, 10.1] },
                { name: "FCEPL EPS", v: [...growthRows[2].g, 208.8] },
              ].map((r) => (
                <tr key={r.name} className="hover:bg-emerald-50/40">
                  <td className="px-4 py-3 font-medium text-slate-900">{r.name}</td>
                  {r.v.map((v, i) => (
                    <td key={i} className={`px-4 py-3 text-right font-medium ${tone(v)}`}>{v === null ? "n/a" : `${sign(v)}%`}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          GDP is by fiscal year (July to June), shown under the calendar year it ends in, so it does not line up exactly with FCEPL&apos;s December year. FY2026 GDP is the
          provisional 3.65%. The 2026 KSE-100 figure is the index at 176,885 (PSX, Nov 30) against the 2025 close of 174,054; FCEPL 2026 is the nine months to September. 2022 is
          n/a because I did not find it in the sources. Sources:{" "}
          <a className="text-emerald-700 underline" href="https://www.pbs.gov.pk/national-accounts-committee-nac-meeting/" target="_blank" rel="noopener noreferrer">PBS National Accounts Committee</a>,{" "}
          <a className="text-emerald-700 underline" href="https://www.dawn.com/news/2000067" target="_blank" rel="noopener noreferrer">Dawn (GDP)</a>,{" "}
          <a className="text-emerald-700 underline" href="https://dawn.com/news/1882380/stock-market-ends-2024-with-historic-84pc-gain" target="_blank" rel="noopener noreferrer">Dawn (KSE-100, 2024)</a>,{" "}
          <a className="text-emerald-700 underline" href="https://mettisglobal.news/KSE100-caps-a-stellar-2025-57567" target="_blank" rel="noopener noreferrer">Mettis Global (KSE-100, 2025)</a>.
        </p>
      </div>

      <div>
        <h3 className="font-[family-name:var(--font-display)] text-xl text-slate-900">Exports and imports: what the Annual Report 2025 shows</h3>
        <p className="mt-1 text-sm text-slate-500">
          The report does not state export sales or the value of imports. These are the related figures it does give.
        </p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm tabular-nums">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className={`${th} text-left`}>Item</th>
                <th className={`${th} text-right`}>2025</th>
                <th className={`${th} text-right`}>2024</th>
                <th className={`${th} text-right`}>Change</th>
                <th className={`${th} text-left`}>What it tells us</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {trade.map((r) => {
                const ch = r.b ? ((r.a - r.b) / r.b) * 100 : null;
                return (
                  <tr key={r.name} className="align-top hover:bg-emerald-50/40">
                    <td className="px-4 py-3 font-medium text-slate-900">{r.name}</td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900">{fmt(r.a, 1)}</td>
                    <td className="px-4 py-3 text-right text-slate-600">{r.b === null ? "n/a" : fmt(r.b, 1)}</td>
                    <td className={`px-4 py-3 text-right font-medium ${tone(ch)}`}>{ch === null ? "n/a" : `${sign(ch)}%`}</td>
                    <td className="px-4 py-3 text-slate-600">{r.note}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Also from the report: foreign purchases are made against on-sight letters of credit with payment on delivery. The company imports plant and machinery and certain raw
          materials, creating US dollar liabilities, and a 5% move in the rupee against the dollar would have had an immaterial effect on 2025 profit. Segment note 43 gives no
          geographic split of sales.
        </p>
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
