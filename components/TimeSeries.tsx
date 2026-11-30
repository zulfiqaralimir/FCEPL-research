import type { ReactNode } from "react";

export type Point = { label: string; value: number };

// Line chart (inline SVG, no dependencies). Points are expected oldest to newest.
export function LineChart({ points, format, color = "#10b981" }: { points: Point[]; format: (n: number) => string; color?: string }) {
  const W = 640;
  const H = 280;
  const pad = { l: 24, r: 24, t: 36, b: 36 };
  const max = Math.max(...points.map((p) => p.value)) * 1.2;
  const x = (i: number) => pad.l + (points.length === 1 ? (W - pad.l - pad.r) / 2 : (i * (W - pad.l - pad.r)) / (points.length - 1));
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(p.value)}`).join(" ");
  const area = `${path} L${x(points.length - 1)},${H - pad.b} L${x(0)},${H - pad.b} Z`;
  const id = `g-${color.replace("#", "")}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Time series line chart">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map((t) => (
        <line key={t} x1={pad.l} x2={W - pad.r} y1={y(max * t)} y2={y(max * t)} stroke="#e2e8f0" strokeDasharray="4 4" />
      ))}
      <path d={area} fill={`url(#${id})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <g key={p.label}>
          <circle cx={x(i)} cy={y(p.value)} r="5" fill="#fff" stroke={color} strokeWidth="3" />
          <text x={x(i)} y={y(p.value) - 14} textAnchor="middle" className="fill-slate-800 text-[13px] font-semibold">
            {format(p.value)}
          </text>
          <text x={x(i)} y={H - 10} textAnchor="middle" className="fill-slate-500 text-[12px]">
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function BarChart({ points, format, barClass }: { points: Point[]; format: (n: number) => string; barClass: string }) {
  const max = Math.max(...points.map((p) => p.value));
  return (
    <div className="flex h-56 items-end gap-4">
      {points.map((p) => (
        <div key={p.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
          <span className="text-sm font-semibold tabular-nums text-slate-800">{format(p.value)}</span>
          <div className={`w-full rounded-t-lg ${barClass}`} style={{ height: `${(p.value / max) * 75}%` }} />
          <span className="text-xs text-slate-500">{p.label}</span>
        </div>
      ))}
    </div>
  );
}

export function Stat({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: "up" | "down" }) {
  const t = tone === "up" ? "text-emerald-300" : tone === "down" ? "text-rose-300" : "text-slate-400";
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className="mt-3 font-[family-name:var(--font-display)] text-4xl text-white">{value}</p>
      {sub && <p className={`mt-1 text-sm ${t}`}>{sub}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: string; children?: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden bg-slate-950 text-white">
      <div className="hero-grid absolute inset-0 -z-10" />
      <div className="float-slow absolute -top-24 right-1/4 -z-10 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl" />
      <div className="mx-auto max-w-6xl px-6 py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">{eyebrow}</p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl tracking-tight md:text-6xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-slate-400">{intro}</p>
        {children && <div className="mt-10 grid gap-4 md:grid-cols-3">{children}</div>}
      </div>
    </section>
  );
}

export const Card = ({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <h2 className="font-[family-name:var(--font-display)] text-xl text-slate-900">{title}</h2>
    {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
    <div className="mt-5">{children}</div>
  </div>
);

export const pctChange = (now: number, prev: number) => ((now - prev) / Math.abs(prev)) * 100;
export const signed = (n: number, d = 1) => `${n > 0 ? "+" : ""}${n.toFixed(d)}%`;
export const tone = (n: number) => (n > 0 ? "text-emerald-600" : n < 0 ? "text-rose-600" : "text-blue-600");
