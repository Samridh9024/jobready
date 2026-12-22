import type { Metadata } from "next";
import { CodingPracticeClient } from "@/components/workspace/CodingPracticeClient";

export const metadata: Metadata = {
  title: "Coding Practice (DSA Tracker) — JobReady Student Workspace",
  description:
    "Track 35 beginner-friendly placement DSA problems across 7 core topics with step-by-step hints, target complexities, and local notes.",
};

export default function CodingPracticePage() {
  return <CodingPracticeClient />;
}
