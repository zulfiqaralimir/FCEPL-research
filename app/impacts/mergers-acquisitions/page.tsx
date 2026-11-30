// app/impacts/mergers-acquisitions/page.tsx
import { PageHero, Stat } from "@/components/TimeSeries";

// Deals cleared by the Competition Commission of Pakistan (CCP), as reported by the press. Dates are the report dates;
// confirm against the CCP website before relying on them.
const deals = [
  {
    date: "Sep 2025",
    deal: "Milcobel merges into Zuivelcoöperatie FrieslandCampina U.A.",
    sector: "Dairy",
    note: "CCP defined the market as milk powder in Pakistan. FCEPL's ultimate parent is the merged cooperative, so this is the deal closest to the company.",
    url: "https://propakistani.pk/2025/09/10/ccp-approves-merger-of-european-milk-companies-working-in-pakistan/",
    src: "ProPakistani",
  },
  {
    date: "May 2026",
    deal: "Nishat Group consortium acquires a shareholding in Rafhan Maize Products",
    sector: "Food ingredients",
    note: "Phase I review: no substantial lessening of competition found. Completion still subject to customary conditions.",
    url: "https://profit.pakistantoday.com.pk/2026/05/04/ccp-approves-nishat-consortiums-rafhan-maize-share-acquisition",
    src: "Profit",
  },
  {
    date: "Jun 2026",
    deal: "Kemyion (UAE) acquires BASF Pakistan",
    sector: "Chemicals",
    note: "Cleared by the CCP.",
    url: "https://profit.pakistantoday.com.pk/2026/06/23/ccp-clears-uae-firms-acquisition-of-basf-pakistan",
    src: "Profit",
  },
  {
    date: "Jul 2026",
    deal: "Lotte Group global restructuring (Lotte Kolson, Lotte Akhtar Beverages)",
    sector: "Food and beverages",
    note: "An internal change of ownership within the group; no competition concerns found.",
    url: "https://profit.pakistantoday.com.pk/2026/07/13/ccp-clears-lotte-groups-global-restructuring-involving-pakistan-operations",
    src: "Profit",
  },
  {
    date: "Date not confirmed",
    deal: "Fauji Foods acquires the Fauji Cereals business",
    sector: "Packaged food",
    note: "Approved by the CCP.",
    url: "https://mettisglobal.news/ccp-approves-fauji-foods-acquisition-of-fauji-cereals-business",
    src: "Mettis Global",
  },
];

const timeline = [
  { year: "2005", text: "Engro Foods is launched with its first plant in Sukkur and the Olper's UHT milk brand." },
  { year: "2016", text: "Strategic partnership with Royal FrieslandCampina of the Netherlands, giving access to its dairy expertise, technology and R&D." },
  { year: "Today", text: "FrieslandCampina Pakistan Holdings B.V. holds 51.00% and Engro Corporation 39.93% (Dec 31, 2025)." },
];

const events2026 = [
  { date: "Sep 21, 2026", text: "Resignation of the Chief Executive Officer and a director." },
  { date: "Sep 22, 2026", text: "Appointment of a new Chief Executive Officer." },
  { date: "Oct 2, 2026", text: "Resignation and appointment of the Chief Financial Officer." },
  { date: "Oct 15, 2026", text: "Appointment and joining date of the Chief Executive Officer." },
  { date: "Nov 23, 2026", text: "The CEO, Mr. Usman Zaheer Ahmed, is appointed an Executive Director." },
];

