import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  PhoneOff,
  MessageSquare,
  Play,
  X,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Maximize2,
  Volume2,
} from "lucide-react";
import clsx from "clsx";

// ---------------------------------------------------------------------------
// TYPES
// ---------------------------------------------------------------------------

interface ChatMessage {
  id: number;
  author: string;
  content: string;
  time: string;
  isMe: boolean;
}

type EndPhase = "idle" | "confirm" | "stopping" | "uploading" | "summarizing" | "done";

const LANGUAGES = ["JavaScript", "Python", "TypeScript", "Java", "C++", "Go", "Rust"];

const INITIAL_CODE = `// Task: Find all duplicate elements in an array.
// Return elements that appear more than once.
// Example: findDuplicates([1, 2, 3, 2, 4, 3]) → [2, 3]

function findDuplicates(arr) {
  const seen = new Set();
  const duplicates = new Set();

  for (const item of arr) {
    if (seen.has(item)) {
      duplicates.add(item);
    } else {
      seen.add(item);
    }
  }

  return [...duplicates];
}

// Run tests
const cases = [
  [1, 2, 3, 2, 4, 3],
  [5, 5, 5],
  [1, 2, 3],
];

cases.forEach(tc => {
  console.log(findDuplicates(tc));
});`;

const MOCK_OUTPUT = `> [2, 3]
> [5]
> []

All 3 test cases passed ✓
Execution time: 0.8ms`;

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 1,
    author: "Priya Nair",
    content: "Welcome John! Can you hear and see me okay?",
    time: "2:01 PM",
    isMe: true,
  },
  {
    id: 2,
    author: "Arjun Mehta",
    content: "Yes, loud and clear! Ready to start.",
    time: "2:02 PM",
    isMe: false,
  },
  {
    id: 3,
    author: "Arjun Mehta",
    content: "Great. The problem is in the editor. Take your time to read it, then walk me through your approach.",
    time: "2:03 PM",
    isMe: true,
  },
];

const END_STEPS: { label: string; phase: EndPhase }[] = [
  { label: "Stopping recording...", phase: "stopping" },
  { label: "Uploading session...", phase: "uploading" },
  { label: "Generating AI summary...", phase: "summarizing" },
];

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// ---------------------------------------------------------------------------
// VIDEO TILE
// ---------------------------------------------------------------------------

