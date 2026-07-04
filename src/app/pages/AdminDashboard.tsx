import { useState, useEffect, useRef } from "react";
import { AdminSidebar } from "../components/AdminSidebar";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, TrendingDown, Download, Calendar, UserCheck, Award, Clock, ChevronUp } from "lucide-react";
import clsx from "clsx";

const WEEKLY_VOLUME = [
  { week: "May 4",  interviews: 14, hired: 4 },
  { week: "May 11", interviews: 19, hired: 5 },
  { week: "May 18", interviews: 22, hired: 7 },
  { week: "May 25", interviews: 18, hired: 5 },
  { week: "Jun 1",  interviews: 26, hired: 9 },
  { week: "Jun 8",  interviews: 24, hired: 7 },
  { week: "Jun 15", interviews: 31, hired: 11 },
  { week: "Jun 22", interviews: 28, hired: 9 },
];

const PASS_BY_ROLE = [
  { role: "Frontend", rate: 68 },
  { role: "Backend",  rate: 72 },
  { role: "DevOps",   rate: 81 },
  { role: "Design",   rate: 75 },
  { role: "ML/AI",    rate: 59 },
  { role: "Mobile",   rate: 70 },
];

const FUNNEL = [
  { stage: "Applied",        count: 486, pct: 100 },
  { stage: "Screened",       count: 243, pct: 50  },
  { stage: "Technical",      count: 141, pct: 29  },
  { stage: "Final Round",    count: 62,  pct: 13  },
  { stage: "Offer Extended", count: 34,  pct: 7   },
  { stage: "Hired",          count: 22,  pct: 4.5 },
];

const TOP_INTERVIEWERS = [
  { name: "Priya Nair",      dept: "Engineering", count: 48, score: 4.8, color: "#8b5cf6" },
{ name: "Rahul Sharma",    dept: "Engineering", count: 42, score: 4.7, color: "#0ea5e9" },
{ name: "Meera Pillai",    dept: "Design",      count: 38, score: 4.9, color: "#f43f5e" },
{ name: "Aditya Khanna",   dept: "Product",     count: 35, score: 4.6, color: "#f59e0b" },
{ name: "Sneha Reddy",     dept: "Engineering", count: 31, score: 4.7, color: "#14b8a6" },
];

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

// ── Animated counter hook ──
function useCounter(target: number, duration = 1200, start = false) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
      else setValue(target);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return value;
}

function VolumeTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 shadow-lg">
      <p className="text-xs font-semibold text-slate-600 mb-1.5">{label}</p>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center gap-2 text-xs">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-500 capitalize">{p.dataKey}:</span>
          <span className="font-semibold text-slate-800">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