export default function MergersAcquisitionsPage() {
  return (
    <div>
      <PageHero
        eyebrow="Impacts · Mergers and acquisitions"
        title="Mergers and acquisitions in Pakistan"
        intro="How deals are reviewed and regulated in Pakistan, what has been cleared recently in food and dairy, and what it means for FCEPL shareholders."
      >
        <Stat label="Held by two shareholders" value="90.93%" sub="FrieslandCampina 51.00% + Engro 39.93%" />
        <Stat label="Public offer trigger" value="30%" sub="Takeover rules (Securities Act, 2015)" />
        <Stat label="Related-party fees 2025" value="PKR 2.2B" sub="Technical assistance and royalty" />
      </PageHero>

      <div className="mx-auto max-w-6xl space-y-14 px-6 py-14">
        {/* FCEPL's own story */}
        <section>
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">FCEPL&apos;s own ownership story</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {timeline.map((t) => (
              <div key={t.year} className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 to-sky-500" />
                <p className="font-[family-name:var(--font-display)] text-3xl text-emerald-700">{t.year}</p>
                <p className="mt-2 text-sm text-slate-600">{t.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">Sources: Q3 2026 report (company overview) and Annual Report 2025 (pattern of shareholding).</p>
        </section>

        {/* recent deals */}
        <section>
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Recent deals cleared by the CCP</h2>
          <p className="mt-1 text-sm text-slate-500">
            Food, dairy and related sectors. Under the Competition Act, mergers above the thresholds need CCP clearance before closing.
          </p>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left">Reported</th>
                  <th className="px-4 py-3 text-left">Deal</th>
                  <th className="px-4 py-3 text-left">Sector</th>
                  <th className="px-4 py-3 text-left">What the CCP found</th>
                  <th className="px-4 py-3 text-left">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {deals.map((d) => (
                  <tr key={d.deal} className="align-top hover:bg-emerald-50/40">
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">{d.date}</td>
                    <td className="px-4 py-3 text-slate-800">{d.deal}</td>
                    <td className="px-4 py-3 text-slate-600">{d.sector}</td>
                    <td className="px-4 py-3 text-slate-600">{d.note}</td>
                    <td className="px-4 py-3">
                      <a href={d.url} target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">
                        {d.src}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            From press reports found in a web search; this is not a complete list of 2026 deals. Some report dates looked inconsistent, so check the CCP website for exact
            clearance dates. The CCP has also warned against closing deals before approval.
          </p>
        </section>

        {/* rules */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-[family-name:var(--font-display)] text-xl text-slate-900">Takeover rules for listed companies</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                A buyer whose purchase takes them above <strong>30%</strong> of a listed company&apos;s voting shares, or gives control, must make a public offer to the other shareholders.
              </li>
              <li>Acquiring more than <strong>10%</strong> triggers disclosure of the shareholding.</li>
              <li>The detail sits in the SECP&apos;s Takeover Regulations 2017, amended in 2022 and 2024.</li>
            </ul>
            <p className="mt-3 text-xs text-slate-500">
              Sources:{" "}
              <a className="text-emerald-700 underline" href="https://www.secp.gov.pk/document/listed-companies-substantial-acquisition-of-voting-shares-takeovers-regulations-2017" target="_blank" rel="noopener noreferrer">
                SECP, Takeover Regulations 2017
              </a>
              . I did not read the regulation text itself; confirm the exact thresholds there.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-[family-name:var(--font-display)] text-xl text-slate-900">Competition review</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>The Competition Commission of Pakistan reviews mergers and acquisitions for harm to competition.</li>
              <li>Most food and dairy deals above are cleared in a Phase I review, with no substantial lessening of competition found.</li>
              <li>The CCP defines the market for each deal (for the FrieslandCampina merger, milk powder in Pakistan).</li>
            </ul>
          </div>
        </section>

        {/* impact */}
        <section>
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">What it means for FCEPL shareholders</h2>
          <p className="mt-1 text-sm text-slate-500">A reading of the facts above. These are things to watch, not predictions.</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {[
              {
                t: "Very concentrated ownership",
                b: "Two holders own 90.93%. The public, funds and others own about 9%, so any change at the top has an outsized effect, and trading in the shares is thin.",
              },
              {
                t: "A deal at the parent level reaches FCEPL",
                b: "The 2025 Milcobel merger happened above FCEPL, in the Dutch cooperative that sits at the top of its ownership chain. Global deals can change who FCEPL's ultimate owner is without any change to the Pakistani share register.",
              },
              {
                t: "Money flows to the group",
                b: "In 2025 FCEPL paid PKR 2.2 billion in technical assistance and royalty fees to associated companies, plus dividends of PKR 1.09 billion to the holding company and PKR 0.86 billion to Engro (Annual Report 2025, note 42). Changes in group structure can change these arrangements.",
              },
              {
                t: "Public offer rules protect minorities",
                b: "If a buyer crosses the 30% limit, or takes control, other shareholders must be offered the chance to sell. FCEPL's two big holders are already above that line, so a change of control would be the event to watch.",
              },
            ].map((c) => (
              <div key={c.t} className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
                <h3 className="font-[family-name:var(--font-display)] text-lg text-slate-900">{c.t}</h3>
                <p className="mt-2 text-sm text-slate-700">{c.b}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 2026 management changes */}
        <section>
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Corporate changes at FCEPL in 2026</h2>
          <p className="mt-1 text-sm text-slate-500">From the company&apos;s PSX announcements. These are leadership changes, not mergers.</p>
          <ul className="mt-5 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm">
            {events2026.map((e) => (
              <li key={e.date} className="flex gap-4 px-5 py-3 text-sm">
                <span className="w-28 shrink-0 font-medium text-slate-900">{e.date}</span>
                <span className="text-slate-600">{e.text}</span>
              </li>
            ))}
          </ul>
        </section>

        <p className="text-sm text-slate-500">
          For information only. Not investment advice. Check PSX company announcements and SECP and CCP notices for the latest on any deal.
        </p>
      </div>
    </div>
  );
}
