// Fetches the FCEPL quote from the PSX data portal and parses it.
// Callers cache the result for one hour (see `revalidate` on each page).

export type Quote = {
  price: number;
  change: number;
  changePct: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  dayLow: number;
  dayHigh: number;
  low52: number;
  high52: number;
  cbLow: number;
  cbHigh: number;
  ldcp: number;
  pe: number;
  oneYearPct: number;
  ytdPct: number;
  asOf: string;
  live: boolean;
};

// Fallback snapshot: PSX, Mon 30 Nov 2026, 2:25 PM.
export const SNAPSHOT: Quote = {
  price: 157.5, change: 5.66, changePct: 3.73,
  open: 152.25, high: 162.25, low: 151.9, volume: 2355722,
  dayLow: 151.9, dayHigh: 162.25, low52: 63.86, high52: 162.25,
  cbLow: 136.66, cbHigh: 167.02, ldcp: 151.84, pe: 18.68,
  oneYearPct: 85.75, ytdPct: 82.17,
  asOf: "Mon, Nov 30, 2026 2:25 PM", live: false,
};

const num = (s: string) => parseFloat(s.replace(/,/g, ""));
const NUM = /(-?[\d,]+(?:\.\d+)?)/.source;

function after(text: string, label: RegExp, count = 1): number[] | null {
  const sep = /\s*\n\s*/.source;
  const gap = /[^\d\n-]*\s*/.source;
  const re = new RegExp(label.source + sep + NUM + (count > 1 ? gap + NUM : ""), "i");
  const m = text.match(re);
  return m ? m.slice(1, 1 + count).map(num) : null;
}

