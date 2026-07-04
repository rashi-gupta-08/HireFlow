import { useState } from "react";
import { useNavigate } from "react-router";
import { InterviewerSidebar } from "../components/InterviewerSidebar";
import { Button } from "../components/ui/button";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { ScrollArea } from "../components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import {
  Plus,
  Clock,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  CalendarDays,
  Bell,
  MoreHorizontal,
  TrendingUp,
  AlertTriangle,
  FileText,
  Video,
} from "lucide-react";
import clsx from "clsx";
import { useAuth } from "../context/AuthContext";

// ---------------------------------------------------------------------------
// DATA
// ---------------------------------------------------------------------------

type InterviewStatus = "live" | "upcoming";
type InterviewLevel = "Junior" | "Mid" | "Senior" | "Lead";

interface Interview {
  id: number;
  candidate: string;
  role: string;
  level: InterviewLevel;
  status: InterviewStatus;
  time: string;
  date: string;
  duration: string;
  type: string;
  avatarColor: string;
}

interface CompletedInterview {
  id: number;
  candidate: string;
  role: string;
  level: InterviewLevel;
  date: string;
  duration: string;
  type: string;
  recommendation: "Strong Hire" | "Hire" | "No Hire";
  hasScorecard: boolean;
  avatarColor: string;
}

const INITIAL_INTERVIEWS: Interview[] = [
  {
    id: 1,
    candidate: "Arjun Mehta",
    role: "Senior Frontend Developer",
    level: "Senior",
    status: "live",
    time: "2:00 PM",
    date: "June 19, 2026",
    duration: "60 min",
    type: "Technical",
    avatarColor: "bg-violet-500",
  },
  {
    id: 2,
    candidate: "Neha Kapoor",
    role: "Backend Engineer",
    level: "Mid",
    status: "upcoming",
    time: "3:30 PM",
    date: "June 19, 2026",
    duration: "45 min",
    type: "System Design",
    avatarColor: "bg-sky-500",
  },
  {
    id: 3,
    candidate: "Rohan Verma",
    role: "Full Stack Developer",
    level: "Senior",
    status: "upcoming",
    time: "5:00 PM",
    date: "June 19, 2026",
    duration: "60 min",
    type: "Technical",
    avatarColor: "bg-emerald-500",
  },
  {
    id: 4,
    candidate: "Priya Sharma",
    role: "ML Engineer",
    level: "Senior",
    status: "upcoming",
    time: "10:00 AM",
    date: "June 20, 2026",
    duration: "60 min",
    type: "Technical",
    avatarColor: "bg-rose-500",
  },
  {
    id: 5,
    candidate: "Ananya Singh",
    role: "DevOps Engineer",
    level: "Mid",
    status: "upcoming",
    time: "2:00 PM",
    date: "June 23, 2026",
    duration: "45 min",
    type: "Technical",
    avatarColor: "bg-amber-500",
  },
];

const COMPLETED: CompletedInterview[] = [
  {
    id: 6,
    candidate: "Vikram Iyer",
    role: "DevOps Engineer",
    level: "Senior",
    date: "June 18, 2026",
    duration: "58 min",
    type: "Technical",
    recommendation: "Strong Hire",
    hasScorecard: true,
    avatarColor: "bg-teal-500",
  },
  {
    id: 7,
    candidate: "Simran Kaur",
    role: "UI/UX Designer",
    level: "Mid",
    date: "June 17, 2026",
    duration: "47 min",
    type: "Portfolio Review",
    recommendation: "Hire",
    hasScorecard: true,
    avatarColor: "bg-indigo-500",
  },
  {
    id: 8,
    candidate: "Karan Malhotra",
    role: "Data Scientist",
    level: "Junior",
    date: "June 16, 2026",
    duration: "55 min",
    type: "Technical",
    recommendation: "No Hire",
    hasScorecard: false,
    avatarColor: "bg-pink-500",
  },
];

const INTERVIEW_DAYS = new Set([16, 17, 18, 19, 20, 23, 24, 25]);

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// ---------------------------------------------------------------------------
// STATUS BADGE
// ---------------------------------------------------------------------------

function StatusBadge({ status }: { status: InterviewStatus }) {
  if (status === "live") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-600 border border-red-200">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
        </span>
        Live
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-200">
      Upcoming
    </span>
  );
}

