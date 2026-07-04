import { useState } from "react";
import { AdminSidebar } from "../components/AdminSidebar";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { TrendingUp, TrendingDown, Download, Users, Clock, Award, Calendar } from "lucide-react";
import clsx from "clsx";

const MONTHLY = [
  { month: "Jan", interviews: 42, hired: 12, rejected: 18 },
  { month: "Feb", interviews: 51, hired: 15, rejected: 22 },
  { month: "Mar", interviews: 48, hired: 14, rejected: 20 },
  { month: "Apr", interviews: 63, hired: 19, rejected: 26 },
  { month: "May", interviews: 58, hired: 17, rejected: 24 },
  { month: "Jun", interviews: 71, hired: 22, rejected: 28 },
];

const BY_DEPT = [
  { dept: "Engineering", interviews: 142, hired: 38, rate: 73 },
  { dept: "Design",      interviews: 54,  hired: 16, rate: 81 },
  { dept: "Product",     interviews: 38,  hired: 11, rate: 68 },
  { dept: "Marketing",   interviews: 29,  hired: 7,  rate: 62 },
  { dept: "HR",          interviews: 18,  hired: 6,  rate: 75 },
];

const PIE_DATA = [
  { name: "Technical",     value: 142, color: "#6366f1" },
  { name: "System Design", value: 68,  color: "#8b5cf6" },
  { name: "Culture Fit",   value: 54,  color: "#10b981" },
  { name: "Behavioural",   value: 47,  color: "#f59e0b" },
  { name: "HR Round",      value: 32,  color: "#0ea5e9" },
];

const TIME_TO_HIRE = [
  { role: "Frontend",  days: 16 },
  { role: "Backend",   days: 19 },
  { role: "DevOps",    days: 14 },
  { role: "Design",    days: 12 },
  { role: "ML/AI",     days: 24 },
  { role: "Mobile",    days: 18 },
];

