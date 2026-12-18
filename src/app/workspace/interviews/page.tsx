import type { Metadata } from "next";
import { InterviewPrepClient } from "@/components/workspace/InterviewPrepClient";

export const metadata: Metadata = {
  title: "Interview Preparation — JobReady Student Workspace",
  description:
    "Practice categorized technical and HR interview questions, reveal guidance, and save practice progress.",
};

export default function InterviewsPage() {
  return <InterviewPrepClient />;
}
