import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { InterviewerSidebar } from "../components/InterviewerSidebar";
import { Button } from "../components/ui/button";
import { Slider } from "../components/ui/slider";
import { ScrollArea } from "../components/ui/scroll-area";
import {
  ChevronLeft,
  Play,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  AlertCircle,
  Save,
  Send,
  Lock,
} from "lucide-react";
import clsx from "clsx";

// ---------------------------------------------------------------------------
// DATA
// ---------------------------------------------------------------------------

const CANDIDATE = {
  name: "Arjun Mehta",
  role: "Senior Frontend Developer",
  level: "Senior",
  type: "Technical",
  date: "June 19, 2026",
  duration: "58 min",
  interviewer: "Priya Nair",
};

const AI_SUMMARY = `The candidate demonstrated a strong grasp of data structures and algorithmic thinking throughout the session. They approached the problem methodically, recognising the optimal solution early and communicating their reasoning clearly before writing any code. A strong signal for collaborative engineering work.

Areas to watch: could improve on handling edge cases proactively and time complexity discussion under pressure.`;

const KEY_POINTS = [
  "Chose optimal O(n) Set-based approach immediately",
  "Strong verbal reasoning before coding explains intent clearly",
  "Handled edge cases (empty array, all-same elements) unprompted",
  "Clean ES6+ syntax: destructuring, spread, arrow functions",
  "Missed output ordering edge case initially; self-corrected when prompted",
  "Asked a relevant clarifying question about return format",
];

const CODE_INSIGHTS = [
  { label: "Complexity", value: "O(n) time, O(n) space — optimal", positive: true },
  { label: "Readability", value: "Very clean; meaningful variable names", positive: true },
  { label: "Edge cases", value: "3 of 4 handled unprompted", positive: true },
  { label: "Bug density", value: "Zero bugs in submitted solution", positive: true },
];

// ---------------------------------------------------------------------------
// TYPES
// ---------------------------------------------------------------------------

type Recommendation = "strong-hire" | "hire" | "no-hire" | "strong-no" | null;

interface Scores {
  problemSolving: number;
  codingAbility: number;
  communication: number;
  cultureFit: number;
}

const CRITERIA: { key: keyof Scores; label: string; desc: string }[] = [
  {
    key: "problemSolving",
    label: "Problem Solving",
    desc: "Analytical approach, reasoning under pressure",
  },
  {
    key: "codingAbility",
    label: "Coding Ability",
    desc: "Code quality, patterns, efficiency",
  },
  {
    key: "communication",
    label: "Communication",
    desc: "Clarity, collaboration, thought articulation",
  },
  {
    key: "cultureFit",
    label: "Culture Fit",
    desc: "Values alignment, team dynamics",
  },
];

