// Daily price history for FCEPL from Yahoo Finance (symbol FCEPL.KA) and the levels worked out from it.
// Yahoo's feed is unofficial and can change; callers fall back to static levels when `live` is false.

export type Bar = { date: string; o: number; h: number; l: number; c: number; v: number };
export type Level = { price: number; touches: number; lastDate: string; kind: "swing" | "high" | "low" | "sma50"; score: number };
export type Zone = { from: number; to: number; share: number };
export type Breakout = { date: string; close: number; priorHigh: number; volume: number; volMultiple: number };
export type Analysis = {
  live: boolean;
  bars: number;
  from: string;
  to: string;
  levels: Level[];
  zones: Zone[]; // high-volume price zones, heaviest first
  breakouts: Breakout[]; // newest first
  avgVol20: number;
  lastVol: number;
  lastVolDate: string;
  sma50: number;
  high52: number;
  low52: number;
};

const URL = "https://query1.finance.yahoo.com/v8/finance/chart/FCEPL.KA?range=1y&interval=1d";

export async function getHistory(): Promise<Bar[] | null> {
  try {
    const res = await fetch(URL, { headers: { "User-Agent": "Mozilla/5.0 (compatible; FCEPL-research)" }, next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(`Yahoo ${res.status}`);
    const j = await res.json();
    const r = j.chart.result[0];
    const off: number = r.meta.gmtoffset ?? 18000;
    const q = r.indicators.quote[0];
    const bars: Bar[] = [];
    r.timestamp.forEach((t: number, i: number) => {
      const o = q.open[i], h = q.high[i], l = q.low[i], c = q.close[i], v = q.volume[i];
      if ([o, h, l, c, v].some((x) => x == null || Number.isNaN(x))) return; // today's unfinished bar is null
      bars.push({ date: new Date((t + off) * 1000).toISOString().slice(0, 10), o, h, l, c, v });
    });
    return bars.length > 60 ? bars : null;
  } catch {
    return null;
  }
}

const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / (a.length || 1);

export function analyse(bars: Bar[]): Analysis {
  const n = bars.length;
  const W = 5; // a pivot is the highest high / lowest low of +-5 bars

  // 1. swing pivots, clustered within 1.5% of each other
  const pts: { price: number; i: number }[] = [];
  for (let i = W; i < n - W; i++) {
    const win = bars.slice(i - W, i + W + 1);
    if (bars[i].h >= Math.max(...win.map((b) => b.h))) pts.push({ price: bars[i].h, i });
    if (bars[i].l <= Math.min(...win.map((b) => b.l))) pts.push({ price: bars[i].l, i });
  }
  pts.sort((a, b) => a.price - b.price);
  const groups: { price: number; i: number }[][] = [];
  for (const p of pts) {
    const g = groups[groups.length - 1];
    if (g && p.price <= mean(g.map((x) => x.price)) * 1.015) g.push(p);
    else groups.push([p]);
  }
  const levels: Level[] = groups
    .map((g) => {
      const last = Math.max(...g.map((x) => x.i));
      return {
        price: mean(g.map((x) => x.price)),
        touches: g.length,
        lastDate: bars[last].date,
        kind: "swing" as const,
        score: g.length * 2 + (last / n) * 2,
      };
    })
    .filter((l) => l.touches >= 2);

  const high52 = Math.max(...bars.map((b) => b.h));
  const low52 = Math.min(...bars.map((b) => b.l));
  const hiBar = bars.find((b) => b.h === high52)!;
  const loBar = bars.find((b) => b.l === low52)!;
  levels.push({ price: high52, touches: 1, lastDate: hiBar.date, kind: "high", score: 99 });
  levels.push({ price: low52, touches: 1, lastDate: loBar.date, kind: "low", score: 99 });
  const sma50 = mean(bars.slice(-50).map((b) => b.c));
  levels.push({ price: sma50, touches: 0, lastDate: bars[n - 1].date, kind: "sma50", score: 50 });

  // keep the strongest, spaced out so the list is readable
  const picked: Level[] = [];
  for (const l of [...levels].sort((a, b) => b.score - a.score)) {
    if (picked.every((p) => Math.abs(p.price - l.price) / l.price > 0.025)) picked.push(l);
    if (picked.length >= 10) break;
  }
  picked.sort((a, b) => b.price - a.price);

  // 2. volume profile: 30 price bins, volume of each bar assigned to its typical price
  const bins = 30;
  const step = (high52 - low52) / bins;
  const vol = new Array(bins).fill(0);
  let total = 0;
  for (const b of bars) {
    const tp = (b.h + b.l + b.c) / 3;
    const k = Math.min(bins - 1, Math.max(0, Math.floor((tp - low52) / step)));
    vol[k] += b.v;
    total += b.v;
  }
  const zones: Zone[] = vol
    .map((v, k) => ({ from: low52 + k * step, to: low52 + (k + 1) * step, share: (v / total) * 100 }))
    .sort((a, b) => b.share - a.share)
    .slice(0, 3);

  // 3. breakouts: close above the previous 20-day high on more than 1.5x the 20-day average volume
  const breakouts: Breakout[] = [];
  for (let i = 20; i < n; i++) {
    const prior = Math.max(...bars.slice(i - 20, i).map((b) => b.h));
    const avg = mean(bars.slice(i - 20, i).map((b) => b.v));
    if (bars[i].c > prior && bars[i].v > 1.5 * avg) {
      breakouts.push({ date: bars[i].date, close: bars[i].c, priorHigh: prior, volume: bars[i].v, volMultiple: bars[i].v / avg });
    }
  }
  breakouts.reverse();

  return {
    live: true,
    bars: n,
    from: bars[0].date,
    to: bars[n - 1].date,
    levels: picked,
    zones,
    breakouts: breakouts.slice(0, 6),
    avgVol20: mean(bars.slice(-20).map((b) => b.v)),
    lastVol: bars[n - 1].v,
    lastVolDate: bars[n - 1].date,
    sma50,
    high52,
    low52,
  };
}
