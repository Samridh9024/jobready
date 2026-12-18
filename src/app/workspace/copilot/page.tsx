import type { Metadata } from "next";
import { CopilotClient } from "@/components/workspace/CopilotClient";

export const metadata: Metadata = {
  title: "AI Copilot — JobReady Student Workspace",
  description:
    "Free-tier conversational AI Copilot for student career guidance, resume improvement, skill gaps, project ideas, and interview preparation.",
};

export default function CopilotPage() {
  return <CopilotClient />;
}
