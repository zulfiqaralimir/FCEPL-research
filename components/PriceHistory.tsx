"use client";

import { useEffect, useMemo, useState } from "react";
import type { Bar } from "@/lib/history";

const RANGES = [
  { label: "1M", days: 31 },
  { label: "3M", days: 92 },
  { label: "6M", days: 183 },
  { label: "1Y", days: 366 },
  { label: "3Y", days: 1096 },
  { label: "All", days: 0 },
];
const INTERVALS = [
  { key: "D", label: "Daily" },
  { key: "W", label: "Weekly" },
  { key: "M", label: "Monthly" },
] as const;
type Interval = (typeof INTERVALS)[number]["key"];

function groupKey(date: string, iv: Interval) {
  if (iv === "M") return date.slice(0, 7);
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); // Monday of that week
  return d.toISOString().slice(0, 10);
}

type BO = { m: number; c: number; p: number }; // volume multiple, breakout close, prior 20-day high
type Row = Bar & { bo?: BO }; // x = volume multiple when the bar (or a day inside it) is a breakout

// Breakout: daily close above the previous 20-day high on more than 1.5x the 20-day average volume
// (same rule as the Key Levels page). Returns date -> volume multiple.
function findBreakouts(bars: Bar[]): Map<string, BO> {
  const m = new Map<string, BO>();
  for (let i = 20; i < bars.length; i++) {
    const w = bars.slice(i - 20, i);
    const prior = Math.max(...w.map((b) => b.h));
    const avg = w.reduce((t, b) => t + b.v, 0) / 20;
    if (bars[i].c > prior && bars[i].v > 1.5 * avg) m.set(bars[i].date, { m: bars[i].v / avg, c: bars[i].c, p: prior });
  }
  return m;
}

function aggregate(bars: Row[], iv: Interval): Row[] {
  if (iv === "D") return bars;
  const out: Row[] = [];
  let key = "";
  for (const b of bars) {
    const k = groupKey(b.date, iv);
    const last = out[out.length - 1];
    if (k === key && last) {
      last.h = Math.max(last.h, b.h);
      last.l = Math.min(last.l, b.l);
      last.c = b.c;
      last.v += b.v;
      if (b.bo && (!last.bo || b.bo.m > last.bo.m)) last.bo = b.bo;
    } else {
      out.push({ ...b });
      key = k;
    }
  }
  return out;
}

const SMAS = [
  { key: "sma20", n: 20, color: "#2563eb" },
  { key: "sma50", n: 50, color: "#9333ea" },
  { key: "sma200", n: 200, color: "#0f172a" },
] as const;

function sma(c: number[], n: number): (number | null)[] {
  let sum = 0;
  return c.map((v, i) => {
    sum += v;
    if (i >= n) sum -= c[i - n];
    return i >= n - 1 ? sum / n : null;
  });
}

type Pt = { t: number; p: number }; // time (ms) and price, so drawings survive range and interval changes
type Shape = { k: "t" | "r"; a: Pt; b: Pt } | { k: "h"; p: number };
const TOOLS = [
  { key: "t", label: "Trend line", hint: "click two points" },
  { key: "h", label: "Horizontal line", hint: "click once" },
  { key: "r", label: "Rectangle", hint: "click two corners" },
] as const;
const STORE = "fcepl-chart-drawings";

const W = 1400, H = 460, PL = 52, PR = 12, PT = 12, PB = 28, VH = 60;

