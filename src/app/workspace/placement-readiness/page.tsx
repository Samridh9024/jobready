import type { Metadata } from "next";
import { PlacementReadinessClient } from "@/components/workspace/PlacementReadinessClient";

export const metadata: Metadata = {
  title: "Placement Readiness Tracker | JobReady Workspace",
  description:
    "Track transparent, weighted placement preparation readiness across your JobReady profile, resume checks, DSA practice, interviews, portfolio, and public GitHub presence.",
};

export default function PlacementReadinessPage() {
  return <PlacementReadinessClient />;
}
