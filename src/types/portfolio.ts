export type PortfolioTheme = "classic-blue" | "minimal-slate" | "emerald-tech";

export interface PortfolioProfile {
  fullName: string;
  headline: string;
  location: string;
  availability: string;
  bio: string;
}

export interface PortfolioContactLinks {
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  websiteUrl: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  roleOrTag: string;
  summary: string;
  techStack: string[];
  highlights: string[];
  repoUrl: string;
  liveUrl: string;
}

export interface PortfolioEducation {
  id: string;
  institution: string;
  degree: string;
  period: string;
  focus: string;
}

export interface PortfolioAchievement {
  id: string;
  title: string;
  issuer: string;
  year: string;
  description: string;
}

export interface PortfolioData {
  theme: PortfolioTheme;
  profile: PortfolioProfile;
  links: PortfolioContactLinks;
  skills: string[];
  projects: PortfolioProject[];
  education: PortfolioEducation[];
  achievements: PortfolioAchievement[];
  updatedAt: string | null;
}