export async function getQuote(): Promise<Quote> {
  try {
    const res = await fetch("https://dps.psx.com.pk/company/FCEPL", {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; FCEPL-research)" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`PSX ${res.status}`);
    const html = await res.text();
    const text = html
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
      .replace(/<[^>]+>/g, "\n")
      .replace(/&nbsp;/g, " ")
      .replace(/\n\s*\n+/g, "\n");

    const head = text.match(/Rs\.\s*([\d,.]+)\s*\n\s*(-?[\d.]+)\s*\n\s*\(\s*(-?[\d.]+)%\s*\)/);
    const asOf = text.match(/As of ([^\n]+)/)?.[1]?.trim() ?? SNAPSHOT.asOf;
    const open = after(text, /Open/);
    const high = after(text, /High/);
    const low = after(text, /Low/);
    const vol = after(text, /Volume/);
    const day = after(text, /DAY RANGE/, 2);
    const wk = after(text, /52-WEEK RANGE\s*\^?/, 2);
    const cb = after(text, /CIRCUIT BREAKER/, 2);
    const ldcp = after(text, /LDCP/);
    const pe = after(text, /P\/E Ratio \(TTM\)\s*\*+/);
    const y1 = after(text, /1-Year Change[^\n]*/);
    const ytd = after(text, /YTD Change[^\n]*/);

    if (!head || !open || !high || !low || !vol || !day || !wk || !cb || !ldcp || !pe || !y1 || !ytd) {
      throw new Error("PSX page layout changed");
    }
    const price = num(head[1]);
    if (!(price > 0)) throw new Error("bad price");

    return {
      price, change: num(head[2]), changePct: num(head[3]),
      open: open[0], high: high[0], low: low[0], volume: vol[0],
      dayLow: day[0], dayHigh: day[1], low52: wk[0], high52: wk[1],
      cbLow: cb[0], cbHigh: cb[1], ldcp: ldcp[0], pe: pe[0],
      oneYearPct: y1[0], ytdPct: ytd[0], asOf, live: true,
    };
  } catch {
    return SNAPSHOT;
  }
}

export const fmt = (n: number, d = 2) =>
  n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

// ---------- Financials (annual, quarterly, ratios) ----------

export type Period = { label: string; sales: number; pat: number; eps: number };
export type RatioRow = { name: string; values: number[] };
export type Financials = {
  annual: Period[]; // newest first, e.g. 2025, 2024, ...
  quarterly: Period[]; // newest first, e.g. Q3 2026, Q2 2026, ...
  ratioYears: string[];
  ratios: RatioRow[];
  live: boolean;
};

// Fallback: PSX financials tab as read on 30 Nov 2026 (PKR thousands except EPS).
export const FIN_SNAPSHOT: Financials = {
  annual: [
    { label: "2025", sales: 104452438, pat: 2690648, eps: 3.51 },
    { label: "2024", sales: 107051450, pat: 2203128, eps: 2.87 },
    { label: "2023", sales: 100235403, pat: 1508786, eps: 1.97 },
    { label: "2022", sales: 73473687, pat: 2465673, eps: 3.22 },
  ],
  quarterly: [
    { label: "Q3 2026", sales: 29494806, pat: 2065806, eps: 2.69 },
    { label: "Q2 2026", sales: 30139384, pat: 2546760, eps: 3.33 },
    { label: "Q1 2026", sales: 28721926, pat: 1850895, eps: 2.41 },
    { label: "Q3 2025", sales: 27745281, pat: 773799, eps: 1.01 },
  ],
  ratioYears: ["2025", "2024", "2023", "2022"],
  ratios: [
    { name: "Gross Profit Margin (%)", values: [16.65, 15.91, 14.37, 16.48] },
    { name: "Net Profit Margin (%)", values: [2.58, 2.06, 1.51, 3.36] },
    { name: "EPS Growth (%)", values: [22.3, 45.69, -38.82, 37.02] },
    { name: "PEG", values: [1.1, 0.68, -1.07, 0.55] },
  ],
  live: false,
};

const toNum = (t: string) => {
  const neg = /^\(.*\)$/.test(t);
  const v = parseFloat(t.replace(/[(),]/g, ""));
  return neg ? -v : v;
};
const isNum = (t: string) => /^\(?-?[\d,]+(\.\d+)?\)?$/.test(t);

// Reads `count` numbers right after the token equal to `name`, starting the search at `from`.
function rowAfter(tokens: string[], name: string, from: number, count: number): { values: number[]; next: number } | null {
  const i = tokens.indexOf(name, from);
  if (i < 0) return null;
  const vals = tokens.slice(i + 1, i + 1 + count);
  if (vals.length < count || !vals.every(isNum)) return null;
  return { values: vals.map(toNum), next: i + 1 + count };
}

function periodBlock(tokens: string[], from: number, labelRe: RegExp): { periods: Period[]; next: number } | null {
  let i = from;
  while (i < tokens.length && !labelRe.test(tokens[i])) i++;
  const labels: string[] = [];
  while (i < tokens.length && labelRe.test(tokens[i])) labels.push(tokens[i++]);
  if (labels.length === 0) return null;
  const sales = rowAfter(tokens, "Sales", i, labels.length);
  const pat = sales && rowAfter(tokens, "Profit after Taxation", sales.next, labels.length);
  const eps = pat && rowAfter(tokens, "EPS", pat.next, labels.length);
  if (!sales || !pat || !eps) return null;
  return {
    periods: labels.map((label, k) => ({ label, sales: sales.values[k], pat: pat.values[k], eps: eps.values[k] })),
    next: eps.next,
  };
}

export async function getFinancials(): Promise<Financials> {
  try {
    const res = await fetch(`${ORIGIN}/company/FCEPL`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; FCEPL-research)" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`PSX ${res.status}`);
    const html = await res.text();
    const start = html.indexOf('id="financials"');
    if (start < 0) throw new Error("financials not found");
    const tokens = html
      .slice(start, start + 20000)
      .replace(/<[^>]+>/g, "\n")
      .replace(/&nbsp;/g, " ")
      .split("\n")
      .map((t) => t.trim())
      .filter(Boolean);

    const annual = periodBlock(tokens, 0, /^\d{4}$/);
    const quarterly = annual && periodBlock(tokens, annual.next, /^Q\d \d{4}$/);
    if (!annual || !quarterly) throw new Error("financials layout changed");

    const rIdx = tokens.indexOf("Ratios", quarterly.next);
    if (rIdx < 0) throw new Error("ratios not found");
    let j = rIdx + 1;
    while (j < tokens.length && !/^\d{4}$/.test(tokens[j])) j++;
    const ratioYears: string[] = [];
    while (j < tokens.length && /^\d{4}$/.test(tokens[j])) ratioYears.push(tokens[j++]);
    const ratios: RatioRow[] = [];
    for (const name of ["Gross Profit Margin (%)", "Net Profit Margin (%)", "EPS Growth (%)", "PEG"]) {
      const r = rowAfter(tokens, name, j, ratioYears.length);
      if (!r) throw new Error("ratio missing");
      ratios.push({ name, values: r.values });
      j = r.next;
    }
    return { annual: annual.periods, quarterly: quarterly.periods, ratioYears, ratios, live: true };
  } catch {
    return FIN_SNAPSHOT;
  }
}

// ---------- Announcements ----------

export type Announcement = {
  date: string;
  title: string;
  category: string;
  pdf?: string;
  ts: number;
};

const ORIGIN = "https://dps.psx.com.pk";
const CATEGORIES = ["Financial Results", "Board Meetings", "Others"];

const clean = (s: string) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

export async function getAnnouncements(): Promise<{ items: Announcement[]; live: boolean }> {
  try {
    const res = await fetch(`${ORIGIN}/company/FCEPL`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; FCEPL-research)" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`PSX ${res.status}`);
    const html = await res.text();
    const start = html.indexOf('id="announcementsTab"');
    if (start < 0) throw new Error("announcements not found");

    const items: Announcement[] = [];
    const panels = html.slice(start).split('<div class="tabs__panel" data-name="').slice(1);
    for (const panel of panels) {
      const category = panel.slice(0, panel.indexOf('"'));
      if (!CATEGORIES.includes(category)) continue;
      const rows = panel.split("<tr>").slice(1);
      for (const row of rows) {
        const cells = row.split("</td>");
        if (cells.length < 3) continue;
        const date = clean(cells[0]);
        const title = clean(cells[1]);
        const href = cells[2].match(/href="(\/download\/[^"]+\.pdf)"/)?.[1];
        const ts = Date.parse(date);
        if (!date || !title || Number.isNaN(ts)) continue;
        items.push({ date, title, category, pdf: href ? ORIGIN + href : undefined, ts });
      }
    }
    if (items.length === 0) throw new Error("no announcements parsed");
    items.sort((a, b) => b.ts - a.ts);
    return { items, live: true };
  } catch {
    return { items: [], live: false };
  }
}
