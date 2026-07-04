import { useState } from "react";
import { InterviewerSidebar } from "../components/InterviewerSidebar";
import {
  AreaChart, Area, BarChart, Bar, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { TrendingUp, Award, Clock, Video, Download } from "lucide-react";
import clsx from "clsx";

const MONTHLY = [
  { month: "Jan", interviews: 8,  passed: 6  },
  { month: "Feb", interviews: 11, passed: 8  },
  { month: "Mar", interviews: 9,  passed: 7  },
  { month: "Apr", interviews: 14, passed: 11 },
  { month: "May", interviews: 12, passed: 9  },
  { month: "Jun", interviews: 16, passed: 13 },
];

const BY_TYPE = [
  { type: "Technical",    count: 28 },
  { type: "System Design",count: 14 },
  { type: "Behavioural",  count: 9  },
  { type: "Culture Fit",  count: 6  },
];

const SKILLS = [
  { skill: "Technical",     score: 88 },
  { skill: "Communication", score: 92 },
  { skill: "Fairness",      score: 95 },
  { skill: "Timeliness",    score: 78 },
  { skill: "Feedback",      score: 85 },
  { skill: "Preparation",   score: 90 },
];

function KpiCard({ label, value, sub, Icon, accent, delay }: {
  label: string; value: string; sub: string; Icon: React.ElementType; accent: string; delay: string;
}) {
  return (
    <div className={clsx("card-hover animate-slide-up bg-white rounded-2xl border border-slate-100 shadow-sm p-5", delay)}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">{label}</span>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: accent + "18" }}>
          <Icon className="w-4 h-4" style={{ color: accent }} />
        </div>
      </div>
      <div className="text-3xl font-bold text-slate-900 tracking-tight">{value}</div>
      <div className="text-xs text-slate-400 mt-2">{sub}</div>
    </div>
  );
}

export function InterviewerAnalytics() {
  const [period, setPeriod] = useState("6m");

  const exportCSV = () => {
    const rows = [
      ["Month", "Interviews", "Passed"],
      ...MONTHLY.map(r => [r.month, r.interviews, r.passed]),
    ];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = "my-analytics.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-screen overflow-auto bg-slate-50 page-enter" style={{ fontFamily: "'Inter', sans-serif" }}>
      <InterviewerSidebar activeId="analytics" />

      <div className="flex-1 flex flex-col overflow-auto">
        <header className="bg-white border-b border-slate-100 px-8 py-4 flex items-center justify-between flex-shrink-0 sticky top-0 z-10 animate-slide-up delay-1">
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest mb-0.5">Interviewer</p>
            <h1 className="text-xl font-bold text-slate-900">My Analytics</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex rounded-lg border border-slate-200 overflow-hidden">
              {["3m","6m","1y"].map((p) => (
                <button key={p} onClick={() => setPeriod(p)}
                  className={clsx("px-3 py-1.5 text-xs font-semibold transition-all btn-press",
                    period === p ? "text-white" : "text-slate-500 hover:bg-slate-50"
                  )}
                  style={period === p ? { background: "linear-gradient(135deg,#4f46e5,#7c3aed)" } : undefined}>
                  {p}
                </button>
              ))}
            </div>
            <button onClick={exportCSV}
              className="btn-press h-9 px-4 flex items-center gap-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors">
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>
        </header>

        <div className="px-8 py-6 space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Total Sessions"  value="70"  sub="Since joining"       Icon={Video}      accent="#6366f1" delay="delay-1" />
            <KpiCard label="Pass Rate"       value="82%" sub="+4% vs last quarter" Icon={TrendingUp}  accent="#10b981" delay="delay-2" />
            <KpiCard label="Avg Score Given" value="7.9" sub="Out of 10"           Icon={Award}       accent="#f59e0b" delay="delay-3" />
            <KpiCard label="Avg Duration"    value="54m" sub="Per session"         Icon={Clock}       accent="#0ea5e9" delay="delay-4" />
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 animate-slide-up delay-3">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Interview Volume</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Monthly breakdown</p>
                </div>
                <div className="flex items-center gap-4 text-[11px] text-slate-500">
                  <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-indigo-500" />Total</div>
                  <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500" />Passed</div>
                </div>
              </div>
              <div className="animate-chart">
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={MONTHLY} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gI" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gP" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ borderRadius: "10px", fontSize: "12px", border: "1px solid #e2e8f0" }} />
                    <Area type="monotone" dataKey="interviews" stroke="#6366f1" strokeWidth={2.5} fill="url(#gI)" dot={false} activeDot={{ r: 4 }} />
                    <Area type="monotone" dataKey="passed" stroke="#10b981" strokeWidth={2.5} fill="url(#gP)" dot={false} activeDot={{ r: 4 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 animate-slide-up delay-4">
              <div className="mb-5">
                <h2 className="text-sm font-semibold text-slate-900">By Interview Type</h2>
                <p className="text-xs text-slate-400 mt-0.5">Distribution of sessions</p>
              </div>
              <div className="animate-chart">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={BY_TYPE} margin={{ top: 0, right: 8, left: -20, bottom: 0 }} barSize={14}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="type" tick={{ fontSize: 9, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ borderRadius: "10px", fontSize: "12px", border: "1px solid #e2e8f0" }} />
                    <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Skills radar */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pb-6">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 animate-slide-up delay-5">
              <h2 className="text-sm font-semibold text-slate-900 mb-1">Interviewer Skill Ratings</h2>
              <p className="text-xs text-slate-400 mb-4">Based on candidate feedback</p>
              <div className="animate-chart">
                <ResponsiveContainer width="100%" height={240}>
                  <RadarChart data={SKILLS}>
                    <PolarGrid stroke="#f1f5f9" />
                    <PolarAngleAxis dataKey="skill" tick={{ fontSize: 10, fill: "#64748b" }} />
                    <Radar dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} strokeWidth={2} />
                    <Tooltip contentStyle={{ borderRadius: "10px", fontSize: "12px", border: "1px solid #e2e8f0" }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 animate-slide-up delay-6">
              <h2 className="text-sm font-semibold text-slate-900 mb-1">Performance Summary</h2>
              <p className="text-xs text-slate-400 mb-4">How you compare to team average</p>
              <div className="space-y-4">
                {[
                  { label: "Pass Rate",        yours: 82, team: 71, color: "#10b981" },
                  { label: "Avg Score Given",  yours: 79, team: 74, color: "#6366f1" },
                  { label: "Feedback Quality", yours: 90, team: 78, color: "#f59e0b" },
                  { label: "Timeliness",       yours: 78, team: 82, color: "#0ea5e9" },
                ].map(({ label, yours, team, color }) => (
                  <div key={label}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-600">{label}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400">Team: {team}%</span>
                        <span className="font-bold" style={{ color }}>You: {yours}%</span>
                      </div>
                    </div>
                    <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="absolute h-full rounded-full bg-slate-200 transition-all duration-700" style={{ width: `${team}%` }} />
                      <div className="absolute h-full rounded-full transition-all duration-700" style={{ width: `${yours}%`, background: color, opacity: 0.8 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}