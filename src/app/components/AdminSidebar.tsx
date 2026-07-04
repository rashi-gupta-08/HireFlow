import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { Avatar, AvatarFallback } from "./ui/avatar";
import {
  LayoutDashboard, Users, UserCheck, BarChart2, FileText, Settings, LogOut, ChevronRight,
} from "lucide-react";
import clsx from "clsx";

const NAV_ITEMS = [
  { id: "overview",     label: "Overview",     Icon: LayoutDashboard, path: "/admin-dashboard" },
  { id: "interviewers", label: "Interviewers", Icon: Users,           path: "/interviewers"    },
  { id: "candidates",   label: "Candidates",   Icon: UserCheck,       path: "/candidates"      },
  { id: "analytics",    label: "Analytics",    Icon: BarChart2,       path: "/analytics"       },
  { id: "reports",      label: "Reports",      Icon: FileText,        path: "/reports"         },
  { id: "settings",     label: "Settings",     Icon: Settings,        path: "/settings"        },
];

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

export function AdminSidebar({ activeId }: { activeId: string }) {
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
            background: "linear-gradient(135deg, #10b981, #059669)"
          }}>
            <span className="text-white font-bold text-sm">H</span>
          </div>
          <span className="text-white font-semibold text-[15px] tracking-tight">HireFlow</span>
        </div>
      </div>

      {/* Role chip */}
      <div className="px-5 mb-4 animate-sidebar-item sidebar-delay-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-widest" style={{
          background: "rgba(16,185,129,0.15)", color: "#6ee7b7"
        }}>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block pulse-dot" />
          Admin
        </span>
      </div>

      {/* Section label */}
      <div className="px-5 mb-2 animate-sidebar-item sidebar-delay-2">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-600">Management</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ id, label, Icon, path }, i) => {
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
                background: "linear-gradient(135deg, rgba(16,185,129,0.2), rgba(5,150,105,0.1))",
                boxShadow: "inset 0 0 0 1px rgba(16,185,129,0.25)"
              } : undefined}
            >
              <Icon className={clsx(
                "w-[17px] h-[17px] flex-shrink-0 transition-all duration-200",
                isActive ? "text-emerald-400" : "text-slate-600 group-hover:text-slate-300 group-hover:scale-110"
              )} />
              <span className="flex-1 text-left">{label}</span>
              {isActive && <ChevronRight className="w-3.5 h-3.5 text-emerald-400 opacity-60" />}
            </button>
          );
        })}
      </nav>

      {/* Divider */}
      <div className="mx-4 my-3 animate-sidebar-item sidebar-delay-6"
        style={{ height: "1px", background: "rgba(255,255,255,0.06)" }} />

      {/* User card */}
      <div className="px-3 pb-4 space-y-1 animate-sidebar-item sidebar-delay-6">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all hover:bg-white/5"
          style={{ background: "rgba(255,255,255,0.03)" }}>
          <Avatar className="w-8 h-8 flex-shrink-0">
            <AvatarFallback className="text-white text-xs font-semibold" style={{
              background: "linear-gradient(135deg, #10b981, #059669)"
            }}>
              {initials(user?.name ?? "Admin")}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-medium text-slate-200 truncate">{user?.name ?? "Admin"}</div>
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