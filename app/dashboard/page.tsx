// app/dashboard/page.tsx
import DashboardCharts, { type DashboardData } from "@/components/DashboardCharts";
import { getFinancials, getQuote } from "@/lib/psx";

export const revalidate = 3600; // refresh from PSX at most once an hour

const bn = (thousands: number) => Math.round(thousands / 10_000) / 100; // PKR thousands -> PKR billion, 2 dp

export default async function DashboardPage() {
  const [q, f] = await Promise.all([getQuote(), getFinancials()]);

  const annual = [...f.annual].reverse().map((p) => ({ label: p.label, sales: bn(p.sales), pat: bn(p.pat), eps: p.eps }));
  const quarterly = [...f.quarterly].reverse().map((p) => ({ label: p.label, sales: bn(p.sales), pat: bn(p.pat), eps: p.eps }));

  const row = (name: string) => f.ratios.find((r) => r.name === name)?.values ?? [];
  const gross = row("Gross Profit Margin (%)");
  const net = row("Net Profit Margin (%)");
  const margins = f.ratioYears
    .map((label, i) => ({ label, gross: gross[i], net: net[i] }))
    .reverse();

  // Nine months to Sep 30 (PKR billion). Source: Directors' Report, Q3 2026 report.
  const nine = [
    { name: "Net sales", y26: 88.36, y25: 80.23 },
    { name: "Operating profit", y26: 10.67, y25: 6.96 },
    { name: "Profit after tax", y26: 6.46, y25: 2.09 },
  ];

  const data: DashboardData = {
    price: q.price,
    change: q.change,
    changePct: q.changePct,
    volume: q.volume,
    low52: q.low52,
    high52: q.high52,
    asOf: q.asOf,
    live: q.live && f.live,
    annual,
    quarterly,
    margins,
    nine,
  };

  return <DashboardCharts d={data} />;
}
