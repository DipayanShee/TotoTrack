
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CarFront,
  Users,
  Route as RouteIcon,
  FileCheck,
  ClipboardList,
  LogOut,
  X,
  Zap,
  UserCog,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const links = [
  {
    to: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: ["admin", "official"],
  },
  {
    to: "/totos",
    label: "Toto Registration",
    icon: CarFront,
    roles: ["admin", "official"],
  },
  {
    to: "/drivers",
    label: "Drivers",
    icon: Users,
    roles: ["admin", "official"],
  },
  {
    to: "/routes",
    label: "Routes",
    icon: RouteIcon,
    roles: ["admin", "official"],
  },
  {
    to: "/permits",
    label: "Permits",
    icon: FileCheck,
    roles: ["admin", "official"],
  },
  {
    to: "/applications",
    label: "Applications",
    icon: ClipboardList,
    roles: ["admin", "official"],
  },
  {
    to: "/official-register",
    label: "Create Official",
    icon: UserCog,
    roles: ["admin"],
  },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();

  const visibleLinks = links.filter(({ roles }) =>
    roles.includes(user?.role)
  );

  const roleLabel =
    user?.role === "admin"
      ? "Administrator"
      : user?.role === "official"
        ? "Town Official"
        : "User";

  return (
    <>
      {open && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-950 text-white transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-400 p-2 text-slate-950">
              <Zap size={22} />
            </div>
            <div>
              <p className="font-bold tracking-wide">TotoTrack</p>
              <p className="text-xs text-slate-400">
                Town Management
              </p>
            </div>
          </div>

          <button
            className="lg:hidden"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <p className="px-6 pb-3 pt-7 text-xs font-semibold uppercase tracking-widest text-slate-500">
          {user?.role === "admin" ? "Administration" : "Management"}
        </p>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {visibleLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-emerald-400 text-slate-950"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 truncate px-2">
            <p className="text-sm font-medium">
              {user?.name || "Town Official"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {user?.email || ""}
            </p>
            <span className="mt-2 inline-block rounded-full bg-emerald-400/10 px-2.5 py-1 text-xs font-medium capitalize text-emerald-300">
              {roleLabel}
            </span>
          </div>

          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
