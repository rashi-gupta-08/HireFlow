import { useState } from "react";
import { AdminSidebar } from "../components/AdminSidebar";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import {
  Search, Star, X, Calendar, Video,
  TrendingUp, Award, Clock, Plus, Mail,
} from "lucide-react";
import clsx from "clsx";

const INTERVIEWERS = [
  { id: 1, name: "Priya Nair",      email: "priya.n@hireflow.com",    dept: "Engineering", level: "Senior",  sessions: 48, rating: 4.8, passRate: 76, avgDuration: 54, status: "Available",  color: "#8b5cf6", joined: "Jan 2025", speciality: ["Frontend", "React", "System Design"]       },
  { id: 2, name: "Rahul Sharma",    email: "rahul.s@hireflow.com",    dept: "Engineering", level: "Lead",    sessions: 42, rating: 4.7, passRate: 71, avgDuration: 58, status: "In Session", color: "#0ea5e9", joined: "Mar 2024", speciality: ["Backend", "Java", "Microservices"]          },
  { id: 3, name: "Meera Pillai",    email: "meera.p@hireflow.com",    dept: "Design",      level: "Senior",  sessions: 38, rating: 4.9, passRate: 83, avgDuration: 48, status: "Available",  color: "#f43f5e", joined: "Jun 2024", speciality: ["UI/UX", "Figma", "Product Design"]          },
  { id: 4, name: "Aditya Khanna",   email: "aditya.k@hireflow.com",   dept: "Product",     level: "Manager", sessions: 35, rating: 4.6, passRate: 68, avgDuration: 62, status: "Offline",    color: "#f59e0b", joined: "Sep 2024", speciality: ["Product Strategy", "Roadmapping"]           },
  { id: 5, name: "Sneha Reddy",     email: "sneha.r@hireflow.com",    dept: "Engineering", level: "Senior",  sessions: 31, rating: 4.7, passRate: 74, avgDuration: 51, status: "Available",  color: "#14b8a6", joined: "Nov 2024", speciality: ["DevOps", "AWS", "Kubernetes"]               },
  { id: 6, name: "Vikram Iyer",     email: "vikram.i@hireflow.com",   dept: "Engineering", level: "Lead",    sessions: 27, rating: 4.5, passRate: 69, avgDuration: 55, status: "In Session", color: "#6366f1", joined: "Feb 2025", speciality: ["ML/AI", "Python", "TensorFlow"]             },
  { id: 7, name: "Ananya Singh",    email: "ananya.s@hireflow.com",   dept: "Design",      level: "Mid",     sessions: 19, rating: 4.3, passRate: 65, avgDuration: 45, status: "Available",  color: "#ec4899", joined: "Apr 2025", speciality: ["Brand Design", "Motion Graphics"]           },
  { id: 8, name: "Kabir Sinha",     email: "kabir.s@hireflow.com",    dept: "Engineering", level: "Senior",  sessions: 15, rating: 4.6, passRate: 72, avgDuration: 57, status: "Offline",    color: "#84cc16", joined: "May 2025", speciality: ["Mobile", "Android", "Kotlin"]               },
];

const STATUS_CONFIG: Record<string, { bg: string; text: string; dot: string }> = {
  "Available":  { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-400" },
  "In Session": { bg: "bg-blue-50",    text: "text-blue-700",    dot: "bg-blue-400"    },
  "Offline":    { bg: "bg-slate-100",  text: "text-slate-500",   dot: "bg-slate-300"   },
};

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1,2,3,4,5].map((s) => (
        <Star key={s} className={clsx("w-3 h-3", s <= Math.round(rating) ? "text-amber-400 fill-amber-400" : "text-slate-200")} />
      ))}
      <span className="text-xs font-bold text-slate-700 ml-1">{rating}</span>
    </div>
  );
}

