import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { InterviewerSidebar } from "../components/InterviewerSidebar";
import { AdminSidebar } from "../components/AdminSidebar";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import {
  User, Bell, Shield, Palette, Save, Check,
  Eye, EyeOff, Moon, Sun, Monitor,
} from "lucide-react";
import clsx from "clsx";

const AVATAR_COLORS = [
  "#6366f1","#8b5cf6","#ec4899","#f43f5e",
  "#f97316","#f59e0b","#10b981","#14b8a6",
  "#0ea5e9","#3b82f6","#84cc16","#64748b",
];

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!value)}
      className={clsx("relative w-10 h-5.5 rounded-full transition-all duration-200 btn-press flex-shrink-0", value ? "bg-indigo-500" : "bg-slate-200")}
      style={{ height: "22px", width: "40px" }}>
      <div className={clsx("absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-200",
        value ? "translate-x-5" : "translate-x-0.5"
      )} />
    </button>
  );
}

function SaveBanner({ show }: { show: boolean }) {
  return (
    <div className={clsx(
      "fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-3 rounded-2xl shadow-xl text-white text-sm font-semibold transition-all duration-300",
      show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
    )} style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}>
      <Check className="w-4 h-4" /> Settings saved successfully!
    </div>
  );
}

export function Settings() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"profile" | "notifications" | "security" | "appearance">("profile");
  const [saved, setSaved] = useState(false);

  // Profile state
  const [name, setName]         = useState(user?.name ?? "");
  const [email, setEmail]       = useState(user?.email ?? "");
  const [phone, setPhone]       = useState("+91 98765 43210");
  const [bio, setBio]           = useState("Passionate about building great teams and finding the right talent.");
  const [avatarColor, setAvatarColor] = useState("#6366f1");

  // Notification state
  const [notifs, setNotifs] = useState({
    emailNewInterview:   true,
    emailReminder:       true,
    emailFeedback:       false,
    pushNewInterview:    true,
    pushReminder:        true,
    pushFeedback:        true,
    weeklyDigest:        false,
    candidateUpdates:    true,
  });

  // Security state
  const [currentPass, setCurrentPass]   = useState("");
  const [newPass, setNewPass]           = useState("");
  const [confirmPass, setConfirmPass]   = useState("");
  const [showCurrent, setShowCurrent]   = useState(false);
  const [showNew, setShowNew]           = useState(false);
  const [twoFA, setTwoFA]               = useState(false);
  const [passError, setPassError]       = useState("");

  // Appearance state
  const [theme, setTheme]   = useState<"light" | "dark" | "system">("light");
  const [fontSize, setFontSize] = useState<"sm" | "md" | "lg">("md");
  const [compact, setCompact]   = useState(false);

  const handleSave = () => {
    if (activeTab === "security") {
      if (newPass && newPass !== confirmPass) {
        setPassError("Passwords don't match.");
        return;
      }
      if (newPass && newPass.length < 8) {
        setPassError("Password must be at least 8 characters.");
        return;
      }
      setPassError("");
      setCurrentPass(""); setNewPass(""); setConfirmPass("");
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const Sidebar = user?.role === "admin" ? AdminSidebar : InterviewerSidebar;
  const activeId = "settings";

  const TABS = [
    { id: "profile",       label: "Profile",       Icon: User    },
    { id: "notifications", label: "Notifications", Icon: Bell    },
    { id: "security",      label: "Security",      Icon: Shield  },
    { id: "appearance",    label: "Appearance",    Icon: Palette },
  ] as const;

  return (
    <div className="flex h-screen overflow-auto bg-slate-50 page-enter" style={{ fontFamily: "'Inter', sans-serif" }}>
      <Sidebar activeId={activeId} />

      <div className="flex-1 flex flex-col overflow-auto">
        {/* Header */}
        <header className="bg-white border-b border-slate-100 px-8 py-4 flex items-center justify-between flex-shrink-0 sticky top-0 z-10 animate-slide-up delay-1">
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest mb-0.5">HireFlow</p>
            <h1 className="text-xl font-bold text-slate-900">Settings</h1>
          </div>
          <button onClick={handleSave}
            className="btn-press h-9 px-5 flex items-center gap-2 rounded-lg text-white text-xs font-semibold transition-all"
            style={{ background: "linear-gradient(135deg, #4f46e5, #7c3aed)" }}>
            <Save className="w-3.5 h-3.5" /> Save Changes
          </button>
        </header>

        <div className="px-8 py-6 animate-slide-up delay-2">
          <div className="flex gap-6">
            {/* Sidebar tabs */}
            <div className="w-52 flex-shrink-0 space-y-1">
              {TABS.map(({ id, label, Icon }) => (
                <button key={id} onClick={() => setActiveTab(id)}
                  className={clsx(
                    "nav-item btn-press w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-left transition-all",
                    activeTab === id ? "text-indigo-600" : "text-slate-500 hover:text-slate-700 hover:bg-white"
                  )}
                  style={activeTab === id ? {
                    background: "linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.05))",
                    boxShadow: "inset 0 0 0 1px rgba(99,102,241,0.15)"
                  } : undefined}>
                  <Icon className={clsx("w-4 h-4", activeTab === id ? "text-indigo-500" : "text-slate-400")} />
                  {label}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">

              {/* ── Profile ── */}
              {activeTab === "profile" && (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6 animate-slide-up delay-1">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Profile Information</h2>
                    <p className="text-sm text-slate-400 mt-0.5">Update your personal details and avatar</p>
                  </div>

                  {/* Avatar */}
                  <div className="flex items-center gap-5">
                    <Avatar className="w-16 h-16">
                      <AvatarFallback className="text-white text-xl font-bold" style={{ background: avatarColor }}>
                        {initials(name || "U")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-2">Choose avatar color</p>
                      <div className="flex gap-2 flex-wrap">
                        {AVATAR_COLORS.map((c) => (
                          <button key={c} onClick={() => setAvatarColor(c)}
                            className="w-6 h-6 rounded-full btn-press transition-transform hover:scale-110 flex items-center justify-center"
                            style={{ background: c }}>
                            {avatarColor === c && <Check className="w-3 h-3 text-white" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Fields */}
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: "Full Name",    value: name,  onChange: setName,  placeholder: "Your full name",  type: "text"  },
                      { label: "Email",        value: email, onChange: setEmail, placeholder: "your@email.com",  type: "email" },
                      { label: "Phone",        value: phone, onChange: setPhone, placeholder: "+91 98765 43210", type: "tel"   },
                      { label: "Role",         value: user?.role ?? "", onChange: () => {}, placeholder: "", type: "text", disabled: true },
                    ].map(({ label, value, onChange, placeholder, type, disabled }) => (
                      <div key={label}>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{label}</label>
                        <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
                          placeholder={placeholder} disabled={disabled}
                          className={clsx(
                            "w-full px-4 py-2.5 rounded-xl border text-sm transition-all",
                            disabled
                              ? "bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed"
                              : "border-slate-200 bg-white focus:border-indigo-400 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)]"
                          )} />
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Bio</label>
                    <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm resize-none focus:border-indigo-400 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] transition-all"
                      placeholder="Tell us about yourself..." />
                  </div>
                </div>
              )}

              {/* ── Notifications ── */}
              {activeTab === "notifications" && (
                <div className="space-y-4 animate-slide-up delay-1">
                  {[
                    {
                      section: "Email Notifications",
                      items: [
                        { key: "emailNewInterview",  label: "New interview assigned",  desc: "Get notified when a new interview is added to your schedule" },
                        { key: "emailReminder",      label: "Interview reminders",     desc: "Receive reminders 1 hour before your scheduled interviews" },
                        { key: "emailFeedback",      label: "Feedback requests",       desc: "Get notified when candidates submit feedback about sessions" },
                      ]
                    },
                    {
                      section: "Push Notifications",
                      items: [
                        { key: "pushNewInterview",   label: "New interview alerts",    desc: "Instant push alerts for newly assigned interviews" },
                        { key: "pushReminder",       label: "Session reminders",       desc: "Push reminders 15 minutes before interviews start" },
                        { key: "pushFeedback",       label: "Feedback alerts",         desc: "Instant alerts when scorecards are submitted" },
                      ]
                    },
                    {
                      section: "Digest & Reports",
                      items: [
                        { key: "weeklyDigest",       label: "Weekly summary",          desc: "Receive a weekly digest of your interview activity" },
                        { key: "candidateUpdates",   label: "Candidate status updates",desc: "Get notified when candidate status changes" },
                      ]
                    },
                  ].map(({ section, items }) => (
                    <div key={section} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                      <h3 className="text-sm font-bold text-slate-900 mb-4">{section}</h3>
                      <div className="space-y-4">
                        {items.map(({ key, label, desc }) => (
                          <div key={key} className="flex items-center justify-between gap-4">
                            <div>
                              <p className="text-sm font-medium text-slate-700">{label}</p>
                              <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
                            </div>
                            <Toggle
                              value={notifs[key as keyof typeof notifs]}
                              onChange={(v) => setNotifs((n) => ({ ...n, [key]: v }))}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ── Security ── */}
              {activeTab === "security" && (
                <div className="space-y-4 animate-slide-up delay-1">
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">Change Password</h2>
                      <p className="text-sm text-slate-400 mt-0.5">Use a strong password with at least 8 characters</p>
                    </div>

                    {passError && (
                      <div className="bg-red-50 border border-red-200 text-red-600 text-xs px-4 py-3 rounded-xl animate-slide-up delay-1">
                        {passError}
                      </div>
                    )}

                    {[
                      { label: "Current Password", value: currentPass, onChange: setCurrentPass, show: showCurrent, toggleShow: () => setShowCurrent(s => !s) },
                      { label: "New Password",     value: newPass,     onChange: setNewPass,     show: showNew,     toggleShow: () => setShowNew(s => !s)     },
                      { label: "Confirm Password", value: confirmPass, onChange: setConfirmPass, show: showNew,     toggleShow: () => setShowNew(s => !s)     },
                    ].map(({ label, value, onChange, show, toggleShow }) => (
                      <div key={label}>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{label}</label>
                        <div className="relative">
                          <input type={show ? "text" : "password"} value={value}
                            onChange={(e) => onChange(e.target.value)}
                            placeholder="••••••••"
                            className="w-full px-4 py-2.5 pr-11 rounded-xl border border-slate-200 text-sm focus:border-indigo-400 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] transition-all" />
                          <button type="button" onClick={toggleShow}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">Two-Factor Authentication</h3>
                        <p className="text-xs text-slate-400 mt-0.5">Add an extra layer of security to your account</p>
                      </div>
                      <Toggle value={twoFA} onChange={setTwoFA} />
                    </div>
                    {twoFA && (
                      <div className="mt-4 p-4 bg-indigo-50 border border-indigo-100 rounded-xl animate-slide-up delay-1">
                        <p className="text-xs text-indigo-700 font-medium">
                          2FA enabled! You'll be asked for a verification code on next login.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <h3 className="text-sm font-bold text-slate-900 mb-3">Active Sessions</h3>
                    {[
                      { device: "Chrome on Windows", location: "Gurugram, IN",     time: "Now",         current: true  },
                      { device: "Safari on iPhone",  location: "Mumbai, IN",       time: "2 hours ago", current: false },
                      { device: "Firefox on Mac",    location: "Bangalore, IN",    time: "Yesterday",   current: false },
                    ].map((s, i) => (
                      <div key={i} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
                        <div>
                          <p className="text-sm font-medium text-slate-700">{s.device}</p>
                          <p className="text-xs text-slate-400">{s.location} · {s.time}</p>
                        </div>
                        {s.current
                          ? <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">Current</span>
                          : <button className="text-xs text-red-500 hover:text-red-600 font-semibold btn-press">Revoke</button>
                        }
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Appearance ── */}
              {activeTab === "appearance" && (
                <div className="space-y-4 animate-slide-up delay-1">
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">Theme</h2>
                      <p className="text-sm text-slate-400 mt-0.5">Choose how HireFlow looks for you</p>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { value: "light",  label: "Light",  Icon: Sun     },
                        { value: "dark",   label: "Dark",   Icon: Moon    },
                        { value: "system", label: "System", Icon: Monitor },
                      ].map(({ value, label, Icon }) => (
                        <button key={value} onClick={() => setTheme(value as any)}
                          className={clsx(
                            "btn-press flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all",
                            theme === value
                              ? "border-indigo-500 bg-indigo-50"
                              : "border-slate-200 hover:border-slate-300 bg-white"
                          )}>
                          <Icon className={clsx("w-5 h-5", theme === value ? "text-indigo-500" : "text-slate-400")} />
                          <span className={clsx("text-xs font-semibold", theme === value ? "text-indigo-600" : "text-slate-500")}>{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
                    <h2 className="text-base font-bold text-slate-900">Display</h2>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Font Size</p>
                      <div className="flex gap-3">
                        {[
                          { value: "sm", label: "Small"  },
                          { value: "md", label: "Medium" },
                          { value: "lg", label: "Large"  },
                        ].map(({ value, label }) => (
                          <button key={value} onClick={() => setFontSize(value as any)}
                            className={clsx(
                              "btn-press flex-1 py-2.5 rounded-xl border-2 text-xs font-semibold transition-all",
                              fontSize === value
                                ? "border-indigo-500 bg-indigo-50 text-indigo-600"
                                : "border-slate-200 text-slate-500 hover:border-slate-300"
                            )}>
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-700">Compact Mode</p>
                        <p className="text-xs text-slate-400 mt-0.5">Reduce spacing for a denser layout</p>
                      </div>
                      <Toggle value={compact} onChange={setCompact} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <SaveBanner show={saved} />
    </div>
  );
}