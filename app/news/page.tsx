// app/news/page.tsx
import { getAnnouncements } from "@/lib/psx";

export const revalidate = 3600; // refresh from PSX at most once an hour

// Fallback shown only if PSX cannot be reached (last saved list, Apr 2025).
const fallback = [
  { date: "Apr 14, 2025", title: "Board Meeting 1st Quarter 2025", category: "Board Meetings" },
  { date: "Mar 27, 2025", title: "Transmission of Annual Report for the Year Ended 2024", category: "Others" },
  { date: "Feb 14, 2025", title: "Financial Results for the Year Ended 2024", category: "Financial Results" },
];

const badge: Record<string, string> = {
  "Financial Results": "bg-emerald-100 text-emerald-700",
  "Board Meetings": "bg-sky-100 text-sky-700",
  Others: "bg-slate-100 text-slate-600",
};

export default async function NewsPage() {
  const { items, live } = await getAnnouncements();
  const rows: { date: string; title: string; category: string; pdf?: string }[] = live ? items : fallback;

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
                <td className="border px-4 py-2">{r.title}</td>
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
