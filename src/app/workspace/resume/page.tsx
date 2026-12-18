import type { Metadata } from "next";
import { ResumeAnalyzerClient } from "@/components/workspace/ResumeAnalyzerClient";

export const metadata: Metadata = {
  title: "Resume Analyzer — JobReady Student Workspace",
  description:
    "Rule-based resume check showing missing sections, skill keywords, and a transparent score breakdown.",
};

export default function ResumeAnalyzerPage() {
  return <ResumeAnalyzerClient />;
}
