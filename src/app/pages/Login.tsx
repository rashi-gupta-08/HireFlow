import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { GoogleLogin } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";
import { Eye, EyeOff, Loader2, Zap } from "lucide-react";
import clsx from "clsx";

const DEMO_USERS = [
  { role: "Candidate",   email: "candidate@hireflow.com",   password: "candidate123",   color: "#6366f1", emoji: "🎓" },
  { role: "Interviewer", email: "interviewer@hireflow.com", password: "interviewer123", color: "#8b5cf6", emoji: "💼" },
  { role: "Admin",       email: "admin@hireflow.com",       password: "admin123",       color: "#10b981", emoji: "🔑" },
];

interface GooglePayload {
  email: string;
  name: string;
  picture?: string;
}

export function Login() {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [focused, setFocused]   = useState<"email" | "password" | null>(null);

  const redirectByEmail = (email: string) => {
    if (email.includes("candidate"))        navigate("/interview-room");
    else if (email.includes("interviewer")) navigate("/interviewer-dashboard");
    else if (email.includes("admin"))       navigate("/admin-dashboard");
    else                                    navigate("/interview-room");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      redirectByEmail(email);
    } catch {
      setError("Incorrect email or password. Please check and try again.");
      setLoading(false);
    }
  };

  const handleGoogleSuccess = (credentialResponse: any) => {
    try {
      const decoded = jwtDecode<GooglePayload>(credentialResponse.credential);
      loginWithGoogle(decoded.email, decoded.name, decoded.picture);
      redirectByEmail(decoded.email);
    } catch {
      setError("Google sign-in failed. Please try again.");
    }
  };

  const fillDemo = (u: typeof DEMO_USERS[0]) => {
    setEmail(u.email);
    setPassword(u.password);
    setError("");
  };

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ── Left — branding panel ── */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)" }}>

        {/* Decorative blobs */}
        <div className="absolute top-[-80px] right-[-80px] w-[400px] h-[400px] rounded-full opacity-20"
          style={{ background: "radial-gradient(circle, #6366f1, transparent)" }} />
        <div className="absolute bottom-[-60px] left-[-60px] w-[300px] h-[300px] rounded-full opacity-15"
          style={{ background: "radial-gradient(circle, #8b5cf6, transparent)" }} />

        {/* Logo */}
        <div className="animate-slide-up delay-1 relative z-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}>
              <span className="text-white font-bold text-lg">H</span>
            </div>
            <span className="text-white font-bold text-xl tracking-tight">HireFlow</span>
          </div>
          <p className="text-indigo-300 text-sm">Interview Management Platform</p>
        </div>

        {/* Hero content */}
        <div className="relative z-10 space-y-6">
          <div className="animate-slide-up delay-2">
            <h1 className="text-4xl font-bold text-white leading-tight">
              Your interviews,<br />
              <span style={{ background: "linear-gradient(135deg, #a5b4fc, #818cf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                finally organized.
              </span>
            </h1>
            <p className="text-slate-400 mt-4 text-sm leading-relaxed">
              HireFlow brings your scheduling, feedback and candidate tracking into one place so your team can focus on finding the right people.
            </p>
          </div>

          {/* Feature pills */}
          <div className="animate-slide-up delay-3 flex flex-wrap gap-2">
            {["Structured scorecards", "Live video rooms", "Team collaboration", "Pipeline tracking"].map((f) => (
              <span key={f} className="text-xs px-3 py-1.5 rounded-full font-medium"
                style={{ background: "rgba(99,102,241,0.2)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.3)" }}>
                {f}
              </span>
            ))}
          </div>

          {/* Stats */}
          <div className="animate-slide-up delay-4 grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
            {[
              { value: "2,400+", label: "Interviews conducted"   },
              { value: "4.8★",   label: "Avg interviewer rating" },
              { value: "6 days", label: "Avg time to offer"      },
            ].map(({ value, label }) => (
              <div key={label}>
                <div className="text-2xl font-bold text-white">{value}</div>
                <div className="text-xs text-slate-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="animate-slide-up delay-5 relative z-10">
          <p className="text-slate-600 text-xs">© 2026 HireFlow Technologies Pvt. Ltd.</p>
        </div>
      </div>

      {/* ── Right — login form ── */}
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50">
        <div className="w-full max-w-sm">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8 animate-slide-up delay-1">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}>
              <span className="text-white font-bold text-sm">H</span>
            </div>
            <span className="text-slate-900 font-bold text-lg">HireFlow</span>
          </div>

          {/* Heading */}
          <div className="animate-slide-up delay-1">
            <h2 className="text-2xl font-bold text-slate-900">Sign in to HireFlow</h2>
            <p className="text-slate-500 text-sm mt-1">Enter your credentials or use Google to continue</p>
          </div>

          {/* Google Sign In */}
          <div className="animate-slide-up delay-2 mt-6">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError("Google sign-in failed. Please try again.")}
              theme="outline"
              size="large"
              width="100%"
              text="signin"
              shape="rectangular"
            />
          </div>

          {/* Divider */}
          <div className="animate-slide-up delay-2 flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-xs text-slate-400 font-medium">or sign in with email</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="animate-slide-up delay-3">
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                Work Email
              </label>
              <div className={clsx(
                "relative rounded-xl border transition-all duration-200 bg-white",
                focused === "email"
                  ? "border-indigo-400 shadow-[0_0_0_3px_rgba(99,102,241,0.15)]"
                  : "border-slate-200 hover:border-slate-300"
              )}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocused("email")}
                  onBlur={() => setFocused(null)}
                  placeholder="you@yourcompany.com"
                  className="w-full px-4 py-3 bg-transparent text-sm text-slate-800 placeholder-slate-400 rounded-xl"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="animate-slide-up delay-3">
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide">
                  Password
                </label>
                <button type="button" className="text-[11px] text-indigo-500 hover:text-indigo-600 font-medium transition-colors">
                  Forgot password?
                </button>
              </div>
              <div className={clsx(
                "relative rounded-xl border transition-all duration-200 bg-white",
                focused === "password"
                  ? "border-indigo-400 shadow-[0_0_0_3px_rgba(99,102,241,0.15)]"
                  : "border-slate-200 hover:border-slate-300"
              )}>
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocused("password")}
                  onBlur={() => setFocused(null)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 pr-11 bg-transparent text-sm text-slate-800 placeholder-slate-400 rounded-xl"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="animate-slide-up delay-1 bg-red-50 border border-red-200 text-red-600 text-xs px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            {/* Submit */}
            <div className="animate-slide-up delay-4">
              <button
                type="submit"
                disabled={loading}
                className="btn-press w-full py-3 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2"
                style={{ background: "linear-gradient(135deg, #4f46e5, #7c3aed)" }}>
                {loading
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</>
                  : "Sign in →"
                }
              </button>
            </div>
          </form>

          {/* Test accounts */}
          <div className="animate-slide-up delay-5 mt-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                <Zap className="w-3 h-3" /> Try a test account
              </span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>
            <div className="space-y-2">
              {DEMO_USERS.map((u) => (
                <button
                  key={u.role}
                  onClick={() => fillDemo(u)}
                  className="btn-press w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm transition-all text-left group">
                  <span className="text-base">{u.emoji}</span>
                  <div className="flex-1">
                    <div className="text-xs font-bold text-slate-700 group-hover:text-slate-900 transition-colors">
                      {u.role}
                    </div>
                    <div className="text-[11px] text-slate-400">{u.email}</div>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: u.color + "15", color: u.color }}>
                    Use
                  </span>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-300 text-center mt-4">
              Test accounts are for evaluation purposes only.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}