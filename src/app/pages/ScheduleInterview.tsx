import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { InterviewerSidebar } from "../components/InterviewerSidebar";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { ScrollArea } from "../components/ui/scroll-area";
import {
  ChevronLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Copy,
  ExternalLink,
  CalendarPlus,
  Video,
  Clock,
  Link,
} from "lucide-react";
import clsx from "clsx";

// ---------------------------------------------------------------------------
// TYPES & CONSTANTS
// ---------------------------------------------------------------------------

interface FormData {
  email: string;
  name: string;
  role: string;
  level: string;
  type: string;
  date: string;
  time: string;
  duration: string;
  notes: string;
}

interface FormErrors {
  email?: string;
  name?: string;
  role?: string;
  level?: string;
  type?: string;
  date?: string;
  time?: string;
  duration?: string;
  conflict?: string;
  calendar?: string;
}

type Step = "form" | "generating" | "success" | "error";

const GENERATING_STEPS = [
  "Creating interview metadata",
  "Generating unique room token",
  "Sending calendar invite",
  "Preparing interview room",
];

const MOCK_ROOM_ID = "hf-room-8f3a9d2c";
const MOCK_ROOM_URL = `https://hireflow.app/room/${MOCK_ROOM_ID}`;

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isTimeConflict(date: string, time: string) {
  //Conflict check: June 19 between 14:00 and 18:00
  return date === "2026-06-19" && time >= "14:00" && time < "18:00";
}

function hasCalendarError(date: string, time: string) {
  // Availability check: June 20 at :30 intervals
  return date === "2026-06-20" && time.endsWith(":30");
}

// ---------------------------------------------------------------------------
// FIELD COMPONENT
// ---------------------------------------------------------------------------