const RECO_OPTIONS: { id: Recommendation; label: string; color: string; bg: string }[] = [
  { id: "strong-hire", label: "Strong Hire", color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-300" },
  { id: "hire", label: "Hire", color: "text-blue-700", bg: "bg-blue-50 border-blue-300" },
  { id: "no-hire", label: "No Hire", color: "text-orange-700", bg: "bg-orange-50 border-orange-300" },
  { id: "strong-no", label: "Strong No", color: "text-red-700", bg: "bg-red-50 border-red-300" },
];

// ---------------------------------------------------------------------------
// SCORE LABEL
// ---------------------------------------------------------------------------

function scoreLabel(n: number) {
  if (n === 0) return { text: "—", color: "text-slate-400" };
  if (n <= 3) return { text: "Below expectations", color: "text-red-500" };
  if (n <= 5) return { text: "Partially meets", color: "text-orange-500" };
  if (n <= 7) return { text: "Meets expectations", color: "text-amber-600" };
  if (n <= 9) return { text: "Exceeds expectations", color: "text-blue-600" };
  return { text: "Exceptional", color: "text-emerald-600" };
}

// ---------------------------------------------------------------------------
// AI SUMMARY PANEL
// ---------------------------------------------------------------------------

function AISummaryPanel({ loaded }: { loaded: boolean }) {
  if (!loaded) {
    return (
      <div className="space-y-5">
        <div className="flex items-center gap-2.5 text-indigo-600">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm font-medium">Generating AI summary...</span>
        </div>
        <div className="space-y-2.5 animate-pulse">
          <div className="h-3 bg-slate-200 rounded-full w-full" />
          <div className="h-3 bg-slate-200 rounded-full w-5/6" />
          <div className="h-3 bg-slate-200 rounded-full w-4/5" />
          <div className="h-3 bg-slate-200 rounded-full w-full" />
          <div className="h-3 bg-slate-200 rounded-full w-3/4" />
          <div className="h-3 bg-slate-100 rounded-full w-2/3" />
        </div>
        <div className="space-y-2 animate-pulse mt-4">
          <div className="h-2.5 bg-slate-200 rounded-full w-48" />
          <div className="h-2.5 bg-slate-100 rounded-full w-full" />
          <div className="h-2.5 bg-slate-100 rounded-full w-5/6" />
          <div className="h-2.5 bg-slate-100 rounded-full w-4/6" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary text */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-indigo-500" />
          <h3 className="text-[13px] font-semibold text-slate-700">AI-Generated Summary</h3>
          <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
            Beta
          </span>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">{AI_SUMMARY}</p>
      </div>

      {/* Key observations */}
      <div>
        <h3 className="text-[13px] font-semibold text-slate-700 mb-3">Key Observations</h3>
        <ul className="space-y-2">
          {KEY_POINTS.map((point, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 flex-shrink-0" />
              <span className="text-sm text-slate-600 leading-relaxed">{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Code insights */}
      <div>
        <h3 className="text-[13px] font-semibold text-slate-700 mb-3">Code Assessment</h3>
        <div className="space-y-2">
          {CODE_INSIGHTS.map(({ label, value, positive }) => (
            <div
              key={label}
              className="flex items-start gap-3 bg-slate-50 rounded-lg px-3 py-2.5 border border-slate-100"
            >
              <div className="flex-shrink-0 mt-0.5">
                {positive ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-orange-500" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-xs font-semibold text-slate-600">{label}: </span>
                <span className="text-xs text-slate-500">{value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="text-[11px] text-slate-400 italic">
        AI summary is auto-generated. Review the recording for full context before submitting.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// MAIN PAGE
// ---------------------------------------------------------------------------

export function Scorecard() {
  const navigate = useNavigate();

  const [summaryLoaded, setSummaryLoaded] = useState(false);
  const [scores, setScores] = useState<Scores>({
    problemSolving: 0,
    codingAbility: 0,
    communication: 0,
    cultureFit: 0,
  });
  const [recommendation, setRecommendation] = useState<Recommendation>(null);
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [locked, setLocked] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setSummaryLoaded(true), 2200);
    return () => clearTimeout(t);
  }, []);

  const avgScore =
    Object.values(scores).every((s) => s > 0)
      ? (Object.values(scores).reduce((a, b) => a + b, 0) / 4).toFixed(1)
      : null;

  const handleSubmit = () => {
    const allScored = Object.values(scores).every((s) => s > 0);
    if (!allScored) {
      setValidationError("Please rate all four criteria before submitting.");
      return;
    }
    if (!recommendation) {
      setValidationError("Please select a hiring recommendation.");
      return;
    }
    setValidationError(null);
    setSubmitted(true);
    setTimeout(() => setLocked(true), 600);
  };

  return (
    <div
      className="flex h-screen overflow-auto bg-slate-50"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <InterviewerSidebar activeId="scorecards" />

      <div className="flex-1 flex flex-col overflow-auto">
        {/* Header */}
        <header className="bg-white border-b border-slate-100 px-8 py-4 flex items-center gap-4 flex-shrink-0">
          <button
            onClick={() => navigate("/interviewer-dashboard")}
            className="flex items-center gap-1.5 text-slate-400 hover:text-slate-600 transition-colors text-sm"
          >
            <ChevronLeft className="w-4 h-4" />
            Dashboard
          </button>
          <span className="text-slate-300">/</span>
          <h1 className="text-[17px] font-semibold text-slate-900">Interview Review</h1>

          {locked && (
            <div className="ml-auto flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full px-3 py-1">
              <Lock className="w-3.5 h-3.5" />
              <span className="text-xs font-medium">Scorecard submitted</span>
            </div>
          )}
        </header>

        <ScrollArea className="flex-1">
          <div className="px-8 py-6 space-y-5 max-w-[1200px]">
            {/* Candidate header card */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm px-6 py-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-violet-500 flex items-center justify-center text-white font-semibold text-base">
                    JS
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {CANDIDATE.name}
                    </h2>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span className="text-sm text-slate-500">{CANDIDATE.role}</span>
                      <span className="text-[11px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                        {CANDIDATE.level}
                      </span>
                      <span className="text-[11px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full border border-indigo-100">
                        {CANDIDATE.type}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right text-xs text-slate-500 space-y-0.5">
                    <div>{CANDIDATE.date}</div>
                    <div>Duration: {CANDIDATE.duration}</div>
                    <div>with {CANDIDATE.interviewer}</div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-slate-200 gap-2 text-slate-600"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Watch Recording
                  </Button>
                </div>
              </div>
            </div>

            {/* Success banner */}
            {submitted && (
              <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-emerald-800">
                    Scorecard submitted
                  </p>
                  <p className="text-xs text-emerald-600 mt-0.5">
                    Candidate status has been updated. The hiring team has been notified.
                  </p>
                </div>
              </div>
            )}

            {/* Validation error */}
            {validationError && (
              <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <p className="text-sm text-red-700">{validationError}</p>
              </div>
            )}

            {/* Main 2-column grid */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
              {/* AI Summary (3 cols) */}
              <div className="lg:col-span-3 bg-white rounded-xl border border-slate-100 shadow-sm p-6">
                <AISummaryPanel loaded={summaryLoaded} />
              </div>

              {/* Scorecard (2 cols) */}
              <div className="lg:col-span-2 space-y-4">
                {/* Scores */}
                <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[13px] font-semibold text-slate-400 uppercase tracking-widest">
                      Evaluation
                    </h3>
                    {avgScore && (
                      <div className="text-right">
                        <span className="text-2xl font-bold text-slate-900">
                          {avgScore}
                        </span>
                        <span className="text-sm text-slate-400">/10</span>
                      </div>
                    )}
                  </div>

                  {CRITERIA.map(({ key, label, desc }) => {
                    const val = scores[key];
                    const { text, color } = scoreLabel(val);
                    return (
                      <div key={key} className={clsx("space-y-2", locked && "opacity-60")}>
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium text-slate-700">{label}</div>
                            <div className="text-[11px] text-slate-400">{desc}</div>
                          </div>
                          <div className="text-right flex-shrink-0 ml-4">
                            <span className="text-lg font-bold text-slate-900">
                              {val > 0 ? val : "—"}
                            </span>
                            <span className="text-xs text-slate-400 ml-1">/10</span>
                          </div>
                        </div>
                        <Slider
                          value={[val]}
                          onValueChange={([v]) =>
                            !locked && setScores((s) => ({ ...s, [key]: v }))
                          }
                          min={0}
                          max={10}
                          step={1}
                          disabled={locked}
                          className="py-1"
                        />
                        <div className={clsx("text-[11px] font-medium", color)}>{text}</div>
                      </div>
                    );
                  })}
                </div>

                {/* Recommendation */}
                <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 space-y-3">
                  <h3 className="text-[13px] font-semibold text-slate-400 uppercase tracking-widest">
                    Recommendation
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {RECO_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        disabled={locked}
                        onClick={() => setRecommendation(opt.id)}
                        className={clsx(
                          "px-3 py-2.5 rounded-lg border text-sm font-semibold transition-all",
                          recommendation === opt.id
                            ? `${opt.bg} ${opt.color}`
                            : "border-slate-200 text-slate-400 hover:border-slate-300 hover:text-slate-600",
                          locked && "opacity-60 cursor-not-allowed"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
              <h3 className="text-[13px] font-semibold text-slate-400 uppercase tracking-widest mb-3">
                Interviewer Notes
              </h3>
              <textarea
                placeholder="Share additional observations, specific examples, or context that isn't captured in the scores above..."
                value={notes}
                onChange={(e) => !locked && setNotes(e.target.value)}
                disabled={locked}
                rows={5}
                className="w-full text-sm border border-slate-200 rounded-lg px-4 py-3 resize-none focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-colors placeholder:text-slate-400 disabled:opacity-60 disabled:cursor-not-allowed leading-relaxed"
              />
            </div>

            {/* Actions */}
            {!locked && (
              <div className="flex items-center justify-between pb-6">
                <Button
                  variant="outline"
                  onClick={() => navigate("/interviewer-dashboard")}
                  className="border-slate-200"
                >
                  Cancel
                </Button>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="border-slate-200 gap-2"
                    onClick={() => {}}
                  >
                    <Save className="w-4 h-4" />
                    Save Draft
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2 px-6"
                  >
                    <Send className="w-4 h-4" />
                    Submit Scorecard
                  </Button>
                </div>
              </div>
            )}

            {locked && (
              <div className="flex justify-end pb-6">
                <Button
                  onClick={() => navigate("/interviewer-dashboard")}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  Back to Dashboard
                </Button>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
