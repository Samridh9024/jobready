import type { Metadata } from "next";
import { GitHubAnalyzerClient } from "@/components/workspace/GitHubAnalyzerClient";

export const metadata: Metadata = {
  title: "GitHub Analyzer — JobReady Student Workspace",
  description:
    "Analyze public GitHub profile metadata, primary repository languages, and improvement tips with optional import into Portfolio Builder.",
};

export default function GitHubAnalyzerPage() {
  return <GitHubAnalyzerClient />;
}
