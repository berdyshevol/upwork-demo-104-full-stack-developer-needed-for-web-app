"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Issue, IssueStatus, IssueType } from "@/lib/types";
import {
  ISSUE_STATUSES,
  ISSUE_TYPES,
  STATUS_LABELS,
  TYPE_LABELS,
} from "@/lib/types";

export default function IssueDetail({ issue }: { issue: Issue }) {
  const router = useRouter();
  const [title, setTitle] = useState(issue.title);
  const [body, setBody] = useState(issue.body ?? "");
  const [type, setType] = useState<IssueType>(issue.type);
  const [status, setStatus] = useState<IssueStatus>(issue.status);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  async function save() {
    setError(null);
    setSaved(false);
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/issues/${issue.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body, type, status }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to save changes");
      }
      setSaved(true);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/" className="text-sm text-subtle hover:text-ink">
        ← Back to board
      </Link>

      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold text-ink">Edit issue</h1>
        <p className="mt-1 text-sm text-subtle">
          Created {new Date(issue.createdAt).toLocaleString()}
        </p>

        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink" htmlFor="edit-title">
              Title
            </label>
            <input
              id="edit-title"
              data-testid="edit-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink" htmlFor="edit-body">
              Description
            </label>
            <textarea
              id="edit-body"
              data-testid="edit-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-ink" htmlFor="edit-type">
                Type
              </label>
              <select
                id="edit-type"
                data-testid="edit-type"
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
              <label className="mb-1 block text-sm font-medium text-ink" htmlFor="edit-status">
                Status
              </label>
              <select
                id="edit-status"
                data-testid="edit-status"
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
            <p data-testid="detail-error" className="text-sm text-rose-600">
              {error}
            </p>
          )}
          {saved && (
            <p data-testid="detail-saved" className="text-sm text-emerald-600">
              Saved.
            </p>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Link
            href="/"
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-ink transition hover:bg-slate-50"
          >
            Done
          </Link>
          <button
            type="button"
            data-testid="save-issue"
            onClick={save}
            disabled={saving}
            className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
