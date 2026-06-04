"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Issue, IssueStatus, IssueType } from "@/lib/types";
import {
  ISSUE_STATUSES,
  ISSUE_TYPES,
  STATUS_LABELS,
  TYPE_LABELS,
} from "@/lib/types";
import { StatusBadge, TypeBadge } from "./badges";

type StatusFilter = IssueStatus | "all";
type TypeFilter = IssueType | "all";

export default function IssueBoard({ initialIssues }: { initialIssues: Issue[] }) {
  const [issues, setIssues] = useState<Issue[]>(initialIssues);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [dialogOpen, setDialogOpen] = useState(false);

  const visible = useMemo(
    () =>
      issues.filter(
        (i) =>
          (statusFilter === "all" || i.status === statusFilter) &&
          (typeFilter === "all" || i.type === typeFilter)
      ),
    [issues, statusFilter, typeFilter]
  );

  async function handleCreate(input: {
    title: string;
    body: string;
    type: IssueType;
    status: IssueStatus;
  }) {
    const res = await fetch("/api/issues", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error ?? "Failed to create issue");
    }
    const created: Issue = await res.json();
    setIssues((prev) => [created, ...prev]);
  }

  async function handleStatusChange(id: string, status: IssueStatus) {
    const prev = issues;
    // Optimistic update.
    setIssues((cur) => cur.map((i) => (i.id === id ? { ...i, status } : i)));
    const res = await fetch(`/api/issues/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      setIssues(prev); // rollback
    }
  }

  async function handleDelete(id: string) {
    const prev = issues;
    setIssues((cur) => cur.filter((i) => i.id !== id)); // optimistic
    const res = await fetch(`/api/issues/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setIssues(prev); // rollback
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Issue Tracker</h1>
          <p className="mt-1 text-sm text-subtle">
            Create, triage and resolve bugs and features. Every action hits a typed REST API.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDialogOpen(true)}
          className="inline-flex items-center justify-center rounded-md bg-ink px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-700"
        >
          New Issue
        </button>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-subtle">
          Status
          <select
            data-testid="filter-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="rounded-md border border-slate-300 px-2 py-1.5 text-sm text-ink"
          >
            <option value="all">All</option>
            {ISSUE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-subtle">
          Type
          <select
            data-testid="filter-type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
            className="rounded-md border border-slate-300 px-2 py-1.5 text-sm text-ink"
          >
            <option value="all">All</option>
            {ISSUE_TYPES.map((t) => (
              <option key={t} value={t}>
                {TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </label>
        <span className="ml-auto text-sm text-subtle">
          {visible.length} {visible.length === 1 ? "issue" : "issues"}
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-medium text-ink">No issues match these filters</p>
          <p className="mt-1 text-sm text-subtle">
            Adjust the filters above or create a new issue to get started.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white">
          {visible.map((issue) => (
            <li
              key={issue.id}
              data-testid="issue-row"
              data-id={issue.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <TypeBadge type={issue.type} />
                  <Link
                    href={`/issues/${issue.id}`}
                    className="truncate font-medium text-ink hover:underline"
                  >
                    {issue.title}
                  </Link>
                </div>
                {issue.body && (
                  <p className="mt-1 line-clamp-1 text-sm text-subtle">{issue.body}</p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <StatusBadge status={issue.status} />
                <select
                  data-testid="status-select"
                  aria-label={`Status for ${issue.title}`}
                  value={issue.status}
                  onChange={(e) =>
                    handleStatusChange(issue.id, e.target.value as IssueStatus)
                  }
                  className="rounded-md border border-slate-300 px-2 py-1.5 text-sm text-ink"
                >
                  {ISSUE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  data-testid="delete-issue"
                  aria-label={`Delete ${issue.title}`}
                  onClick={() => handleDelete(issue.id)}
                  className="rounded-md border border-slate-300 px-2.5 py-1.5 text-sm text-rose-600 transition hover:bg-rose-50"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {dialogOpen && (
        <NewIssueDialog
          onClose={() => setDialogOpen(false)}
          onCreate={handleCreate}
        />
      )}
    </div>
  );
}

function NewIssueDialog({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (input: {
    title: string;
    body: string;
    type: IssueType;
    status: IssueStatus;
  }) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [type, setType] = useState<IssueType>("bug");
  const [status, setStatus] = useState<IssueStatus>("open");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    setError(null);
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    setSubmitting(true);
    try {
      await onCreate({ title, body, type, status });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-10 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Create a new issue"
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold text-ink">New Issue</h2>
        <p className="mt-1 text-sm text-subtle">
          Describe the bug or feature. It&apos;s saved through the REST API immediately.
        </p>

        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink" htmlFor="new-title">
              Title
            </label>
            <input
              id="new-title"
              data-testid="new-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Login button is misaligned on mobile"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink" htmlFor="new-body">
              Description
            </label>
            <textarea
              id="new-body"
              data-testid="new-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={3}
              placeholder="Optional details, repro steps, or acceptance criteria."
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-ink" htmlFor="new-type">
                Type
              </label>
              <select
                id="new-type"
                data-testid="new-type"
                value={type}
                onChange={(e) => setType(e.target.value as IssueType)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-ink"
              >
                {ISSUE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-ink" htmlFor="new-status">
                Status
              </label>
              <select
                id="new-status"
                data-testid="new-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as IssueStatus)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-ink"
              >
                {ISSUE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <p data-testid="form-error" className="text-sm text-rose-600">
              {error}
            </p>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-ink transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            data-testid="create-issue"
            onClick={submit}
            disabled={submitting}
            className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:opacity-60"
          >
            {submitting ? "Creating…" : "Create issue"}
          </button>
        </div>
      </div>
    </div>
  );
}
