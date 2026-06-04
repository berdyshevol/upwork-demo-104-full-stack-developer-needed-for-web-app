export type IssueType = "bug" | "feature";
export type IssueStatus = "open" | "in_progress" | "done";

export interface Issue {
  id: string;
  title: string;
  body: string | null;
  type: IssueType;
  status: IssueStatus;
  createdAt: string; // ISO string
}

export const ISSUE_TYPES: IssueType[] = ["bug", "feature"];
export const ISSUE_STATUSES: IssueStatus[] = ["open", "in_progress", "done"];

export const STATUS_LABELS: Record<IssueStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  done: "Done",
};

export const TYPE_LABELS: Record<IssueType, string> = {
  bug: "Bug",
  feature: "Feature",
};

export function isIssueType(v: unknown): v is IssueType {
  return v === "bug" || v === "feature";
}

export function isIssueStatus(v: unknown): v is IssueStatus {
  return v === "open" || v === "in_progress" || v === "done";
}
