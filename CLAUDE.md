# FCEPL Research

Personal research site for FrieslandCampina Engro Pakistan Limited (PSX: FCEPL). Live at https://fcepl-research.vercel.app

## How to start

1. Open a terminal and run: `cd D:\FCEPL-research` then `claude`
2. Run the site: `npm run dev`, then open http://localhost:3000. Check a build with `npm run build`.
3. Inputs: live data is fetched from PSX (`lib/psx.ts`, refreshed hourly). Static figures (annual financials, company profile) are typed into `app/financials/page.tsx` and `app/company/page.tsx`. The logo is `public/logo.png`.
4. Outputs: pushing to `main` on https://github.com/zulfiqaralimir/FCEPL-research deploys to Vercel.
5. Pending:
   - Update Financials with 2026 quarterly results (page still shows 2022 to 2024).
   - Restyle the Company and Dashboard pages to the corporate design.
   - Decide whether to use or remove `recharts`.
   - Run `npm audit fix` for dev-tool advisories.

Full stack, data sources and design system: `docs/STACK-AND-DESIGN-SYSTEM.md`.

## Notes
- Disk D: runs nearly full; if `npm install` fails with ENOSPC, free space first.
- Write source files with the editor tool, not shell heredocs (backslashes get mangled).
