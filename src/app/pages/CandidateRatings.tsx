import { useState } from "react";
import { CandidateSidebar } from "../components/CandidateSidebar";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Star, Send, CheckCircle2 } from "lucide-react";
import clsx from "clsx";

const COMPLETED_INTERVIEWS = [
  {
    id: 1, round: "Technical Round 1", interviewer: "Priya Nair",
    date: "Jun 12, 2026", color: "#6366f1", rated: true,
    existingRating: 5,
    existingFeedback: "Priya was incredibly professional and made me feel at ease. Her questions were challenging but fair, and she gave me enough time to think through my approach.",
  },
  {
    id: 2, round: "System Design Round", interviewer: "Rahul Sharma",
    date: "Jun 16, 2026", color: "#0ea5e9", rated: false,
    existingRating: 0, existingFeedback: "",
  },
];

const RATING_LABELS = ["", "Poor", "Fair", "Good", "Great", "Excellent!"];

const ASPECTS = [
  { key: "professionalism", label: "Professionalism"       },
  { key: "clarity",         label: "Question Clarity"      },
  { key: "fairness",        label: "Fairness"              },
  { key: "environment",     label: "Interview Environment" },
];

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function StarPicker({ value, onChange, size = "md" }: {
  value: number; onChange: (v: number) => void; size?: "sm" | "md" | "lg";
}) {
  const [hover, setHover] = useState(0);
  const sizes = { sm: "w-5 h-5", md: "w-7 h-7", lg: "w-9 h-9" };
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map((s) => (
        <button key={s} onClick={() => onChange(s)}
          onMouseEnter={() => setHover(s)}
          onMouseLeave={() => setHover(0)}
          className="btn-press transition-transform hover:scale-125">
          <Star className={clsx(sizes[size], "transition-colors duration-150",
            s <= (hover || value) ? "text-amber-400 fill-amber-400" : "text-slate-200"
          )} />
        </button>
      ))}
    </div>
  );
}

