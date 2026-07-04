import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { CandidateSidebar } from "../components/CandidateSidebar";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import {
  Video, Clock, CalendarDays, CheckCircle2, AlertCircle,
  Play, ChevronRight, Star, FileText, Bell,
} from "lucide-react";
import clsx from "clsx";

const UPCOMING_INTERVIEW = {
  role: "Senior Frontend Developer",
  level: "Senior",
  type: "Technical",
  date: "June 19, 2026",
  time: "2:00 PM",
  duration: "60 min",
  interviewer: "Priya Nair",
  company: "HireFlow",
  status: "live" as "scheduled" | "live" | "soon",
};

const HISTORY = [
  { id: 1, role: "Senior Frontend Developer", company: "HireFlow",    date: "June 12, 2026", stage: "Technical Round", outcome: "Passed",  positive: true  },
  { id: 2, role: "Full Stack Engineer",        company: "TechCorp",   date: "June 5, 2026",  stage: "Culture Fit",     outcome: "Pending", positive: null  },
  { id: 3, role: "React Developer",            company: "Startup.io", date: "May 28, 2026",  stage: "Technical Round", outcome: "No Hire", positive: false },
];

const TIPS = [
  "Maintain eye contact with the camera",
  "Speak clearly and pace yourself",
  "Verbalize your thinking as you work",
  "Ask clarifying questions — it shows depth",
  "Test edge cases in your solutions",
];

const STATS = [
  { label: "Interviews Done", value: 4,   suffix: ""     },
  { label: "Pass Rate",       value: 67,  suffix: "%"    },
  { label: "Avg Score",       value: 8.2, suffix: "/10", isFloat: true },
];

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function useCounter(target: number, duration = 1000, start = false, isFloat = false) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    const step = (ts: number) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = eased * target;
      setValue(isFloat ? Math.round(current * 10) / 10 : Math.floor(current));
      if (progress < 1) requestAnimationFrame(step);
      else setValue(target);
    };
    requestAnimationFrame(step);
  }, [target, duration, start, isFloat]);
  return value;
}

function StatCard({ label, value, suffix, isFloat, delay }: {
  label: string; value: number; suffix: string; isFloat?: boolean; delay: string;
}) {
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const counted = useCounter(value, 1000, started, isFloat);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStarted(true); }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className={clsx("card-hover animate-slide-up bg-white rounded-2xl border border-slate-100 shadow-sm p-5 text-center", delay)}>
      <div className="text-2xl font-bold text-slate-900">{counted}{suffix}</div>
      <div className="text-xs text-slate-400 mt-1">{label}</div>
    </div>
  );
}

