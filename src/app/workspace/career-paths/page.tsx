import type { Metadata } from "next";
import { CareerPathFinderClient } from "@/components/workspace/CareerPathFinderClient";

export const metadata: Metadata = {
  title: "Career Path Finder — JobReady Student Workspace",
  description:
    "Explore sample tech career recommendations matched to your interests and current skills.",
};

export default function CareerPathsPage() {
  return <CareerPathFinderClient />;
}
