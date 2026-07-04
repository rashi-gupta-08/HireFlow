import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { Avatar, AvatarFallback } from "./ui/avatar";
import {
  LayoutDashboard, Video, Users, FileText, BarChart2, Settings, LogOut, ChevronRight,
} from "lucide-react";
import clsx from "clsx";

const NAV_ITEMS = [
  { id: "dashboard",  label: "Dashboard",  Icon: LayoutDashboard, path: "/interviewer-dashboard"  },
  { id: "interviews", label: "Interviews", Icon: Video,           path: "/schedule"               },
  { id: "candidates", label: "Candidates", Icon: Users,           path: "/candidates"             },
  { id: "scorecards", label: "Scorecards", Icon: FileText,        path: "/scorecard",  badge: 2  },
  { id: "analytics",  label: "Analytics",  Icon: BarChart2,       path: "/interviewer-analytics"  },
  { id: "settings",   label: "Settings",   Icon: Settings,        path: "/settings"               },
];

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

export function InterviewerSidebar({ activeId }: { activeId: string }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate("/"); };

  return (
    <aside className="w-[240px] flex flex-col flex-shrink-0 select-none animate-slide-up" style={{
      background: "linear-gradient(180deg, #0f172a 0%, #0f1729 100%)",
      borderRight: "1px solid rgba(255,255,255,0.06)"
    }}>
      {/* Logo */}
      <div className="px-5 py-5 mb-1 animate-sidebar-item sidebar-delay-1">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)"
          }}>
            <span className="text-white font-bold text-sm">H</span>
          </div>
          <span className="text-white font-semibold text-[15px] tracking-tight">HireFlow</span>
        </div>
      </div>

      {/* Role chip */}
      <div className="px-5 mb-4 animate-sidebar-item sidebar-delay-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-widest" style={{
          background: "rgba(99,102,241,0.15)", color: "#a5b4fc"
        }}>
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 inline-block pulse-dot" />
          Interviewer
        </span>
      </div>

      {/* Section label */}
      <div className="px-5 mb-2 animate-sidebar-item sidebar-delay-2">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-600">Menu</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ id, label, Icon, path, badge }, i) => {
          const isActive = activeId === id;
          return (
            <button
              key={id}
              onClick={() => navigate(path)}
              className={clsx(
                `nav-item animate-sidebar-item sidebar-delay-${Math.min(i + 3, 6)}`,
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium group btn-press",
                isActive ? "text-white" : "text-slate-500 hover:text-slate-200"
              )}
              style={isActive ? {
                background: "linear-gradient(135deg, rgba(99,102,241,0.25), rgba(139,92,246,0.15))",
                boxShadow: "inset 0 0 0 1px rgba(99,102,241,0.3)"
              } : undefined}
            >
              <Icon className={clsx(
                "w-[17px] h-[17px] flex-shrink-0 transition-all duration-200",
                isActive ? "text-indigo-400" : "text-slate-600 group-hover:text-slate-300 group-hover:scale-110"
              )} />
              <span className="flex-1 text-left">{label}</span>
              {badge !== undefined && (
                <span className="text-[10px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1" style={{
                  background: "linear-gradient(135deg, #f59e0b, #f97316)", color: "white"
                }}>
                  {badge}
                </span>
              )}
              {isActive && <ChevronRight className="w-3.5 h-3.5 text-indigo-400 opacity-60" />}
            </button>
          );
        })}
      </nav>

      {/* Divider */}
      <div className="mx-4 my-3 animate-sidebar-item sidebar-delay-6"
        style={{ height: "1px", background: "rgba(255,255,255,0.06)" }} />

      {/* User card */}
      <div className="px-3 pb-4 space-y-1 animate-sidebar-item sidebar-delay-6">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all hover:bg-white/5" style={{
          background: "rgba(255,255,255,0.03)"
        }}>
          <Avatar className="w-8 h-8 flex-shrink-0">
            <AvatarFallback className="text-white text-xs font-semibold" style={{
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)"
            }}>
              {initials(user?.name ?? "User")}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-medium text-slate-200 truncate">{user?.name ?? "User"}</div>
            <div className="text-[11px] text-slate-500 capitalize">{user?.role}</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="nav-item btn-press w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-slate-600 hover:text-red-400 hover:bg-red-500/5 group"
        >
          <LogOut className="w-[17px] h-[17px] flex-shrink-0 group-hover:text-red-400 transition-all group-hover:translate-x-0.5" />
          Log out
        </button>
      </div>
    </aside>
  );
}