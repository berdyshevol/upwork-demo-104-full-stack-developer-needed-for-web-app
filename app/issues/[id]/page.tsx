import { notFound } from "next/navigation";
import { getIssue } from "@/lib/store";
import IssueDetail from "@/components/IssueDetail";

export const dynamic = "force-dynamic";

export default async function IssueDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const issue = getIssue(id);
  if (!issue) notFound();
  return <IssueDetail issue={issue} />;
}