function KpiCard({ label, value, change, positive, sub, Icon, accent, delay }: {
  label: string; value: string; change?: string; positive?: boolean;
  sub?: string; Icon: React.ElementType; accent: string; delay: string;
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
      {change && (
        <div className={clsx("flex items-center gap-1 mt-2 text-xs font-medium", positive ? "text-emerald-600" : "text-red-500")}>
          {positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {change}
        </div>
      )}
      {!change && sub && <div className="text-xs text-slate-400 mt-2">{sub}</div>}
    </div>
  );
}

export function AdminAnalytics() {
  const [period, setPeriod] = useState("6m");

  const exportCSV = () => {
    const rows = [
      ["Month", "Interviews", "Hired", "Rejected"],
      ...MONTHLY.map(r => [r.month, r.interviews, r.hired, r.rejected]),
    ];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "admin-analytics.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-screen overflow-auto bg-slate-50 page-enter" style={{ fontFamily: "'Inter', sans-serif" }}>
      <AdminSidebar activeId="analytics" />

      <div className="flex-1 flex flex-col overflow-auto">
        <header className="bg-white border-b border-slate-100 px-8 py-4 flex items-center justify-between flex-shrink-0 sticky top-0 z-10 animate-slide-up delay-1">
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest mb-0.5">Admin</p>
            <h1 className="text-xl font-bold text-slate-900">Analytics</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex rounded-lg border border-slate-200 overflow-hidden">
              {["3m", "6m", "1y"].map((p) => (
                <button key={p} onClick={() => setPeriod(p)}
                  className={clsx("px-3 py-1.5 text-xs font-semibold transition-all btn-press",
                    period === p ? "text-white" : "text-slate-500 hover:bg-slate-50"
                  )}
                  style={period === p ? { background: "linear-gradient(135deg,#10b981,#059669)" } : undefined}>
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
            <KpiCard label="Total Interviews" value="333"    change="+18% vs last period" positive Icon={Calendar}   accent="#6366f1" delay="delay-1" />
            <KpiCard label="Total Hired"      value="99"     change="+22% vs last period" positive Icon={Users}      accent="#10b981" delay="delay-2" />
            <KpiCard label="Avg Time to Hire" value="17 days" change="-2 days improvement" positive Icon={Clock}     accent="#0ea5e9" delay="delay-3" />
            <KpiCard label="Overall Pass Rate" value="73%"   change="+5% vs last period"  positive Icon={Award}     accent="#8b5cf6" delay="delay-4" />
          </div>

          {/* Volume chart */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 animate-slide-up delay-3">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Interview Volume Trend</h2>
                <p className="text-xs text-slate-400 mt-0.5">Monthly interviews, hires and rejections</p>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-slate-500">
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-indigo-500" />Interviews</div>
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500" />Hired</div>
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-400" />Rejected</div>
              </div>
            </div>
            <div className="animate-chart">
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={MONTHLY} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                  <defs>
                    {[
                      { id: "gI", color: "#6366f1" },
                      { id: "gH", color: "#10b981" },
                      { id: "gR", color: "#f43f5e" },
                    ].map(({ id, color }) => (
                      <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor={color} stopOpacity={0.2} />
                        <stop offset="95%" stopColor={color} stopOpacity={0}   />
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: "10px", fontSize: "12px", border: "1px solid #e2e8f0" }} />
                  <Area type="monotone" dataKey="interviews" stroke="#6366f1" strokeWidth={2.5} fill="url(#gI)" dot={false} activeDot={{ r: 4 }} />
                  <Area type="monotone" dataKey="hired"      stroke="#10b981" strokeWidth={2.5} fill="url(#gH)" dot={false} activeDot={{ r: 4 }} />
                  <Area type="monotone" dataKey="rejected"   stroke="#f43f5e" strokeWidth={2.5} fill="url(#gR)" dot={false} activeDot={{ r: 4 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Dept table + Pie */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 animate-slide-up delay-4">
              <h2 className="text-sm font-semibold text-slate-900 mb-1">By Department</h2>
              <p className="text-xs text-slate-400 mb-5">Hiring performance per team</p>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100">
                    {["Department", "Interviews", "Hired", "Pass Rate"].map((h) => (
                      <th key={h} className="pb-3 text-left text-[10px] font-semibold text-slate-400 uppercase tracking-widest">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {BY_DEPT.map((d, i) => (
                    <tr key={d.dept} className={clsx("animate-slide-up hover:bg-slate-50/70 transition-colors", `delay-${i + 4}`)}>
                      <td className="py-3 text-sm font-semibold text-slate-800">{d.dept}</td>
                      <td className="py-3 text-sm text-slate-600">{d.interviews}</td>
                      <td className="py-3 text-sm text-slate-600">{d.hired}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-indigo-500 transition-all duration-700"
                              style={{ width: `${d.rate}%` }} />
                          </div>
                          <span className="text-xs font-bold text-indigo-600">{d.rate}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 animate-slide-up delay-5">
              <h2 className="text-sm font-semibold text-slate-900 mb-1">Interview Types</h2>
              <p className="text-xs text-slate-400 mb-4">Distribution across all sessions</p>
              <div className="animate-chart">
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={PIE_DATA} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                      {PIE_DATA.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: "10px", fontSize: "12px", border: "1px solid #e2e8f0" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-2">
                {PIE_DATA.map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.color }} />
                      <span className="text-slate-600">{d.name}</span>
                    </div>
                    <span className="font-bold text-slate-800">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Time to hire */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 animate-slide-up delay-6 pb-8">
            <h2 className="text-sm font-semibold text-slate-900 mb-1">Time to Hire by Role</h2>
            <p className="text-xs text-slate-400 mb-5">Average days from application to offer</p>
            <div className="animate-chart">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={TIME_TO_HIRE} margin={{ top: 0, right: 8, left: -20, bottom: 0 }} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="role" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}d`} />
                  <Tooltip formatter={(v: number) => [`${v} days`, "Time to hire"]} contentStyle={{ borderRadius: "10px", fontSize: "12px", border: "1px solid #e2e8f0" }} />
                  <Bar dataKey="days" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}