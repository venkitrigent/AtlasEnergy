interface StatusBadgeProps {
  status: string;
  variant?: "default" | "priority";
}

const statusColors: Record<string, string> = {
  available: "bg-emerald-50 text-emerald-700 border-emerald-200",
  on_task: "bg-blue-50 text-blue-700 border-blue-200",
  in_use: "bg-blue-50 text-blue-700 border-blue-200",
  off_duty: "bg-slate-100 text-slate-600 border-slate-200",
  maintenance: "bg-amber-50 text-amber-700 border-amber-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  assigned: "bg-blue-50 text-blue-700 border-blue-200",
  in_progress: "bg-indigo-50 text-indigo-700 border-indigo-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const priorityColors: Record<string, string> = {
  low: "bg-slate-100 text-slate-600 border-slate-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  high: "bg-red-50 text-red-700 border-red-200",
};

export default function StatusBadge({ status, variant = "default" }: StatusBadgeProps) {
  const colors = variant === "priority" ? priorityColors : statusColors;
  const colorClass = colors[status] || "bg-slate-100 text-slate-600 border-slate-200";
  const label = status.replace(/_/g, " ");

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize border ${colorClass}`}
    >
      {label}
    </span>
  );
}
