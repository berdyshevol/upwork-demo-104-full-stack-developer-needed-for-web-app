import { NextResponse } from "next/server";
import { createIssue, listIssues } from "@/lib/store";
import { isIssueStatus, isIssueType } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status");
  const typeParam = searchParams.get("type");

  const issues = listIssues({
    status: isIssueStatus(statusParam) ? statusParam : undefined,
    type: isIssueType(typeParam) ? typeParam : undefined,
  });

  return NextResponse.json(issues);
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const data = payload as Record<string, unknown>;
  const title = typeof data.title === "string" ? data.title.trim() : "";
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  const type = isIssueType(data.type) ? data.type : "bug";
  const status = isIssueStatus(data.status) ? data.status : "open";
  const body = typeof data.body === "string" ? data.body : null;

  const issue = createIssue({ title, body, type, status });
  return NextResponse.json(issue, { status: 201 });
}
