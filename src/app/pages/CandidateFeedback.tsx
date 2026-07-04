import { useState } from "react";
import { CandidateSidebar } from "../components/CandidateSidebar";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import {
  Star, ChevronDown, ChevronUp,
  CheckCircle2, AlertCircle, Clock, TrendingUp,
} from "lucide-react";
import clsx from "clsx";

const FEEDBACKS = [
  {
    id: 1,
    round: "Technical Round 1",
    interviewer: "Priya Nair",
    date: "Jun 12, 2026",
    score: 8.2,
    outcome: "Passed",
    positive: true,
    color: "#6366f1",
    summary: "Solid problem-solving approach with well-structured code. Demonstrated a strong grasp of React internals and made good trade-off decisions under time pressure.",
    strengths: [
      "Strong understanding of React hooks and component lifecycle",
      "Clean, readable code with consistent naming conventions",
      "Debugged the issue methodically — identified root cause without hints",
      "Communicated reasoning clearly throughout the session",
    ],
    improvements: [
      "Could be more proactive in discussing time and space complexity",
      "Consider edge cases before writing the solution, not after",
    ],
    scores: [
      { label: "Technical Skills",  score: 8.5 },
      { label: "Problem Solving",   score: 8.0 },
      { label: "Communication",     score: 8.5 },
      { label: "Code Quality",      score: 8.0 },
      { label: "Culture Fit",       score: 8.0 },
    ],
  },
  {
    id: 2,
    round: "System Design Round",
    interviewer: "Rahul Sharma",
    date: "Jun 16, 2026",
    score: 7.8,
    outcome: "Passed",
    positive: true,
    color: "#0ea5e9",
    summary: "Competent high-level design with a reasonable grasp of scalability. Would benefit from deeper exposure to distributed systems and failure handling patterns.",
    strengths: [
      "Structured the design clearly before diving into components",
      "Good understanding of caching and CDN usage",
      "Asked relevant clarifying questions upfront",
    ],
    improvements: [
      "Needs stronger understanding of consensus mechanisms in distributed systems",
      "Should practice designing for failure scenarios and graceful degradation",
      "Database partitioning and sharding strategies could be explored further",
    ],
    scores: [
      { label: "System Design",      score: 7.5 },
      { label: "Scalability",        score: 8.0 },
      { label: "Communication",      score: 8.5 },
      { label: "Trade-off Analysis", score: 7.0 },
      { label: "Depth of Knowledge", score: 8.0 },
    ],
  },
  {
    id: 3,
    round: "Culture Fit Round",
    interviewer: "Meera Pillai",
    date: "Jun 19, 2026",
    score: 0,
    outcome: "Pending",
    positive: null,
    color: "#10b981",
    summary: "",
    strengths: [],
    improvements: [],
    scores: [],
  },
];

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function ScoreBar({ label, score }: { label: string; score: number }) {
  const color = score >= 8.5 ? "#10b981" : score >= 7 ? "#6366f1" : "#f59e0b";
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-slate-600">{label}</span>
        <span className="text-xs font-bold" style={{ color }}>{score}/10</span>
      </div>
      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700"
          style={{ width: `${score * 10}%`, background: color }} />
      </div>
    </div>
  );
}

