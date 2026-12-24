import type { Metadata } from "next";
import { JobScamDetectorClient } from "@/components/workspace/JobScamDetectorClient";

export const metadata: Metadata = {
  title: "Job Scam Detector | JobReady Workspace",
  description:
    "Scan suspicious job and internship postings locally for upfront fee requests, OTP/password asks, unrealistic promises, and suspicious links.",
};

export default function JobScamDetectorPage() {
  return <JobScamDetectorClient />;
}
