import IssueBoard from "@/components/IssueBoard";
import { listIssues } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const issues = listIssues();
  return <IssueBoard initialIssues={issues} />;
}