export default function PriceHistory({ bars }: { bars: Bar[] }) {
  const [days, setDays] = useState(183);
  const [iv, setIv] = useState<Interval>("D");
  const [hover, setHover] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [on, setOn] = useState({ sma20: false, sma50: true, sma200: false, vol: true, bo: true, line: false });
  const [my, setMy] = useState<number | null>(null); // crosshair y in chart units
  const [mx, setMx] = useState<number | null>(null);
  const [tool, setTool] = useState<"" | "t" | "h" | "r">("");
  const [pend, setPend] = useState<Pt | null>(null);
  const [shapes, setShapes] = useState<Shape[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try { setShapes(JSON.parse(localStorage.getItem(STORE) || "[]")); } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) localStorage.setItem(STORE, JSON.stringify(shapes)); }, [shapes, loaded]);
  const tog = (k: keyof typeof on) => setOn((o) => ({ ...o, [k]: !o[k] }));

  const cutoff = days ? new Date(Date.now() - days * 864e5).toISOString().slice(0, 10) : "";
  const bo = useMemo(() => findBreakouts(bars), [bars]);
  const all = useMemo(() => aggregate(bars.map((b) => ({ ...b, bo: bo.get(b.date) })), iv), [bars, bo, iv]);
  const view = all.filter((b) => b.date >= cutoff);
  const off = all.length - view.length;
  const smaVals = useMemo(() => Object.fromEntries(SMAS.map((m) => [m.key, sma(all.map((b) => b.c), m.n)])), [all]);
  const lo = Math.min(...view.map((b) => b.l));
  const hi = Math.max(...view.map((b) => b.h));
  const maxV = Math.max(...view.map((b) => b.v));
  const ph = H - PT - PB - VH;
  const y = (p: number) => PT + ((hi - p) / (hi - lo || 1)) * ph;
  const step = (W - PL - PR) / view.length;
  const cw = Math.max(1, Math.min(10, step * 0.65));
  const ticks = Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * i) / 4);
  const hb = hover != null ? view[hover] : null;
  const priceAt = (yy: number) => hi - ((yy - PT) / ph) * (hi - lo);
  const ts = view.map((b) => Date.parse(b.date));
  const xOf = (t: number) => {
    if (view.length < 2) return PL;
    let i = 0;
    while (i < view.length - 2 && ts[i + 1] <= t) i++;
    return PL + step * (i + (t - ts[i]) / (ts[i + 1] - ts[i])) + step / 2;
  };
  const tOf = (x: number) => {
    if (view.length < 2) return ts[0];
    const f = (x - PL - step / 2) / step;
    const i = Math.max(0, Math.min(view.length - 2, Math.floor(f)));
    return ts[i] + (f - i) * (ts[i + 1] - ts[i]);
  };
  const dateStr = (t: number) => new Date(t).toISOString().slice(0, 10);

  function place(x: number, yy: number) {
    const pt = { t: tOf(x), p: priceAt(yy) };
    if (tool === "h") setShapes((a) => [...a, { k: "h", p: pt.p }]);
    else if (tool && !pend) setPend(pt);
    else if (tool && pend) {
      setShapes((a) => [...a, { k: tool as "t" | "r", a: pend, b: pt }]);
      setPend(null);
    }
  }

  function downloadCsv() {
    const rows = ["Date,Open,High,Low,Close,Volume,Breakout,Breakout price,Prior 20d high,Volume vs 20d avg", ...view.map((b) => `${b.date},${b.o},${b.h},${b.l},${b.c},${b.v},${b.bo ? "Yes" : ""},${b.bo ? b.bo.c : ""},${b.bo ? b.bo.p : ""},${b.bo ? b.bo.m.toFixed(1) + "x" : ""}`)];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `FCEPL-${INTERVALS.find((x) => x.key === iv)!.label.toLowerCase()}-${view[0].date}_to_${view[view.length - 1].date}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const table = [...view].reverse();
  const shown = showAll ? table : table.slice(0, 15);

  return (
    <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Candlestick chart</h2>
        <div className="flex flex-wrap items-center gap-2">
          {INTERVALS.map((i) => (
            <button
              key={i.key}
              onClick={() => { setIv(i.key); setHover(null); }}
              className={`rounded-full border px-3 py-1 text-sm ${iv === i.key ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 text-slate-600 hover:bg-slate-100"}`}
            >
              {i.label}
            </button>
          ))}
          <span className="mx-1 h-5 w-px bg-slate-300" />
          {RANGES.map((r) => (
            <button
              key={r.label}
              onClick={() => { setDays(r.days); setHover(null); }}
              className={`rounded-full px-3 py-1 text-sm ${days === r.days ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
            >
              {r.label}
            </button>
          ))}
          <button onClick={downloadCsv} className="ml-2 rounded-full bg-slate-900 px-4 py-1 text-sm text-white hover:bg-slate-700">
            Download CSV
          </button>
        </div>
      </div>

      <p className="mt-2 h-5 text-sm text-slate-500">
        {hb ? `${hb.date} · O ${hb.o.toFixed(2)} · H ${hb.h.toFixed(2)} · L ${hb.l.toFixed(2)} · C ${hb.c.toFixed(2)} · Vol ${hb.v.toLocaleString()}${SMAS.filter((m) => on[m.key] && smaVals[m.key][off + hover!] != null).map((m) => ` · SMA${m.n} ${(smaVals[m.key][off + hover!] as number).toFixed(2)}`).join("")}${hb.bo ? ` · BREAKOUT at ${hb.bo.c.toFixed(2)} (above ${hb.bo.p.toFixed(2)}, ${hb.bo.m.toFixed(1)}x avg volume)` : ""}` : "Hover over the chart for values and a price crosshair. Green closes up, red closes down."}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-slate-500">Tools:</span>
        {([
          ["line", "Line chart"],
          ["sma20", "SMA 20"],
          ["sma50", "SMA 50"],
          ["sma200", "SMA 200"],
          ["vol", "Volume"],
          ["bo", "Breakouts"],
        ] as const).map(([k, label]) => (
          <button
            key={k}
            onClick={() => tog(k)}
            aria-pressed={on[k]}
            className={`rounded-md border px-2.5 py-1 ${on[k] ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-slate-300 text-slate-500 hover:bg-slate-100"}`}
          >
            {label}
          </button>
        ))}
        <span className="text-xs text-slate-400">SMA = simple moving average of closes (in bars of the chosen interval)</span>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-slate-500">Draw:</span>
        {TOOLS.map((t) => (
          <button
            key={t.key}
            title={t.hint}
            onClick={() => { setTool((c) => (c === t.key ? "" : t.key)); setPend(null); }}
            aria-pressed={tool === t.key}
            className={`rounded-md border px-2.5 py-1 ${tool === t.key ? "border-amber-500 bg-amber-50 text-amber-800" : "border-slate-300 text-slate-500 hover:bg-slate-100"}`}
          >
            {t.label}
          </button>
        ))}
        <button onClick={() => { setShapes((a) => a.slice(0, -1)); setPend(null); }} disabled={!shapes.length} className="rounded-md border border-slate-300 px-2.5 py-1 text-slate-500 hover:bg-slate-100 disabled:opacity-40">Undo</button>
        <button onClick={() => { setShapes([]); setPend(null); }} disabled={!shapes.length} className="rounded-md border border-slate-300 px-2.5 py-1 text-slate-500 hover:bg-slate-100 disabled:opacity-40">Clear all</button>
        <span className="text-xs text-slate-400">
          {tool ? `${TOOLS.find((t) => t.key === tool)!.label}: ${pend ? "click the second point" : TOOLS.find((t) => t.key === tool)!.hint}.` : "Pick a tool, then click on the chart."} Drawings are saved in this browser.
        </span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-2 w-full"
        onMouseMove={(e) => {
          const bb = e.currentTarget.getBoundingClientRect();
          const yy = ((e.clientY - bb.top) / bb.height) * H;
          setMy(yy >= PT && yy <= PT + ph ? yy : null);
          setMx(((e.clientX - bb.left) / bb.width) * W);
        }}
        onClick={(e) => {
          if (!tool) return;
          const bb = e.currentTarget.getBoundingClientRect();
          const yy = ((e.clientY - bb.top) / bb.height) * H;
          const xx = ((e.clientX - bb.left) / bb.width) * W;
          if (yy >= PT && yy <= PT + ph && xx >= PL && xx <= W - PR) place(xx, yy);
        }}
        style={{ cursor: tool ? "crosshair" : undefined }}
        onMouseLeave={() => { setHover(null); setMy(null); setMx(null); }}
        role="img" aria-label="FCEPL candlestick chart">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PL} x2={W - PR} y1={y(t)} y2={y(t)} stroke="#e2e8f0" />
            <text x={PL - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#64748b">{t.toFixed(0)}</text>
          </g>
        ))}
        {view.map((b, i) => {
          const x = PL + step * i + step / 2;
          const up = b.c >= b.o;
          const col = up ? "#059669" : "#e11d48";
          const top = y(Math.max(b.o, b.c));
          const bh = Math.max(1, Math.abs(y(b.o) - y(b.c)));
          const vh = on.vol ? (b.v / maxV) * VH : 0;
          return (
            <g key={b.date} onMouseEnter={() => setHover(i)}>
              <rect x={x - step / 2} y={PT} width={step} height={H - PT - PB} fill={hover === i ? "#f1f5f9" : "transparent"} />
              {!on.line && <line x1={x} x2={x} y1={y(b.h)} y2={y(b.l)} stroke={col} />}
              {!on.line && <rect x={x - cw / 2} y={top} width={cw} height={bh} fill={col} />}
              <rect x={x - cw / 2} y={H - PB - vh} width={cw} height={vh} fill={col} opacity={0.25} />
              {on.bo && b.bo && <path d={`M${x} ${y(b.h) - 4} l-4 -8 h8 z`} fill="#f59e0b" stroke="#b45309" strokeWidth={0.5} />}
              {on.bo && b.bo && view.length <= 160 && (
                <text x={x} y={y(b.h) - 16} textAnchor="middle" fontSize="11" fontWeight="600" fill="#b45309">
                  {b.bo.c.toFixed(1)}
                </text>
              )}
            </g>
          );
        })}
        {on.line && (
          <polyline fill="none" stroke="#0f766e" strokeWidth={1.8} points={view.map((b, i) => `${PL + step * i + step / 2},${y(b.c)}`).join(" ")} />
        )}
        {SMAS.filter((m) => on[m.key]).map((m) => {
          const pts = view.map((_, i) => ({ i, v: smaVals[m.key][off + i] })).filter((d) => d.v != null);
          return pts.length > 1 ? (
            <polyline key={m.key} fill="none" stroke={m.color} strokeWidth={1.4} points={pts.map((d) => `${PL + step * d.i + step / 2},${y(d.v as number)}`).join(" ")} />
          ) : null;
        })}
        <clipPath id="plot"><rect x={PL} y={PT} width={W - PL - PR} height={ph} /></clipPath>
        <g clipPath="url(#plot)" pointerEvents="none">
          {shapes.map((sh, i) => {
            if (sh.k === "h")
              return (
                <g key={i}>
                  <line x1={PL} x2={W - PR} y1={y(sh.p)} y2={y(sh.p)} stroke="#d97706" strokeWidth={1.4} />
                  <text x={PL + 6} y={y(sh.p) - 4} fontSize="11" fontWeight="600" fill="#b45309">{sh.p.toFixed(2)}</text>
                </g>
              );
            const x1 = xOf(sh.a.t), x2 = xOf(sh.b.t), y1 = y(sh.a.p), y2 = y(sh.b.p);
            const chg = ((sh.b.p - sh.a.p) / sh.a.p) * 100;
            const days = Math.round((sh.b.t - sh.a.t) / 864e5);
            const label = `${sh.b.p.toFixed(2)} (${chg >= 0 ? "+" : ""}${chg.toFixed(1)}%, ${days}d)`;
            return sh.k === "t" ? (
              <g key={i}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#d97706" strokeWidth={1.6} />
                <circle cx={x1} cy={y1} r={3} fill="#d97706" />
                <circle cx={x2} cy={y2} r={3} fill="#d97706" />
                <text x={x2 + 6} y={y2 - 6} fontSize="11" fontWeight="600" fill="#b45309">{label}</text>
              </g>
            ) : (
              <g key={i}>
                <rect x={Math.min(x1, x2)} y={Math.min(y1, y2)} width={Math.abs(x2 - x1)} height={Math.abs(y2 - y1)} fill="#f59e0b" fillOpacity={0.12} stroke="#d97706" strokeWidth={1.2} />
                <text x={Math.max(x1, x2) - 4} y={Math.min(y1, y2) + 13} textAnchor="end" fontSize="11" fontWeight="600" fill="#b45309">{label}</text>
              </g>
            );
          })}
          {pend && mx != null && my != null && tool === "t" && <line x1={xOf(pend.t)} y1={y(pend.p)} x2={mx} y2={my} stroke="#d97706" strokeDasharray="5 4" />}
          {pend && mx != null && my != null && tool === "r" && (
            <rect x={Math.min(xOf(pend.t), mx)} y={Math.min(y(pend.p), my)} width={Math.abs(mx - xOf(pend.t))} height={Math.abs(my - y(pend.p))} fill="#f59e0b" fillOpacity={0.08} stroke="#d97706" strokeDasharray="5 4" />
          )}
          {pend && <circle cx={xOf(pend.t)} cy={y(pend.p)} r={3.5} fill="#d97706" />}
        </g>
        {my != null && (
          <g pointerEvents="none">
            <line x1={PL} x2={W - PR} y1={my} y2={my} stroke="#64748b" strokeDasharray="4 4" />
            <rect x={W - PR - 58} y={my - 9} width={58} height={18} rx={3} fill="#0f172a" />
            <text x={W - PR - 29} y={my + 4} textAnchor="middle" fontSize="11" fill="#fff">{priceAt(my).toFixed(2)}</text>
          </g>
        )}
        {[0, Math.floor(view.length / 2), view.length - 1].map((i) => (
          <text key={i} x={PL + step * i + step / 2} y={H - 8} textAnchor={i === 0 ? "start" : i === view.length - 1 ? "end" : "middle"} fontSize="11" fill="#64748b">
            {view[i].date}
          </text>
        ))}
      </svg>

      <div className="mt-8 flex items-center justify-between">
        <h3 className="font-[family-name:var(--font-display)] text-xl text-slate-900">{INTERVALS.find((x) => x.key === iv)!.label} prices</h3>
        <button onClick={() => setShowAll((s) => !s)} className="text-sm text-emerald-600 hover:underline">
          {showAll ? "Show latest 15" : `Show all ${table.length} rows`}
        </button>
      </div>
      <div className="mt-3 max-h-[480px] overflow-auto rounded-xl border border-slate-200">
        <table className="w-full text-right text-sm">
          <thead className="sticky top-0 bg-slate-50 text-slate-500">
            <tr>
              {["Date", "Open", "High", "Low", "Close", "Volume", "Breakout"].map((h, i) => (
                <th key={h} className={`px-4 py-2 font-medium ${i === 0 ? "text-left" : ""}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((b) => (
              <tr key={b.date} className={`border-t border-slate-100 ${b.bo ? "bg-amber-50" : ""}`}>
                <td className="px-4 py-2 text-left text-slate-700">{b.date}</td>
                <td className="px-4 py-2">{b.o.toFixed(2)}</td>
                <td className="px-4 py-2">{b.h.toFixed(2)}</td>
                <td className="px-4 py-2">{b.l.toFixed(2)}</td>
                <td className={`px-4 py-2 font-medium ${b.c >= b.o ? "text-emerald-600" : "text-rose-600"}`}>{b.c.toFixed(2)}</td>
                <td className="px-4 py-2">{b.v.toLocaleString()}</td>
                <td className="px-4 py-2">{b.bo ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">Breakout at {b.bo.c.toFixed(2)} · above {b.bo.p.toFixed(2)} · {b.bo.m.toFixed(1)}x vol</span> : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-slate-500">Breakout = close above the previous 20-day high on more than 1.5x the 20-day average volume (amber triangle on the chart, labelled with the breakout price when 160 bars or fewer are shown). In weekly and monthly views a bar is flagged if any day inside it was a breakout. Source: Yahoo Finance (FCEPL.KA), refreshed hourly. The CSV holds the range and interval selected above.</p>
    </section>
  );
}
