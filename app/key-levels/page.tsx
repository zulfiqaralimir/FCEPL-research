// app/key-levels/page.tsx
import Image from "next/image";
import { getQuote, fmt } from "@/lib/psx";
import { analyse, cycles, getHistory, type Leg } from "@/lib/history";
import { PageHero, Stat } from "@/components/TimeSeries";

export const revalidate = 3600; // price, volume and levels refresh hourly

type Row = { price: number; label: string; note: string; major: boolean };

// Fallback only, used when Yahoo Finance cannot be reached: levels read by hand from the daily chart saved on Nov 30, 2026.
const staticLevels: Row[] = [
  { price: 162.25, label: "Recent high", note: "Nov 30 high and the top of the chart. A daily close above it confirms the breakout.", major: true },
  { price: 157.5, label: "September swing high", note: "Old resistance, now being retested.", major: true },
  { price: 151, label: "Late-November base", note: "Consolidation just under the Nov 30 open (150 to 152).", major: false },
  { price: 146.5, label: "Mid-November high", note: "Broken in the November rally.", major: false },
  { price: 141, label: "Oct to Nov range top", note: "Top of the October to November range.", major: false },
  { price: 138, label: "Rising trendline", note: "Trendline from the March low, Nov 30 value.", major: true },
  { price: 132.5, label: "Sep to Oct range floor", note: "Floor of the September to October range.", major: false },
  { price: 125, label: "October low", note: "Touched the trendline and bounced.", major: true },
  { price: 117, label: "May high", note: "The August breakout above this started the main leg up.", major: false },
  { price: 99.5, label: "July low", note: "Base of the June to July consolidation.", major: true },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const todayIso = () => new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 10); // Pakistan date
const iso = (d: string) => (d === "today" ? todayIso() : d);
const nice = (d: string) => {
  const [y, mo, da] = iso(d).split("-").map(Number);
  return `${da} ${MONTHS[mo - 1]} ${y}`;
};
const calDays = (a: string, b: string) => Math.round((Date.parse(iso(b)) - Date.parse(iso(a))) / 86_400_000);
const took = (d: number) => (d >= 60 ? `${d} days (${(d / 30.4).toFixed(1)} months)` : d >= 14 ? `${d} days (${(d / 7).toFixed(1)} weeks)` : `${d} days`);

const addDays = (d: string, n: number) => new Date(Date.parse(iso(d)) + n * 86_400_000).toISOString().slice(0, 10);
const quantile = (a: number[], q: number) => {
  const x = [...a].sort((u, v) => u - v);
  if (!x.length) return 0;
  const k = (x.length - 1) * q;
  const f = Math.floor(k);
  return x[f] + (x[Math.min(x.length - 1, f + 1)] - x[f]) * (k - f);
};

const LO = 55;
const HI = 168;
const pos = (p: number) => ((HI - p) / (HI - LO)) * 100; // % from top
const m = (v: number) => `${(v / 1_000_000).toFixed(2)}M`;

