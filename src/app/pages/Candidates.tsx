import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { InterviewerSidebar } from "../components/InterviewerSidebar";
import { AdminSidebar } from "../components/AdminSidebar";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import {
  Search, Filter, ChevronRight, Mail, Phone, MapPin,
  Calendar, Star, X, Download, Plus,
} from "lucide-react";
import clsx from "clsx";

const CANDIDATES = [
  { id: 1, name: "Arjun Mehta",     email: "arjun.mehta@gmail.com",    phone: "+91 98765 43210", location: "Bangalore, IN",     role: "Senior Frontend Developer", status: "In Progress", stage: "Technical Round", score: 8.2, interviews: 3, color: "#6366f1", applied: "Jun 10, 2026" },
  { id: 2, name: "Priya Sharma",    email: "priya.sharma@gmail.com",   phone: "+91 87654 32109", location: "Mumbai, IN",        role: "ML Engineer",               status: "Shortlisted",  stage: "Final Round",     score: 9.1, interviews: 4, color: "#10b981", applied: "Jun 8, 2026"  },
  { id: 3, name: "Rahul Verma",     email: "rahul.verma@gmail.com",    phone: "+91 76543 21098", location: "Delhi, IN",         role: "Backend Engineer",          status: "Pending",      stage: "Screening",       score: 0,   interviews: 1, color: "#f59e0b", applied: "Jun 14, 2026" },
  { id: 4, name: "Kavya Iyer",      email: "kavya.iyer@gmail.com",     phone: "+91 91234 56789", location: "Chennai, IN",       role: "Backend Engineer",          status: "In Progress",  stage: "System Design",   score: 7.8, interviews: 2, color: "#0ea5e9", applied: "Jun 5, 2026"  },
  { id: 5, name: "Rohan Verma",     email: "rohan.verma@gmail.com",    phone: "+91 90876 54321", location: "Pune, IN",          role: "Full Stack Developer",      status: "Hired",        stage: "Completed",       score: 9.4, interviews: 5, color: "#8b5cf6", applied: "May 28, 2026" },
  { id: 6, name: "Ananya Patel",    email: "ananya.patel@gmail.com",   phone: "+91 65432 10987", location: "Hyderabad, IN",     role: "DevOps Engineer",           status: "Rejected",     stage: "Technical Round", score: 5.2, interviews: 2, color: "#f43f5e", applied: "Jun 1, 2026"  },
  { id: 7, name: "Aditya Khanna",   email: "aditya.khanna@gmail.com",  phone: "+91 54321 09876", location: "Gurgaon, IN",       role: "React Developer",           status: "Shortlisted",  stage: "HR Round",        score: 8.7, interviews: 3, color: "#14b8a6", applied: "Jun 12, 2026" },
  { id: 8, name: "Divya Nair",      email: "divya.nair@gmail.com",     phone: "+91 99887 76655", location: "Kochi, IN",         role: "Senior Frontend Developer", status: "In Progress",  stage: "Technical Round", score: 7.5, interviews: 2, color: "#f97316", applied: "Jun 7, 2026"  },
];

