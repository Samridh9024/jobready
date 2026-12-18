import type { Metadata } from "next";
import { SkillGapAnalyzerClient } from "@/components/workspace/SkillGapAnalyzerClient";

export const metadata: Metadata = {
  title: "Skill Gap Analyzer — JobReady Student Workspace",
  description:
    "Compare your current skills against a sample career checklist and track completed learning goals.",
};

export default function SkillGapsPage() {
  return <SkillGapAnalyzerClient />;
}
