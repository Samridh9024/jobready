import type { Metadata } from "next";
import { JobEligibilityClient } from "@/components/workspace/JobEligibilityClient";

export const metadata: Metadata = {
  title: "Job Eligibility Checker | JobReady Workspace",
  description:
    "Check your degree, CGPA, percentage, graduation year, skills, and experience against saved job or internship requirements using transparent local rules.",
};

export default function JobEligibilityPage() {
  return <JobEligibilityClient />;
}
