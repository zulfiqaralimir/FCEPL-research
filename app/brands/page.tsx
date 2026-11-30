// app/brands/page.tsx
import Image from "next/image";
import MilkReveal from "@/components/MilkReveal";

// Brand facts come from the Directors' Report in the Q3 2026 filing (company overview and segment review).
const brands = [
  {
    name: "Olper's",
    tag: "Dairy-based products",
    text: "The flagship UHT milk brand, launched with Engro Foods in 2005. The range also includes Olper's Cream and Flavored Milk, which kept growing in 2026.",
    stat: "Dairy segment: PKR 76.1B in 9M 2026 (+9%)",
  },
  {
    name: "Omore",
    tag: "Frozen desserts",
    text: "The frozen dessert brand, introduced in 2009. 2026 launches included Berry-Up, Starlit, Mocha Crunch Cone and Praline, plus Bricks renovations.",
    stat: "Frozen desserts: PKR 12.2B in 9M 2026 (+18.3%)",
  },
  {
    name: "Tarang",
    tag: "Tea whitener",
    text: "Entered the tea-whitening category in 2007.",
    stat: "Part of the dairy-based products segment",
  },
];

export default function BrandsPage() {
  return (
    <div>
      <section className="relative isolate overflow-hidden bg-slate-950 text-white">
        <div className="hero-grid absolute inset-0 -z-10" />
        <div className="float-slow absolute -top-24 left-1/4 -z-10 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">Company · Brands</p>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl tracking-tight md:text-6xl">
              Brands Pakistan grows up with
            </h1>
            <p className="mt-4 max-w-xl text-slate-400">
              From UHT milk to frozen desserts, the products behind FrieslandCampina Engro Pakistan Limited.
            </p>
            <a
              href="https://www.frieslandcampina.com/pk/brands/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-block rounded-full bg-gradient-to-r from-emerald-400 to-sky-500 px-7 py-3 font-medium text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:scale-105"
            >
              Official brands page ↗
            </a>
            <a
              href="/milk-in-motion"
              className="ml-3 mt-8 inline-block rounded-full border border-white/20 px-7 py-3 font-medium text-white transition hover:border-emerald-400/60 hover:bg-white/5"
            >
              Milk in Motion (3D)
            </a>
          </div>
          <MilkReveal />
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-6 md:grid-cols-3">
          {brands.map((b) => (
            <div
              key={b.name}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:border-emerald-400 hover:shadow-xl"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 to-sky-500" />
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">{b.tag}</span>
              <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl text-slate-900">{b.name}</h2>
              <p className="mt-3 text-slate-600">{b.text}</p>
              <p className="mt-4 text-sm font-medium text-emerald-700">{b.stat}</p>
            </div>
          ))}
        </div>
        <div className="mt-12 overflow-hidden rounded-2xl border border-slate-200 shadow-xl">
          <Image
            src="/brands.webp"
            alt="The FrieslandCampina Engro range: Olper's milk, cream and tea creamer, Omore Kulfa, Tarang and more"
            width={746}
            height={486}
            className="kenburns h-auto w-full"
          />
        </div>
        <p className="mt-8 text-sm text-slate-500">
          Source: Directors&apos; Report, 3rd Quarterly Report 2026. Product photo: FrieslandCampina Pakistan.
        </p>
      </div>
    </div>
  );
}
