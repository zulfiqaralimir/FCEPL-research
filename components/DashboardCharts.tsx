"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type DashboardData = {
  price: number;
  change: number;
  changePct: number;
  volume: number;
  low52: number;
  high52: number;
  asOf: string;
  live: boolean;
  annual: { label: string; sales: number; pat: number; eps: number }[]; // oldest to newest, PKR billion
  quarterly: { label: string; sales: number; pat: number; eps: number }[]; // oldest to newest
  margins: { label: string; gross: number; net: number }[]; // oldest to newest
  nine: { name: string; y26: number; y25: number }[]; // PKR billion
};

const C = { green: "#34ffb0", blue: "#38bdf8", slate: "#475569", rose: "#ff4d8d", grid: "#1e293b", axis: "#94a3b8" };
const DURATION = 1600;

/* ---------- small helpers ---------- */

// Fades and lifts a block in when it scrolls into view.
function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}
    >
      {shown ? children : <div className="h-72" />}
    </div>
  );
}

// Counts a number up from zero.
function CountUp({ to, decimals = 0, prefix = "", suffix = "" }: { to: number; decimals?: number; prefix?: string; suffix?: string }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setV(to);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 1400);
      setV(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return (
    <>
      {prefix}
      {v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </>
  );
}

function Panel({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <div className="hud rounded-xl bg-slate-900/70 p-6 backdrop-blur">
      <h2 className="game-font text-sm font-semibold uppercase tracking-[0.18em] text-emerald-300 neon">{title}</h2>
      {sub && <p className="mt-1 text-sm text-slate-400">{sub}</p>}
      <div className="mt-5 h-72">{children}</div>
    </div>
  );
}

const tip = {
  contentStyle: { background: "#050b18", borderRadius: 8, border: "1px solid rgba(52,255,176,.5)", boxShadow: "0 0 20px rgba(52,255,176,.25)", fontSize: 13, color: "#e2e8f0" },
  labelStyle: { color: "#34ffb0" },
  itemStyle: { color: "#e2e8f0" },
  cursor: { fill: "rgba(52,255,176,.08)" },
};
const axis = { stroke: C.axis, fontSize: 12, tickLine: false, axisLine: false } as const;

/* ---------- dashboard ---------- */

export default function DashboardCharts({ d }: { d: DashboardData }) {
  const dir = d.change > 0 ? "up" : d.change < 0 ? "down" : "flat";
  const priceColor = { up: "text-emerald-400", down: "text-rose-400", flat: "text-sky-400" }[dir];
  const pctInRange = Math.max(0, Math.min(100, ((d.price - d.low52) / (d.high52 - d.low52)) * 100));
  const latest = d.annual[d.annual.length - 1];

  return (
    <div className="bg-slate-950 text-white">
      {/* KPI band */}
      <section className="scanlines relative isolate overflow-hidden bg-slate-950 text-white">
        <div className="hero-grid absolute inset-0 -z-10" />
        <div className="float-slow absolute -top-24 left-1/4 -z-10 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="float-slow absolute bottom-0 right-1/4 -z-10 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl" style={{ animationDelay: "2s" }} />
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="game-font text-xs font-semibold uppercase tracking-[0.3em] text-emerald-300 neon">Player stats · FCEPL</p>
          <h1 className="game-font mt-3 text-4xl font-bold uppercase tracking-wide text-white neon md:text-6xl">Dashboard</h1>
          <p className="mt-3 text-slate-400">
            PSX data as of {d.asOf} · refreshes hourly{!d.live && " · last saved snapshot"}
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="hud rounded-xl bg-slate-900/70 p-6 backdrop-blur">
              <p className="game-font text-[11px] uppercase tracking-[0.22em] text-slate-400">Market price</p>
              <p className={`mt-3 game-font text-3xl font-bold tabular-nums neon ${priceColor}`}>
                <CountUp to={d.price} decimals={2} prefix="PKR " />
              </p>
              <p className={`mt-1 text-sm tabular-nums ${priceColor}`}>
                {dir === "up" ? "▲" : dir === "down" ? "▼" : "■"} {Math.abs(d.change).toFixed(2)} ({Math.abs(d.changePct).toFixed(2)}%)
              </p>
            </div>
            <div className="hud rounded-xl bg-slate-900/70 p-6 backdrop-blur">
              <p className="game-font text-[11px] uppercase tracking-[0.22em] text-slate-400">Volume</p>
              <p className="mt-3 game-font text-3xl font-bold tabular-nums neon">
                <CountUp to={d.volume} />
              </p>
              <p className="mt-1 text-sm text-slate-400">Shares traded today</p>
            </div>
            <div className="hud rounded-xl bg-slate-900/70 p-6 backdrop-blur">
              <p className="game-font text-[11px] uppercase tracking-[0.22em] text-slate-400">Net sales {latest.label}</p>
              <p className="mt-3 game-font text-3xl font-bold tabular-nums neon">
                <CountUp to={latest.sales} decimals={1} prefix="PKR " suffix="B" />
              </p>
              <p className="mt-1 text-sm text-slate-400">Latest full year</p>
            </div>
            <div className="hud rounded-xl bg-slate-900/70 p-6 backdrop-blur">
              <p className="game-font text-[11px] uppercase tracking-[0.22em] text-slate-400">EPS {latest.label}</p>
              <p className="mt-3 game-font text-3xl font-bold tabular-nums neon">
                <CountUp to={latest.eps} decimals={2} prefix="PKR " />
              </p>
              <p className="mt-1 text-sm text-slate-400">Earnings per share</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-6 px-6 py-14 lg:grid-cols-2">
        {/* 1. Sales and profit */}
        <Reveal>
          <Panel title="Sales and profit" sub="PKR billion. Bars: net sales (left). Line: profit after tax (right).">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={d.annual}>
                <CartesianGrid stroke={C.grid} strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="label" {...axis} />
                <YAxis yAxisId="l" {...axis} />
                <YAxis yAxisId="r" orientation="right" {...axis} />
                <Tooltip {...tip} formatter={(v: number) => `PKR ${v.toFixed(2)}B`} />
                <Legend wrapperStyle={{ color: "#cbd5e1", fontSize: 12 }} />
                <Bar yAxisId="l" dataKey="sales" name="Net sales" fill={C.green} radius={[8, 8, 0, 0]} animationDuration={DURATION} />
                <Line yAxisId="r" dataKey="pat" name="Profit after tax" stroke={C.blue} strokeWidth={3} dot={{ r: 5, strokeWidth: 3, fill: "#020617" }} animationDuration={DURATION} animationBegin={400} />
              </ComposedChart>
            </ResponsiveContainer>
          </Panel>
        </Reveal>

        {/* 2. Annual EPS */}
        <Reveal delay={100}>
          <Panel title="Annual EPS" sub="PKR per share">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={d.annual}>
                <defs>
                  <linearGradient id="epsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={C.green} stopOpacity={0.45} />
                    <stop offset="100%" stopColor={C.green} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={C.grid} strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="label" {...axis} />
                <YAxis {...axis} />
                <Tooltip {...tip} formatter={(v: number) => `PKR ${v.toFixed(2)}`} />
                <Area dataKey="eps" name="EPS" stroke={C.green} strokeWidth={3} fill="url(#epsFill)" dot={{ r: 5, strokeWidth: 3, fill: "#020617" }} animationDuration={DURATION} />
              </AreaChart>
            </ResponsiveContainer>
          </Panel>
        </Reveal>

        {/* 3. Quarterly EPS */}
        <Reveal>
          <Panel title="Quarterly EPS" sub="PKR per share, quarters reported by PSX">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={d.quarterly}>
                <CartesianGrid stroke={C.grid} strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="label" {...axis} />
                <YAxis {...axis} />
                <Tooltip {...tip} formatter={(v: number) => `PKR ${v.toFixed(2)}`} />
                <Bar dataKey="eps" name="EPS" radius={[8, 8, 0, 0]} animationDuration={DURATION}>
                  {d.quarterly.map((q, i) => (
                    <Cell key={q.label} fill={i === d.quarterly.length - 1 ? C.green : C.blue} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Panel>
        </Reveal>

        {/* 4. Nine months comparison */}
        <Reveal delay={100}>
          <Panel title="Nine months: 2026 vs 2025" sub="PKR billion, to September 30. Source: Q3 2026 report.">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={d.nine}>
                <CartesianGrid stroke={C.grid} strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="name" {...axis} />
                <YAxis {...axis} />
                <Tooltip {...tip} formatter={(v: number) => `PKR ${v.toFixed(2)}B`} />
                <Legend wrapperStyle={{ color: "#cbd5e1", fontSize: 12 }} />
                <Bar dataKey="y25" name="9M 2025" fill="#475569" radius={[8, 8, 0, 0]} animationDuration={DURATION} />
                <Bar dataKey="y26" name="9M 2026" fill={C.green} radius={[8, 8, 0, 0]} animationDuration={DURATION} animationBegin={300} />
              </BarChart>
            </ResponsiveContainer>
          </Panel>
        </Reveal>

        {/* 5. Margins */}
        <Reveal>
          <Panel title="Margins" sub="Percent of sales">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={d.margins}>
                <CartesianGrid stroke={C.grid} strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="label" {...axis} />
                <YAxis {...axis} unit="%" />
                <Tooltip {...tip} formatter={(v: number) => `${v.toFixed(2)}%`} />
                <Legend wrapperStyle={{ color: "#cbd5e1", fontSize: 12 }} />
                <Line dataKey="gross" name="Gross margin" stroke={C.green} strokeWidth={3} dot={{ r: 5, strokeWidth: 3, fill: "#020617" }} animationDuration={DURATION} />
                <Line dataKey="net" name="Net margin" stroke={C.blue} strokeWidth={3} dot={{ r: 5, strokeWidth: 3, fill: "#020617" }} animationDuration={DURATION} animationBegin={300} />
              </LineChart>
            </ResponsiveContainer>
          </Panel>
        </Reveal>

        {/* 6. Price position gauge */}
        <Reveal delay={100}>
          <Panel title="Price in 52-week range" sub={`PKR ${d.low52.toFixed(2)} (low) to ${d.high52.toFixed(2)} (high)`}>
            <div className="relative h-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart innerRadius="68%" outerRadius="95%" data={[{ name: "Range", v: pctInRange, fill: C.green }]} startAngle={210} endAngle={-30}>
                  <RadialBar dataKey="v" cornerRadius={20} background={{ fill: "#1e293b" }} animationDuration={DURATION} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                <div>
                  <p className="game-font text-4xl font-bold tabular-nums text-emerald-300 neon">
                    <CountUp to={pctInRange} decimals={0} suffix="%" />
                  </p>
                  <p className="text-sm text-slate-400">of the 52-week range</p>
                </div>
              </div>
            </div>
          </Panel>
        </Reveal>
      </div>

      <p className="mx-auto max-w-6xl px-6 pb-14 text-sm text-slate-400">
        Sources: PSX data portal (price, financials) and the Q3 2026 report. Charts animate on load and when scrolled into view.
      </p>
    </div>
  );
}
