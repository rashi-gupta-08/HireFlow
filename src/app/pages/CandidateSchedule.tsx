import { useState } from "react";
import { useNavigate } from "react-router";
import { CandidateSidebar } from "../components/CandidateSidebar";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Calendar, Clock, Video, ChevronLeft, ChevronRight, Bell } from "lucide-react";
import clsx from "clsx";

const INTERVIEWS = [
  {
    id: 1, role: "Senior Frontend Developer", company: "HireFlow",
    interviewer: "Priya Nair",    date: "Jun 19, 2026", time: "2:00 PM",
    duration: "60 min", type: "Technical",    status: "live",     color: "#6366f1",
  },
  {
    id: 2, role: "Senior Frontend Developer", company: "HireFlow",
    interviewer: "Rahul Sharma",  date: "Jun 23, 2026", time: "3:30 PM",
    duration: "45 min", type: "System Design", status: "upcoming", color: "#0ea5e9",
  },
  {
    id: 3, role: "Senior Frontend Developer", company: "HireFlow",
    interviewer: "Meera Pillai",  date: "Jun 26, 2026", time: "11:00 AM",
    duration: "30 min", type: "Culture Fit",  status: "upcoming", color: "#10b981",
  },
  {
    id: 4, role: "Full Stack Engineer", company: "NexaWorks",
    interviewer: "Aditya Khanna", date: "Jun 28, 2026", time: "4:00 PM",
    duration: "60 min", type: "Technical",    status: "upcoming", color: "#8b5cf6",
  },
];

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const DAYS   = ["Su","Mo","Tu","We","Th","Fr","Sa"];

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function MiniCalendar() {
  const [month, setMonth] = useState(5);
  const [year]            = useState(2026);
  const interviewDays     = new Set([19, 23, 26, 28]);

  const firstDay    = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-bold text-slate-900">{MONTHS[month]} {year}</span>
        <div className="flex items-center gap-1">
          <button onClick={() => setMonth((m) => Math.max(0, m - 1))}
            className="btn-press w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all">
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => setMonth((m) => Math.min(11, m + 1))}
            className="btn-press w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all">
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 mb-2">
        {DAYS.map((d) => (
          <div key={d} className="text-center text-[10px] font-semibold text-slate-400">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => (
          <div key={i} className={clsx(
            "w-8 h-8 flex items-center justify-center rounded-lg text-xs font-medium mx-auto transition-all relative",
            day === 19 ? "text-white font-bold" : "",
            day && interviewDays.has(day) && day !== 19 ? "bg-indigo-50 text-indigo-600 font-bold" : "",
            day && !interviewDays.has(day) ? "text-slate-500 hover:bg-slate-50" : "",
            !day ? "" : "cursor-pointer",
          )}
            style={day === 19 ? { background: "linear-gradient(135deg,#6366f1,#8b5cf6)" } : undefined}>
            {day}
            {day && interviewDays.has(day) && day !== 19 && (
              <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-indigo-400" />
            )}
          </div>
        ))}
      </div>
      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-3 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />Today
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-indigo-100 border border-indigo-300" />Interview
        </div>
      </div>
    </div>
  );
}

export function CandidateSchedule() {
  const navigate = useNavigate();

  return (
    <div className="flex h-screen overflow-auto bg-slate-50 page-enter" style={{ fontFamily: "'Inter', sans-serif" }}>
      <CandidateSidebar activeId="schedule" />

      <div className="flex-1 flex flex-col overflow-auto">
        <header className="bg-white border-b border-slate-100 px-8 py-4 flex items-center justify-between flex-shrink-0 sticky top-0 z-10 animate-slide-up delay-1">
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest mb-0.5">Candidate</p>
            <h1 className="text-xl font-bold text-slate-900">My Schedule</h1>
          </div>
          <button className="btn-press w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all">
            <Bell className="w-4 h-4" />
          </button>
        </header>

        <div className="px-8 py-6">
          <div className="flex gap-6">
            {/* Left — interviews list */}
            <div className="flex-1 space-y-4">
              <div className="animate-slide-up delay-1">
                <h2 className="text-sm font-bold text-slate-900 mb-1">Upcoming Interviews</h2>
                <p className="text-xs text-slate-400">{INTERVIEWS.length} sessions scheduled</p>
              </div>

              {INTERVIEWS.map((iv, i) => (
                <div key={iv.id}
                  className={clsx(
                    "card-hover animate-slide-up bg-white rounded-2xl border shadow-sm overflow-hidden",
                    `delay-${i + 2}`,
                    iv.status === "live" ? "border-red-200" : "border-slate-100"
                  )}>
                  <div className="h-1 w-full" style={{ background: iv.color }} />
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          {iv.status === "live" && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping inline-block" />
                              LIVE
                            </span>
                          )}
                          <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">{iv.type}</span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900">{iv.role}</h3>
                        <p className="text-xs text-slate-400 mt-0.5">{iv.company}</p>
                        <div className="flex items-center gap-4 mt-3 flex-wrap">
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            {iv.date}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {iv.time} · {iv.duration}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <Avatar className="w-4 h-4">
                              <AvatarFallback className="text-white text-[8px] font-bold" style={{ background: iv.color }}>
                                {initials(iv.interviewer)}
                              </AvatarFallback>
                            </Avatar>
                            {iv.interviewer}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 flex-shrink-0">
                        <button onClick={() => navigate("/room")}
                          className={clsx(
                            "btn-press flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs font-semibold transition-all",
                            iv.status === "live" && "live-glow"
                          )}
                          style={{ background: iv.status === "live" ? "linear-gradient(135deg,#dc2626,#ef4444)" : "linear-gradient(135deg,#4f46e5,#7c3aed)" }}>
                          <Video className="w-3.5 h-3.5" />
                          {iv.status === "live" ? "Join Now" : "Join Room"}
                        </button>
                        <button className="btn-press flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-all">
                          <Bell className="w-3.5 h-3.5" /> Remind Me
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Right — calendar + tips */}
            <div className="w-72 flex-shrink-0 space-y-4 animate-slide-up delay-3">
              <MiniCalendar />
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-3">Before You Join</h3>
                <div className="space-y-2.5">
                  {[
                    "Test your camera and mic 10 minutes early",
                    "Keep your resume open for quick reference",
                    "Have water nearby — long sessions are tiring",
                    "Choose a quiet, well-lit background",
                    "Prepare 2–3 thoughtful questions to ask",
                  ].map((tip, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background: "rgba(99,102,241,0.1)" }}>
                        <span className="text-[9px] font-bold text-indigo-500">{i + 1}</span>
                      </div>
                      <span className="text-xs text-slate-500">{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}