function InterviewerModal({ interviewer, onClose }: { interviewer: typeof INTERVIEWERS[0]; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<"overview" | "schedule" | "reviews">("overview");
  const cfg = STATUS_CONFIG[interviewer.status];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-slide-up delay-1">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="w-14 h-14">
              <AvatarFallback className="text-white font-bold text-base" style={{ background: interviewer.color }}>
                {initials(interviewer.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{interviewer.name}</h2>
              <p className="text-sm text-slate-500">{interviewer.level} · {interviewer.dept}</p>
              <StarRating rating={interviewer.rating} />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={clsx("inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full", cfg.bg, cfg.text)}>
              <span className={clsx("w-1.5 h-1.5 rounded-full", cfg.dot)} />
              {interviewer.status}
            </span>
            <button onClick={onClose}
              className="w-8 h-8 rounded-xl border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all btn-press">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex border-b border-slate-100 px-6">
          {(["overview", "schedule", "reviews"] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={clsx("py-3 px-4 text-xs font-semibold capitalize transition-all border-b-2 -mb-px",
                activeTab === tab ? "border-indigo-500 text-indigo-600" : "border-transparent text-slate-400 hover:text-slate-600"
              )}>
              {tab}
            </button>
          ))}
        </div>

        <div className="p-6 overflow-y-auto max-h-[55vh]">
          {activeTab === "overview" && (
            <div className="space-y-5">
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: "Sessions",  value: interviewer.sessions,          Icon: Video,      color: "#6366f1" },
                  { label: "Rating",    value: interviewer.rating,            Icon: Star,       color: "#f59e0b" },
                  { label: "Pass Rate", value: `${interviewer.passRate}%`,    Icon: TrendingUp, color: "#10b981" },
                  { label: "Avg Time",  value: `${interviewer.avgDuration}m`, Icon: Clock,      color: "#0ea5e9" },
                ].map(({ label, value, Icon, color }) => (
                  <div key={label} className="p-3 rounded-xl bg-slate-50 text-center">
                    <Icon className="w-4 h-4 mx-auto mb-1.5" style={{ color }} />
                    <div className="text-lg font-bold text-slate-900">{value}</div>
                    <div className="text-[10px] text-slate-400">{label}</div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                <Mail className="w-4 h-4 text-slate-400" />
                <span className="text-sm text-slate-600">{interviewer.email}</span>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Specialities</p>
                <div className="flex flex-wrap gap-2">
                  {interviewer.speciality.map((s) => (
                    <span key={s} className="text-xs font-medium px-3 py-1 rounded-full border border-indigo-100 bg-indigo-50 text-indigo-600">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Calendar className="w-3.5 h-3.5" />
                Joined {interviewer.joined}
              </div>

              <div className="flex gap-3 pt-2">
                <button className="btn-press flex-1 py-2.5 rounded-xl text-white text-sm font-semibold"
                  style={{ background: "linear-gradient(135deg, #4f46e5, #7c3aed)" }}>
                  Assign Interview
                </button>
                <button className="btn-press flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-all">
                  Send Message
                </button>
              </div>
            </div>
          )}

          {activeTab === "schedule" && (
            <div className="space-y-3">
              {["Mon Jun 23", "Tue Jun 24", "Wed Jun 25"].map((day, di) => (
                <div key={day}>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">{day}</p>
                  {[1,2].map((_, i) => (
                    <div key={i} className="card-hover flex items-center gap-4 p-4 rounded-xl border border-slate-100 mb-2">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: "rgba(99,102,241,0.08)" }}>
                        <Video className="w-4 h-4 text-indigo-500" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-semibold text-slate-800">
                          {["Frontend Assessment", "System Design Round", "Backend Deep Dive", "Culture Fit", "ML Case Study", "React Performance"][di * 2 + i]}
                        </div>
                        <div className="text-xs text-slate-400">
                          {["2:00 PM", "4:00 PM", "10:00 AM", "3:00 PM", "11:00 AM", "5:00 PM"][di * 2 + i]} · 60 min
                        </div>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                        Scheduled
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="space-y-3">
              {[
                { reviewer: "Neha Kapoor",  score: 5, text: "One of the most structured interviewers we have. Candidates always leave with a clear understanding of how they performed.", date: "Jun 20" },
                { reviewer: "HR Team",      score: 4, text: "Consistently thorough technical assessments with detailed scorecards. Occasionally runs slightly over the allotted time.", date: "Jun 15" },
                { reviewer: "Vikram Iyer",  score: 5, text: "Sets candidates at ease without compromising on technical rigour. A strong asset to our hiring process.", date: "Jun 10" },
              ].map((r, i) => (
                <div key={i} className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-800">{r.reviewer}</span>
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[1,2,3,4,5].map((s) => (
                          <Star key={s} className={clsx("w-3 h-3", s <= r.score ? "text-amber-400 fill-amber-400" : "text-slate-200")} />
                        ))}
                      </div>
                      <span className="text-xs text-slate-400">{r.date}</span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600">{r.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Interviewers() {
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [selected, setSelected] = useState<typeof INTERVIEWERS[0] | null>(null);

  const filtered = INTERVIEWERS.filter((iv) => {
    const matchSearch = iv.name.toLowerCase().includes(search.toLowerCase()) ||
      iv.dept.toLowerCase().includes(search.toLowerCase()) ||
      iv.email.toLowerCase().includes(search.toLowerCase());
    const matchDept = deptFilter === "All" || iv.dept === deptFilter;
    return matchSearch && matchDept;
  });

  return (
    <div className="flex h-screen overflow-auto bg-slate-50 page-enter" style={{ fontFamily: "'Inter', sans-serif" }}>
      <AdminSidebar activeId="interviewers" />

      <div className="flex-1 flex flex-col overflow-auto">
        <header className="bg-white border-b border-slate-100 px-8 py-4 flex items-center justify-between flex-shrink-0 sticky top-0 z-10 animate-slide-up delay-1">
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest mb-0.5">Admin</p>
            <h1 className="text-xl font-bold text-slate-900">Interviewers</h1>
          </div>
          <button className="btn-press h-9 px-4 flex items-center gap-2 rounded-lg text-white text-xs font-semibold"
            style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}>
            <Plus className="w-3.5 h-3.5" /> Add Interviewer
          </button>
        </header>

        <div className="px-8 py-6 space-y-5">
          <div className="grid grid-cols-4 gap-4 animate-slide-up delay-1">
            {[
              { label: "Total Interviewers", value: INTERVIEWERS.length,                                         color: "#6366f1" },
              { label: "Available Now",       value: INTERVIEWERS.filter(i => i.status === "Available").length,  color: "#10b981" },
              { label: "In Session",          value: INTERVIEWERS.filter(i => i.status === "In Session").length, color: "#0ea5e9" },
              { label: "Avg Rating",          value: (INTERVIEWERS.reduce((a,b) => a + b.rating, 0) / INTERVIEWERS.length).toFixed(1), color: "#f59e0b" },
            ].map(({ label, value, color }) => (
              <div key={label} className="card-hover bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <div className="text-2xl font-bold" style={{ color }}>{value}</div>
                <div className="text-xs text-slate-400 mt-1">{label}</div>
              </div>
            ))}
          </div>

          <div className="animate-slide-up delay-2 flex items-center gap-3 flex-wrap">
            <div className="flex-1 relative min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, department or email..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:border-indigo-400 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] transition-all" />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {["All", "Engineering", "Design", "Product"].map((d) => (
                <button key={d} onClick={() => setDeptFilter(d)}
                  className={clsx("btn-press px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                    deptFilter === d ? "text-white" : "bg-white border border-slate-200 text-slate-500 hover:border-slate-300"
                  )}
                  style={deptFilter === d ? { background: "linear-gradient(135deg, #10b981, #059669)" } : undefined}>
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((iv, i) => {
              const cfg = STATUS_CONFIG[iv.status];
              return (
                <div key={iv.id} onClick={() => setSelected(iv)}
                  className={clsx("card-hover animate-slide-up bg-white rounded-2xl border border-slate-100 shadow-sm p-5 cursor-pointer group", `delay-${Math.min(i + 3, 8)}`)}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-11 h-11 transition-transform group-hover:scale-105">
                        <AvatarFallback className="text-white font-bold text-sm" style={{ background: iv.color }}>
                          {initials(iv.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="text-sm font-bold text-slate-900">{iv.name}</div>
                        <div className="text-xs text-slate-400">{iv.level} · {iv.dept}</div>
                      </div>
                    </div>
                    <span className={clsx("inline-flex items-center gap-1.5 text-[10px] font-semibold px-2 py-1 rounded-full", cfg.bg, cfg.text)}>
                      <span className={clsx("w-1.5 h-1.5 rounded-full", cfg.dot, iv.status === "Available" && "pulse-dot")} />
                      {iv.status}
                    </span>
                  </div>

                  <StarRating rating={iv.rating} />

                  <div className="grid grid-cols-3 gap-2 mt-4">
                    {[
                      { label: "Sessions",  value: iv.sessions        },
                      { label: "Pass Rate", value: `${iv.passRate}%`  },
                      { label: "Avg Time",  value: `${iv.avgDuration}m` },
                    ].map(({ label, value }) => (
                      <div key={label} className="text-center p-2 rounded-xl bg-slate-50">
                        <div className="text-sm font-bold text-slate-800">{value}</div>
                        <div className="text-[10px] text-slate-400">{label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {iv.speciality.slice(0, 2).map((s) => (
                      <span key={s} className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100">
                        {s}
                      </span>
                    ))}
                    {iv.speciality.length > 2 && (
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                        +{iv.speciality.length - 2}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-12 text-slate-400 text-sm bg-white rounded-2xl border border-slate-100">
              No interviewers match your search.
            </div>
          )}
        </div>
      </div>

      {selected && <InterviewerModal interviewer={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}