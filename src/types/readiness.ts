export type PillarStatus = "not-started" | "in-progress" | "ready";

export type ReadinessBand =
  | "Early Stage"
  | "Building Foundation"
  | "Developing Readiness"
  | "Strong Preparation";

export interface ReadinessSubMetric {
  id: string;
  label: string;
  earned: number;
  max: number;
  detail: string;
  passed?: boolean;
}

export interface ReadinessPillar {
  id:
    | "profile-skills"
    | "resume"
    | "coding-dsa"
    | "interview-mock"
    | "portfolio"
    | "github";
  title: string;
  earned: number;
  max: number;
  status: PillarStatus;
  summary: string;
  formulaNote: string;
  href: string;
  actionLabel: string;
  subMetrics: ReadinessSubMetric[];
  extraNotice?: string;
}

export interface ReadinessActionItem {
  id: string;
  priority: "high" | "medium" | "low";
  title: string;
  description: string;
  href: string;
  actionLabel: string;
  pillarTitle: string;
}

export interface PlacementReadinessReport {
  overallScore: number;
  maxScore: 100;
  readinessBand: ReadinessBand;
  disclaimer: string;
  pillars: ReadinessPillar[];
  nextActions: ReadinessActionItem[];
  startedPillarsCount: number;
  readyPillarsCount: number;
}
