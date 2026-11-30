import Link from "next/link";
import { TrendIcon, BarsIcon, NewsIcon } from "./Icons";
import { getQuote, fmt } from "@/lib/psx";
import { getBeta } from "@/lib/history";

export default async function Hero() {
  const [q, b] = await Promise.all([getQuote(), getBeta()]);
  const dir = q.change > 0 ? "up" : q.change < 0 ? "down" : "flat";
  const color = { up: "text-emerald-400", down: "text-rose-400", flat: "text-sky-400" }[dir];
  const pill = {
    up: "bg-emerald-400/15 text-emerald-300",
    down: "bg-rose-400/15 text-rose-300",
    flat: "bg-sky-400/15 text-sky-300",
  }[dir];
  const arrow = { up: "▲", down: "▼", flat: "■" }[dir];
  const sign = { up: "+", down: "-", flat: "" }[dir];
  return (
    <section className="relative isolate overflow-hidden bg-slate-950 text-white">
      <div className="hero-grid absolute inset-0 -z-10" />
      <div className="float-slow absolute -top-24 left-1/3 -z-10 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
      <div className="float-slow absolute bottom-0 right-1/4 -z-10 h-80 w-80 rounded-full bg-sky-500/20 blur-3xl" style={{ animationDelay: "2s" }} />

      <div className="mx-auto max-w-6xl px-6 py-28 text-center md:py-36">
        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-emerald-300">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          Pakistan Stock Exchange · FCEPL
        </span>

        <h1 className="mt-8 font-[family-name:var(--font-display)] text-5xl leading-[1.05] tracking-tight md:text-7xl">
          Know{" "}
          <span className="bg-gradient-to-r from-emerald-300 to-sky-400 bg-clip-text text-transparent">
            FrieslandCampina Engro
          </span>
          <br className="hidden md:block" /> before you invest.
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-400">
          Price action, financial statements and company announcements for
          FrieslandCampina Engro Pakistan Limited, gathered on one research desk.
        </p>

        <div className="mx-auto mt-10 inline-flex flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-2xl border border-white/10 bg-white/5 px-8 py-5 backdrop-blur">
          <div className="text-left">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Market price</p>
            <p className={`font-[family-name:var(--font-display)] text-4xl tabular-nums ${color}`}>
              PKR {fmt(q.price)}
            </p>
          </div>
          <span className={`rounded-full px-3 py-1 text-sm font-medium tabular-nums ${pill}`}>
            {arrow} {fmt(Math.abs(q.change))} ({sign}{fmt(Math.abs(q.changePct))}%)
          </span>
          <div className="text-left">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Volume</p>
            <p className="text-2xl tabular-nums text-white">{fmt(q.volume, 0)}</p>
          </div>
          <div className="text-left">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Beta (weekly)</p>
            <p className="text-2xl tabular-nums text-white">
              {fmt(b.beta1y)} <span className="text-sm text-slate-400">1Y</span> · {fmt(b.beta2y)} <span className="text-sm text-slate-400">2Y</span>
            </p>
          </div>
          <p className="w-full text-xs text-slate-500">
            PSX · as of {q.asOf} · beta vs a basket of 16 large PSX stocks (not the KSE-100) · refreshes hourly{!q.live && " · last saved snapshot"}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/dashboard" className="rounded-full bg-gradient-to-r from-emerald-400 to-sky-500 px-7 py-3 font-medium text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:scale-105">
            Open dashboard
          </Link>
          <Link href="/financials" className="rounded-full border border-white/15 px-7 py-3 text-slate-200 transition hover:border-emerald-400/50 hover:bg-white/5">
            View financials
          </Link>
        </div>

        <div className="mx-auto mt-16 grid max-w-3xl grid-cols-3 gap-4">
          {[
            { Icon: TrendIcon, t: "Stock", d: "Price & volume" },
            { Icon: BarsIcon, t: "Financials", d: "Statements" },
            { Icon: NewsIcon, t: "News", d: "Announcements" },
          ].map(({ Icon, t, d }) => (
            <div key={t} className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur transition hover:-translate-y-1 hover:border-emerald-400/40">
              <Icon className="mx-auto h-8 w-8 text-emerald-400" />
              <p className="mt-3 font-medium">{t}</p>
              <p className="text-sm text-slate-400">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
