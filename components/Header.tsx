"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BarsIcon, BuildingIcon, GlobeIcon, GridIcon, NewsIcon, TrendIcon } from "./Icons";

type Item = { href: string; label: string; Icon: typeof GridIcon; children?: { href: string; label: string; external?: boolean }[] };

const items: Item[] = [
  { href: "/", label: "Home", Icon: GridIcon },
  {
    href: "/company",
    label: "Company",
    Icon: BuildingIcon,
    children: [
      { href: "/company", label: "Profile" },
      { href: "/brands", label: "Brands" },
      { href: "/shareholding", label: "Shareholding" },
    ],
  },
  {
    href: "/stock",
    label: "Stock",
    Icon: TrendIcon,
    children: [
      { href: "/stock", label: "Overview" },
      { href: "/key-financials", label: "Key Financials" },
      { href: "/eps-time-series", label: "EPS Time Series" },
      { href: "/sales-time-series", label: "Sales Time Series" },
      { href: "/returns", label: "Returns vs Market" },
      { href: "/payouts", label: "Payouts" },
    ],
  },
  {
    href: "/price-analysis",
    label: "Price Analysis",
    Icon: TrendIcon,
    children: [
      { href: "/price-analysis", label: "Overview" },
      { href: "/key-levels", label: "Key Levels" },
    ],
  },
  { href: "/financials", label: "Financials", Icon: BarsIcon },
  { href: "/news", label: "News", Icon: NewsIcon },
  {
    href: "/impacts/mergers-acquisitions",
    label: "Impacts",
    Icon: GlobeIcon,
    children: [{ href: "/impacts/mergers-acquisitions", label: "Mergers & Acquisitions in Pakistan" }],
  },
  { href: "/dashboard", label: "Dashboard", Icon: GridIcon },
];

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Link href="/" className="flex items-center" aria-label="FrieslandCampina Engro Pakistan Limited - Home">
          <span className="block">
            <Image src="/logo.png" alt="FrieslandCampina Engro Pakistan Limited" width={412} height={219} className="h-14 w-auto md:h-16" priority />
          </span>
        </Link>

        <nav className="hidden md:block" aria-label="Main">
          <ul className="flex items-center gap-1">
            {items.map(({ href, label, Icon, children }) => {
              const active = path === href || (children?.some((c) => c.href === path) ?? false);
              const cls = `flex items-center gap-2 rounded-full px-4 py-2 text-sm transition ${
                active ? "bg-emerald-400/10 text-emerald-300" : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`;
              return (
                <li key={label} className="group relative">
                  <Link href={href} className={cls}>
                    <Icon className="h-4 w-4" />
                    {label}
                    {children && (
                      <span aria-hidden className="text-[10px] opacity-70 transition group-hover:rotate-180">
                        ▾
                      </span>
                    )}
                  </Link>
                  {children && (
                    <ul className="invisible absolute left-0 top-full z-50 min-w-52 translate-y-1 rounded-xl border border-white/10 bg-slate-950/95 p-2 opacity-0 shadow-2xl backdrop-blur-xl transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                      {children.map((c) => (
                        <li key={c.href}>
                          {c.external ? (
                            <a
                              href={c.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block rounded-lg px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
                            >
                              {c.label}
                            </a>
                          ) : (
                            <Link
                              href={c.href}
                              className={`block rounded-lg px-4 py-2.5 text-sm transition ${
                                path === c.href ? "bg-emerald-400/10 text-emerald-300" : "text-slate-300 hover:bg-white/5 hover:text-white"
                              }`}
                            >
                              {c.label}
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 text-white md:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span className="relative block h-3.5 w-5">
            <span className={`absolute left-0 h-0.5 w-5 bg-current transition-all ${open ? "top-1.5 rotate-45" : "top-0"}`} />
            <span className={`absolute left-0 top-1.5 h-0.5 w-5 bg-current transition-opacity ${open ? "opacity-0" : ""}`} />
            <span className={`absolute left-0 h-0.5 w-5 bg-current transition-all ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
          </span>
        </button>
      </div>

      {open && (
        <nav className="border-t border-white/10 px-6 pb-4 md:hidden" aria-label="Mobile">
          <div className="mt-4 inline-block">
            <Image src="/logo.png" alt="FrieslandCampina Engro Pakistan Limited" width={412} height={219} className="h-12 w-auto" />
          </div>
          <ul className="mt-3 space-y-1">
            {items.map(({ href, label, Icon, children }) => (
              <li key={label}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 ${
                    path === href ? "bg-emerald-400/10 text-emerald-300" : "text-slate-300"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {label}
                </Link>
                {children && (
                  <ul className="ml-8 border-l border-white/10 pl-3">
                    {children
                      .filter((c) => c.href !== href)
                      .map((c) => (
                        <li key={c.href}>
                          {c.external ? (
                            <a
                              href={c.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block rounded-lg px-3 py-2 text-sm text-slate-400"
                            >
                              {c.label}
                            </a>
                          ) : (
                            <Link
                              href={c.href}
                              onClick={() => setOpen(false)}
                              className={`block rounded-lg px-3 py-2 text-sm ${path === c.href ? "text-emerald-300" : "text-slate-400"}`}
                            >
                              {c.label}
                            </Link>
                          )}
                        </li>
                      ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
