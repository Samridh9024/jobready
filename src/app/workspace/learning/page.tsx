import type { Metadata } from "next";
import { LearningHubClient } from "@/components/workspace/LearningHubClient";

export const metadata: Metadata = {
  title: "Learning Roadmap & Resource Hub | JobReady Workspace",
  description:
    "Explore six structured career roadmaps and 39 genuinely free documentation, course, and practice resources with local progress tracking.",
};

export default function LearningHubPage() {
  return <LearningHubClient />;
}
