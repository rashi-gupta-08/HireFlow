import { useState } from "react";
import { AdminSidebar } from "../components/AdminSidebar";
import {
  FileText, Download, Calendar, Filter,
  CheckCircle2, Clock, Users, TrendingUp, Eye,
} from "lucide-react";
import clsx from "clsx";

const REPORTS = [
  {
    id: 1, title: "Monthly Hiring Summary", category: "Hiring",
    desc: "Complete breakdown of all interviews, offers and hires for the month.",
    date: "Jun 1, 2026", size: "142 KB", status: "Ready", rows: 299,
    columns: ["Date", "Candidate", "Role", "Interviewer", "Score", "Outcome"],
    data: [
      ["Jun 2",  "Arjun Mehta",   "Frontend Dev",  "Priya N.",   "8.2", "Hired"      ],
      ["Jun 5",  "Kavya Iyer",    "Backend Eng",   "Rahul S.",   "7.8", "In Progress"],
      ["Jun 8",  "Priya Sharma",  "ML Engineer",   "Sneha R.",   "9.1", "Shortlisted"],
      ["Jun 10", "Rahul Verma",   "Backend Eng",   "Vikram I.",  "6.4", "Pending"    ],
      ["Jun 12", "Aditya Khanna","React Dev",      "Priya N.",   "8.7", "Shortlisted"],
    ],
  },
  {
    id: 2, title: "Interviewer Performance Report", category: "Performance",
    desc: "Ratings, pass rates and session counts for all active interviewers.",
    date: "Jun 15, 2026", size: "98 KB", status: "Ready", rows: 24,
    columns: ["Interviewer", "Department", "Sessions", "Pass Rate", "Avg Score", "Rating"],
    data: [
      ["Priya Nair",    "Engineering", "48", "76%", "8.1", "4.8"],
      ["Rahul Sharma",  "Engineering", "42", "71%", "7.9", "4.7"],
      ["Meera Pillai",  "Design",      "38", "83%", "8.4", "4.9"],
      ["Aditya Khanna", "Product",     "35", "68%", "7.5", "4.6"],
      ["Sneha Reddy",   "Engineering", "31", "74%", "7.8", "4.7"],
    ],
  },
  {
    id: 3, title: "Candidate Pipeline Report", category: "Pipeline",
    desc: "Current status of all candidates across every stage of the funnel.",
    date: "Jun 20, 2026", size: "210 KB", status: "Ready", rows: 486,
    columns: ["Candidate", "Role", "Stage", "Status", "Applied", "Score"],
    data: [
      ["Arjun Mehta",   "Frontend Dev", "Technical",   "In Progress", "Jun 10", "8.2"],
      ["Priya Sharma",  "ML Engineer",  "Final Round", "Shortlisted", "Jun 8",  "9.1"],
      ["Rahul Verma",   "Backend Eng",  "Screening",   "Pending",     "Jun 14", "—"  ],
      ["Kavya Iyer",    "Backend Eng",  "Sys Design",  "In Progress", "Jun 5",  "7.8"],
      ["Rohan Verma",   "Full Stack",   "Completed",   "Hired",       "May 28", "9.4"],
    ],
  },
  {
    id: 4, title: "Diversity & Inclusion Report", category: "D&I",
    desc: "Demographic breakdown of candidates and hiring outcomes.",
    date: "Jun 22, 2026", size: "76 KB", status: "Ready", rows: 156,
    columns: ["Category", "Applied", "Screened", "Hired", "Rate"],
    data: [
      ["Female",        "186", "98",  "34", "18.3%"],
      ["Male",          "242", "128", "52", "21.5%"],
      ["Non-binary",    "18",  "9",   "3",  "16.7%"],
      ["India",         "198", "107", "41", "20.7%"],
      ["International", "130", "66",  "24", "18.5%"],
    ],
  },
  {
    id: 5, title: "Scorecard Completion Report", category: "Quality",
    desc: "Tracks which interviews have pending or missing scorecards.",
    date: "Jun 25, 2026", size: "54 KB", status: "Pending", rows: 71,
    columns: ["Interview Date", "Candidate", "Interviewer", "Status", "Due Date"],
    data: [
      ["Jun 19", "Arjun Mehta",   "Priya N.",   "Submitted", "Jun 21"],
      ["Jun 20", "Kavya Iyer",    "Rahul S.",   "Pending",   "Jun 22"],
      ["Jun 21", "Priya Sharma",  "Sneha R.",   "Submitted", "Jun 23"],
      ["Jun 22", "Rahul Verma",   "Vikram I.",  "Overdue",   "Jun 24"],
      ["Jun 23", "Aditya Khanna","Priya N.",   "Submitted", "Jun 25"],
    ],
  },
  {
    id: 6, title: "Weekly Activity Digest", category: "Activity",
    desc: "Summary of all HireFlow activity for the current week.",
    date: "Jun 27, 2026", size: "38 KB", status: "Ready", rows: 48,
    columns: ["Day", "Interviews", "Scorecards", "New Candidates", "Hires"],
    data: [
      ["Monday",    "8",  "6", "12", "2"],
      ["Tuesday",   "11", "9", "8",  "3"],
      ["Wednesday", "7",  "7", "15", "1"],
      ["Thursday",  "9",  "8", "10", "2"],
      ["Friday",    "6",  "5", "7",  "1"],
    ],
  },
];

const CATEGORY_COLORS: Record<string, string> = {
  "Hiring":      "#6366f1",
  "Performance": "#10b981",
  "Pipeline":    "#0ea5e9",
  "D&I":         "#f59e0b",
  "Quality":     "#f43f5e",
  "Activity":    "#8b5cf6",
};