function FeedbackCard({ fb }: { fb: typeof FEEDBACKS[0] }) {
  const [expanded, setExpanded] = useState(fb.positive !== null && fb.id === 1);

  return (
    <div className={clsx(
      "card-hover bg-white rounded-2xl border shadow-sm overflow-hidden transition-all",
      fb.positive === true  ? "border-slate-100" :
      fb.positive === false ? "border-red-100"   :
                              "border-amber-100"
    )}>
      <div className="h-1" style={{ background: fb.color }} />
      <div className="p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10">
              <AvatarFallback className="text-white text-xs font-bold" style={{ background: fb.color }}>
                {initials(fb.interviewer)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-sm font-bold text-slate-900">{fb.round}</h3>
              <p className="text-xs text-slate-400">{fb.interviewer} · {fb.date}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {fb.outcome === "Pending" ? (
              <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                <Clock className="w-3 h-3" /> Pending
              </span>
            ) : fb.positive ? (
              <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="w-3 h-3" /> Passed
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-red-50 text-red-600 border border-red-200">
                <AlertCircle className="w-3 h-3" /> Not Passed
              </span>
            )}
            {fb.score > 0 && (
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span className="text-sm font-bold text-slate-800">{fb.score}</span>
              </div>
            )}
            {fb.outcome !== "Pending" && (
              <button onClick={() => setExpanded(e => !e)}
                className="btn-press w-8 h-8 rounded-xl border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all">
                {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>

        {fb.outcome === "Pending" && (
          <div className="mt-4 flex items-start gap-3 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
            <Clock className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-800">Feedback not yet available</p>
              <p className="text-xs text-amber-600 mt-0.5">Your interviewer will submit their scorecard within 24 hours of the session.</p>
            </div>
          </div>
        )}

        {expanded && fb.outcome !== "Pending" && (
          <div className="mt-5 space-y-5 animate-slide-up delay-1">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Overall Summary</p>
              <p className="text-sm text-slate-700 leading-relaxed">{fb.summary}</p>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Detailed Scores</p>
              <div className="space-y-3">
                {fb.scores.map((s) => <ScoreBar key={s.label} {...s} />)}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-emerald-600 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Strengths
              </p>
              <div className="space-y-2">
                {fb.strengths.map((s, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0 mt-1.5" />
                    <span className="text-sm text-slate-600">{s}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-amber-600 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" /> Areas to Improve
              </p>
              <div className="space-y-2">
                {fb.improvements.map((s, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0 mt-1.5" />
                    <span className="text-sm text-slate-600">{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function CandidateFeedback() {
  const avgScore = FEEDBACKS.filter(f => f.score > 0).reduce((a, f) => a + f.score, 0) /
    FEEDBACKS.filter(f => f.score > 0).length;

  return (
    <div className="flex h-screen overflow-auto bg-slate-50 page-enter" style={{ fontFamily: "'Inter', sans-serif" }}>
      <CandidateSidebar activeId="feedback" />

      <div className="flex-1 flex flex-col overflow-auto">
        <header className="bg-white border-b border-slate-100 px-8 py-4 flex items-center justify-between flex-shrink-0 sticky top-0 z-10 animate-slide-up delay-1">
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest mb-0.5">Candidate</p>
            <h1 className="text-xl font-bold text-slate-900">My Feedback</h1>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-xl">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span className="text-sm font-bold text-slate-800">{avgScore.toFixed(1)}</span>
            <span className="text-xs text-slate-400">avg score</span>
          </div>
        </header>

        <div className="px-8 py-6 space-y-4 pb-8">
          <div className="grid grid-cols-3 gap-4 animate-slide-up delay-1">
            {[
              { label: "Rounds Completed", value: FEEDBACKS.filter(f => f.outcome !== "Pending").length, color: "#6366f1" },
              { label: "Rounds Passed",    value: FEEDBACKS.filter(f => f.positive).length,              color: "#10b981" },
              { label: "Pending Feedback", value: FEEDBACKS.filter(f => f.outcome === "Pending").length, color: "#f59e0b" },
            ].map(({ label, value, color }) => (
              <div key={label} className="card-hover bg-white rounded-2xl border border-slate-100 shadow-sm p-5 text-center">
                <div className="text-2xl font-bold" style={{ color }}>{value}</div>
                <div className="text-xs text-slate-400 mt-1">{label}</div>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            {FEEDBACKS.map((fb, i) => (
              <div key={fb.id} className={clsx("animate-slide-up", `delay-${i + 2}`)}>
                <FeedbackCard fb={fb} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}