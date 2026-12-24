import type { Metadata } from "next";
import { ApplicationTrackerClient } from "@/components/workspace/ApplicationTrackerClient";

export const metadata: Metadata = {
  title: "Application Tracker | JobReady Workspace",
  description:
    "Track job and internship applications, deadlines, hiring stages, interview dates, and personal notes locally in your browser.",
};

export default function ApplicationsPage() {
  return <ApplicationTrackerClient />;
}