function StatusPill({ status }: { status: "scheduled" | "live" | "soon" }) {
  const configs = {
    live:      { label: "Live Now",      bg: "bg-red-500/15 text-red-400 border-red-500/20",       dot: "bg-red-400",   pulse: true  },
    soon:      { label: "Starting Soon", bg: "bg-amber-500/15 text-amber-400 border-amber-500/20", dot: "bg-amber-400", pulse: false },
    scheduled: { label: "Scheduled",     bg: "bg-blue-500/15 text-blue-400 border-blue-500/20",    dot: "bg-blue-400",  pulse: false },
  };
  const c = configs[status];
  return (
    <span className={clsx("inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border", c.bg)}>
      <span className="relative flex h-2 w-2">
        {c.pulse && <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-red-400" />}
        <span className={clsx("relative inline-flex rounded-full h-2 w-2", c.dot)} />
      </span>
      {c.label}
    </span>
  );
}

export function CandidateRoom() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showFeedback, setShowFeedback] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const firstName = user?.name?.split(" ")[0] ?? "there";

  return (
    <div className="flex h-screen overflow-auto page-enter" style={{ fontFamily: "'Inter', sans-serif" }}>
      <CandidateSidebar activeId="home" />

      <div className="flex-1 flex flex-col overflow-auto bg-slate-50">
        {/* Header */}
        <header className="bg-white border-b border-slate-100 px-8 py-4 sticky top-0 z-10 animate-slide-up delay-1 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-widest mb-0.5">Candidate</p>
              <h1 className="text-xl font-bold text-slate-900">My Interview</h1>
            </div>
            <div className="flex items-center gap-3">
              <button className="w-9 h-9 rounded-xl border border-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 btn-press transition-all">
                <Bell className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2.5 pl-3 border-l border-slate-100">
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="text-white text-xs font-bold"
                    style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
                    {initials(user?.name ?? "C")}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium text-slate-700">{user?.name}</span>
              </div>
            </div>
          </div>
        </header>

        <div className="px-8 py-6 space-y-5">
          {/* Welcome */}
          <div className="animate-slide-up delay-1 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Hi {firstName} 👋</h1>
              <p className="text-slate-500 mt-1 text-sm">Your candidate portal — track interviews and view feedback.</p>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
              <CalendarDays className="w-4 h-4" />
              <span>June 2026</span>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-4">
            {STATS.map((s, i) => (
              <StatCard key={s.label} {...s} delay={`delay-${i + 2}`} />
            ))}
          </div>

          {/* Upcoming interview card */}
          <div className="animate-slide-up delay-3 rounded-2xl overflow-hidden shadow-sm border border-slate-100">
            <div className="px-6 py-4 flex items-center justify-between"
              style={{ background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4f46e5 100%)" }}>
              <StatusPill status={UPCOMING_INTERVIEW.status} />
              <span className="text-indigo-300 text-xs font-medium">{UPCOMING_INTERVIEW.company}</span>
            </div>

            <div className="bg-white px-6 py-6">
              <div className="flex items-start justify-between gap-6">
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-slate-900">{UPCOMING_INTERVIEW.role}</h2>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className="text-[11px] bg-slate-100 text-slate-500 px-2.5 py-0.5 rounded-full font-medium">{UPCOMING_INTERVIEW.level}</span>
                    <span className="text-[11px] bg-indigo-50 text-indigo-600 px-2.5 py-0.5 rounded-full border border-indigo-100 font-medium">{UPCOMING_INTERVIEW.type}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mt-5">
                    <div>
                      <p className="text-xs text-slate-400 mb-0.5">Date</p>
                      <div className="flex items-center gap-1.5">
                        <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-sm font-semibold text-slate-700">{UPCOMING_INTERVIEW.date}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 mb-0.5">Time</p>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-sm font-semibold text-slate-700">{UPCOMING_INTERVIEW.time}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 mb-0.5">Interviewer</p>
                      <div className="flex items-center gap-1.5">
                        <Avatar className="w-4 h-4">
                          <AvatarFallback className="text-white text-[8px] font-bold" style={{ background: "#8b5cf6" }}>SI</AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-semibold text-slate-700">{UPCOMING_INTERVIEW.interviewer}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-3 flex-shrink-0">
                  <button onClick={() => navigate("/room")}
                    className={clsx(
                      "btn-press flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-90",
                      UPCOMING_INTERVIEW.status === "live" && "live-glow"
                    )}
                    style={{
                      background: UPCOMING_INTERVIEW.status === "live"
                        ? "linear-gradient(135deg,#dc2626,#ef4444)"
                        : "linear-gradient(135deg,#4f46e5,#7c3aed)"
                    }}>
                    <Video className="w-4 h-4" />
                    {UPCOMING_INTERVIEW.status === "live" ? "Join Now" : "Join Room"}
                  </button>
                  <span className="text-xs text-slate-400 text-center">{UPCOMING_INTERVIEW.duration}</span>
                </div>
              </div>
            </div>

            {/* Tips */}
            <div className="border-t border-slate-100 px-6 py-4 bg-slate-50/60">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-3">Preparation Tips</p>
              <div className="grid grid-cols-2 gap-2">
                {TIPS.map((tip, i) => (
                  <div key={i} className={clsx("flex items-start gap-2 animate-slide-up", `delay-${i + 3}`)}>
                    <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0 mt-0.5" />
                    <span className="text-xs text-slate-500">{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Feedback */}
          <div className="animate-slide-up delay-4 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900">Interview Feedback</h2>
              <button onClick={() => setShowFeedback((s) => !s)}
                className="btn-press text-xs text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1 transition-colors">
                {showFeedback ? "Hide" : "View"} feedback
                <ChevronRight className={clsx("w-3.5 h-3.5 transition-transform duration-200", showFeedback && "rotate-90")} />
              </button>
            </div>
            <div className={clsx("overflow-hidden transition-all duration-300", showFeedback ? "max-h-40 opacity-100" : "max-h-0 opacity-0")}>
              <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-amber-800">Feedback not yet available</p>
                  <p className="text-xs text-amber-600 mt-0.5">Your interviewer hasn't submitted a scorecard yet. Check back after the session.</p>
                </div>
              </div>
            </div>
            {!showFeedback && (
              <p className="text-sm text-slate-400">Feedback from your interviewer will appear here after they submit the scorecard.</p>
            )}
          </div>

          {/* History */}
          <div className="animate-slide-up delay-5 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-base font-semibold text-slate-900 mb-4">Interview History</h2>
            <div className="space-y-2">
              {HISTORY.map((item, i) => (
                <div key={item.id}
                  className={clsx("card-hover animate-slide-up flex items-center gap-4 px-4 py-3.5 rounded-xl border border-slate-100 cursor-pointer group", `delay-${i + 5}`)}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
                    style={{ background: "rgba(99,102,241,0.08)" }}>
                    <FileText className="w-4 h-4 text-indigo-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-800 truncate">{item.role}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{item.company} · {item.stage} · {item.date}</div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={clsx("text-xs font-bold px-2.5 py-1 rounded-full border",
                      item.positive === true  ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                      item.positive === false ? "bg-red-50 text-red-600 border-red-200" :
                                                "bg-slate-50 text-slate-500 border-slate-200"
                    )}>
                      {item.outcome}
                    </span>
                    {item.positive !== null && (
                      <button className="btn-press text-xs text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1">
                        <Play className="w-3 h-3 fill-current" /> Recording
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Star rating */}
          <div className="animate-slide-up delay-6 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Star className="w-4 h-4 text-amber-400" />
              <h2 className="text-base font-semibold text-slate-900">Rate Your Experience</h2>
            </div>
            <div className="flex flex-col items-center justify-center py-6 gap-3">
              <div className="flex gap-2">
                {[1,2,3,4,5].map((star) => (
                  <button key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="btn-press transition-transform hover:scale-125">
                    <Star className={clsx("w-8 h-8 transition-colors duration-150",
                      star <= (hoverRating || rating) ? "text-amber-400 fill-amber-400" : "text-slate-200"
                    )} />
                  </button>
                ))}
              </div>
              {rating > 0 ? (
                <p className="text-sm font-semibold text-slate-700 animate-slide-up delay-1">
                  {["", "Poor", "Fair", "Good", "Great", "Excellent! 🎉"][rating]}
                </p>
              ) : (
                <p className="text-sm text-slate-400">Click a star to rate your interview experience</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}