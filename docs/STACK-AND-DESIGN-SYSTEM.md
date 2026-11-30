# Stack, Data Pattern & Design System (reusable playbook)

Everything used to build **FCEPL Research** (https://fcepl-research.vercel.app), written so it can be copied into other products. Repo: https://github.com/zulfiqaralimir/FCEPL-research

---

## 1. Technologies used

| Layer | Choice | Version | Notes |
|---|---|---|---|
| Framework | Next.js (App Router, Turbopack) | ^16.4.6 | Upgraded from 15.3.1 because the host flagged it as vulnerable. Keep Next on the latest patched release. |
| UI library | React | ^19 | Server Components by default; `"use client"` only where state is needed (e.g. `Header.tsx`). |
| Language | TypeScript | ^5 | Path alias `@/*` maps to the project root. |
| Styling | Tailwind CSS v4 via `@tailwindcss/postcss` | ^4 | `@import "tailwindcss";` in `globals.css`. No `tailwind.config` needed. |
| Fonts | `next/font/google`: Fraunces (display), Inter (body) | n/a | Exposed as CSS variables `--font-display`, `--font-inter`. |
| Charts | Recharts (installed, not yet used) | ^2.15.3 | Current bar charts are plain CSS (no dependency). |
| Lint | ESLint 9 + `eslint-config-next` | ^9 / ^16 | |
| Hosting | Vercel | n/a | Deploys on every push to `main`. |
| Source control | Git + GitHub | n/a | Push to `main` triggers the deploy. |

No database, no auth, no API keys. All data is fetched server-side from public pages.

### Commands
```bash
npm install
npm run dev      # local dev at http://localhost:3000
npm run build    # production build and type check
npm run start    # serve the production build
```

---

## 2. Documents and data sources used

| Source | URL | Used for |
|---|---|---|
| PSX Data Portal, FCEPL | https://dps.psx.com.pk/company/FCEPL | Live quote, ranges, P/E, announcements (parsed in `lib/psx.ts`) |
| PSX company announcements | https://dps.psx.com.pk/announcements/companies | Linked as a source (the list is JS-loaded, so FCEPL's own page is parsed instead) |
| FrieslandCampina Pakistan | https://www.frieslandcampina.com/pk/ | Linked as a source |
| TradingView, PSX-FCEPL | https://www.tradingview.com/symbols/PSX-FCEPL/ | Linked as a source |
| Annual report figures (2021–2024) | typed into `app/financials/page.tsx` | Sales, profit, EPS, ratios, payouts. **Static, update by hand.** |
| Company profile text | typed into `app/company/page.tsx` | Business description, key people |
| Logo | `public/logo.png` (original in `images/logofiresland.png`) | Header, footer, mobile menu |

---

## 3. Live-data pattern (hourly refresh)

Server components call a helper that fetches a public page, parses it, and caches for one hour.

```ts
// page.tsx
export const revalidate = 3600;            // refresh at most once an hour
const q = await getQuote();                // from lib/psx.ts

// lib/psx.ts
const res = await fetch(URL, { next: { revalidate: 3600 } });
```

Rules that made it reliable:

1. **Always keep a fallback.** `getQuote()` returns a saved `SNAPSHOT` if the fetch or parse fails, and sets `live: false`. The page shows "PSX unreachable, showing last saved snapshot".
2. **Strip tags to text, then match label then value.** Convert HTML to newline-separated text, then match `LABEL \n number`. This survives markup changes better than CSS selectors.
3. **Write regexes as literals** (`/52-WEEK RANGE\s*\^?/`) and build combined patterns with `.source`. Do not put backslashes inside normal strings or template literals, because they get eaten and the regex silently breaks.
4. **Test the parser outside Next.** Node 24 can run TypeScript directly: `node run.mts` (copy the lib to `.mts`). Then verify the built HTML does not contain the fallback message (`grep unreachable .next/server/app/stock.html`).
5. **Be polite to the source.** One fetch per hour per route; send a plain User-Agent.
6. This reads a web page, not an official feed. A redesign by the source can break parsing; the fallback keeps the site up.

---

## 4. Design system

### Palette (Tailwind classes)
| Role | Class |
|---|---|
| Dark surface (header, hero, footer) | `bg-slate-950` |
| Light surface (sections) | `bg-slate-50`, cards `bg-white` |
| Primary accent | `emerald-400/500/600` |
| Secondary accent | `sky-400/500` |
| Brand gradient | `bg-gradient-to-r from-emerald-400 to-sky-500` |
| Text on dark | `text-white`, `text-slate-300`, `text-slate-400` |
| Text on light | `text-slate-900`, `text-slate-600`, `text-slate-500` |
| Positive / negative | `text-green-600` / `text-red-600` (dark UI: `emerald-300` / `rose-300`) |
| Borders | `border-slate-200` (light), `border-white/10` (dark) |

### Typography
- **Display (headings, numbers):** Fraunces, `font-[family-name:var(--font-display)]`, tight tracking (`tracking-tight`).
- **Body:** Inter, set on `<body>` via `font-[family-name:var(--font-inter)]`.
- **Eyebrow labels:** `text-xs font-semibold uppercase tracking-[0.2em]` in emerald.
- **Numbers in tables:** `tabular-nums`, right-aligned.
- Sizes: hero `text-5xl md:text-7xl`, page title `text-4xl md:text-6xl`, section title `text-2xl`/`text-4xl`.

```tsx
// app/layout.tsx
import { Fraunces, Inter } from "next/font/google";
const display = Fraunces({ subsets: ["latin"], variable: "--font-display" });
const sans = Inter({ subsets: ["latin"], variable: "--font-inter" });
<html className={`${display.variable} ${sans.variable}`}>
  <body className="flex min-h-screen flex-col font-[family-name:var(--font-inter)]">
```

### Layout
- Page container: `mx-auto max-w-6xl px-6`.
- Section rhythm: `py-14` to `py-20`; hero `py-28 md:py-36`.
- Sticky layout: header, `<main className="flex-1">`, footer (sticks to the bottom on short pages).
- Cards: `rounded-2xl border border-slate-200 bg-white p-6 shadow-sm`; hover `hover:-translate-y-1 hover:shadow-xl hover:border-emerald-400`.
- Dark glass cards: `rounded-2xl border border-white/10 bg-white/5 backdrop-blur`.
- Pills / badges: `rounded-full px-3 py-1 text-xs`.

### Reusable page patterns
| Pattern | Where | Recipe |
|---|---|---|
| Dark hero band | Home, Financials | `bg-slate-950`, `.hero-grid` background, two blurred glows (`blur-3xl`, `.float-slow`) |
| KPI card | Financials | label, big display number, sub-text, delta pill (up green, down rose) |
| CSS bar chart | Financials | flex row, bar height = value / max, value label above, year below |
| Range gauge | Price Analysis | gradient track with a dot at the percent position |
| Data table | Financials, News | rounded wrapper, `bg-slate-50` head, `divide-y`, hover row tint |
| Source card | Home | white card, top gradient strip, icon, external-link arrow |

### Components (in `components/`)
| File | Purpose |
|---|---|
| `Header.tsx` | Sticky blurred menu, logo, active-link highlight, animated icon per link, mobile hamburger (client component) |
| `Hero.tsx` | Home hero with CTAs and three feature cards |
| `Sources.tsx` | "Valuable sources" grid, add a source by adding an object to the array |
| `Footer.tsx` | Dark footer with gradient line, brand, links, coverage tags, disclaimer |
| `Icons.tsx` | Animated inline SVG icons |

Add a menu item: one line in the `items` array in `Header.tsx`, plus a `app/<route>/page.tsx`.

### Animated icons
Inline SVGs using `currentColor`, animated by classes in `app/globals.css`:
`.ic-draw` (line draws), `.ic-pop` (fades in), `.ic-bar` (bars pulse), `.ic-blink` (windows/tiles blink), `.ic-spin` (globe), `.ic-nudge` (arrow). Also `.hero-grid` (masked grid background) and `.float-slow` (drifting glow).
All animations are switched off under `@media (prefers-reduced-motion: reduce)`.

### Responsive
- Mobile first. Grids go `grid-cols-1`, then `md:grid-cols-2` or `md:grid-cols-3`.
- Tables sit in `overflow-x-auto` wrappers.
- Menu collapses to a hamburger below `md`.

---

## 5. Project structure
```
app/
  layout.tsx            fonts, Header, Footer
  globals.css           Tailwind import, icon animations, hero background
  page.tsx              Hero + Sources
  stock/ price-analysis/ news/   live PSX data (revalidate = 3600)
  financials/ company/ dashboard/ static content
components/             Header, Hero, Sources, Footer, Icons
lib/psx.ts              fetch + parse + fallback
public/logo.png
images/                 original assets
docs/                   this file
```

---

## 6. Working conventions
- Add `export const revalidate = 3600;` to every page that shows live data.
- Show the data source and the "as of" time on the page, and mark fallback data clearly.
- Always run `npm run build` before pushing; it type-checks.
- Commit messages end with the Claude co-author line; push to `main` to deploy.
- Heredocs in the shell can mangle backslashes and quotes in code. Write source files with the editor tool, not `cat <<EOF`.
- Keep the disk in mind: if `npm install` fails with `ENOSPC`, free space before retrying.

## 7. Known gaps / to do
- Financials page still shows 2022–2024 annual data; 2026 quarterly results are on PSX.
- Company and Dashboard pages have not been restyled to the corporate design yet.
- `recharts` is installed but unused; either use it for the Dashboard or remove it.
- Remaining `npm audit` findings are in dev tooling (ESLint); `npm audit fix` clears them.
