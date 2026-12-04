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

async function fetchBars(url: string): Promise<Bar[] | null> {
  try {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; FCEPL-research)" }, next: { revalidate: 3600 } });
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


export const getHistory = () => fetchBars(URL);
// Full listing history (daily bars) for the price-analysis chart and CSV.
// range=max silently returns monthly bars, so ask for daily bars with explicit dates (listing was Aug 2011).
export const getFullHistory = () =>
  fetchBars(`https://query1.finance.yahoo.com/v8/finance/chart/FCEPL.KA?period1=1313000000&period2=${Math.floor(Date.now() / 1000)}&interval=1d`);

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

// ---------- price cycles (zigzag) ----------

export type Pivot = { type: "low" | "high"; price: number; date: string; i: number };
export type Leg = { dir: "rise" | "fall"; fromDate: string; toDate: string; from: number; to: number; diff: number; pct: number; days: number; ongoing: boolean };

// Swings of at least `th` (10%) from the last extreme: a pivot is confirmed only once price has reversed by `th`.
export function cycles(bars: Bar[], th = 0.1): { legs: Leg[]; pivots: Pivot[]; trend: "up" | "down" | null } {
  const n = bars.length;
  const pivots: Pivot[] = [];
  let trend: "up" | "down" | null = null;
  let lo = { p: bars[0].l, i: 0 };
  let hi = { p: bars[0].h, i: 0 };
  let ext = { p: 0, i: 0 };
  const push = (type: "low" | "high", e: { p: number; i: number }) => pivots.push({ type, price: e.p, date: bars[e.i].date, i: e.i });

  for (let i = 1; i < n; i++) {
    const b = bars[i];
    if (trend === null) {
      if (b.h > hi.p) hi = { p: b.h, i };
      if (b.l < lo.p) lo = { p: b.l, i };
      if (b.h >= lo.p * (1 + th) && lo.i <= i) {
        push("low", lo);
        trend = "up";
        ext = { p: b.h, i };
      } else if (b.l <= hi.p * (1 - th) && hi.i <= i) {
        push("high", hi);
        trend = "down";
        ext = { p: b.l, i };
      }
    } else if (trend === "up") {
      if (b.h > ext.p) ext = { p: b.h, i };
      else if (b.l <= ext.p * (1 - th)) {
        push("high", ext);
        trend = "down";
        ext = { p: b.l, i };
      }
    } else {
      if (b.l < ext.p) ext = { p: b.l, i };
      else if (b.h >= ext.p * (1 + th)) {
        push("low", ext);
        trend = "up";
        ext = { p: b.h, i };
      }
    }
  }
  if (trend) push(trend === "up" ? "high" : "low", ext); // the swing still in progress

  const legs: Leg[] = [];
  for (let k = 1; k < pivots.length; k++) {
    const a = pivots[k - 1];
    const b = pivots[k];
    legs.push({
      dir: b.price > a.price ? "rise" : "fall",
      fromDate: a.date,
      toDate: b.date,
      from: a.price,
      to: b.price,
      diff: b.price - a.price,
      pct: ((b.price - a.price) / a.price) * 100,
      days: b.i - a.i,
      ongoing: k === pivots.length - 1,
    });
  }
  return { legs, pivots, trend };
}

// ---------- dividends (ex-dividend dates) ----------

export type Dividend = { date: string; amount: number };

export async function getDividends(): Promise<Dividend[] | null> {
  try {
    const res = await fetch("https://query1.finance.yahoo.com/v8/finance/chart/FCEPL.KA?range=max&interval=3mo&events=div", {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; FCEPL-research)" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`Yahoo ${res.status}`);
    const j = await res.json();
    const r = j.chart.result[0];
    const off: number = r.meta.gmtoffset ?? 18000;
    const ev = r.events?.dividends ?? {};
    const out: Dividend[] = Object.values(ev).map((d) => {
      const x = d as { date: number; amount: number };
      return { date: new Date((x.date + off) * 1000).toISOString().slice(0, 10), amount: x.amount };
    });
    out.sort((a, b) => (a.date < b.date ? 1 : -1));
    return out.length ? out : null;
  } catch {
    return null;
  }
}

// ---------- beta ----------

// Free sources do not provide the KSE-100 history, so the market is an equal-weighted basket of 16 large,
// liquid PSX stocks (banks, energy, fertiliser, cement, tech). Beta = covariance(stock, market) / variance(market)
// of weekly returns. Weekly returns are used because FCEPL trades thinly and daily returns understate beta.
export const BETA_BASKET = ["HBL", "OGDC", "LUCK", "MCB", "PPL", "FFC", "UBL", "MEBL", "EFERT", "HUBC", "PSO", "SYS", "POL", "MARI", "FATIMA", "BAHL"];

export type Beta = { beta2y: number; corr2y: number; n2y: number; beta1y: number; corr1y: number; n1y: number; basket: number; live: boolean };

// Snapshot computed on 30 Nov 2026 (used if Yahoo is unreachable)
export const BETA_SNAPSHOT: Beta = { beta2y: 0.46, corr2y: 0.38, n2y: 103, beta1y: 0.85, corr1y: 0.47, n1y: 52, basket: 16, live: false };

async function weekly(sym: string): Promise<Record<string, number> | null> {
  try {
    const res = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${sym}.KA?range=2y&interval=1wk`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; FCEPL-research)" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const r = (await res.json()).chart.result[0];
    const off: number = r.meta.gmtoffset ?? 18000;
    const c = r.indicators.quote[0].close as (number | null)[];
    const out: Record<string, number> = {};
    r.timestamp.forEach((t: number, i: number) => {
      if (c[i] != null) out[new Date((t + off) * 1000).toISOString().slice(0, 10)] = c[i] as number;
    });
    return out;
  } catch {
    return null;
  }
}

const returns = (px: Record<string, number>) => {
  const d = Object.keys(px).sort();
  const r: Record<string, number> = {};
  for (let i = 1; i < d.length; i++) r[d[i]] = px[d[i]] / px[d[i - 1]] - 1;
  return r;
};

function stats(x: number[], m: number[]) {
  const mx = mean(x);
  const mm = mean(m);
  let cov = 0, vx = 0, vm = 0;
  for (let i = 0; i < x.length; i++) {
    cov += (x[i] - mx) * (m[i] - mm);
    vx += (x[i] - mx) ** 2;
    vm += (m[i] - mm) ** 2;
  }
  return { beta: cov / vm, corr: cov / Math.sqrt(vx * vm) };
}

export async function getBeta(): Promise<Beta> {
  try {
    const [stock, ...rest] = await Promise.all(["FCEPL", ...BETA_BASKET].map(weekly));
    if (!stock) throw new Error("no stock data");
    const basket = rest.filter((x): x is Record<string, number> => x !== null).map(returns);
    if (basket.length < 8) throw new Error("basket too small");
    const rs = returns(stock);
    const dates = Object.keys(rs).sort().filter((d) => basket.every((b) => d in b));
    if (dates.length < 40) throw new Error("too few weeks");
    const x = dates.map((d) => rs[d]);
    const m = dates.map((d) => mean(basket.map((b) => b[d])));
    const a = stats(x, m);
    const y = stats(x.slice(-52), m.slice(-52));
    return { beta2y: a.beta, corr2y: a.corr, n2y: dates.length, beta1y: y.beta, corr1y: y.corr, n1y: Math.min(52, dates.length), basket: basket.length, live: true };
  } catch {
    return BETA_SNAPSHOT;
  }
}

// ---------- returns by year, half year and quarter ----------

export type PeriodReturn = { label: string; kind: "year" | "half" | "quarter"; fcepl: number; market: number; partial: boolean };

async function monthly(sym: string): Promise<Record<string, number> | null> {
  try {
    const res = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${sym}.KA?range=10y&interval=1mo`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; FCEPL-research)" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const r = (await res.json()).chart.result[0];
    const off: number = r.meta.gmtoffset ?? 18000;
    const c = r.indicators.quote[0].close as (number | null)[];
    const out: Record<string, number> = {};
    r.timestamp.forEach((t: number, i: number) => {
      if (c[i] != null) out[new Date((t + off) * 1000).toISOString().slice(0, 7)] = c[i] as number;
    });
    return out;
  } catch {
    return null;
  }
}

const ym = (y: number, m: number) => `${y}-${String(m).padStart(2, "0")}`; // m is 1..12

// Price returns from month-end closes. The "market" is the equal-weighted basket used for beta (Yahoo has no KSE-100 history):
// for each period, the average of the basket stocks' returns, each bought at the start of the period.
export async function getReturns(): Promise<{ rows: PeriodReturn[]; basket: number; last: string } | null> {
  try {
    const all = await Promise.all(["FCEPL", ...BETA_BASKET].map(monthly));
    const f = all[0];
    if (!f) return null;
    const basket = all.slice(1).filter((x): x is Record<string, number> => x !== null);
    if (basket.length < 8) return null;
    const months = Object.keys(f).sort();
    const last = months[months.length - 1];
    const [ly, lm] = last.split("-").map(Number);
    const ret = (px: Record<string, number>, s: string, e: string) => (px[s] && px[e] ? px[e] / px[s] - 1 : null);
    const period = (label: string, kind: PeriodReturn["kind"], sY: number, sM: number, eY: number, eM: number): PeriodReturn | null => {
      const s = ym(sY, sM);
      const e = ym(eY, eM);
      const fr = ret(f, s, e);
      const mr = basket.map((b) => ret(b, s, e)).filter((x): x is number => x !== null);
      if (fr === null || mr.length < 8) return null;
      return { label, kind, fcepl: fr * 100, market: (mr.reduce((a, b) => a + b, 0) / mr.length) * 100, partial: eY * 12 + eM >= ly * 12 + lm && eM !== 12 && !(eM === 6 && kind === "half" && false) };
    };
    const rows: PeriodReturn[] = [];
    const firstYear = Number(months[0].slice(0, 4)) + 1;
    for (let y = ly; y >= firstYear; y--) {
      // year (start = Dec of previous year)
      const endM = y === ly ? lm : 12;
      const yr = period(y === ly ? `${y} (to date)` : `${y}`, "year", y - 1, 12, y, endM);
      if (yr) rows.push({ ...yr, partial: y === ly && lm < 12 });
      // halves
      for (const h of [2, 1]) {
        const sM = h === 1 ? 12 : 6;
        const sY = h === 1 ? y - 1 : y;
        const eM = h === 1 ? 6 : 12;
        if (y === ly && eM > lm && !(h === 2 && lm > 6)) continue;
        const e = y === ly ? Math.min(eM, lm) : eM;
        if (y === ly && h === 2 && lm <= 6) continue;
        const r = period(`H${h} ${y}${y === ly && e < eM ? " (to date)" : ""}`, "half", sY, sM, y, e);
        if (r) rows.push({ ...r, partial: y === ly && e < eM });
      }
      // quarters
      for (const q of [4, 3, 2, 1]) {
        const eM = q * 3;
        if (y === ly && eM - 2 > lm) continue;
        const e = y === ly ? Math.min(eM, lm) : eM;
        const sM = (q - 1) * 3 === 0 ? 12 : (q - 1) * 3;
        const sY = q === 1 ? y - 1 : y;
        const r = period(`Q${q} ${y}${y === ly && e < eM ? " (to date)" : ""}`, "quarter", sY, sM, y, e);
        if (r) rows.push({ ...r, partial: y === ly && e < eM });
      }
    }
    return { rows, basket: basket.length, last };
  } catch {
    return null;
  }
}
