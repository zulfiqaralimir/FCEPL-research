import Image from "next/image";
import { BarsIcon, BuildingIcon, ExternalIcon, FileIcon, GlobeIcon, NewsIcon } from "./Icons";

const sources = [
  {
    title: "PSX Data Portal: FCEPL",
    desc: "Live quote, company profile, announcements and financial reports straight from the Pakistan Stock Exchange.",
    href: "https://dps.psx.com.pk/company/FCEPL",
    Icon: GlobeIcon,
    logo: "/psx-logo.png",
    logoAlt: "Pakistan Stock Exchange Limited",
    logoClass: "h-16 w-auto",
  },
  {
    title: "FrieslandCampina Pakistan",
    desc: "The company's own website: brands, products, sustainability and corporate information.",
    href: "https://www.frieslandcampina.com/pk/",
    Icon: BuildingIcon,
    logo: "/logo.png",
    logoAlt: "FrieslandCampina Engro Pakistan Limited",
    logoClass: "h-14 w-auto",
  },
  {
    title: "TradingView: PSX-FCEPL",
    desc: "Interactive price charts, technical indicators and community ideas for FCEPL.",
    href: "https://www.tradingview.com/symbols/PSX-FCEPL/",
    Icon: BarsIcon,
    logo: "/tradingview-logo.png",
    logoAlt: "TradingView",
    logoClass: "h-8 w-auto",
  },
];

const size: Record<string, [number, number]> = {
  "/psx-logo.png": [435, 500],
  "/tradingview-logo.png": [1508, 199],
  "/logo.png": [412, 219],
};

export default function Sources() {
  return (
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex items-center gap-3 text-emerald-600">
          <FileIcon className="h-6 w-6" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em]">Valuable sources</span>
        </div>
        <h2 className="mt-3 font-[family-name:var(--font-display)] text-4xl tracking-tight text-slate-900">
          Where the numbers come from
        </h2>
        <p className="mt-3 max-w-2xl text-slate-600">
          Always cross-check figures against the primary source.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-2">
          {sources.map(({ title, desc, href, Icon, logo, logoAlt, logoClass }, i) => (
            <a
              key={href}
              style={{ animationDelay: `${i * 0.15}s` }}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="card-in group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:border-emerald-400 hover:shadow-xl"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 to-sky-500" />
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Icon className="h-7 w-7" />
                  </span>
                  <Image src={logo} alt={logoAlt} width={size[logo][0]} height={size[logo][1]} className={logoClass} />
                </div>
                <span className="text-slate-400 transition group-hover:text-emerald-500">
                  <ExternalIcon />
                </span>
              </div>
              <h3 className="mt-5 font-[family-name:var(--font-display)] text-xl text-slate-900">{title}</h3>
              <p className="mt-2 text-slate-600">{desc}</p>
              <p className="mt-4 truncate text-sm text-emerald-600">{href}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
