import { Bell, Menu, Search } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const titles = {
  "/": "Dashboard",
  "/totos": "Toto Registration",
  "/drivers": "Driver Management",
  "/routes": "Route Management",
  "/permits": "Permit Management",
  "/applications": "Applications",
};

export default function Topbar({ onMenu }) {
  const location = useLocation();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenu}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>

        <div>
          <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
            {titles[location.pathname] || "TotoTrack"}
          </h1>
          <p className="hidden text-xs text-slate-500 sm:block">
            Registration & Route Management
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 md:flex">
          <Search size={17} className="text-slate-400" />
          <span className="text-sm text-slate-400">Town operations</span>
        </div>

        <button
          className="rounded-xl border border-slate-200 p-2.5 text-slate-600"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={19} />
        </button>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-800">
          {(user?.name || "O").charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}