const STATUS_CONFIG: Record<string, { bg: string; text: string; border: string }> = {
  "In Progress": { bg: "bg-blue-50",    text: "text-blue-700",    border: "border-blue-200"    },
  "Shortlisted": { bg: "bg-indigo-50",  text: "text-indigo-700",  border: "border-indigo-200"  },
  "Pending":     { bg: "bg-amber-50",   text: "text-amber-700",   border: "border-amber-200"   },
  "Hired":       { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  "Rejected":    { bg: "bg-red-50",     text: "text-red-600",     border: "border-red-200"     },
};

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function ScoreBar({ score }: { score: number }) {
  if (score === 0) return <span className="text-xs text-slate-400">Not scored</span>;
  const color = score >= 8.5 ? "#10b981" : score >= 7 ? "#6366f1" : score >= 5 ? "#f59e0b" : "#f43f5e";
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${score * 10}%`, background: color }} />
      </div>
      <span className="text-xs font-bold" style={{ color }}>{score}</span>
    </div>
  );
}

function CandidateModal({ candidate, onClose }: { candidate: typeof CANDIDATES[0]; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<"overview" | "interviews" | "notes">("overview");
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState<string[]>([]);
  const cfg = STATUS_CONFIG[candidate.status] ?? STATUS_CONFIG["Pending"];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-slide-up delay-1">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="w-12 h-12">
              <AvatarFallback className="text-white font-bold text-sm" style={{ background: candidate.color }}>
                {initials(candidate.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{candidate.name}</h2>
              <p className="text-sm text-slate-500">{candidate.role}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={clsx("text-xs font-semibold px-2.5 py-1 rounded-full border", cfg.bg, cfg.text, cfg.border)}>
              {candidate.status}
            </span>
            <button onClick={onClose}
              className="w-8 h-8 rounded-xl border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:border-slate-300 transition-all btn-press">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100 px-6">
          {(["overview", "interviews", "notes"] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={clsx("py-3 px-4 text-xs font-semibold capitalize transition-all border-b-2 -mb-px",
                activeTab === tab ? "border-indigo-500 text-indigo-600" : "border-transparent text-slate-400 hover:text-slate-600"
              )}>
              {tab}
            </button>
          ))}
        </div>

        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {activeTab === "overview" && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Email",    value: candidate.email,    Icon: Mail     },
                  { label: "Phone",    value: candidate.phone,    Icon: Phone    },
                  { label: "Location", value: candidate.location, Icon: MapPin   },
                  { label: "Applied",  value: candidate.applied,  Icon: Calendar },
                ].map(({ label, value, Icon }) => (
                  <div key={label} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-3.5 h-3.5 text-slate-500" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">{label}</p>
                      <p className="text-sm font-medium text-slate-700 mt-0.5">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-slate-50 text-center">
                  <div className="text-2xl font-bold text-slate-900">{candidate.interviews}</div>
                  <div className="text-xs text-slate-400 mt-1">Interviews</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 text-center">
                  <div className="text-2xl font-bold text-slate-900">{candidate.score || "—"}</div>
                  <div className="text-xs text-slate-400 mt-1">Avg Score</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 text-center">
                  <div className="text-sm font-bold text-slate-900">{candidate.stage}</div>
                  <div className="text-xs text-slate-400 mt-1">Current Stage</div>
                </div>
              </div>

              <div className="flex gap-3">
                <button className="btn-press flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all"
                  style={{ background: "linear-gradient(135deg, #4f46e5, #7c3aed)" }}>
                  Schedule Interview
                </button>
                <button className="btn-press flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-all">
                  Send Email
                </button>
              </div>
            </div>
          )}

          {activeTab === "interviews" && (
            <div className="space-y-3">
              {Array.from({ length: candidate.interviews }).map((_, i) => (
                <div key={i} className="card-hover flex items-center gap-4 p-4 rounded-xl border border-slate-100">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: "rgba(99,102,241,0.08)" }}>
                    <Calendar className="w-4 h-4 text-indigo-500" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-slate-800">Round {i + 1}</div>
                    <div className="text-xs text-slate-400">Jun {10 + i}, 2026 · 60 min</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    <span className="text-sm font-bold text-slate-700">{(7 + i * 0.5).toFixed(1)}</span>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Passed
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeTab === "notes" && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <input value={note} onChange={(e) => setNote(e.target.value)}
                  placeholder="Add a note about this candidate..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-400 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] transition-all"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && note.trim()) { setNotes((n) => [note.trim(), ...n]); setNote(""); }
                  }} />
                <button onClick={() => { if (note.trim()) { setNotes((n) => [note.trim(), ...n]); setNote(""); } }}
                  className="btn-press px-4 py-2.5 rounded-xl text-white text-sm font-semibold"
                  style={{ background: "linear-gradient(135deg, #4f46e5, #7c3aed)" }}>
                  Add
                </button>
              </div>
              {notes.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">No notes yet. Add one above!</div>
              ) : (
                notes.map((n, i) => (
                  <div key={i} className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-700 flex items-start justify-between gap-3">
                    <span>{n}</span>
                    <button onClick={() => setNotes((ns) => ns.filter((_, j) => j !== i))}
                      className="text-slate-300 hover:text-red-400 transition-colors flex-shrink-0">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Candidates() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState<typeof CANDIDATES[0] | null>(null);

  const filtered = CANDIDATES.filter((c) => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.role.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const Sidebar = user?.role === "admin" ? AdminSidebar : InterviewerSidebar;

  return (
    <div className="flex h-screen overflow-auto bg-slate-50 page-enter" style={{ fontFamily: "'Inter', sans-serif" }}>
      <Sidebar activeId="candidates" />

      <div className="flex-1 flex flex-col overflow-auto">
        <header className="bg-white border-b border-slate-100 px-8 py-4 flex items-center justify-between flex-shrink-0 sticky top-0 z-10 animate-slide-up delay-1">
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest mb-0.5">HireFlow</p>
            <h1 className="text-xl font-bold text-slate-900">Candidates</h1>
          </div>
          <div className="flex items-center gap-3">
            <button className="btn-press h-9 px-4 flex items-center gap-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors">
              <Download className="w-3.5 h-3.5" /> Export
            </button>
            <button className="btn-press h-9 px-4 flex items-center gap-2 rounded-lg text-white text-xs font-semibold transition-all"
              style={{ background: "linear-gradient(135deg, #4f46e5, #7c3aed)" }}>
              <Plus className="w-3.5 h-3.5" /> Add Candidate
            </button>
          </div>
        </header>

        <div className="px-8 py-6 space-y-5">
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 animate-slide-up delay-1">
            {[
              { label: "Total",       value: CANDIDATES.length,                                         color: "#6366f1" },
              { label: "In Progress", value: CANDIDATES.filter(c => c.status === "In Progress").length, color: "#0ea5e9" },
              { label: "Shortlisted", value: CANDIDATES.filter(c => c.status === "Shortlisted").length, color: "#8b5cf6" },
              { label: "Hired",       value: CANDIDATES.filter(c => c.status === "Hired").length,       color: "#10b981" },
              { label: "Rejected",    value: CANDIDATES.filter(c => c.status === "Rejected").length,    color: "#f43f5e" },
            ].map(({ label, value, color }) => (
              <div key={label} className="card-hover bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
                <div className="text-2xl font-bold" style={{ color }}>{value}</div>
                <div className="text-xs text-slate-400 mt-1">{label}</div>
              </div>
            ))}
          </div>

          {/* Search + Filter */}
          <div className="animate-slide-up delay-2 flex items-center gap-3 flex-wrap">
            <div className="flex-1 relative min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, role or email..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:border-indigo-400 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] transition-all" />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Filter className="w-4 h-4 text-slate-400" />
              {["All", "In Progress", "Shortlisted", "Hired", "Rejected", "Pending"].map((s) => (
                <button key={s} onClick={() => setStatusFilter(s)}
                  className={clsx("btn-press px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                    statusFilter === s ? "text-white shadow-sm" : "bg-white border border-slate-200 text-slate-500 hover:border-slate-300"
                  )}
                  style={statusFilter === s ? { background: "linear-gradient(135deg, #4f46e5, #7c3aed)" } : undefined}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="animate-slide-up delay-3 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  {["Candidate", "Role", "Stage", "Score", "Status", "Applied", ""].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-400 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((c, i) => {
                  const cfg = STATUS_CONFIG[c.status] ?? STATUS_CONFIG["Pending"];
                  return (
                    <tr key={c.id}
                      className={clsx("hover:bg-slate-50/70 transition-colors cursor-pointer animate-slide-up", `delay-${Math.min(i + 3, 8)}`)}
                      onClick={() => setSelected(c)}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8 flex-shrink-0">
                            <AvatarFallback className="text-white text-xs font-bold" style={{ background: c.color }}>
                              {initials(c.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="text-sm font-semibold text-slate-800">{c.name}</div>
                            <div className="text-xs text-slate-400">{c.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600">{c.role}</td>
                      <td className="px-5 py-4 text-sm text-slate-500">{c.stage}</td>
                      <td className="px-5 py-4"><ScoreBar score={c.score} /></td>
                      <td className="px-5 py-4">
                        <span className={clsx("text-xs font-semibold px-2.5 py-1 rounded-full border", cfg.bg, cfg.text, cfg.border)}>
                          {c.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-400">{c.applied}</td>
                      <td className="px-5 py-4">
                        <ChevronRight className="w-4 h-4 text-slate-300" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-slate-400 text-sm">No candidates match your search.</div>
            )}
          </div>
        </div>
      </div>

      {selected && <CandidateModal candidate={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}