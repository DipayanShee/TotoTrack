export function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatNumber(value) {
  return new Intl.NumberFormat("en-IN").format(Number(value) || 0);
}

export function getStatusClass(status) {
  const classes = {
    Approved: "bg-emerald-50 text-emerald-700",
    Active: "bg-emerald-50 text-emerald-700",
    Pending: "bg-amber-50 text-amber-700",
    Expired: "bg-red-50 text-red-700",
    Rejected: "bg-red-50 text-red-700",
    Suspended: "bg-orange-50 text-orange-700",
    Inactive: "bg-slate-100 text-slate-600",
    Revoked: "bg-red-50 text-red-700",
  };

  return classes[status] || "bg-slate-100 text-slate-600";
}