function KpiCard({ label, value, target, suffix = "", change, positive, sub, Icon, accent, delay }: {
  label: string; value: string; target?: number; suffix?: string;
  change?: string; positive?: boolean; sub?: string;
  Icon: React.ElementType; accent: string; delay: string;
}) {
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const counted = useCounter(target ?? 0, 1200, started && !!target);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStarted(true); }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const displayValue = target !== undefined ? `${counted}${suffix}` : value;

  return (
    <div ref={ref} className={clsx("card-hover animate-slide-up bg-white rounded-2xl border border-slate-100 shadow-sm p-5", delay)}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">{label}</span>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center transition-transform hover:scale-110"
          style={{ background: accent + "18" }}>
          <Icon className="w-4 h-4" style={{ color: accent }} />
        </div>
      </div>
      <div className="text-3xl font-bold text-slate-900 tracking-tight">{displayValue}</div>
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

export function AdminDashboard() {
  const [activeNav] = useState("overview");
  const [dateFilter, setDateFilter] = useState("last-8-weeks");
  const [teamFilter, setTeamFilter] = useState("all");

  return (
    <div className="flex h-screen overflow-auto bg-slate-50 page-enter" style={{ fontFamily: "'Inter', sans-serif" }}>
      <AdminSidebar activeId={activeNav} />

      <div className="flex-1 flex flex-col overflow-auto">
        {/* Header */}
        <header className="bg-white border-b border-slate-100 px-8 py-4 flex items-center justify-between flex-shrink-0 sticky top-0 z-10 animate-slide-up delay-1">
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest mb-0.5">Admin</p>
            <h1 className="text-xl font-bold text-slate-900">Analytics Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="h-9 text-xs w-36 border-slate-200 rounded-lg">
                <Calendar className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="last-4-weeks">Last 4 weeks</SelectItem>
                <SelectItem value="last-8-weeks">Last 8 weeks</SelectItem>
                <SelectItem value="last-3-months">Last 3 months</SelectItem>
                <SelectItem value="ytd">Year to date</SelectItem>
              </SelectContent>
            </Select>
            <Select value={teamFilter} onValueChange={setTeamFilter}>
              <SelectTrigger className="h-9 text-xs w-32 border-slate-200 rounded-lg">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Teams</SelectItem>
                <SelectItem value="engineering">Engineering</SelectItem>
                <SelectItem value="design">Design</SelectItem>
                <SelectItem value="product">Product</SelectItem>
              </SelectContent>
            </Select>
            <button className="btn-press h-9 px-4 flex items-center gap-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors">
              <Download className="w-3.5 h-3.5" /> Export
            </button>
          </div>
        </header>

        <div className="px-8 py-6 space-y-6">
          {/* KPI row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Total Interviews" value="299" target={299} change="+12.5% vs last period" positive Icon={Calendar} accent="#6366f1" delay="delay-1" />
            <KpiCard label="Avg Pass Rate" value="71%" target={71} suffix="%" change="+3.1% vs last period" positive Icon={TrendingUp} accent="#10b981" delay="delay-2" />
            <KpiCard label="Avg Time to Hire" value="18 days" target={18} suffix=" days" change="-3 days vs last period" positive Icon={Clock} accent="#0ea5e9" delay="delay-3" />
            <KpiCard label="Active Interviewers" value="24" target={24} sub="Across 5 departments" Icon={UserCheck} accent="#8b5cf6" delay="delay-4" />
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 animate-slide-up delay-3">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Interview Volume</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Weekly interviews and hires</p>
                </div>
                <div className="flex items-center gap-4 text-[11px] text-slate-500">
                  <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-indigo-500" />Interviews</div>
                  <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500" />Hired</div>
                </div>
              </div>
              <div className="animate-chart">
                <ResponsiveContainer width="100%" height={230}>
                  <AreaChart data={WEEKLY_VOLUME} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gInt" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gHire" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="week" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                    <Tooltip content={<VolumeTooltip />} />
                    <Area type="monotone" dataKey="interviews" stroke="#6366f1" strokeWidth={2.5} fill="url(#gInt)" dot={false} activeDot={{ r: 4, fill: "#6366f1" }} />
                    <Area type="monotone" dataKey="hired" stroke="#10b981" strokeWidth={2.5} fill="url(#gHire)" dot={false} activeDot={{ r: 4, fill: "#10b981" }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 animate-slide-up delay-4">
              <div className="mb-5">
                <h2 className="text-sm font-semibold text-slate-900">Pass Rate by Role</h2>
                <p className="text-xs text-slate-400 mt-0.5">Last 8 weeks</p>
              </div>
              <div className="animate-chart">
                <ResponsiveContainer width="100%" height={230}>
                  <BarChart data={PASS_BY_ROLE} layout="vertical" margin={{ top: 0, right: 8, left: -8, bottom: 0 }} barSize={12}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                    <YAxis type="category" dataKey="role" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} width={56} />
                    <Tooltip formatter={(v: number) => [`${v}%`, "Pass rate"]} contentStyle={{ borderRadius: "10px", fontSize: "12px", border: "1px solid #e2e8f0" }} />
                    <Bar dataKey="rate" fill="#6366f1" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Funnel + Table */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 animate-slide-up delay-5">
              <div className="mb-5">
                <h2 className="text-sm font-semibold text-slate-900">Hiring Funnel</h2>
                <p className="text-xs text-slate-400 mt-0.5">June 2026 · All roles</p>
              </div>
              <div className="space-y-3">
                {FUNNEL.map(({ stage, count, pct }, i) => {
                  const colors = ["#6366f1","#818cf8","#a78bfa","#34d399","#10b981","#059669"];
                  return (
                    <div key={stage}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-medium text-slate-600">{stage}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-400">{pct}%</span>
                          <span className="text-xs font-bold text-slate-800 w-8 text-right">{count}</span>
                        </div>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-1000"
                          style={{ width: `${pct}%`, background: colors[i], transitionDelay: `${i * 100}ms` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">Overall conversion</span>
                <span className="font-bold text-emerald-600">4.5%</span>
              </div>
            </div>

            <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 animate-slide-up delay-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Top Interviewers</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Ranked by volume this month</p>
                </div>
                <button className="btn-press text-xs text-indigo-600 hover:text-indigo-700 font-semibold transition-colors">View all →</button>
              </div>
              <div className="space-y-1">
                {TOP_INTERVIEWERS.map((iv, i) => (
                  <div key={iv.name}
                    className={clsx("animate-slide-up flex items-center gap-4 px-3 py-3 rounded-xl hover:bg-slate-50 transition-all cursor-pointer group", `delay-${i + 4}`)}>
                    <span className="text-xs font-bold text-slate-300 w-4">{i + 1}</span>
                    <Avatar className="w-9 h-9 flex-shrink-0 transition-transform group-hover:scale-110">
                      <AvatarFallback className="text-white text-xs font-bold" style={{ background: iv.color }}>
                        {initials(iv.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-slate-800 truncate">{iv.name}</div>
                      <div className="text-xs text-slate-400">{iv.dept}</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-sm font-bold text-slate-800">{iv.count}</div>
                      <div className="text-[11px] text-slate-400">sessions</div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                      <Award className="w-3.5 h-3.5 text-amber-400" />
                      <span className="text-sm font-bold text-slate-700">{iv.score}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Summary metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-6">
            {[
              { label: "Total hires (YTD)",     value: "78",    delta: "+18 vs last year",      delay: "delay-5" },
              { label: "Interviews per hire",    value: "3.8",   delta: "-0.4 vs last quarter",  delay: "delay-6" },
              { label: "Scorecard completion",   value: "94%",   delta: "+6% vs last month",     delay: "delay-7" },
              { label: "Avg interviewer rating", value: "4.7/5", delta: "+0.2 vs last quarter",  delay: "delay-8" },
            ].map(({ label, value, delta, delay }) => (
              <div key={label} className={clsx("card-hover animate-slide-up bg-white rounded-2xl border border-slate-100 shadow-sm p-5", delay)}>
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">{label}</p>
                <p className="text-2xl font-bold text-slate-900 mt-2">{value}</p>
                <p className="text-xs mt-1.5 flex items-center gap-1 text-emerald-600 font-medium">
                  <ChevronUp className="w-3 h-3" />{delta}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}