function PreviewModal({ report, onClose }: { report: typeof REPORTS[0]; onClose: () => void }) {
  const exportCSV = () => {
    const rows = [report.columns, ...report.data];
    const csv  = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url;
    a.download = `${report.title.toLowerCase().replace(/ /g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden animate-slide-up delay-1">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{report.title}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{report.rows} rows · {report.size} · Generated {report.date}</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={exportCSV}
              className="btn-press h-9 px-4 flex items-center gap-2 rounded-lg text-white text-xs font-semibold"
              style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
              <Download className="w-3.5 h-3.5" /> Download CSV
            </button>
            <button onClick={onClose}
              className="btn-press w-8 h-8 rounded-xl border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all">
              ✕
            </button>
          </div>
        </div>
        <div className="p-6 overflow-auto max-h-[70vh]">
          <p className="text-xs text-slate-400 mb-3 font-medium">
            Showing first {report.data.length} rows of {report.rows}
          </p>
          <div className="rounded-xl border border-slate-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {report.columns.map((col) => (
                    <th key={col} className="px-4 py-3 text-left text-[10px] font-semibold text-slate-400 uppercase tracking-widest whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {report.data.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                    {row.map((cell, j) => (
                      <td key={j} className="px-4 py-3 text-slate-700 whitespace-nowrap">{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminReports() {
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [preview, setPreview] = useState<typeof REPORTS[0] | null>(null);

  const categories = ["All", ...Array.from(new Set(REPORTS.map(r => r.category)))];
  const filtered   = REPORTS.filter(r => categoryFilter === "All" || r.category === categoryFilter);

  const exportAll = () => {
    const allRows = [
      ["Report", "Category", "Date", "Rows", "Size", "Status"],
      ...REPORTS.map(r => [r.title, r.category, r.date, r.rows, r.size, r.status]),
    ];
    const csv  = allRows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = "hireflow-reports.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-screen overflow-auto bg-slate-50 page-enter" style={{ fontFamily: "'Inter', sans-serif" }}>
      <AdminSidebar activeId="reports" />

      <div className="flex-1 flex flex-col overflow-auto">
        <header className="bg-white border-b border-slate-100 px-8 py-4 flex items-center justify-between flex-shrink-0 sticky top-0 z-10 animate-slide-up delay-1">
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest mb-0.5">Admin</p>
            <h1 className="text-xl font-bold text-slate-900">Reports</h1>
          </div>
          <button onClick={exportAll}
            className="btn-press h-9 px-4 flex items-center gap-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            <Download className="w-3.5 h-3.5" /> Export All CSV
          </button>
        </header>

        <div className="px-8 py-6 space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-slide-up delay-1">
            {[
              { label: "Total Reports", value: REPORTS.length,                                     color: "#6366f1", Icon: FileText     },
              { label: "Ready",         value: REPORTS.filter(r => r.status === "Ready").length,   color: "#10b981", Icon: CheckCircle2 },
              { label: "Pending",       value: REPORTS.filter(r => r.status === "Pending").length, color: "#f59e0b", Icon: Clock        },
              { label: "Total Rows",    value: REPORTS.reduce((a, r) => a + r.rows, 0),            color: "#0ea5e9", Icon: TrendingUp   },
            ].map(({ label, value, color, Icon }) => (
              <div key={label} className="card-hover bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">{label}</span>
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: color + "18" }}>
                    <Icon className="w-3.5 h-3.5" style={{ color }} />
                  </div>
                </div>
                <div className="text-2xl font-bold text-slate-900">{value}</div>
              </div>
            ))}
          </div>

          <div className="animate-slide-up delay-2 flex items-center gap-2 flex-wrap">
            <Filter className="w-4 h-4 text-slate-400" />
            {categories.map((c) => (
              <button key={c} onClick={() => setCategoryFilter(c)}
                className={clsx("btn-press px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                  categoryFilter === c ? "text-white" : "bg-white border border-slate-200 text-slate-500 hover:border-slate-300"
                )}
                style={categoryFilter === c ? { background: "linear-gradient(135deg,#10b981,#059669)" } : undefined}>
                {c}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-6">
            {filtered.map((report, i) => {
              const color = CATEGORY_COLORS[report.category] ?? "#6366f1";
              return (
                <div key={report.id}
                  className={clsx("card-hover animate-slide-up bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col gap-4 group", `delay-${Math.min(i + 3, 8)}`)}>
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
                      style={{ background: color + "15" }}>
                      <FileText className="w-4 h-4" style={{ color }} />
                    </div>
                    <span className={clsx("text-[10px] font-bold px-2 py-0.5 rounded-full border",
                      report.status === "Ready"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    )}>
                      {report.status}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-widest" style={{ color }}>
                      {report.category}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 mt-1">{report.title}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{report.desc}</p>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{report.date}</span>
                    <span className="flex items-center gap-1"><Users className="w-3 h-3" />{report.rows} rows</span>
                    <span>{report.size}</span>
                  </div>

                  <div className="flex gap-2 mt-auto">
                    <button onClick={() => setPreview(report)}
                      className="btn-press flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-all">
                      <Eye className="w-3.5 h-3.5" /> Preview
                    </button>
                    <button onClick={() => {
                      const rows = [report.columns, ...report.data];
                      const csv  = rows.map(r => r.join(",")).join("\n");
                      const blob = new Blob([csv], { type: "text/csv" });
                      const url  = URL.createObjectURL(blob);
                      const a    = document.createElement("a");
                      a.href = url;
                      a.download = `${report.title.toLowerCase().replace(/ /g, "-")}.csv`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                      className="btn-press flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-white text-xs font-semibold transition-all"
                      style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {preview && <PreviewModal report={preview} onClose={() => setPreview(null)} />}
    </div>
  );
}