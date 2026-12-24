import type { Metadata } from "next";
import { MockInterviewClient } from "@/components/workspace/MockInterviewClient";

export const metadata: Metadata = {
  title: "Mock Interviews — JobReady Student Workspace",
  description:
    "Role-based mock interviews with one-question-at-a-time practice, Gemini Free Tier evaluation, honest Local Rubric Check fallback, and session history.",
};

export default function MockInterviewsPage() {
  return <MockInterviewClient />;
}
