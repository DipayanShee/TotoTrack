import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CarFront,
  Users,
  Route as RouteIcon,
  FileClock,
  Plus,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import api from "../services/api";
import StatCard from "../components/StatCard";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [totos, setTotos] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError("");

      const results = await Promise.allSettled([
        api.get("/totos/stats"),
        api.get("/totos"),
      ]);

      if (!active) return;

      const statsResult = results[0];
      const totoResult = results[1];

      if (statsResult.status === "fulfilled") {
        setStats(
          statsResult.value.data.stats ||
            statsResult.value.data.data ||
            statsResult.value.data
        );
      }

      if (totoResult.status === "fulfilled") {
        const payload = totoResult.value.data;
        setTotos(
          Array.isArray(payload)
            ? payload
            : payload.totos || payload.data?.totos || payload.data || []
        );
      }

      if (results.every((result) => result.status === "rejected")) {
        setError("Could not load dashboard data. Check your API connection.");
      }

      setLoading(false);
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const records = Array.isArray(totos) ? totos : [];

  const totalTotos = stats?.totalTotos ?? stats?.total ?? records.length;
  const pending = stats?.pendingTotos ??
    records.filter((toto) => toto.status === "Pending").length;

  const approved = stats?.approvedTotos ??
    records.filter((toto) => toto.status === "Approved").length;

  const rejected = stats?.rejectedTotos ??
    records.filter((toto) => toto.status === "Rejected").length;

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 rounded-2xl bg-slate-950 p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-sm font-medium text-emerald-300">
            TOWN TRANSPORT OVERVIEW
          </p>
          <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
            Welcome to TotoTrack
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Manage vehicle records and town transport operations.
          </p>
        </div>

        <Link
          to="/totos/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 font-semibold text-slate-950 hover:bg-emerald-300"
        >
          <Plus size={19} />
          Register Toto
        </Link>
      </section>

      {error && (
        <div role="alert" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
          {error}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Totos"
          value={loading ? "…" : totalTotos}
          subtitle="Registered vehicles"
          icon={CarFront}
          color="emerald"
        />
        <StatCard
          title="Approved"
          value={loading ? "…" : approved}
          subtitle="Approved registrations"
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Pending Review"
          value={loading ? "…" : pending}
          subtitle="Awaiting decisions"
          icon={FileClock}
          color="amber"
        />
        <StatCard
          title="Rejected"
          value={loading ? "…" : rejected}
          subtitle="Rejected registrations"
          icon={RouteIcon}
          color="violet"
        />
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:px-6">
          <div>
            <h3 className="font-bold text-slate-900">Recent registrations</h3>
            <p className="mt-1 text-sm text-slate-500">
              Latest Toto records in your system
            </p>
          </div>

          <Link
            to="/totos"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-900"
          >
            View all <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-4">Vehicle number</th>
                <th className="px-6 py-4">Owner</th>
                <th className="px-6 py-4">Driver</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {records.slice(0, 5).map((toto) => (
                <tr key={toto._id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    {toto.totoNumber || "—"}
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {toto.ownerName || "—"}
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {toto.driverName || "—"}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      toto.status === "Approved"
                        ? "bg-emerald-50 text-emerald-700"
                        : toto.status === "Rejected"
                          ? "bg-red-50 text-red-700"
                          : "bg-amber-50 text-amber-700"
                    }`}>
                      {toto.status || "Pending"}
                    </span>
                  </td>
                </tr>
              ))}

              {!loading && records.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                    No registrations yet. Start by registering your first Toto.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {loading && (
          <div className="flex items-center gap-2 p-6 text-sm text-slate-500">
            <RefreshCw size={16} className="animate-spin" />
            Loading registrations...
          </div>
        )}
      </section>
    </div>
  );
}