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
