// app/shareholding/page.tsx
import { PageHero, Stat } from "@/components/TimeSeries";

// Source: Annual Report 2025, Pattern of Shareholding as at December 31, 2025 (pages 69 to 71).
const TOTAL_SHARES = 766_596_075;
const TOTAL_HOLDERS = 8_534;

const categories = [
  { name: "FrieslandCampina Pakistan Holdings B.V.", detail: "Holding company, Netherlands", holders: 1, shares: 390_963_999, pct: 51.0, color: "#10b981" },
  { name: "Engro Corporation Limited", detail: "Associated company", holders: 1, shares: 306_075_947, pct: 39.93, color: "#0ea5e9" },
  { name: "General public (individuals)", detail: "Local and foreign", holders: 8_387, shares: 44_806_123, pct: 5.84, color: "#f59e0b" },
  { name: "Others", detail: "Other institutions and companies", holders: 123, shares: 12_349_002, pct: 1.61, color: "#a78bfa" },
  { name: "Banks and financial institutions", detail: "Banks, DFIs, NBFIs", holders: 3, shares: 6_205_561, pct: 0.81, color: "#f43f5e" },
  { name: "Modarabas and mutual funds", detail: "Eight funds", holders: 8, shares: 4_454_840, pct: 0.58, color: "#14b8a6" },
  { name: "Insurance companies", detail: "", holders: 6, shares: 1_740_000, pct: 0.23, color: "#64748b" },
  { name: "Directors, CEO, spouses and minor children", detail: "Four directors hold 603 shares in total", holders: 5, shares: 603, pct: 0.0, color: "#cbd5e1" },
];

const bands = [
  { range: "1 to 500", holders: 4_613, shares: 1_432_669 },
  { range: "501 to 5,000", holders: 2_943, shares: 5_534_195 },
  { range: "5,001 to 50,000", holders: 827, shares: 13_089_484 },
  { range: "50,001 to 500,000", holders: 134, shares: 17_718_459 },
  { range: "500,001 to 10 million", holders: 14, shares: 21_734_608 },
  { range: "Above 10 million", holders: 3, shares: 707_086_660 },
];

const funds = [
  { name: "Al Meezan Mutual Fund", shares: 1_583_500 },
  { name: "Meezan Islamic Fund", shares: 850_000 },
  { name: "Meezan Tahaffuz Pension Fund, Equity Sub Fund", shares: 822_500 },
  { name: "HBL Equity Fund", shares: 722_940 },
  { name: "Golden Arrow Stock Fund", shares: 230_000 },
  { name: "UBL Asset Allocation Fund", shares: 131_000 },
  { name: "AKD Islamic Stock Fund", shares: 60_000 },
  { name: "NIT Equity Market Opportunity Fund", shares: 54_900 },
];

const n = (v: number) => v.toLocaleString("en-US");
const donut = categories.filter((c) => c.pct > 0);

export default function ShareholdingPage() {
  let start = 0;
  return (
    <div>
      <PageHero
        eyebrow="Company · Shareholding"
        title="Who owns FCEPL"
        intro="Pattern of shareholding as at December 31, 2025, from the Annual Report 2025."
      >
        <Stat label="FrieslandCampina Pakistan Holdings B.V." value="51.00%" sub="390,963,999 shares, holding company" />
        <Stat label="Engro Corporation Limited" value="39.93%" sub="306,075,947 shares" />
        <Stat label="Public, funds and others" value="9.07%" sub={`${n(TOTAL_HOLDERS - 2)} other shareholders`} />
      </PageHero>

      <div className="mx-auto max-w-6xl space-y-12 px-6 py-14">
        <div className="grid items-center gap-10 lg:grid-cols-5">
          {/* animated donut */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <svg viewBox="0 0 200 200" className="mx-auto h-72 w-72 -rotate-90">
              <circle cx="100" cy="100" r="70" fill="none" stroke="#f1f5f9" strokeWidth="26" />
              {donut.map((c) => {
                const el = (
                  <circle
                    key={c.name}
                    cx="100"
                    cy="100"
                    r="70"
                    fill="none"
                    stroke={c.color}
                    strokeWidth="26"
                    pathLength={100}
                    strokeDasharray={`${c.pct} ${100 - c.pct}`}
                    strokeDashoffset={-start}
                    className="donut-seg"
                    style={{ animationDelay: `${start * 0.012}s` }}
                  />
                );
                start += c.pct;
                return el;
              })}
            </svg>
            <p className="-mt-44 mb-32 text-center">
              <span className="block font-[family-name:var(--font-display)] text-3xl text-slate-900">{n(TOTAL_SHARES)}</span>
              <span className="text-sm text-slate-500">shares · {n(TOTAL_HOLDERS)} holders</span>
            </p>
          </div>

          {/* category table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-3">
            <table className="w-full text-sm tabular-nums">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left">Shareholder</th>
                  <th className="px-4 py-3 text-right">Holders</th>
                  <th className="px-4 py-3 text-right">Shares</th>
                  <th className="px-4 py-3 text-right">Holding</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categories.map((c) => (
                  <tr key={c.name} className="hover:bg-emerald-50/40">
                    <td className="px-4 py-3">
                      <span className="mr-2 inline-block h-3 w-3 rounded-sm align-middle" style={{ background: c.color }} />
                      <span className="font-medium text-slate-900">{c.name}</span>
                      {c.detail && <span className="block pl-5 text-xs text-slate-500">{c.detail}</span>}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600">{n(c.holders)}</td>
                    <td className="px-4 py-3 text-right text-slate-600">{n(c.shares)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900">{c.pct.toFixed(2)}%</td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-semibold">
                  <td className="px-4 py-3 text-slate-900">Total</td>
                  <td className="px-4 py-3 text-right">{n(TOTAL_HOLDERS)}</td>
                  <td className="px-4 py-3 text-right">{n(TOTAL_SHARES)}</td>
                  <td className="px-4 py-3 text-right">100.00%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">By size of holding</h2>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-sm tabular-nums">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3 text-left">Shares held</th>
                    <th className="px-4 py-3 text-right">Holders</th>
                    <th className="px-4 py-3 text-right">Shares</th>
                    <th className="px-4 py-3 text-right">Of total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bands.map((b) => (
                    <tr key={b.range} className="hover:bg-emerald-50/40">
                      <td className="px-4 py-3 font-medium text-slate-900">{b.range}</td>
                      <td className="px-4 py-3 text-right text-slate-600">{n(b.holders)}</td>
                      <td className="px-4 py-3 text-right text-slate-600">{n(b.shares)}</td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-900">{((b.shares / TOTAL_SHARES) * 100).toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-slate-500">Bands are my grouping of the report&apos;s detailed holding table. Totals match the report.</p>
          </div>

          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Mutual funds holding FCEPL</h2>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-sm tabular-nums">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3 text-left">Fund</th>
                    <th className="px-4 py-3 text-right">Shares</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {funds.map((f) => (
                    <tr key={f.name} className="hover:bg-emerald-50/40">
                      <td className="px-4 py-3 text-slate-800">{f.name}</td>
                      <td className="px-4 py-3 text-right text-slate-600">{n(f.shares)}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 font-semibold">
                    <td className="px-4 py-3">Total</td>
                    <td className="px-4 py-3 text-right">4,454,840</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-500">
          Source: Annual Report 2025, Pattern of Shareholding and Categories of Shareholding as at December 31, 2025. The
          Directors&apos; Report states the same 51% and 39.93% for the two major shareholders. Executives hold 20,061 shares. No
          public sector companies hold shares. Figures change over time; check the latest filing on PSX.
        </p>
      </div>
    </div>
  );
}
