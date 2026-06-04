import type { IssueStatus, IssueType } from "@/lib/types";
import { STATUS_LABELS, TYPE_LABELS } from "@/lib/types";

const TYPE_STYLES: Record<IssueType, string> = {
  bug: "bg-rose-50 text-rose-700 ring-rose-200",
  feature: "bg-indigo-50 text-indigo-700 ring-indigo-200",
};

const STATUS_STYLES: Record<IssueStatus, string> = {
  open: "bg-slate-100 text-slate-700 ring-slate-200",
  in_progress: "bg-amber-50 text-amber-700 ring-amber-200",
  done: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

export function TypeBadge({ type }: { type: IssueType }) {
  return (
    <span
      data-testid="type-badge"
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TYPE_STYLES[type]}`}
    >
      {TYPE_LABELS[type]}
    </span>
  );
}

export function StatusBadge({ status }: { status: IssueStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