function RatingCard({ interview }: { interview: typeof COMPLETED_INTERVIEWS[0] }) {
  const [rating, setRating]         = useState(interview.existingRating);
  const [feedback, setFeedback]     = useState(interview.existingFeedback);
  const [aspects, setAspects]       = useState<Record<string, number>>({
    professionalism: interview.rated ? 5 : 0,
    clarity:         interview.rated ? 4 : 0,
    fairness:        interview.rated ? 5 : 0,
    environment:     interview.rated ? 5 : 0,
  });
  const [submitted, setSubmitted]   = useState(interview.rated);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 800));
    setSubmitted(true);
    setSubmitting(false);
  };

  return (
    <div className="card-hover bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="h-1" style={{ background: interview.color }} />
      <div className="p-6">
        <div className="flex items-center gap-3 mb-5">
          <Avatar className="w-10 h-10">
            <AvatarFallback className="text-white text-xs font-bold" style={{ background: interview.color }}>
              {initials(interview.interviewer)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-slate-900">{interview.round}</h3>
            <p className="text-xs text-slate-400">{interview.interviewer} · {interview.date}</p>
          </div>
          {submitted && (
            <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="w-3 h-3" /> Rated
            </span>
          )}
        </div>

        {submitted ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <StarPicker value={rating} onChange={() => {}} size="md" />
              <span className="text-sm font-semibold text-slate-700">{RATING_LABELS[rating]}</span>
            </div>
            {feedback && (
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-sm text-slate-600 italic">"{feedback}"</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              {ASPECTS.map(({ key, label }) => (
                <div key={key} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <span className="text-xs text-slate-500">{label}</span>
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map((s) => (
                      <Star key={s} className={clsx("w-3 h-3",
                        s <= aspects[key] ? "text-amber-400 fill-amber-400" : "text-slate-200"
                      )} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => setSubmitted(false)}
              className="btn-press text-xs text-indigo-600 hover:text-indigo-700 font-semibold transition-colors">
              Edit rating →
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">Overall Experience</p>
              <div className="flex items-center gap-3">
                <StarPicker value={rating} onChange={setRating} size="lg" />
                {rating > 0 && (
                  <span className="text-sm font-bold text-slate-700 animate-slide-up delay-1">
                    {RATING_LABELS[rating]}{rating === 5 ? " 🎉" : ""}
                  </span>
                )}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">Rate Specific Aspects</p>
              <div className="grid grid-cols-2 gap-3">
                {ASPECTS.map(({ key, label }) => (
                  <div key={key} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="text-xs text-slate-500 mb-2">{label}</p>
                    <StarPicker
                      value={aspects[key]}
                      onChange={(v) => setAspects((a) => ({ ...a, [key]: v }))}
                      size="sm"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">Written Feedback</p>
              <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)}
                rows={3}
                placeholder="Share your experience with this interviewer — what went well, what could be better..."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm resize-none focus:border-indigo-400 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] transition-all"
              />
            </div>

            <button onClick={handleSubmit} disabled={rating === 0 || submitting}
              className={clsx(
                "btn-press w-full py-3 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all",
                rating === 0 ? "opacity-50 cursor-not-allowed" : "hover:opacity-90"
              )}
              style={{ background: "linear-gradient(135deg,#4f46e5,#7c3aed)" }}>
              {submitting
                ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <><Send className="w-4 h-4" /> Submit Rating</>
              }
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function CandidateRatings() {
  const totalRated   = COMPLETED_INTERVIEWS.filter(i => i.rated).length;
  const totalPending = COMPLETED_INTERVIEWS.filter(i => !i.rated).length;
  const avgRating    = COMPLETED_INTERVIEWS.filter(i => i.rated)
    .reduce((a, i) => a + i.existingRating, 0) / (totalRated || 1);

  return (
    <div className="flex h-screen overflow-auto bg-slate-50 page-enter" style={{ fontFamily: "'Inter', sans-serif" }}>
      <CandidateSidebar activeId="ratings" />

      <div className="flex-1 flex flex-col overflow-auto">
        <header className="bg-white border-b border-slate-100 px-8 py-4 flex items-center justify-between flex-shrink-0 sticky top-0 z-10 animate-slide-up delay-1">
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest mb-0.5">Candidate</p>
            <h1 className="text-xl font-bold text-slate-900">My Ratings</h1>
          </div>
          <p className="text-xs text-slate-400">Help us improve the interview experience</p>
        </header>

        <div className="px-8 py-6 space-y-5 pb-8">
          <div className="grid grid-cols-3 gap-4 animate-slide-up delay-1">
            {[
              { label: "Interviews Rated", value: totalRated,               color: "#10b981" },
              { label: "Pending Ratings",  value: totalPending,             color: "#f59e0b" },
              { label: "Your Avg Rating",  value: avgRating.toFixed(1)+"★", color: "#6366f1" },
            ].map(({ label, value, color }) => (
              <div key={label} className="card-hover bg-white rounded-2xl border border-slate-100 shadow-sm p-5 text-center">
                <div className="text-2xl font-bold" style={{ color }}>{value}</div>
                <div className="text-xs text-slate-400 mt-1">{label}</div>
              </div>
            ))}
          </div>

          <div className="animate-slide-up delay-2 flex items-start gap-3 bg-indigo-50 border border-indigo-100 rounded-2xl px-5 py-4">
            <Star className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-indigo-800">Your feedback matters</p>
              <p className="text-xs text-indigo-600 mt-0.5">
                Ratings help us maintain interview quality and recognise great interviewers.
                All responses are anonymous and only shared as aggregate scores.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {COMPLETED_INTERVIEWS.map((interview, i) => (
              <div key={interview.id} className={clsx("animate-slide-up", `delay-${i + 3}`)}>
                <RatingCard interview={interview} />
              </div>
            ))}
          </div>

          <div className="animate-slide-up delay-6 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 text-center mb-6">
            <div className="text-3xl mb-2">🙏</div>
            <h3 className="text-sm font-bold text-slate-900">Thank you for your time</h3>
            <p className="text-xs text-slate-400 mt-1">
              Every response helps us build a fairer, better interview experience.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}