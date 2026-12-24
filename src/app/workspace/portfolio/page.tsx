import type { Metadata } from "next";
import { PortfolioBuilderClient } from "@/components/workspace/PortfolioBuilderClient";

export const metadata: Metadata = {
  title: "Portfolio Builder — JobReady Student Workspace",
  description:
    "Build a student developer portfolio locally with live preview, optional workspace import, and standalone HTML, Markdown, JSON, and PDF export.",
};

export default function PortfolioBuilderPage() {
  return <PortfolioBuilderClient />;
}
