"use client";

import { useState } from "react";
import type { Bar } from "@/lib/history";

const RANGES = [
  { label: "1M", n: 21 },
  { label: "3M", n: 63 },
  { label: "6M", n: 126 },
  { label: "1Y", n: 400 },
];

const W = 900, H = 380, PL = 52, PR = 12, PT = 12, PB = 28, VH = 60;

export default function PriceHistory({ bars }: { bars: Bar[] }) {
  const [n, setN] = useState(126);
  const [hover, setHover] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);

  const view = bars.slice(-n);
  const lo = Math.min(...view.map((b) => b.l));
  const hi = Math.max(...view.map((b) => b.h));
  const maxV = Math.max(...view.map((b) => b.v));
  const ph = H - PT - PB - VH;
  const y = (p: number) => PT + ((hi - p) / (hi - lo || 1)) * ph;
  const step = (W - PL - PR) / view.length;
  const cw = Math.max(1, Math.min(10, step * 0.65));
  const ticks = Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * i) / 4);
  const hb = hover != null ? view[hover] : null;

  function downloadCsv() {
    const rows = ["Date,Open,High,Low,Close,Volume", ...view.map((b) => `${b.date},${b.o},${b.h},${b.l},${b.c},${b.v}`)];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `FCEPL-daily-${view[0].date}_to_${view[view.length - 1].date}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const table = [...view].reverse();
  const shown = showAll ? table : table.slice(0, 15);

  return (
    <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">Candlestick chart</h2>
        <div className="flex items-center gap-2">
          {RANGES.map((r) => (
            <button
              key={r.label}
              onClick={() => { setN(r.n); setHover(null); }}
              className={`rounded-full px-3 py-1 text-sm ${n === r.n ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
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
        {hb ? `${hb.date} · O ${hb.o.toFixed(2)} · H ${hb.h.toFixed(2)} · L ${hb.l.toFixed(2)} · C ${hb.c.toFixed(2)} · Vol ${hb.v.toLocaleString()}` : "Hover over a candle for its values. Green closes up, red closes down."}
      </p>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" onMouseLeave={() => setHover(null)} role="img" aria-label="FCEPL candlestick chart">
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
          const vh = (b.v / maxV) * VH;
          return (
            <g key={b.date} onMouseEnter={() => setHover(i)}>
              <rect x={x - step / 2} y={PT} width={step} height={H - PT - PB} fill={hover === i ? "#f1f5f9" : "transparent"} />
              <line x1={x} x2={x} y1={y(b.h)} y2={y(b.l)} stroke={col} />
              <rect x={x - cw / 2} y={top} width={cw} height={bh} fill={col} />
              <rect x={x - cw / 2} y={H - PB - vh} width={cw} height={vh} fill={col} opacity={0.25} />
            </g>
          );
        })}
        {[0, Math.floor(view.length / 2), view.length - 1].map((i) => (
          <text key={i} x={PL + step * i + step / 2} y={H - 8} textAnchor={i === 0 ? "start" : i === view.length - 1 ? "end" : "middle"} fontSize="11" fill="#64748b">
            {view[i].date}
          </text>
        ))}
      </svg>

      <div className="mt-8 flex items-center justify-between">
        <h3 className="font-[family-name:var(--font-display)] text-xl text-slate-900">Daily prices</h3>
        <button onClick={() => setShowAll((s) => !s)} className="text-sm text-emerald-600 hover:underline">
          {showAll ? "Show latest 15" : `Show all ${table.length} days`}
        </button>
      </div>
      <div className="mt-3 max-h-[480px] overflow-auto rounded-xl border border-slate-200">
        <table className="w-full text-right text-sm">
          <thead className="sticky top-0 bg-slate-50 text-slate-500">
            <tr>
              {["Date", "Open", "High", "Low", "Close", "Volume"].map((h, i) => (
                <th key={h} className={`px-4 py-2 font-medium ${i === 0 ? "text-left" : ""}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((b) => (
              <tr key={b.date} className="border-t border-slate-100">
                <td className="px-4 py-2 text-left text-slate-700">{b.date}</td>
                <td className="px-4 py-2">{b.o.toFixed(2)}</td>
                <td className="px-4 py-2">{b.h.toFixed(2)}</td>
                <td className="px-4 py-2">{b.l.toFixed(2)}</td>
                <td className={`px-4 py-2 font-medium ${b.c >= b.o ? "text-emerald-600" : "text-rose-600"}`}>{b.c.toFixed(2)}</td>
                <td className="px-4 py-2">{b.v.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-slate-500">Source: Yahoo Finance (FCEPL.KA), refreshed hourly. The CSV holds the period selected above.</p>
    </section>
  );
}