// ---------------------------------------------------------------------------
// RECOMMENDATION BADGE
// ---------------------------------------------------------------------------

function RecoBadge({ value }: { value: CompletedInterview["recommendation"] }) {
  const styles = {
    "Strong Hire": "bg-emerald-50 text-emerald-700 border-emerald-200",
    Hire: "bg-blue-50 text-blue-700 border-blue-200",
    "No Hire": "bg-red-50 text-red-700 border-red-200",
  };
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border",
        styles[value]
      )}
    >
      {value}
    </span>
  );
}

// ---------------------------------------------------------------------------
// KPI CARD
// ---------------------------------------------------------------------------

function KpiCard({
  label,
  value,
  sub,
  Icon,
  iconBg,
}: {
  label: string;
  value: string;
  sub: string;
  Icon: React.ElementType;
  iconBg: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
          {label}
        </span>
        <div className={clsx("w-8 h-8 rounded-lg flex items-center justify-center", iconBg)}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div>
        <div className="text-3xl font-bold text-slate-900 leading-none tracking-tight">
          {value}
        </div>
        <div className="text-xs text-slate-400 mt-1.5">{sub}</div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// MINI CALENDAR
// ---------------------------------------------------------------------------

function MiniCalendar({
  selectedDay,
  onSelect,
}: {
  selectedDay: number;
  onSelect: (d: number) => void;
}) {
  const today = 19;
  const firstDayOfWeek = new Date(2026, 5, 1).getDay();
  const daysInMonth = 30;

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const WEEK_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-semibold text-slate-800">June 2026</span>
        <div className="flex gap-1">
          <button className="p-1 rounded hover:bg-slate-100 text-slate-400 transition-colors">
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button className="p-1 rounded hover:bg-slate-100 text-slate-400 transition-colors">
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-px text-center">
        {WEEK_LABELS.map((d) => (
          <div key={d} className="text-[10px] font-semibold text-slate-400 pb-2">
            {d}
          </div>
        ))}
        {cells.map((day, i) =>
          day === null ? (
            <div key={`e${i}`} />
          ) : (
            <div key={day} className="flex items-center justify-center py-0.5">
              <button
                onClick={() => onSelect(day)}
                className={clsx(
                  "w-7 h-7 rounded-full text-xs font-medium relative flex items-center justify-center transition-colors",
                  selectedDay === day
                    ? "bg-indigo-600 text-white"
                    : day === today
                    ? "bg-indigo-100 text-indigo-700 font-semibold"
                    : "text-slate-700 hover:bg-slate-100",
                  INTERVIEW_DAYS.has(day) &&
                    selectedDay !== day &&
                    day !== today &&
                    "font-semibold"
                )}
              >
                {day}
                {INTERVIEW_DAYS.has(day) && selectedDay !== day && day !== today && (
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-indigo-400" />
                )}
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// INTERVIEW CARD
// ---------------------------------------------------------------------------

function InterviewCard({
  interview,
  onCancel,
}: {
  interview: Interview;
  onCancel: (id: number) => void;
}) {
  const navigate = useNavigate();
  const isLive = interview.status === "live";
  return (
    <div
      className={clsx(
        "flex items-center gap-4 p-4 rounded-xl border transition-all",
        isLive
          ? "border-red-200 bg-red-50/40 shadow-sm"
          : "border-slate-100 bg-white hover:border-slate-200 hover:shadow-sm"
      )}
    >
      <Avatar className="w-11 h-11 flex-shrink-0">
        <AvatarFallback
          className={clsx("text-white text-sm font-semibold", interview.avatarColor)}
        >
          {initials(interview.candidate)}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-sm text-slate-900">{interview.candidate}</span>
          <span className="text-[11px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-medium">
            {interview.level}
          </span>
        </div>
        <div className="text-xs text-slate-500 truncate mt-0.5">{interview.role}</div>
        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
          <span className="flex items-center gap-1 text-xs text-slate-400">
            <Clock className="w-3 h-3" />
            {interview.date === "June 19, 2026"
              ? interview.time
              : `${interview.date}, ${interview.time}`}
          </span>
          <span className="text-xs text-slate-400">{interview.duration}</span>
          <span className="text-[11px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
            {interview.type}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <StatusBadge status={interview.status} />
        <Button
          size="sm"
          onClick={() => navigate("/room")}
          className={clsx(
            "text-xs h-8 px-3",
            isLive
              ? "bg-red-600 hover:bg-red-700 text-white"
              : "bg-indigo-600 hover:bg-indigo-700 text-white"
          )}
        >
          <Video className="w-3.5 h-3.5 mr-1.5" />
          {isLive ? "Join Now" : "Join"}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem className="text-sm">View Details</DropdownMenuItem>
            {interview.status === "upcoming" && (
              <DropdownMenuItem
                className="text-sm text-red-600 focus:text-red-600"
                onClick={() => onCancel(interview.id)}
              >
                Cancel Interview
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// COMPLETED CARD
// ---------------------------------------------------------------------------

function CompletedCard({ interview }: { interview: CompletedInterview }) {
  const navigate = useNavigate();
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 bg-white hover:border-slate-200 hover:shadow-sm transition-all">
      <Avatar className="w-11 h-11 flex-shrink-0">
        <AvatarFallback
          className={clsx("text-white text-sm font-semibold", interview.avatarColor)}
        >
          {initials(interview.candidate)}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-sm text-slate-900">
            {interview.candidate}
          </span>
          <span className="text-[11px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-medium">
            {interview.level}
          </span>
        </div>
        <div className="text-xs text-slate-500 truncate mt-0.5">{interview.role}</div>
        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
          <span className="flex items-center gap-1 text-xs text-slate-400">
            <CalendarDays className="w-3 h-3" />
            {interview.date}
          </span>
          <span className="text-xs text-slate-400">{interview.duration}</span>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <RecoBadge value={interview.recommendation} />
        <Button
          size="sm"
          variant="outline"
          onClick={() => navigate("/scorecard")}
          className={clsx(
            "text-xs h-8 px-3",
            !interview.hasScorecard
              ? "border-amber-300 text-amber-700 hover:bg-amber-50 hover:border-amber-400"
              : "border-slate-200 text-slate-600 hover:border-slate-300"
          )}
        >
          {!interview.hasScorecard && (
            <AlertTriangle className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
          )}
          {interview.hasScorecard ? (
            <>
              <FileText className="w-3.5 h-3.5 mr-1.5" />
              View Scorecard
            </>
          ) : (
            "Submit Scorecard"
          )}
        </Button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// MAIN DASHBOARD
// ---------------------------------------------------------------------------

export function InterviewerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [selectedDay, setSelectedDay] = useState(19);
  const [interviews, setInterviews] = useState<Interview[]>(INITIAL_INTERVIEWS);

  const handleCancel = (id: number) => {
    setInterviews((prev) => prev.filter((iv) => iv.id !== id));
  };

  const todayList = interviews.filter((iv) => iv.date === "June 19, 2026");
  const futureList = interviews.filter((iv) => iv.date !== "June 19, 2026");
  const liveNow = interviews.some((iv) => iv.status === "live");
  const firstName = user?.name?.split(" ")[0] ?? "there";

  return (
    <div
      className="flex h-screen overflow-auto"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <InterviewerSidebar activeId="dashboard" />

      <div className="flex-1 flex flex-col overflow-auto bg-slate-50">
        {/* Header */}
        <header className="bg-white border-b border-slate-100 px-8 py-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h1 className="text-[19px] font-bold text-slate-900">
              Welcome back, {firstName} 👋
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              You have{" "}
              <span className="font-semibold text-slate-700">
                {interviews.length} interview{interviews.length !== 1 ? "s" : ""}
              </span>{" "}
              scheduled this week.
              {liveNow && (
                <span className="ml-2 inline-flex items-center gap-1 text-red-600 font-medium">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500" />
                  </span>
                  You have an active session.
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
            </button>
            <Button
              onClick={() => navigate("/schedule")}
              className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2"
            >
              <Plus className="w-4 h-4" />
              Schedule Interview
            </Button>
          </div>
        </header>

        <ScrollArea className="flex-1">
          <div className="px-8 py-6 space-y-6 max-w-[1320px]">
            {/* KPI CARDS */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard
                label="Interviews this week"
                value="8"
                sub="This week"
                Icon={CalendarDays}
                iconBg="bg-indigo-50 text-indigo-500"
              />
              <KpiCard
                label="Avg. Duration"
                value="52m"
                sub="Average duration"
                Icon={Clock}
                iconBg="bg-sky-50 text-sky-500"
              />
              <KpiCard
                label="Pass Rate"
                value="73%"
                sub="Overall pass rate"
                Icon={TrendingUp}
                iconBg="bg-emerald-50 text-emerald-500"
              />
              <KpiCard
                label="Pending Scorecards"
                value="2"
                sub="Pending review"
                Icon={FileText}
                iconBg="bg-amber-50 text-amber-500"
              />
            </div>

            {/* MAIN GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Interview lists (2/3) */}
              <div className="lg:col-span-2 space-y-6">
                {/* Today */}
                <section>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
                      Today's Schedule
                    </h2>
                    <span className="text-xs text-slate-400">
                      {todayList.length} session{todayList.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  {todayList.length > 0 ? (
                    <div className="space-y-2">
                      {todayList.map((iv) => (
                        <InterviewCard key={iv.id} interview={iv} onCancel={handleCancel} />
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 rounded-xl border-2 border-dashed border-slate-200 bg-white text-center gap-3">
                      <CalendarDays className="w-9 h-9 text-slate-300" />
                      <div>
                        <p className="text-sm font-medium text-slate-500">
                          No interviews today
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Schedule your first technical interview
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => navigate("/schedule")}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white mt-1"
                      >
                        <Plus className="w-3.5 h-3.5 mr-1.5" />
                        Create Interview
                      </Button>
                    </div>
                  )}
                </section>

                {futureList.length > 0 && (
                  <section>
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
                        Upcoming
                      </h2>
                      <span className="text-xs text-slate-400">
                        {futureList.length} session{futureList.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {futureList.map((iv) => (
                        <InterviewCard key={iv.id} interview={iv} onCancel={handleCancel} />
                      ))}
                    </div>
                  </section>
                )}

                {/* Recently Completed */}
                <section>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
                      Recently Completed
                    </h2>
                    <button className="text-xs text-indigo-600 hover:text-indigo-700 font-medium transition-colors">
                      View all
                    </button>
                  </div>
                  {COMPLETED.length > 0 ? (
                    <div className="space-y-2">
                      {COMPLETED.map((iv) => (
                        <CompletedCard key={iv.id} interview={iv} />
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-10 rounded-xl border-2 border-dashed border-slate-200 bg-white text-center gap-2">
                      <CheckCircle2 className="w-8 h-8 text-slate-300" />
                      <p className="text-sm text-slate-400">
                        Completed interviews will appear here
                      </p>
                    </div>
                  )}
                </section>
              </div>

              {/* Right column: calendar + timeline + stats */}
              <div className="space-y-5">
                <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
                  <MiniCalendar selectedDay={selectedDay} onSelect={setSelectedDay} />
                </div>

                <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
                  <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-4">
                    Today's Schedule
                  </h3>
                  {INITIAL_INTERVIEWS.filter((iv) => iv.date === "June 19, 2026").map(
                    (iv, i, arr) => (
                      <div key={iv.id} className="flex items-start gap-3">
                        <div className="flex flex-col items-center">
                          <div
                            className={clsx(
                              "w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0",
                              iv.status === "live" ? "bg-red-500" : "bg-indigo-400"
                            )}
                          />
                          {i < arr.length - 1 && (
                            <div className="w-px flex-1 min-h-[28px] bg-slate-100 my-1" />
                          )}
                        </div>
                        <div className="pb-1 flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-700">
                              {iv.time}
                            </span>
                            {iv.status === "live" && (
                              <span className="text-[10px] text-red-600 font-medium bg-red-50 px-1.5 py-0.5 rounded">
                                Live
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-600 truncate">{iv.candidate}</div>
                          <div className="text-[11px] text-slate-400 truncate">{iv.role}</div>
                        </div>
                      </div>
                    )
                  )}
                </div>

                <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
                  <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-4">
                    This Month
                  </h3>
                  <div className="space-y-3">
                    {[
                      { label: "Total interviews", value: "48" },
                      { label: "Offers extended", value: "12" },
                      { label: "Avg. time-to-decision", value: "3.2 days" },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex items-center justify-between">
                        <span className="text-xs text-slate-500">{label}</span>
                        <span className="text-xs font-semibold text-slate-800">{value}</span>
                      </div>
                    ))}
                    <div className="pt-1">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs text-slate-500">Pass rate</span>
                        <span className="text-xs font-semibold text-slate-800">73%</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full"
                          style={{ width: "73%" }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
