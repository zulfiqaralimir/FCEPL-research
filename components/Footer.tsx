import Link from "next/link";

const explore = [
  { href: "/", label: "Home" },
  { href: "/company", label: "Company" },
  { href: "/stock", label: "Stock" },
  { href: "/financials", label: "Financials" },
  { href: "/news", label: "News" },
  { href: "/dashboard", label: "Dashboard" },
];

const coverage = ["Price & volume", "Income statement", "Balance sheet", "Announcements"];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-24 overflow-hidden bg-slate-950 text-slate-300">
      {/* glowing accent line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />
      {/* soft background glows */}
      <div className="pointer-events-none absolute -top-32 left-1/4 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 right-1/4 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-12">
        {/* Brand */}
        <div className="md:col-span-5">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-sky-500 font-[family-name:var(--font-display)] text-lg font-bold text-slate-950 shadow-lg shadow-emerald-500/20">
              F
            </span>
            <span className="font-[family-name:var(--font-display)] text-2xl tracking-tight text-white">
              FCEPL <span className="text-emerald-400">Research</span>
            </span>
          </div>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-slate-400">
            An independent research desk on FrieslandCampina Engro Pakistan
            Limited: price action, financial statements and company news, in
            one place.
          </p>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-1 text-xs tracking-wide text-emerald-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Personal research project
          </span>
        </div>

        {/* Explore */}
        <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Explore
          </h3>
          <ul className="mt-5 space-y-3">
            {explore.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="group inline-flex items-center gap-2 text-[15px] text-slate-300 transition hover:text-white"
                >
                  <span className="h-px w-3 bg-slate-600 transition-all group-hover:w-6 group-hover:bg-emerald-400" />
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Coverage */}
        <div className="md:col-span-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Coverage
          </h3>
          <ul className="mt-5 flex flex-wrap gap-2">
            {coverage.map((c) => (
              <li
                key={c}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-300 backdrop-blur transition hover:border-emerald-400/40 hover:text-white"
              >
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-6 text-xs text-slate-500 md:flex-row md:items-center md:justify-between">
          <p>© {year} FCEPL Research. All rights reserved.</p>
          <p className="max-w-xl md:text-right">
            For information only. Nothing here is investment advice. Verify
            figures against official filings before acting on them.
          </p>
        </div>
      </div>
    </footer>
  );
}
