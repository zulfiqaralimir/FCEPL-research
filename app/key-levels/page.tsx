// app/key-levels/page.tsx
import Image from "next/image";
import { getQuote, fmt } from "@/lib/psx";
import { PageHero, Stat } from "@/components/TimeSeries";

export const revalidate = 3600; // live price refreshes hourly

// Levels read from the daily chart (1D, PSX:FCEPL) saved on Nov 30, 2026. Approximate, to a few rupees.
// They are static: update them when the chart changes.
const levels = [
  { price: 162.25, label: "Recent high", note: "Nov 30 high and the top of the chart. A daily close above it confirms the breakout.", major: true },
  { price: 157.5, label: "September swing high", note: "Old resistance, now being retested. Price closed right here on Nov 30.", major: true },
  { price: 151, label: "Late-November base", note: "Consolidation just under the Nov 30 open (150 to 152).", major: false },
  { price: 146.5, label: "Mid-November high", note: "Broken in the November rally (146 to 147).", major: false },
  { price: 141, label: "Oct to Nov range top", note: "Top of the October to November range (140 to 142).", major: false },
  { price: 138, label: "Rising trendline", note: "Your blue trendline from the March low near 64. It rises each day, so this is the Nov 30 value.", major: true },
  { price: 132.5, label: "Sep to Oct range floor", note: "Floor of the September to October range (130 to 135).", major: false },
  { price: 125, label: "October low", note: "The October low, which also touched the trendline and bounced (124 to 126).", major: true },
  { price: 117, label: "May high", note: "The August breakout above this level started the main leg up (116 to 118).", major: false },
  { price: 99.5, label: "July low", note: "Base of the June to July consolidation (99 to 100).", major: true },
];

const LO = 95;
const HI = 166;
const pos = (p: number) => ((HI - p) / (HI - LO)) * 100; // % from top

export default async function KeyLevelsPage() {
  const q = await getQuote();
  const dist = (p: number) => ((p - q.price) / q.price) * 100;
  const above = levels.filter((l) => l.price > q.price).length;

  return (
    <div>
      <PageHero
        eyebrow="Price analysis · Key levels"
        title="Support and resistance"
        intro="Levels read from the FCEPL daily chart. The price marker is live from PSX and refreshes hourly."
      >
        <Stat label="Market price" value={`PKR ${fmt(q.price)}`} sub={`PSX · ${q.asOf}`} />
        <Stat label="Levels above price" value={String(above)} sub="Resistance (acts as a ceiling)" />
        <Stat label="Levels below price" value={String(levels.length - above)} sub="Support (acts as a floor)" />
      </PageHero>

      <div className="mx-auto max-w-6xl space-y-12 px-6 py-14">
        <div className="grid gap-8 lg:grid-cols-5">
          {/* ladder */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="font-[family-name:var(--font-display)] text-xl text-slate-900">Level ladder</h2>
            <p className="mt-1 text-sm text-slate-500">PKR, top is higher.</p>
            <div className="relative mt-6 h-[34rem]">
              <div className="absolute inset-y-0 left-16 w-px bg-slate-200" />
              {levels.map((l) => {
                const resistance = l.price > q.price;
                return (
                  <div key={l.price} className="absolute left-0 right-0 flex items-center" style={{ top: `${pos(l.price)}%` }}>
                    <span className="w-14 text-right text-sm font-semibold tabular-nums text-slate-700">{fmt(l.price)}</span>
                    <span className={`ml-[9px] h-2.5 w-2.5 -translate-x-[5px] rounded-full ${resistance ? "bg-rose-500" : "bg-emerald-500"}`} />
                    <span className={`ml-3 truncate text-xs ${l.major ? "font-semibold text-slate-800" : "text-slate-500"}`}>{l.label}</span>
                  </div>
                );
              })}
              {/* live price */}
              <div className="absolute left-0 right-0 flex items-center" style={{ top: `${pos(q.price)}%` }}>
                <span className="w-14 text-right text-sm font-bold tabular-nums text-sky-600">{fmt(q.price)}</span>
                <span className="ml-[9px] h-3.5 w-3.5 -translate-x-[7px] animate-pulse rounded-full bg-sky-500 ring-4 ring-sky-200" />
                <span className="ml-2 h-px flex-1 bg-sky-400/70" />
                <span className="ml-2 rounded-full bg-sky-500 px-2 py-0.5 text-[11px] font-semibold text-white">NOW</span>
              </div>
            </div>
          </div>

          {/* table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-3">
            <table className="w-full text-sm tabular-nums">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left">Level (PKR)</th>
                  <th className="px-4 py-3 text-left">Role now</th>
                  <th className="px-4 py-3 text-right">From price</th>
                  <th className="px-4 py-3 text-left">What it is</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {levels.map((l) => {
                  const resistance = l.price > q.price;
                  const d = dist(l.price);
                  return (
                    <tr key={l.price} className="hover:bg-emerald-50/40">
                      <td className="px-4 py-3 font-semibold text-slate-900">{fmt(l.price)}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${resistance ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
                          {resistance ? "Resistance" : "Support"}
                        </span>
                      </td>
                      <td className={`px-4 py-3 text-right ${d > 0 ? "text-rose-600" : "text-emerald-600"}`}>{d > 0 ? "+" : ""}{d.toFixed(1)}%</td>
                      <td className="px-4 py-3 text-slate-600">
                        <span className={l.major ? "font-medium text-slate-800" : ""}>{l.label}.</span> {l.note}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">The chart</h2>
          <p className="mt-1 text-sm text-slate-500">FCEPL daily, PSX, saved Nov 30, 2026, with the blue trendline from the March low.</p>
          <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 shadow-xl">
            <Image src="/fcepl-chart-2026-11-30.png" alt="FCEPL daily price chart with an ascending trendline" width={1507} height={774} className="h-auto w-full" />
          </div>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
            <h3 className="font-[family-name:var(--font-display)] text-lg text-slate-900">What would confirm a breakout</h3>
            <p className="mt-2 text-sm text-slate-700">
              A daily close above 162.25, ideally on high volume. Above that there is no earlier resistance on this chart, so price is in discovery.
            </p>
          </div>
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
            <h3 className="font-[family-name:var(--font-display)] text-lg text-slate-900">What would signal caution</h3>
            <p className="mt-2 text-sm text-slate-700">
              A close back below 150 to 152 would make Nov 30 a failed breakout. The next supports are 146 to 147, then 140 to 142.
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-500">
          Technical observations from a chart, not investment advice. Levels are approximate and static (the trendline rises daily). Price is live from
          PSX{!q.live && " (PSX unreachable, showing last saved snapshot)"}.
        </p>
      </div>
    </div>
  );
}
