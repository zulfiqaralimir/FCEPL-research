// app/company/page.tsx
import { BuildingIcon, NewsIcon } from "@/components/Icons";

const people = [
  { name: "Usman Zaheer Ahmed", role: "Chief Executive Officer and Executive Director", note: "Appointed Executive Director with effect from November 23, 2026" },
  { name: "Abdul Samad Dawood", role: "Chairperson", note: "" },
  { name: "Saniya Saeed Khan", role: "Company Secretary", note: "" },
];

const board = [
  "Abdul Samad Dawood (Chairman)",
  "Kashan Hasan (CEO & Managing Director, per the Q3 2026 report)",
  "Ali Ahmed Khan",
  "Ehsan Ali Malik",
  "Zouhair Abdul Khaliq",
  "Suzanne Van Noppen",
  "Robert ter Borg",
];

const details = [
  { label: "Former name", value: "Engro Foods Limited" },
  { label: "Address", value: "5th Floor, The Harbor Front Building, HC-3, Marine Drive, Block 4, Clifton, Karachi 75600, Pakistan" },
  { label: "Phone", value: "+92 21 3529-6000 (10 lines)" },
  { label: "Fax", value: "+92 21 3529-5961" },
  { label: "Shareholder email", value: "shareholders.pk@frieslandcampina.com" },
  { label: "Website", value: "www.frieslandcampina.com.pk", href: "https://www.frieslandcampina.com.pk" },
  { label: "Registrar", value: "FAMCO Share Registration Services (Pvt) Limited, 8-F, Next to Hotel Faran, Nursery, Block-6, P.E.C.H.S., Shahrah-e-Faisal, Karachi" },
  { label: "Auditor", value: "EY Ford Rhodes, Chartered Accountants" },
  { label: "Fiscal year end", value: "December" },
];

export default function CompanyPage() {
  return (
    <div>
      <section className="relative isolate overflow-hidden bg-slate-950 text-white">
        <div className="hero-grid absolute inset-0 -z-10" />
        <div className="float-slow absolute -top-24 left-1/4 -z-10 h-80 w-80 rounded-full bg-sky-500/20 blur-3xl" />
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
            <BuildingIcon className="h-4 w-4" /> Company profile
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl tracking-tight md:text-6xl">
            FrieslandCampina Engro Pakistan Limited
          </h1>
          <p className="mt-4 text-slate-400">Dairy and frozen desserts · Pakistan Stock Exchange: FCEPL</p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-6 py-14">
        {/* Latest corporate update (source: PSX announcement, 23 Nov 2026) */}
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">
            <NewsIcon className="h-4 w-4" /> Latest corporate update · Nov 23, 2026
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl text-slate-900">Appointment of Executive Director</h2>
          <p className="mt-2 max-w-3xl text-slate-700">
            The Board of Directors has appointed Mr. Usman Zaheer Ahmed, Chief Executive Officer of the Company, as an
            Executive Director with effect from November 23, 2026.
          </p>
          <a
            href="https://dps.psx.com.pk/download/document/289769.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-sm font-medium text-emerald-700 underline"
          >
            Read the notice to PSX (PDF)
          </a>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Business description</h2>
          <div className="mt-4 max-w-4xl space-y-4 leading-relaxed text-slate-700">
            <p>
              FrieslandCampina Engro Pakistan Limited is a public listed company incorporated in Pakistan, under the repealed
              Companies Ordinance, 1984 (now the Companies Act 2017). The Company is a subsidiary of FrieslandCampina Pakistan
              Holdings B.V. (the Holding Company) which is a subsidiary of Zuivelcoöperatie FrieslandCampina UA (the Ultimate
              Parent Company).
            </p>
            <p>
              The principal activity of the Company is to manufacture, process and sell dairy-based products and frozen
              desserts. The Company also owns and operates a dairy farm.
            </p>
          </div>
        </section>

        <section className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Key people</h2>
            <ul className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm">
              {people.map((p) => (
                <li key={p.name} className="px-5 py-4">
                  <p className="font-medium text-slate-900">{p.name}</p>
                  <p className="text-sm text-slate-600">{p.role}</p>
                  {p.note && <p className="mt-1 text-xs text-emerald-700">{p.note}</p>}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Board of Directors</h2>
            <p className="mt-1 text-sm text-slate-500">As listed in the 3rd Quarterly Report 2026 (Sep 30, 2026). The Nov 23, 2026 notice names Usman Zaheer Ahmed as CEO.</p>
            <ul className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm">
              {board.map((b) => (
                <li key={b} className="px-5 py-3 text-sm text-slate-800">{b}</li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Corporate details</h2>
            <dl className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm">
              {details.map((d) => (
                <div key={d.label} className="grid grid-cols-3 gap-4 px-5 py-3 text-sm">
                  <dt className="font-medium text-slate-500">{d.label}</dt>
                  <dd className="col-span-2 text-slate-800">
                    {d.href ? (
                      <a href={d.href} target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">{d.value}</a>
                    ) : (
                      d.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>
    </div>
  );
}
