// app/news/page.tsx
import { getAnnouncements } from "@/lib/psx";

export const revalidate = 3600; // refresh from PSX at most once an hour

// Fallback shown only if PSX cannot be reached (last saved list, Apr 2025).
const fallback = [
  { date: "Apr 14, 2025", title: "Board Meeting 1st Quarter 2025", category: "Board Meetings" },
  { date: "Mar 27, 2025", title: "Transmission of Annual Report for the Year Ended 2024", category: "Others" },
  { date: "Feb 14, 2025", title: "Financial Results for the Year Ended 2024", category: "Financial Results" },
];

// Key facts read from the filing PDFs (saved under images/). Keyed by "date|title".
const summaries: Record<string, string> = {
  "Oct 26, 2026|Financial Results for the 3rd Quarter 2026":
    "Board approved the unaudited results for the nine months to Sep 30, 2026 on Oct 23, 2026. Q3 profit after tax PKR 2.07B (Q3 2025: 0.77B), EPS PKR 2.69; nine-month EPS PKR 8.43. No cash dividend and no bonus/right shares recommended.",
  "Oct 30, 2026|Transmission of 3rd Quarterly Report for the Period Ended September 2026":
    "Nine months to Sep 30, 2026: net sales PKR 88.4B (+10.1%), operating profit PKR 10.7B (+53.3%), profit after tax PKR 6.5B (+209%), EPS PKR 8.43 (2025: 2.73). Dairy-Based Products PKR 76.1B (+9%); Omore frozen desserts PKR 12.2B (+18.3%); gross margin up 400 bps.",
  "Nov 23, 2026|Appointment of Executive Director":
    "The Board of Directors appointed Mr. Usman Zaheer Ahmed, Chief Executive Officer, as an Executive Director with effect from November 23, 2026. Notice signed by Saniya Saeed Khan, Company Secretary, addressed to the Pakistan Stock Exchange (copy to SECP).",
};

const badge: Record<string, string> = {
  "Financial Results": "bg-emerald-100 text-emerald-700",
  "Board Meetings": "bg-sky-100 text-sky-700",
  Others: "bg-slate-100 text-slate-600",
};

export default async function NewsPage() {
  const { items, live } = await getAnnouncements();
  const rows: { date: string; title: string; category: string; pdf?: string }[] = live ? items : fallback;
  const latest = rows[0];
  const latestSummary = latest ? summaries[`${latest.date}|${latest.title}`] : undefined;

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <h1 className="text-2xl font-bold mb-1">FCEPL News & Announcements</h1>
      <p className="mb-6 text-sm text-slate-500">
        Source:{" "}
        <a className="text-emerald-600 underline" href="https://dps.psx.com.pk/announcements/companies" target="_blank" rel="noopener noreferrer">
          PSX company announcements
        </a>{" "}
        · refreshes hourly
        {!live && " · (PSX unreachable, showing last saved list)"}
      </p>

      {latest && latestSummary && (
        <section className="mb-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">Latest announcement</p>
          <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
            <div><dt className="text-slate-500">Date</dt><dd className="font-semibold text-slate-900">{latest.date}</dd></div>
            <div><dt className="text-slate-500">Category</dt><dd className="font-semibold text-slate-900">{latest.category}</dd></div>
            <div><dt className="text-slate-500">Title</dt><dd className="font-semibold text-slate-900">{latest.title}</dd></div>
          </dl>
          <p className="mt-4 max-w-3xl text-slate-700">{latestSummary}</p>
          {latest.pdf && (
            <a className="mt-3 inline-block text-sm font-medium text-emerald-700 underline" href={latest.pdf} target="_blank" rel="noopener noreferrer">
              Read the filing (PDF)
            </a>
          )}
        </section>
      )}

      <div className="overflow-x-auto">
        <table className="w-full table-auto border border-gray-300 text-sm">
          <thead className="bg-gray-100 font-semibold text-left">
            <tr>
              <th className="border px-4 py-2">Date</th>
              <th className="border px-4 py-2">Category</th>
              <th className="border px-4 py-2">Title</th>
              <th className="border px-4 py-2">Document</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="border px-4 py-2 whitespace-nowrap">{r.date}</td>
                <td className="border px-4 py-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs ${badge[r.category] ?? badge.Others}`}>{r.category}</span>
                </td>
                <td className="border px-4 py-2">
                  {r.title}
                  {summaries[`${r.date}|${r.title}`] && (
                    <p className="mt-1 text-xs text-slate-500">{summaries[`${r.date}|${r.title}`]}</p>
                  )}
                </td>
                <td className="border px-4 py-2">
                  {r.pdf ? (
                    <a className="text-emerald-600 underline" href={r.pdf} target="_blank" rel="noopener noreferrer">PDF</a>
                  ) : (
                    "-"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
