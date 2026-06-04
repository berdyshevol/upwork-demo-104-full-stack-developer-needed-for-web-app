import { randomUUID } from "crypto";
import type { Issue, IssueStatus, IssueType } from "./types";

// In-memory store. We back it on globalThis so it survives Next.js dev HMR and
// is shared across all route handlers within a single (warm) server instance.
// This keeps the demo Vercel-compatible (no native deps, no writable FS needed)
// while still giving real, refresh-surviving persistence per running instance.
interface StoreShape {
  issues: Issue[];
}

const SEED: Issue[] = [
  {
    id: "seed-1",
    title: "Dark mode toggle flickers on first paint",
    body: "Switching themes causes a brief flash of the wrong palette before hydration settles.",
    type: "bug",
    status: "open",
    createdAt: "2026-05-28T09:12:00.000Z",
  },
  {
    id: "seed-2",
    title: "Add CSV export to the issue board",
    body: "Users want to pull the filtered list into a spreadsheet for stand-ups.",
    type: "feature",
    status: "in_progress",
    createdAt: "2026-05-29T14:40:00.000Z",
  },
  {
    id: "seed-3",
    title: "API returns 500 when body is omitted on PATCH",
    body: "Partial updates should be allowed; an empty body must not crash the handler.",
    type: "bug",
    status: "done",
    createdAt: "2026-05-30T11:05:00.000Z",
  },
  {
    id: "seed-4",
    title: "Keyboard shortcut to open the New Issue dialog",
    body: "Pressing 'n' anywhere on the board should open the create dialog.",
    type: "feature",
    status: "open",
    createdAt: "2026-06-01T08:20:00.000Z",
  },
];

const globalForStore = globalThis as unknown as { __issueStore?: StoreShape };

function getStore(): StoreShape {
  if (!globalForStore.__issueStore) {
    globalForStore.__issueStore = { issues: SEED.map((i) => ({ ...i })) };
  }
  return globalForStore.__issueStore;
}

export interface IssueFilter {
  status?: IssueStatus;
  type?: IssueType;
}

export function listIssues(filter: IssueFilter = {}): Issue[] {
  const { issues } = getStore();
  return issues
    .filter((i) => (filter.status ? i.status === filter.status : true))
    .filter((i) => (filter.type ? i.type === filter.type : true))
    .slice()
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function getIssue(id: string): Issue | undefined {
  return getStore().issues.find((i) => i.id === id);
}

export function createIssue(input: {
  title: string;
  body?: string | null;
  type: IssueType;
  status?: IssueStatus;
}): Issue {
  const issue: Issue = {
    id: randomUUID(),
    title: input.title.trim(),
    body: input.body?.trim() ? input.body.trim() : null,
    type: input.type,
    status: input.status ?? "open",
    createdAt: new Date().toISOString(),
  };
  getStore().issues.unshift(issue);
  return issue;
}

export function updateIssue(
  id: string,
  patch: Partial<Pick<Issue, "title" | "body" | "type" | "status">>
): Issue | undefined {
  const issue = getIssue(id);
  if (!issue) return undefined;
  if (patch.title !== undefined) issue.title = patch.title.trim();
  if (patch.body !== undefined) issue.body = patch.body?.trim() ? patch.body.trim() : null;
  if (patch.type !== undefined) issue.type = patch.type;
  if (patch.status !== undefined) issue.status = patch.status;
  return issue;
}

export function deleteIssue(id: string): boolean {
  const store = getStore();
  const before = store.issues.length;
  store.issues = store.issues.filter((i) => i.id !== id);
  return store.issues.length < before;
}
