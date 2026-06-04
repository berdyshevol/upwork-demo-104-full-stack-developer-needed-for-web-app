import { NextResponse } from "next/server";
import { deleteIssue, getIssue, updateIssue } from "@/lib/store";
import { isIssueStatus, isIssueType } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const issue = getIssue(id);
  if (!issue) {
    return NextResponse.json({ error: "Issue not found" }, { status: 404 });
  }
  return NextResponse.json(issue);
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  if (!getIssue(id)) {
    return NextResponse.json({ error: "Issue not found" }, { status: 404 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const data = payload as Record<string, unknown>;

  if (data.title !== undefined && (typeof data.title !== "string" || !data.title.trim())) {
    return NextResponse.json({ error: "Title cannot be empty" }, { status: 400 });
  }
  if (data.type !== undefined && !isIssueType(data.type)) {
    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  }
  if (data.status !== undefined && !isIssueStatus(data.status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const updated = updateIssue(id, {
    title: typeof data.title === "string" ? data.title : undefined,
    body: data.body === undefined ? undefined : data.body === null ? null : String(data.body),
    type: isIssueType(data.type) ? data.type : undefined,
    status: isIssueStatus(data.status) ? data.status : undefined,
  });

  return NextResponse.json(updated);
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  const removed = deleteIssue(id);
  if (!removed) {
    return NextResponse.json({ error: "Issue not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
