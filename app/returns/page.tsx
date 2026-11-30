// app/returns/page.tsx
import { getBeta, getReturns, type PeriodReturn } from "@/lib/history";
import { PageHero, Stat } from "@/components/TimeSeries";

export const revalidate = 3600; // refresh from Yahoo Finance at most once an hour

const pct = (n: number) => `${n > 0 ? "+" : ""}${n.toFixed(1)}%`;
const tone = (n: number) => (n > 0 ? "text-emerald-700" : n < 0 ? "text-rose-600" : "text-slate-600");

function Table({ title, rows }: { title: string; rows: PeriodReturn[] }) {
  const max = Math.max(...rows.flatMap((r) => [Math.abs(r.fcepl), Math.abs(r.market)]), 1);
  return (
    <section>
      <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">{title}</h2>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-sm tabular-nums">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3 text-left">Period</th>
              <th className="px-4 py-3 text-right">FCEPL</th>
              <th className="px-4 py-3 text-right">Market basket</th>
              <th className="px-4 py-3 text-right">FCEPL minus market</th>
              <th className="hidden px-4 py-3 text-left md:table-cell">FCEPL (green) vs market (grey)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => {
              const d = r.fcepl - r.market;
              return (
                <tr key={r.label} className="hover:bg-emerald-50/40">
                  <td className="px-4 py-3 font-medium text-slate-900">{r.label}</td>
                  <td className={`px-4 py-3 text-right font-semibold ${tone(r.fcepl)}`}>{pct(r.fcepl)}</td>
                  <td className={`px-4 py-3 text-right ${tone(r.market)}`}>{pct(r.market)}</td>
                  <td className={`px-4 py-3 text-right font-medium ${tone(d)}`}>{d > 0 ? "+" : ""}{d.toFixed(1)} pts</td>
                  <td className="hidden w-64 px-4 py-3 md:table-cell">
                    <div className="space-y-1">
                      <div className="h-2 rounded-full bg-slate-100">
                        <div className={`h-2 rounded-full ${r.fcepl >= 0 ? "bg-emerald-500" : "bg-rose-500"}`} style={{ width: `${(Math.abs(r.fcepl) / max) * 100}%` }} />
                      </div>
                      <div className="h-2 rounded-full bg-slate-100">
                        <div className="h-2 rounded-full bg-slate-400" style={{ width: `${(Math.abs(r.market) / max) * 100}%` }} />
                      </div>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function ReturnsPage() {
  const [data, beta] = await Promise.all([getReturns(), getBeta()]);
  const years = data?.rows.filter((r) => r.kind === "year") ?? [];
  const halves = data?.rows.filter((r) => r.kind === "half").slice(0, 12) ?? [];
  const quarters = data?.rows.filter((r) => r.kind === "quarter").slice(0, 16) ?? [];
  const ytd = years[0];

  return (
    <div>
      <PageHero
        eyebrow="Stock · Returns vs market"
        title="Returns by year, half year and quarter"
        intro="FCEPL's price return for each period, next to a basket of 16 large PSX stocks. Beta is calculated from the same two series."
      >
        <Stat label={`Beta, 1 year (weekly)`} value={beta.beta1y.toFixed(2)} sub={`Correlation ${beta.corr1y.toFixed(2)} over ${beta.n1y} weeks`} />
        <Stat label="Beta, 2 years (weekly)" value={beta.beta2y.toFixed(2)} sub={`Correlation ${beta.corr2y.toFixed(2)} over ${beta.n2y} weeks`} />
        <Stat
          label={ytd ? `FCEPL ${ytd.label}` : "FCEPL year to date"}
          value={ytd ? pct(ytd.fcepl) : "n/a"}
          sub={ytd ? `Basket ${pct(ytd.market)}` : undefined}
          tone={ytd && ytd.fcepl > 0 ? "up" : "down"}
        />
      </PageHero>

      <div className="mx-auto max-w-6xl space-y-12 px-6 py-14">
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">
          <strong>This is not the KSE-100.</strong> Yahoo Finance has no history for the KSE-100 index (I tried every symbol I could find), so the
          &quot;market&quot; here is an equal-weighted basket of 16 large, liquid PSX stocks: {" "}
          HBL, OGDC, LUCK, MCB, PPL, FFC, UBL, MEBL, EFERT, HUBC, PSO, SYS, POL, MARI, FATIMA and BAHL. It moves with the market but not the same as the
          index, so its returns can differ a lot from the KSE-100&apos;s. For the true index, send a KSE-100 daily CSV (for example a TradingView export)
          and I will switch to it.
        </div>

        {data ? (
          <>
            <Table title="Calendar years" rows={years} />
            <Table title="Half years" rows={halves} />
            <Table title="Quarters" rows={quarters} />
          </>
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">Yahoo Finance could not be reached, so the return tables are not available right now.</p>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-[family-name:var(--font-display)] text-lg text-slate-900">How beta is calculated</h3>
            <p className="mt-2 text-sm text-slate-600">
              Beta = covariance of FCEPL&apos;s weekly returns with the basket&apos;s weekly returns, divided by the variance of the basket&apos;s weekly returns.
              Beta 1.0 means it tends to move as much as the market; below 1.0, less; above 1.0, more. Weekly returns are used because FCEPL trades thinly
              (about 9% free float) and daily returns understate beta.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-[family-name:var(--font-display)] text-lg text-slate-900">Read with care</h3>
            <ul className="mt-2 space-y-1 text-sm text-slate-600">
              <li>The 1-year beta ({beta.beta1y.toFixed(2)}) is much higher than the 2-year beta ({beta.beta2y.toFixed(2)}): FCEPL has tracked the market more closely recently.</li>
              <li>The correlation is only {beta.corr1y.toFixed(2)} to {beta.corr2y.toFixed(2)}, so beta explains a small part of FCEPL&apos;s moves.</li>
              <li>Returns are price returns from month-end closes, without dividends. &quot;To date&quot; rows run to the latest close.</li>
            </ul>
          </div>
        </div>

        <p className="text-sm text-slate-500">
          Source: Yahoo Finance daily, weekly and monthly prices (symbols ending .KA), refreshed hourly; unofficial and can change.
          {!beta.live && " Beta shown is the last saved value because Yahoo could not be reached."}
        </p>
      </div>
    </div>
  );
}
