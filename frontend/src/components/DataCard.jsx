import { ArrowUpRight } from "lucide-react";

export default function DataCard({
  title,
  value,
  description,
  icon: Icon,
  color = "emerald",
  trend,
}) {
  const colors = {
    emerald: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
    violet: "bg-violet-50 text-violet-700",
    amber: "bg-amber-50 text-amber-700",
    rose: "bg-rose-50 text-rose-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value ?? 0}
          </h3>
        </div>

        {Icon && (
          <div className={`rounded-xl p-3 ${colors[color] || colors.emerald}`}>
            <Icon size={23} strokeWidth={2} />
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <p className="text-xs text-slate-500">
          {description || "Overview"}
        </p>

        {trend && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <ArrowUpRight size={14} />
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}