export default async function KeyLevelsPage() {
  const [q, bars] = await Promise.all([getQuote(), getHistory()]);
  const a = bars ? analyse(bars) : null;

  let levels: Row[] = staticLevels;
  if (a) {
    const rows: Row[] = a.levels.map((l) => {
      if (l.kind === "high") return { price: l.price, label: "52-week high (daily)", note: `Highest high in the data, ${l.lastDate}.`, major: true };
      if (l.kind === "low") return { price: l.price, label: "52-week low", note: `Lowest low in the data, ${l.lastDate}.`, major: true };
      if (l.kind === "sma50") return { price: l.price, label: "50-day average", note: "Average close of the last 50 sessions. Often acts as a trend floor.", major: true };
      return { price: l.price, label: `Swing level, tested ${l.touches} times`, note: `Price reversed here ${l.touches} times; last on ${l.lastDate}.`, major: l.touches >= 3 };
    });
    // Yahoo's daily bars stop at the previous close, so add today's live high from PSX when it is a new high
    if (q.high52 > a.high52 + 0.01) {
      const prev = rows.find((r) => r.label.startsWith("52-week high"));
      if (prev) {
        prev.label = "Previous high";
        prev.major = true;
      }
      rows.push({ price: q.high52, label: "New high today (PSX)", note: "Today's high. A daily close above it confirms the breakout.", major: true });
    }
    levels = rows.sort((x, y) => y.price - x.price);
  }

  // Price cycles: each swing from low to high (rise) and high to low (fall), at least 10% each
  let legs: Leg[] = [];
  if (bars) {
    const c = cycles(bars, 0.1);
    legs = c.legs.map((l) => ({ ...l }));
    const last = legs[legs.length - 1];
    // today's live high from PSX extends the swing in progress when it is a new high
    if (last && last.dir === "rise" && q.high52 > last.to) {
      last.to = q.high52;
      last.toDate = "today";
      last.diff = last.to - last.from;
      last.pct = (last.diff / last.from) * 100;
    }
  }
  const rises = legs.filter((l) => l.dir === "rise");
  const falls = legs.filter((l) => l.dir === "fall");
  const avg = (a: Leg[]) => (a.length ? a.reduce((x, l) => x + l.pct, 0) / a.length : 0);

  // Expected next swings, from the statistics of the completed cycles above (not a forecast)
  type Scenario = { name: string; kind: "low" | "high"; price: [number, number]; date: [string, string] | null; timing?: string; basis: string };
  const scenarios: Scenario[] = [];
  const doneRises = rises.filter((l) => !l.ongoing);
  const doneFalls = falls.filter((l) => !l.ongoing);
  const cd = (l: Leg) => calDays(l.fromDate, l.toDate);
  if (legs.length > 3 && doneRises.length >= 3 && doneFalls.length >= 3) {
    const rp = doneRises.map((l) => l.pct);
    const fp = doneFalls.map((l) => -l.pct); // positive fall sizes
    const rd = doneRises.map(cd);
    const fd = doneFalls.map(cd);
    const cur = legs[legs.length - 1];
    if (cur.dir === "rise") {
      const hi = cur.to;
      const hiDate = cur.toDate;
      const lowA = hi * (1 - quantile(fp, 0.75) / 100);
      const lowB = hi * (1 - quantile(fp, 0.5) / 100);
      scenarios.push({
        name: "Next low (pullback)",
        kind: "low",
        price: [lowA, lowB],
        date: [addDays(hiDate, Math.round(quantile(fd, 0.25))), addDays(hiDate, Math.round(quantile(fd, 0.75)))],
        basis: `Past falls: median ${quantile(fp, 0.5).toFixed(1)}%, deeper quarter ${quantile(fp, 0.75).toFixed(1)}%; they took ${Math.round(quantile(fd, 0.25))} to ${Math.round(quantile(fd, 0.75))} calendar days. Applied to the high of ${fmt(hi)}.`,
      });
      const lowMid = (lowA + lowB) / 2;
      const lowMidDate = addDays(hiDate, Math.round(quantile(fd, 0.5)));
      scenarios.push({
        name: "Next high after that (rebound)",
        kind: "high",
        price: [lowMid * (1 + quantile(rp, 0.25) / 100), lowMid * (1 + quantile(rp, 0.5) / 100)],
        date: [addDays(lowMidDate, Math.round(quantile(rd, 0.25))), addDays(lowMidDate, Math.round(quantile(rd, 0.75)))],
        basis: `Past rises: quarter-low ${quantile(rp, 0.25).toFixed(1)}%, median ${quantile(rp, 0.5).toFixed(1)}%; they took ${Math.round(quantile(rd, 0.25))} to ${Math.round(quantile(rd, 0.75))} calendar days. Applied from the middle of the pullback zone.`,
      });
      const strong = doneRises.filter((l) => l.pct >= 50).length;
      scenarios.push({
        name: "If the current rise keeps going (strong-trend case)",
        kind: "high",
        price: [cur.from * (1 + quantile(rp, 0.75) / 100), cur.from * (1 + Math.max(...rp) / 100)],
        date: iso(addDays(cur.fromDate, Math.max(...rd))) > todayIso() ? [addDays(cur.fromDate, Math.round(quantile(rd, 0.75))), addDays(cur.fromDate, Math.max(...rd))] : null,
        timing: `No date estimate: this rise is already ${calDays(cur.fromDate, "today")} calendar days old, as long as the longest past rise (${Math.max(...rd)} days).`,
        basis: `Measured from this rise's low of ${fmt(cur.from)}: the biggest past rises were ${quantile(rp, 0.75).toFixed(0)}% to ${Math.max(...rp).toFixed(0)}% (${strong} of ${doneRises.length} rises passed 50%). The current rise is already +${cur.pct.toFixed(1)}%.`,
      });
    } else {
      const lo = cur.to;
      scenarios.push({
        name: "Next high (rebound)",
        kind: "high",
        price: [lo * (1 + quantile(rp, 0.25) / 100), lo * (1 + quantile(rp, 0.5) / 100)],
        date: [addDays(cur.toDate, Math.round(quantile(rd, 0.25))), addDays(cur.toDate, Math.round(quantile(rd, 0.75)))],
        basis: `Past rises: quarter-low ${quantile(rp, 0.25).toFixed(1)}%, median ${quantile(rp, 0.5).toFixed(1)}%, applied to the low of ${fmt(lo)}.`,
      });
    }
  }

  const dist = (p: number) => ((p - q.price) / q.price) * 100;
  const above = levels.filter((l) => l.price > q.price).length;
  const volMultiple = a ? q.volume / a.avgVol20 : null;

  return (
    <div>
      <PageHero
        eyebrow="Price analysis · Key levels"
        title="Support and resistance"
        intro={
          a
            ? `Worked out from ${a.bars} daily bars (${a.from} to ${a.to}, Yahoo Finance) and today's live PSX price. Refreshes hourly.`
            : "Levels read from the FCEPL daily chart. The price marker is live from PSX and refreshes hourly."
        }
      >
        <Stat label="Market price" value={`PKR ${fmt(q.price)}`} sub={`PSX · ${q.asOf}`} />
        <Stat
          label="Volume today"
          value={fmt(q.volume, 0)}
          sub={volMultiple ? `${volMultiple.toFixed(1)}x the 20-day average (${m(a!.avgVol20)})` : "Shares traded today"}
          tone={volMultiple && volMultiple > 1.5 ? "up" : undefined}
        />
        <Stat label="Levels above / below price" value={`${above} / ${levels.length - above}`} sub="Resistance / support" />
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

        {a && (
          <div className="grid gap-8 lg:grid-cols-2">
            <section>
              <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">High-volume price zones</h2>
              <p className="mt-1 text-sm text-slate-500">Where most shares changed hands over the year. Heavy zones tend to act as support or resistance.</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {a.zones.map((z, i) => (
                  <div key={z.from} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-xs uppercase tracking-wider text-slate-500">{i === 0 ? "Heaviest" : `No. ${i + 1}`}</p>
                    <p className="mt-2 font-[family-name:var(--font-display)] text-2xl tabular-nums text-slate-900">
                      {z.from.toFixed(0)} to {z.to.toFixed(0)}
                    </p>
                    <p className="mt-1 text-sm text-emerald-700">{z.share.toFixed(1)}% of the year&apos;s volume</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Breakout days</h2>
              <p className="mt-1 text-sm text-slate-500">Close above the previous 20-day high on more than 1.5x the 20-day average volume.</p>
              <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full text-sm tabular-nums">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3 text-left">Date</th>
                      <th className="px-4 py-3 text-right">Close</th>
                      <th className="px-4 py-3 text-right">Prior 20-day high</th>
                      <th className="px-4 py-3 text-right">Volume</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {a.breakouts.map((b) => (
                      <tr key={b.date} className="hover:bg-emerald-50/40">
                        <td className="px-4 py-3 font-medium text-slate-900">{b.date}</td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-900">{fmt(b.close)}</td>
                        <td className="px-4 py-3 text-right text-slate-600">{fmt(b.priorHigh)}</td>
                        <td className="px-4 py-3 text-right text-emerald-700">{b.volMultiple.toFixed(1)}x ({m(b.volume)})</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {legs.length > 0 && (
          <section>
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Price cycles: low to high</h2>
            <p className="mt-1 text-sm text-slate-500">
              Each swing of 10% or more, from the low to the high of the rise and from the high back to the low of the fall. Time taken is in calendar days; trading days are shown underneath.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-wider text-slate-500">Average rise</p>
                <p className="mt-2 font-[family-name:var(--font-display)] text-2xl text-emerald-700">+{avg(rises).toFixed(1)}%</p>
                <p className="text-sm text-slate-500">{rises.length} rises</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-wider text-slate-500">Average fall</p>
                <p className="mt-2 font-[family-name:var(--font-display)] text-2xl text-rose-600">{avg(falls).toFixed(1)}%</p>
                <p className="text-sm text-slate-500">{falls.length} falls</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-wider text-slate-500">Biggest rise</p>
                <p className="mt-2 font-[family-name:var(--font-display)] text-2xl text-emerald-700">
                  +{Math.max(...rises.map((l) => l.pct)).toFixed(1)}%
                </p>
                <p className="text-sm text-slate-500">PKR {fmt(Math.max(...rises.map((l) => l.diff)))}</p>
              </div>
            </div>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-sm tabular-nums">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3 text-left">Move</th>
                    <th className="px-4 py-3 text-left">Starts at (price and date)</th>
                    <th className="px-4 py-3 text-left">Ends at (price and date)</th>
                    <th className="px-4 py-3 text-right">Difference (PKR)</th>
                    <th className="px-4 py-3 text-right">Change</th>
                    <th className="px-4 py-3 text-right">Time taken</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {legs.map((l) => (
                    <tr key={l.fromDate} className="hover:bg-emerald-50/40">
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${l.dir === "rise" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                          {l.dir === "rise" ? "Rise" : "Fall"}
                          {l.ongoing ? " (in progress)" : ""}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        <span className="font-semibold text-slate-900">{fmt(l.from)}</span> {l.dir === "rise" ? "bottom" : "high"} · {nice(l.fromDate)}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        <span className="font-semibold text-slate-900">{fmt(l.to)}</span> {l.dir === "rise" ? "high" : "bottom"} · {nice(l.toDate)}
                      </td>
                      <td className={`px-4 py-3 text-right font-semibold ${l.diff > 0 ? "text-emerald-700" : "text-rose-600"}`}>
                        {l.diff > 0 ? "+" : ""}{fmt(l.diff)}
                      </td>
                      <td className={`px-4 py-3 text-right ${l.diff > 0 ? "text-emerald-700" : "text-rose-600"}`}>
                        {l.pct > 0 ? "+" : ""}{l.pct.toFixed(1)}%
                      </td>
                      <td className="px-4 py-3 text-right text-slate-600">{took(calDays(l.fromDate, l.toDate))}<span className="block text-xs text-slate-400">{l.days} trading days</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {scenarios.length > 0 && (
          <section>
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Expected next low and high, with timing</h2>
            <p className="mt-1 text-sm text-slate-500">
              A statistical estimate from this stock&apos;s own past cycles. It is not a forecast: it uses a single year with {rises.length} rises and {falls.length} falls, and price can break the pattern.
            </p>
            <div className="mt-5 grid gap-4 lg:grid-cols-3">
              {scenarios.map((sc) => {
                const inZone = levels.filter((l) => l.price >= Math.min(...sc.price) * 0.99 && l.price <= Math.max(...sc.price) * 1.01);
                return (
                  <div key={sc.name} className={`rounded-2xl border p-6 shadow-sm ${sc.kind === "low" ? "border-rose-200 bg-rose-50" : "border-emerald-200 bg-emerald-50"}`}>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{sc.name}</p>
                    <p className="mt-3 font-[family-name:var(--font-display)] text-3xl tabular-nums text-slate-900">
                      {fmt(Math.min(...sc.price))} to {fmt(Math.max(...sc.price))}
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {sc.date ? `${nice(sc.date[0])} to ${nice(sc.date[1])}` : sc.timing}
                    </p>
                    <p className="mt-3 text-sm text-slate-600">{sc.basis}</p>
                    {inZone.length > 0 && (
                      <p className="mt-3 text-xs text-slate-500">
                        Levels in this zone: {inZone.map((l) => fmt(l.price)).join(", ")}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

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
              A daily close above {fmt(Math.max(q.high52, a?.high52 ?? 0))}, ideally on volume well above the 20-day average. Above that there is no earlier resistance in the data.
            </p>
          </div>
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
            <h3 className="font-[family-name:var(--font-display)] text-lg text-slate-900">What would signal caution</h3>
            <p className="mt-2 text-sm text-slate-700">
              A close back below the nearest support under the price would make today a failed breakout. Watch the levels below the NOW marker, starting with the closest.
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-500">
          Technical observations from price and volume data, not investment advice. Levels are swing highs and lows clustered within 1.5% of each other (a pivot is the
          highest high or lowest low of 5 bars either side), plus the 52-week extremes and the 50-day average. Daily history comes from Yahoo Finance
          (FCEPL.KA), which is unofficial and stops at the previous close; the price and today&apos;s volume are live from PSX
          {!a && ". Yahoo was unreachable, so the hand-read levels are shown"}
          {!q.live && " (PSX unreachable, showing last saved snapshot)"}.
        </p>
      </div>
    </div>
  );
}
