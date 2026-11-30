"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BarsIcon, BuildingIcon, GridIcon, NewsIcon, TrendIcon } from "./Icons";

const items = [
  { href: "/", label: "Home", Icon: GridIcon },
  { href: "/company", label: "Company", Icon: BuildingIcon },
  { href: "/stock", label: "Stock", Icon: TrendIcon },
  { href: "/price-analysis", label: "Price Analysis", Icon: TrendIcon },
  { href: "/financials", label: "Financials", Icon: BarsIcon },
  { href: "/news", label: "News", Icon: NewsIcon },
  { href: "/dashboard", label: "Dashboard", Icon: GridIcon },
];

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Link href="/" className="flex items-center" aria-label="FrieslandCampina Engro Pakistan Limited - Home">
          <span className="rounded-lg bg-white px-3 py-1.5 shadow-sm">
            <Image src="/logo.png" alt="FrieslandCampina Engro Pakistan Limited" width={412} height={219} className="h-9 w-auto" priority />
          </span>
        </Link>

        <nav className="hidden md:block" aria-label="Main">
          <ul className="flex items-center gap-1">
            {items.map(({ href, label, Icon }) => {
              const active = path === href;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm transition ${
                      active
                        ? "bg-emerald-400/10 text-emerald-300"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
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
          <div className="mt-4 inline-block rounded-lg bg-white px-3 py-1.5">
            <Image src="/logo.png" alt="FrieslandCampina Engro Pakistan Limited" width={412} height={219} className="h-8 w-auto" />
          </div>
          <ul className="mt-3 space-y-1">
            {items.map(({ href, label, Icon }) => (
              <li key={href}>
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
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