function VideoTile({
  name,
  role,
  camOn,
  isSelf,
  avatarColor,
}: {
  name: string;
  role?: string;
  camOn: boolean;
  isSelf?: boolean;
  avatarColor: string;
}) {
  return (
    <div className="relative w-full h-full bg-zinc-900 flex items-center justify-center overflow-hidden">
      {/* Fake video gradient */}
      {camOn ? (
        <div className={clsx("absolute inset-0", avatarColor, "opacity-20")} />
      ) : null}

      {/* Avatar */}
      <div
        className={clsx(
          "relative z-10 flex flex-col items-center gap-3 transition-opacity",
          camOn && "opacity-0 pointer-events-none"
        )}
      >
        <div
          className={clsx(
            "w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold",
            avatarColor
          )}
        >
          {initials(name)}
        </div>
        <span className="text-sm text-zinc-300 font-medium">{name}</span>
      </div>

      {/* Camera-on simulation */}
      {camOn && (
        <div className={clsx("absolute inset-0 flex items-center justify-center", avatarColor, "opacity-10")}>
          <div className="w-24 h-24 rounded-full border-4 border-white/20" />
        </div>
      )}

      {/* Name tag */}
      <div className="absolute bottom-2 left-2 flex items-center gap-1.5 bg-black/60 rounded-md px-2 py-1">
        <span className="text-xs text-white font-medium">{name}</span>
        {isSelf && (
          <span className="text-[10px] text-zinc-400">(You)</span>
        )}
      </div>

      {/* Camera-off indicator */}
      {!camOn && (
        <div className="absolute top-2 right-2">
          <VideoOff className="w-4 h-4 text-zinc-500" />
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// CONTROL BUTTON
// ---------------------------------------------------------------------------

function ControlBtn({
  Icon,
  active,
  onClick,
  variant = "default",
  label,
}: {
  Icon: React.ElementType;
  active?: boolean;
  onClick?: () => void;
  variant?: "default" | "danger";
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={clsx(
        "flex flex-col items-center gap-1 px-3 group",
      )}
    >
      <div
        className={clsx(
          "w-12 h-12 rounded-full flex items-center justify-center transition-colors",
          variant === "danger"
            ? "bg-red-600 hover:bg-red-700 text-white"
            : active
            ? "bg-zinc-700 hover:bg-zinc-600 text-white"
            : "bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white"
        )}
      >
        <Icon className="w-5 h-5" />
      </div>
      <span className="text-[10px] text-zinc-500 group-hover:text-zinc-400 transition-colors">
        {label}
      </span>
    </button>
  );
}

// ---------------------------------------------------------------------------
// END INTERVIEW FLOW
// ---------------------------------------------------------------------------

function EndInterviewModal({
  endPhase,
  onConfirm,
  onCancel,
}: {
  endPhase: EndPhase;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const isEnding = endPhase !== "idle" && endPhase !== "confirm";
  const currentStepIndex = END_STEPS.findIndex((s) => s.phase === endPhase);

  return (
    <Dialog open={endPhase !== "idle"} onOpenChange={() => {}}>
      <DialogContent
        className="sm:max-w-sm bg-zinc-900 border-zinc-700 text-white"
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        {endPhase === "confirm" ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-white">End Interview?</DialogTitle>
              <DialogDescription className="text-zinc-400">
                This will stop the recording and close the room for all participants.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-2">
              <Button
                variant="outline"
                onClick={onCancel}
                className="border-zinc-600 text-zinc-300 hover:bg-zinc-800"
              >
                Cancel
              </Button>
              <Button
                onClick={onConfirm}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                End Interview
              </Button>
            </DialogFooter>
          </>
        ) : (
          <div className="flex flex-col items-center py-6 gap-5">
            <div className="w-14 h-14 bg-zinc-800 rounded-full flex items-center justify-center">
              <Loader2 className="w-7 h-7 text-indigo-400 animate-spin" />
            </div>
            <div className="w-full space-y-2.5">
              {END_STEPS.map((step, i) => {
                const done = currentStepIndex > i;
                const current = currentStepIndex === i;
                return (
                  <div key={step.phase} className="flex items-center gap-3">
                    <div className="w-5 h-5 flex-shrink-0">
                      {done ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : current ? (
                        <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-zinc-600" />
                      )}
                    </div>
                    <span
                      className={clsx(
                        "text-sm",
                        done
                          ? "text-emerald-400"
                          : current
                          ? "text-white"
                          : "text-zinc-600"
                      )}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// MAIN INTERVIEW ROOM
// ---------------------------------------------------------------------------

export function InterviewRoom() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Room state
  const [phase, setPhase] = useState<"connecting" | "active">("connecting");
  const [elapsed, setElapsed] = useState(0);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenOn, setScreenOn] = useState(false);
  const [chatOpen, setChatOpen] = useState(true);
  const [endPhase, setEndPhase] = useState<EndPhase>("idle");

  // Editor state
  const [language, setLanguage] = useState("JavaScript");
  const [code, setCode] = useState(INITIAL_CODE);
  const [output, setOutput] = useState<string | null>(null);
  const [running, setRunning] = useState(false);

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [chatInput, setChatInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Camera permission denied
  const [camDenied, setCamDenied] = useState(false);

  // Connect
  useEffect(() => {
    const t = setTimeout(() => setPhase("active"), 1800);
    return () => clearTimeout(t);
  }, []);

  // Timer
  useEffect(() => {
    if (phase !== "active") return;
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  // Scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // End interview step progression
  useEffect(() => {
    if (endPhase === "idle" || endPhase === "confirm" || endPhase === "done") return;
    const stepIdx = END_STEPS.findIndex((s) => s.phase === endPhase);
    if (stepIdx === END_STEPS.length - 1) {
      const t = setTimeout(() => setEndPhase("done"), 1400);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setEndPhase(END_STEPS[stepIdx + 1].phase);
    }, 1300);
    return () => clearTimeout(t);
  }, [endPhase]);

  // Navigate after done
  useEffect(() => {
    if (endPhase === "done") {
      navigate("/scorecard");
    }
  }, [endPhase, navigate]);

  const handleRunCode = () => {
    setRunning(true);
    setTimeout(() => {
      setOutput(MOCK_OUTPUT);
      setRunning(false);
    }, 1100);
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    const now = new Date();
    const time = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), author: user?.name ?? "You", content: chatInput.trim(), time, isMe: true },
    ]);
    setChatInput("");
  };

  const handleTabKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = code.substring(0, start) + "  " + code.substring(end);
      setCode(next);
      setTimeout(() => { el.selectionStart = el.selectionEnd = start + 2; }, 0);
    }
  };

  const lineCount = code.split("\n").length;

  return (
    <div
      className="flex flex-col h-screen overflow-auto bg-zinc-950 text-white"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* ================================================================
          CONNECTING OVERLAY
      ================================================================ */}
      {phase === "connecting" && (
        <div className="absolute inset-0 bg-zinc-950 flex items-center justify-center z-50">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-indigo-600/20 rounded-full flex items-center justify-center mx-auto">
              <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
            </div>
            <div>
              <p className="text-white font-medium">Joining interview room...</p>
              <p className="text-zinc-500 text-sm mt-1">
                Setting up WebRTC connection
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================
          TOP BAR
      ================================================================ */}
      <header className="h-14 flex items-center justify-between px-6 bg-zinc-900 border-b border-zinc-800 flex-shrink-0">
        <div className="flex items-center gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-indigo-500 rounded-md flex items-center justify-center">
              <span className="text-white font-bold text-[13px]">H</span>
            </div>
            <span className="text-white font-semibold text-[14px] tracking-tight">
              HireFlow
            </span>
          </div>
          <div className="w-px h-4 bg-zinc-700" />
          {/* Recording */}
          <div className="flex items-center gap-2 bg-red-900/30 border border-red-800/50 rounded-full px-3 py-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
            </span>
            <span className="text-xs font-semibold text-red-400 tracking-wide">REC</span>
          </div>
          {/* Timer */}
          <div className="flex items-center gap-1.5 text-zinc-300">
            <span className="text-sm font-mono font-medium tabular-nums">
              {formatTime(elapsed)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Role label */}
          <span className="text-xs text-zinc-500 bg-zinc-800 px-2.5 py-1 rounded-full border border-zinc-700">
            Interviewer
          </span>
          <button className="p-1.5 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 rounded-lg transition-colors">
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ================================================================
          MAIN WORKSPACE
      ================================================================ */}
      <div className="flex-1 flex overflow-hidden">
        {/* ---- VIDEO COLUMN ---- */}
        <div className="w-[260px] flex flex-col border-r border-zinc-800 flex-shrink-0">
          {/* Main video (candidate) */}
          <div className="flex-1 relative">
            <VideoTile
              name="John Smith"
              camOn={true}
              avatarColor="bg-sky-600"
            />
          </div>
          {/* Self video */}
          <div className="h-[140px] border-t border-zinc-800 relative flex-shrink-0">
            <VideoTile
              name={user?.name ?? "You"}
              camOn={camOn && !camDenied}
              isSelf
              avatarColor="bg-violet-600"
            />
            {!camOn && (
              <div className="absolute inset-0 flex items-center justify-center bg-zinc-900/80">
                <VideoOff className="w-6 h-6 text-zinc-500" />
              </div>
            )}
          </div>
        </div>

        {/* ---- CODE EDITOR ---- */}
        <div className="flex-1 flex flex-col overflow-hidden bg-zinc-950 min-w-0">
          {/* Editor header */}
          <div className="h-11 flex items-center justify-between px-4 border-b border-zinc-800 bg-zinc-900 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-32">
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger className="h-7 text-xs border-zinc-700 bg-zinc-800 text-zinc-300 focus:ring-0 focus:border-zinc-600">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-800 border-zinc-700">
                    {LANGUAGES.map((l) => (
                      <SelectItem key={l} value={l} className="text-zinc-300 text-xs focus:bg-zinc-700">
                        {l}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <span className="text-xs text-zinc-600 font-mono">solution.js</span>
            </div>
            <div className="flex items-center gap-2">
              {output && (
                <button
                  onClick={() => setOutput(null)}
                  className="text-zinc-600 hover:text-zinc-400 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <Button
                size="sm"
                onClick={handleRunCode}
                disabled={running}
                className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-3 gap-1.5"
              >
                {running ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Play className="w-3 h-3 fill-current" />
                )}
                {running ? "Running..." : "Run"}
              </Button>
            </div>
          </div>

          {/* Editor area */}
          <div className="flex-1 flex overflow-hidden">
            {/* Line numbers */}
            <div className="w-12 bg-zinc-900/50 border-r border-zinc-800/50 text-right pt-4 pr-3 flex-shrink-0 overflow-hidden select-none">
              {Array.from({ length: lineCount }, (_, i) => (
                <div key={i} className="text-[11px] text-zinc-600 leading-[22px] font-mono">
                  {i + 1}
                </div>
              ))}
            </div>
            {/* Textarea */}
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={handleTabKey}
              spellCheck={false}
              className="flex-1 p-4 bg-transparent text-zinc-200 text-[13px] font-mono leading-[22px] resize-none focus:outline-none caret-indigo-400 overflow-auto"
              style={{ tabSize: 2 }}
            />
          </div>

          {/* Output panel */}
          {output && (
            <div className="border-t border-zinc-800 bg-zinc-900 flex-shrink-0 max-h-40 overflow-auto">
              <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800">
                <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                  Output
                </span>
                <button onClick={() => setOutput(null)}>
                  <X className="w-3 h-3 text-zinc-600 hover:text-zinc-400" />
                </button>
              </div>
              <pre className="px-4 py-3 text-[12px] text-emerald-400 font-mono leading-relaxed whitespace-pre-wrap">
                {output}
              </pre>
            </div>
          )}
        </div>

        {/* ---- CHAT PANEL ---- */}
        {chatOpen && (
          <div className="w-[272px] flex flex-col border-l border-zinc-800 bg-zinc-900 flex-shrink-0">
            {/* Chat header */}
            <div className="h-11 flex items-center justify-between px-4 border-b border-zinc-800 flex-shrink-0">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-xs font-semibold text-zinc-400">Chat</span>
              </div>
              <button
                onClick={() => setChatOpen(false)}
                className="text-zinc-600 hover:text-zinc-400 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
              {messages.map((msg) => (
                <div key={msg.id} className={clsx("flex gap-2", msg.isMe && "flex-row-reverse")}>
                  <div
                    className={clsx(
                      "w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0",
                      msg.isMe ? "bg-indigo-600" : "bg-sky-600"
                    )}
                  >
                    {initials(msg.author)}
                  </div>
                  <div className={clsx("max-w-[180px]", msg.isMe && "items-end flex flex-col")}>
                    <div
                      className={clsx(
                        "px-3 py-2 rounded-xl text-xs leading-relaxed",
                        msg.isMe
                          ? "bg-indigo-600 text-white rounded-tr-sm"
                          : "bg-zinc-800 text-zinc-200 rounded-tl-sm"
                      )}
                    >
                      {msg.content}
                    </div>
                    <span className="text-[10px] text-zinc-600 mt-1 px-1">{msg.time}</span>
                  </div>
                </div>
              ))}
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-32 text-center gap-2">
                  <MessageSquare className="w-6 h-6 text-zinc-700" />
                  <p className="text-xs text-zinc-600">No messages yet</p>
                  <p className="text-[10px] text-zinc-700">Start conversation</p>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat input */}
            <div className="border-t border-zinc-800 px-3 py-3 flex-shrink-0">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Type a message..."
                  className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 transition-colors"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!chatInput.trim()}
                  className="w-8 h-8 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg flex items-center justify-center transition-colors flex-shrink-0"
                >
                  <Send className="w-3.5 h-3.5 text-white" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================================================================
          CONTROLS BAR
      ================================================================ */}
      <footer className="h-[72px] flex items-center justify-between px-8 bg-zinc-900 border-t border-zinc-800 flex-shrink-0">
        {/* Left: volume indicator */}
        <div className="flex items-center gap-2 text-zinc-600">
          <Volume2 className="w-4 h-4" />
          <span className="text-xs">Audio active</span>
        </div>

        {/* Center: controls */}
        <div className="flex items-center gap-1">
          <ControlBtn
            Icon={micOn ? Mic : MicOff}
            active={micOn}
            onClick={() => setMicOn((s) => !s)}
            label={micOn ? "Mute" : "Unmute"}
          />
          <ControlBtn
            Icon={camOn ? Video : VideoOff}
            active={camOn}
            onClick={() => {
              setCamOn((s) => !s);
              setCamDenied(false);
            }}
            label={camOn ? "Stop Video" : "Start Video"}
          />
          <ControlBtn
            Icon={MonitorUp}
            active={screenOn}
            onClick={() => setScreenOn((s) => !s)}
            label={screenOn ? "Stop Share" : "Share Screen"}
          />
          {!chatOpen && (
            <ControlBtn
              Icon={MessageSquare}
              active={false}
              onClick={() => setChatOpen(true)}
              label="Chat"
            />
          )}
          <div className="w-px h-8 bg-zinc-800 mx-2" />
          <ControlBtn
            Icon={PhoneOff}
            variant="danger"
            onClick={() => setEndPhase("confirm")}
            label="End"
          />
        </div>

        {/* Right: room info */}
        <div className="text-xs text-zinc-600 text-right">
          <div>Senior Frontend Dev</div>
          <div>Interview Room</div>
        </div>
      </footer>

      {/* ================================================================
          END INTERVIEW MODAL
      ================================================================ */}
      <EndInterviewModal
        endPhase={endPhase}
        onConfirm={() => setEndPhase("stopping")}
        onCancel={() => setEndPhase("idle")}
      />
    </div>
  );
}
