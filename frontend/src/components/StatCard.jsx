export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = "emerald",
}) {
  const themes = {
    emerald: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
    violet: "bg-violet-50 text-violet-700",
    amber: "bg-amber-50 text-amber-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
        </div>

        {Icon && (
          <div className={`rounded-xl p-3 ${themes[color] || themes.emerald}`}>
            <Icon size={23} />
          </div>
        )}
      </div>
    </div>
  );
}