function Field({
  label,
  error,
  required,
  children,
}: {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </Label>
      {children}
      {error && (
        <p className="text-xs text-red-600 flex items-center gap-1">
          <AlertCircle className="w-3 h-3 flex-shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// GENERATING SCREEN
// ---------------------------------------------------------------------------

function GeneratingScreen({
  completedSteps,
  failedStep,
  onRetry,
}: {
  completedSteps: number;
  failedStep: number | null;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-8">
      <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center">
        {failedStep !== null ? (
          <AlertCircle className="w-8 h-8 text-red-500" />
        ) : completedSteps >= GENERATING_STEPS.length ? (
          <CheckCircle2 className="w-8 h-8 text-emerald-500" />
        ) : (
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        )}
      </div>

      <div className="w-full max-w-sm space-y-3">
        {GENERATING_STEPS.map((label, i) => {
          const isFailed = failedStep === i;
          const isDone = completedSteps > i && failedStep === null;
          const isCurrent = completedSteps === i && failedStep === null;

          return (
            <div
              key={i}
              className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-lg border transition-all",
                isDone
                  ? "bg-emerald-50 border-emerald-200"
                  : isCurrent
                  ? "bg-indigo-50 border-indigo-200"
                  : isFailed
                  ? "bg-red-50 border-red-200"
                  : "bg-slate-50 border-slate-100"
              )}
            >
              <div className="w-5 h-5 flex-shrink-0">
                {isDone ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                ) : isFailed ? (
                  <AlertCircle className="w-5 h-5 text-red-500" />
                ) : isCurrent ? (
                  <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-slate-300" />
                )}
              </div>
              <span
                className={clsx(
                  "text-sm font-medium",
                  isDone
                    ? "text-emerald-700"
                    : isCurrent
                    ? "text-indigo-700"
                    : isFailed
                    ? "text-red-700"
                    : "text-slate-400"
                )}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {failedStep !== null && (
        <div className="text-center space-y-3">
          <p className="text-sm text-slate-500">
            Calendar integration failed. You can retry or continue without it.
          </p>
          <div className="flex gap-3">
            <Button variant="outline" onClick={onRetry} className="border-slate-200">
              Retry
            </Button>
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white" onClick={onRetry}>
              Continue Anyway
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// SUCCESS SCREEN
// ---------------------------------------------------------------------------

function SuccessScreen({
  data,
  onDone,
  onLaunch,
}: {
  data: FormData;
  onDone: () => void;
  onLaunch: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(MOCK_ROOM_URL).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center py-10 gap-6 text-center">
      <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center">
        <CheckCircle2 className="w-10 h-10 text-emerald-600" />
      </div>

      <div>
        <h2 className="text-xl font-bold text-slate-900">Interview Scheduled</h2>
        <p className="text-sm text-slate-500 mt-1.5 max-w-sm">
          A room has been created and a calendar invite sent to{" "}
          <span className="font-medium text-slate-700">{data.email}</span>.
        </p>
      </div>

      {/* Details row */}
      <div className="w-full max-w-sm bg-slate-50 rounded-xl border border-slate-100 divide-y divide-slate-100">
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-xs text-slate-500">Candidate</span>
          <span className="text-sm font-medium text-slate-800">{data.name}</span>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-xs text-slate-500">Position</span>
          <span className="text-sm font-medium text-slate-800">{data.role}</span>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-xs text-slate-500">Date & Time</span>
          <span className="text-sm font-medium text-slate-800">
            {data.date} at {data.time}
          </span>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-xs text-slate-500">Duration</span>
          <span className="text-sm font-medium text-slate-800">{data.duration} min</span>
        </div>
      </div>

      {/* Room link */}
      <div className="w-full max-w-sm">
        <p className="text-xs font-medium text-slate-500 mb-2 text-left">Room link</p>
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center gap-2 bg-indigo-50 border border-indigo-200 rounded-lg px-3 py-2.5 overflow-hidden">
            <Link className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
            <span className="text-xs text-indigo-700 font-mono truncate">{MOCK_ROOM_URL}</span>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={handleCopy}
            className={clsx(
              "h-[38px] border-slate-200 flex-shrink-0 transition-colors",
              copied && "border-emerald-300 text-emerald-600"
            )}
          >
            {copied ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </Button>
        </div>
      </div>

      {/* Confirmation pill */}
      <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 rounded-full px-4 py-2 border border-slate-100">
        <CalendarPlus className="w-3.5 h-3.5 text-indigo-400" />
        Calendar invite sent to {data.email}
      </div>

      {/* Actions */}
      <div className="flex gap-3 w-full max-w-sm">
        <Button
          variant="outline"
          className="flex-1 border-slate-200"
          onClick={onDone}
        >
          Back to Dashboard
        </Button>
        <Button
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white gap-2"
          onClick={onLaunch}
        >
          <Video className="w-4 h-4" />
          Launch Room
        </Button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// MAIN PAGE
// ---------------------------------------------------------------------------

export function ScheduleInterview() {
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>("form");
  const [completedSteps, setCompletedSteps] = useState(0);
  const [failedStep, setFailedStep] = useState<number | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState<FormData>({
    email: "",
    name: "",
    role: "",
    level: "",
    type: "",
    date: "",
    time: "",
    duration: "",
    notes: "",
  });

  const set = (key: keyof FormData) => (val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  // Run generation steps
  useEffect(() => {
    if (step !== "generating") return;
    if (failedStep !== null) return;

    if (completedSteps >= GENERATING_STEPS.length) {
      const t = setTimeout(() => setStep("success"), 400);
      return () => clearTimeout(t);
    }

    const delay = completedSteps === 2 ? 1200 : 800;
    const t = setTimeout(() => {
      // Simulate calendar failure for specific time
      if (completedSteps === 2 && hasCalendarError(form.date, form.time)) {
        setFailedStep(2);
        return;
      }
      setCompletedSteps((s) => s + 1);
    }, delay);
    return () => clearTimeout(t);
  }, [step, completedSteps, failedStep, form.date, form.time]);

  const validate = (): FormErrors => {
    const e: FormErrors = {};
    if (!form.email) e.email = "Email is required";
    else if (!isValidEmail(form.email)) e.email = "Enter a valid email address";
    if (!form.name) e.name = "Candidate name is required";
    if (!form.role) e.role = "Position is required";
    if (!form.level) e.level = "Level is required";
    if (!form.type) e.type = "Interview type is required";
    if (!form.date) e.date = "Date is required";
    if (!form.time) e.time = "Time is required";
    if (!form.duration) e.duration = "Duration is required";
    if (form.date && form.time && isTimeConflict(form.date, form.time)) {
      e.conflict = "You already have an interview scheduled at this time. Choose a different slot.";
    }
    return e;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setStep("generating");
  };

  const handleRetry = () => {
    setFailedStep(null);
    setCompletedSteps(3);
  };

  const inputCls = (field: keyof FormErrors) =>
    clsx(
      "border-slate-200 focus:border-indigo-400 focus:ring-indigo-200 transition-colors",
      submitted && errors[field] && "border-red-300 focus:border-red-400 bg-red-50"
    );

  return (
    <div
      className="flex h-screen overflow-auto bg-slate-50"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <InterviewerSidebar activeId="interviews" />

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
          <h1 className="text-[17px] font-semibold text-slate-900">
            Schedule Interview
          </h1>
        </header>

        <ScrollArea className="flex-1">
          <div className="px-8 py-8 max-w-[680px]">
            {step === "generating" && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
                <h2 className="text-lg font-semibold text-slate-900 text-center mb-2">
                  Setting up your interview
                </h2>
                <p className="text-sm text-slate-500 text-center mb-6">
                  This takes just a moment...
                </p>
                <GeneratingScreen
                  completedSteps={completedSteps}
                  failedStep={failedStep}
                  onRetry={handleRetry}
                />
              </div>
            )}

            {step === "success" && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
                <SuccessScreen
                  data={form}
                  onDone={() => navigate("/interviewer-dashboard")}
                  onLaunch={() => navigate("/room")}
                />
              </div>
            )}

            {step === "form" && (
              <form onSubmit={handleSubmit} noValidate>
                {/* Conflict banner */}
                {submitted && errors.conflict && (
                  <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-6">
                    <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-700">{errors.conflict}</p>
                  </div>
                )}

                {/* Candidate details */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-5">
                  <h2 className="text-[13px] font-semibold text-slate-400 uppercase tracking-widest mb-5">
                    Candidate Details
                  </h2>
                  <div className="space-y-4">
                    <Field label="Email" error={errors.email} required>
                      <Input
                        type="email"
                        placeholder="candidate@company.com"
                        value={form.email}
                        onChange={(e) => set("email")(e.target.value)}
                        className={inputCls("email")}
                      />
                    </Field>
                    <Field label="Full Name" error={errors.name} required>
                      <Input
                        placeholder="e.g. Jane Smith"
                        value={form.name}
                        onChange={(e) => set("name")(e.target.value)}
                        className={inputCls("name")}
                      />
                    </Field>
                  </div>
                </div>

                {/* Interview details */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-5">
                  <h2 className="text-[13px] font-semibold text-slate-400 uppercase tracking-widest mb-5">
                    Interview Details
                  </h2>
                  <div className="space-y-4">
                    <Field label="Position / Role" error={errors.role} required>
                      <Input
                        placeholder="e.g. Senior Backend Engineer"
                        value={form.role}
                        onChange={(e) => set("role")(e.target.value)}
                        className={inputCls("role")}
                      />
                    </Field>

                    <div className="grid grid-cols-2 gap-4">
                      <Field label="Level" error={errors.level} required>
                        <Select onValueChange={set("level")}>
                          <SelectTrigger className={inputCls("level")}>
                            <SelectValue placeholder="Select level" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Junior">Junior</SelectItem>
                            <SelectItem value="Mid">Mid</SelectItem>
                            <SelectItem value="Senior">Senior</SelectItem>
                            <SelectItem value="Lead">Lead</SelectItem>
                            <SelectItem value="Principal">Principal</SelectItem>
                          </SelectContent>
                        </Select>
                      </Field>
                      <Field label="Interview Type" error={errors.type} required>
                        <Select onValueChange={set("type")}>
                          <SelectTrigger className={inputCls("type")}>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Technical">Technical</SelectItem>
                            <SelectItem value="Behavioral">Behavioral</SelectItem>
                            <SelectItem value="System Design">System Design</SelectItem>
                            <SelectItem value="Culture Fit">Culture Fit</SelectItem>
                            <SelectItem value="Portfolio Review">Portfolio Review</SelectItem>
                          </SelectContent>
                        </Select>
                      </Field>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <Field label="Date" error={errors.date} required>
                        <div className="relative">
                          <Input
                            type="date"
                            value={form.date}
                            onChange={(e) => set("date")(e.target.value)}
                            className={inputCls("date")}
                            min="2026-06-19"
                          />
                        </div>
                      </Field>
                      <Field label="Start Time" error={errors.time} required>
                        <div className="relative">
                          <Input
                            type="time"
                            value={form.time}
                            onChange={(e) => set("time")(e.target.value)}
                            className={inputCls("time")}
                          />
                        </div>
                      </Field>
                    </div>

                    <Field label="Duration" error={errors.duration} required>
                      <Select onValueChange={set("duration")}>
                        <SelectTrigger className={inputCls("duration")}>
                          <SelectValue placeholder="Select duration" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="30">30 minutes</SelectItem>
                          <SelectItem value="45">45 minutes</SelectItem>
                          <SelectItem value="60">60 minutes</SelectItem>
                          <SelectItem value="90">90 minutes</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>

                    <Field label="Additional Notes">
                      <textarea
                        placeholder="Topics to cover, focus areas, or any context for the candidate..."
                        value={form.notes}
                        onChange={(e) => set("notes")(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg resize-none focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-colors placeholder:text-slate-400"
                      />
                    </Field>
                  </div>
                </div>

                {/* Time estimate callout */}
                <div className="flex items-center gap-2 text-xs text-slate-400 mb-6">
                  <Clock className="w-3.5 h-3.5" />
                  Room link and calendar invite are generated immediately after submission.
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/interviewer-dashboard")}
                    className="border-slate-200"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2 px-6"
                  >
                    <Video className="w-4 h-4" />
                    Create Interview
                  </Button>
                </div>
              </form>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
