// app/payouts/page.tsx
import { PageHero, Stat } from "@/components/TimeSeries";
import { getDividends } from "@/lib/history";
import { getQuote, fmt } from "@/lib/psx";

export const revalidate = 3600; // dividend list refreshes hourly

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const nice = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return `${day} ${MONTHS[m - 1]} ${y}`;
};

// Extra facts for dividends we can tie to filings (keyed by ex-dividend year).
const known: Record<string, { fy: string; announced: string; closure: string }> = {
  "2026": { fy: "FY2025 (final)", announced: "Recommended by the Directors in the Annual Report 2025", closure: "Not read from a filing" },
  "2025": { fy: "FY2024 (final)", announced: "Feb 14, 2025", closure: "Apr 15 to 21, 2025" },
};

// Payout decisions announced to PSX. PSX loads its own payouts table with a script that blocks
// automated requests, so these rows are typed in from the filings. Add a row when a new payout is announced.
const payouts = [
  {
    announced: "Recommended for FY2025 (Annual Report 2025)",
    period: "Year ended 31/12/2025 (YR)",
    cash: "35% final, PKR 3.50 per share",
    bonus: "Nil",
    closure: "See PSX payouts page",
    source: "Directors' Report, Annual Report 2025",
    pdf: undefined,
  },
  {
    announced: "October 23, 2026",
    period: "Nine months to 30/09/2026 (Q3)",
    cash: "Nil",
    bonus: "Nil",
    closure: "n/a",
    source: "Board meeting, Q3 2026 results",
    pdf: "https://dps.psx.com.pk/download/document/286794.pdf",
  },
  {
    announced: "February 14, 2025",
    period: "Year ended 31/12/2024 (YR)",
    cash: "28% final (F) (D)",
    bonus: "Nil",
    closure: "15/04/2025 – 21/04/2025",
    source: "Financial results for the year ended 2024",
    pdf: undefined,
  },
];

export default async function PayoutsPage() {
  const [divs, q] = await Promise.all([getDividends(), getQuote()]);
  const yearAgo = new Date(Date.now() - 365 * 86_400_000).toISOString().slice(0, 10);
  const ttm = (divs ?? []).filter((d) => d.date >= yearAgo).reduce((a, d) => a + d.amount, 0);
  return (
    <div>
      <PageHero
        eyebrow="Stock · Payouts"
        title="Dividends and bonus shares"
        intro="Payout decisions announced by FrieslandCampina Engro Pakistan Limited. Percentages are on the Rs. 10 face value."
      >
        <Stat label="Latest decision" value="Nil" sub="Oct 23, 2026, no cash dividend, no bonus" />
        <Stat label="Latest cash dividend" value="35%" sub="PKR 3.50 per share, FY2025 (Directors recommended)" tone="up" />
        <Stat label="Previous" value="28%" sub="PKR 2.80 per share, FY2024 (calculated)" />
      </PageHero>

      <div className="mx-auto max-w-6xl space-y-8 px-6 py-14">
        {divs && (
          <section>
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Cash dividends paid, with dates</h2>
            <p className="mt-1 text-sm text-slate-500">
              Ex-dividend dates and amounts per share from Yahoo Finance, newest first. Trailing 12-month dividend: PKR {fmt(ttm)} per share, a yield of{" "}
              {((ttm / q.price) * 100).toFixed(2)}% at PKR {fmt(q.price)}.
            </p>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-sm tabular-nums">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3 text-left">Ex-dividend date</th>
                    <th className="px-4 py-3 text-right">Per share (PKR)</th>
                    <th className="px-4 py-3 text-right">% of Rs. 10 face value</th>
                    <th className="px-4 py-3 text-left">For the year</th>
                    <th className="px-4 py-3 text-left">Announced</th>
                    <th className="px-4 py-3 text-left">Book closure</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {divs.map((d) => {
                    const k = known[d.date.slice(0, 4)];
                    return (
                      <tr key={d.date} className="hover:bg-emerald-50/40">
                        <td className="px-4 py-3 font-medium text-slate-900">{nice(d.date)}</td>
                        <td className="px-4 py-3 text-right font-semibold text-emerald-700">{d.amount.toFixed(2)}</td>
                        <td className="px-4 py-3 text-right text-slate-700">{(d.amount * 10).toFixed(0)}%</td>
                        <td className="px-4 py-3 text-slate-700">{k?.fy ?? "Not matched to a filing"}</td>
                        <td className="px-4 py-3 text-slate-600">{k?.announced ?? "-"}</td>
                        <td className="px-4 py-3 text-slate-600">{k?.closure ?? "-"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              No cash dividend appears between April 2018 and April 2025 in this data. Percent of face value assumes the Rs. 10 face value. The
              older rows are as reported by Yahoo; check PSX for their book closure dates.
            </p>
          </section>
        )}

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Announced</th>
                <th className="px-5 py-3 text-left">Financial results for</th>
                <th className="px-5 py-3 text-left">Cash dividend</th>
                <th className="px-5 py-3 text-left">Bonus / right shares</th>
                <th className="px-5 py-3 text-left">Book closure</th>
                <th className="px-5 py-3 text-left">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payouts.map((p) => (
                <tr key={p.announced} className="hover:bg-emerald-50/40">
                  <td className="px-5 py-4 font-medium text-slate-900">{p.announced}</td>
                  <td className="px-5 py-4 text-slate-700">{p.period}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${p.cash === "Nil" ? "bg-slate-100 text-slate-600" : "bg-emerald-100 text-emerald-700"}`}>
                      {p.cash}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-700">{p.bonus}</td>
                  <td className="px-5 py-4 text-slate-700">{p.closure}</td>
                  <td className="px-5 py-4 text-slate-600">
                    {p.pdf ? (
                      <a className="text-emerald-700 underline" href={p.pdf} target="_blank" rel="noopener noreferrer">
                        {p.source}
                      </a>
                    ) : (
                      p.source
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-sm text-slate-500">
          This list is not complete. The full payout history, including book closure dates, is on the{" "}
          <a className="text-emerald-700 underline" href="https://dps.psx.com.pk/company/FCEPL#payouts" target="_blank" rel="noopener noreferrer">
            PSX company page (Payouts tab)
          </a>
          . PSX does not allow its payouts table to be read automatically, so rows here are added by hand from filings.
          Per-share amounts assume the Rs. 10 face value (share capital PKR 7.67B).
        </p>
      </div>
    </div>
  );
}
