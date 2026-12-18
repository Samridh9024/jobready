"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  clearWorkspaceState,
  createDefaultWorkspaceState,
  loadWorkspaceState,
  saveWorkspaceState,
  WORKSPACE_STORAGE_KEY,
} from "@/lib/workspace-storage";
import type {
  ActivityEntry,
  ActivityTool,
  QuestionConfidence,
  StudentProfile,
  WorkspaceState,
} from "@/types/workspace";

interface WorkspaceSnapshot {
  state: WorkspaceState;
  storageAvailable: boolean;
}

interface WorkspaceContextValue {
  state: WorkspaceState;
  isHydrated: boolean;
  storageAvailable: boolean;
  updateProfile: (patch: Partial<StudentProfile>, activitySummary?: string) => void;
  saveResumeAnalysis: (
    resumeText: string,
    targetRoleId: string,
    score: number
  ) => void;
  updateResumeDraft: (resumeText: string, targetRoleId: string) => void;
  toggleInterest: (interestId: string) => void;
  toggleFinderSkill: (skill: string) => void;
  resetCareerFinder: () => void;
  setTargetCareer: (careerId: string, sourceTool: ActivityTool) => void;
  toggleKnownSkill: (skill: string) => void;
  toggleCompletedSkill: (skill: string) => void;
  recordInterviewPractice: (
    questionId: string,
    confidence: QuestionConfidence,
    note?: string
  ) => void;
  saveInterviewNote: (questionId: string, note: string) => void;
  resetAllProgress: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

const SERVER_SNAPSHOT: WorkspaceSnapshot = {
  state: createDefaultWorkspaceState(),
  storageAvailable: true,
};

let cachedClientSnapshot: WorkspaceSnapshot | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function getClientSnapshot(): WorkspaceSnapshot {
  if (!cachedClientSnapshot) {
    cachedClientSnapshot = loadWorkspaceState();
  }
  return cachedClientSnapshot;
}

function getServerSnapshot(): WorkspaceSnapshot {
  return SERVER_SNAPSHOT;
}

function subscribeWorkspace(listener: () => void): () => void {
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === WORKSPACE_STORAGE_KEY || event.key === null) {
      cachedClientSnapshot = loadWorkspaceState();
      notifyListeners();
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

const emptySubscribe = () => () => {};

function appendActivity(
  existing: ActivityEntry[],
  tool: ActivityTool,
  summary: string
): ActivityEntry[] {
  const entry: ActivityEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    tool,
    summary,
    timestamp: new Date().toISOString(),
  };
  return [entry, ...existing].slice(0, 10);
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const snapshot = useSyncExternalStore(
    subscribeWorkspace,
    getClientSnapshot,
    getServerSnapshot
  );

  const commit = useCallback(
    (updater: (prev: WorkspaceState) => WorkspaceState) => {
      const current = getClientSnapshot().state;
      const next = updater(current);
      const saved = saveWorkspaceState(next);
      cachedClientSnapshot = {
        state: next,
        storageAvailable: saved,
      };
      notifyListeners();
    },
    []
  );

  const updateProfile = useCallback(
    (patch: Partial<StudentProfile>, activitySummary?: string) => {
      commit((prev) => {
        const nextProfile: StudentProfile = { ...prev.profile, ...patch };
        const nextSkillTarget =
          patch.targetCareerId && patch.targetCareerId.length > 0
            ? patch.targetCareerId
            : prev.skillGap.targetCareerId;

        return {
          ...prev,
          profile: nextProfile,
          skillGap: {
            ...prev.skillGap,
            targetCareerId: nextSkillTarget,
          },
          recentActivity: activitySummary
            ? appendActivity(prev.recentActivity, "profile", activitySummary)
            : prev.recentActivity,
        };
      });
    },
    [commit]
  );

  const updateResumeDraft = useCallback(
    (resumeText: string, targetRoleId: string) => {
      commit((prev) => ({
        ...prev,
        resume: {
          ...prev.resume,
          resumeText,
          targetRoleId,
        },
      }));
    },
    [commit]
  );

  const saveResumeAnalysis = useCallback(
    (resumeText: string, targetRoleId: string, score: number) => {
      commit((prev) => ({
        ...prev,
        resume: {
          resumeText,
          targetRoleId,
          lastScore: score,
          lastAnalyzedAt: new Date().toISOString(),
        },
        recentActivity: appendActivity(
          prev.recentActivity,
          "resume",
          `Ran rule-based Resume Analyzer (Score: ${score}/100)`
        ),
      }));
    },
    [commit]
  );

  const toggleInterest = useCallback(
    (interestId: string) => {
      commit((prev) => {
        const exists = prev.careerFinder.selectedInterests.includes(interestId);
        const nextInterests = exists
          ? prev.careerFinder.selectedInterests.filter((id) => id !== interestId)
          : [...prev.careerFinder.selectedInterests, interestId];
        return {
          ...prev,
          careerFinder: {
            ...prev.careerFinder,
            selectedInterests: nextInterests,
          },
        };
      });
    },
    [commit]
  );

  const toggleFinderSkill = useCallback(
    (skill: string) => {
      commit((prev) => {
        const exists = prev.careerFinder.selectedSkills.includes(skill);
        const nextSkills = exists
          ? prev.careerFinder.selectedSkills.filter((item) => item !== skill)
          : [...prev.careerFinder.selectedSkills, skill];
        return {
          ...prev,
          careerFinder: {
            ...prev.careerFinder,
            selectedSkills: nextSkills,
          },
        };
      });
    },
    [commit]
  );

  const resetCareerFinder = useCallback(() => {
    commit((prev) => ({
      ...prev,
      careerFinder: {
        selectedInterests: [],
        selectedSkills: [],
      },
    }));
  }, [commit]);

  const setTargetCareer = useCallback(
    (careerId: string, sourceTool: ActivityTool) => {
      commit((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          targetCareerId: careerId,
        },
        skillGap: {
          ...prev.skillGap,
          targetCareerId: careerId,
        },
        resume: {
          ...prev.resume,
          targetRoleId: careerId,
        },
        recentActivity: appendActivity(
          prev.recentActivity,
          sourceTool,
          `Selected target career track (${careerId.replace(/-/g, " ")})`
        ),
      }));
    },
    [commit]
  );

  const toggleKnownSkill = useCallback(
    (skill: string) => {
      commit((prev) => {
        const exists = prev.skillGap.knownSkills.includes(skill);
        const nextKnown = exists
          ? prev.skillGap.knownSkills.filter((item) => item !== skill)
          : [...prev.skillGap.knownSkills, skill];
        return {
          ...prev,
          skillGap: {
            ...prev.skillGap,
            knownSkills: nextKnown,
          },
          recentActivity: appendActivity(
            prev.recentActivity,
            "skill-gaps",
            `${exists ? "Removed" : "Added"} known skill: ${skill}`
          ),
        };
      });
    },
    [commit]
  );

  const toggleCompletedSkill = useCallback(
    (skill: string) => {
      commit((prev) => {
        const exists = prev.skillGap.completedSkills.includes(skill);
        const nextCompleted = exists
          ? prev.skillGap.completedSkills.filter((item) => item !== skill)
          : [...prev.skillGap.completedSkills, skill];
        return {
          ...prev,
          skillGap: {
            ...prev.skillGap,
            completedSkills: nextCompleted,
          },
          recentActivity: appendActivity(
            prev.recentActivity,
            "skill-gaps",
            `${exists ? "Reopened" : "Marked completed"} skill: ${skill}`
          ),
        };
      });
    },
    [commit]
  );

  const recordInterviewPractice = useCallback(
    (questionId: string, confidence: QuestionConfidence, note?: string) => {
      commit((prev) => {
        const practicedSet = new Set(prev.interviews.practicedIds);
        practicedSet.add(questionId);
        const nextNotes =
          note !== undefined
            ? { ...prev.interviews.notesById, [questionId]: note.slice(0, 1000) }
            : prev.interviews.notesById;

        return {
          ...prev,
          interviews: {
            practicedIds: Array.from(practicedSet),
            confidenceById: {
              ...prev.interviews.confidenceById,
              [questionId]: confidence,
            },
            notesById: nextNotes,
          },
          recentActivity: appendActivity(
            prev.recentActivity,
            "interviews",
            `Practiced interview question (${
              confidence === "confident" ? "Confident" : "Needs review"
            })`
          ),
        };
      });
    },
    [commit]
  );

  const saveInterviewNote = useCallback(
    (questionId: string, note: string) => {
      commit((prev) => ({
        ...prev,
        interviews: {
          ...prev.interviews,
          notesById: {
            ...prev.interviews.notesById,
            [questionId]: note.slice(0, 1000),
          },
        },
      }));
    },
    [commit]
  );

  const resetAllProgress = useCallback(() => {
    const cleared = clearWorkspaceState();
    cachedClientSnapshot = {
      state: createDefaultWorkspaceState(),
      storageAvailable: cleared,
    };
    notifyListeners();
  }, []);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      state: snapshot.state,
      isHydrated,
      storageAvailable: snapshot.storageAvailable,
      updateProfile,
      saveResumeAnalysis,
      updateResumeDraft,
      toggleInterest,
      toggleFinderSkill,
      resetCareerFinder,
      setTargetCareer,
      toggleKnownSkill,
      toggleCompletedSkill,
      recordInterviewPractice,
      saveInterviewNote,
      resetAllProgress,
    }),
    [
      snapshot,
      isHydrated,
      updateProfile,
      saveResumeAnalysis,
      updateResumeDraft,
      toggleInterest,
      toggleFinderSkill,
      resetCareerFinder,
      setTargetCareer,
      toggleKnownSkill,
      toggleCompletedSkill,
      recordInterviewPractice,
      saveInterviewNote,
      resetAllProgress,
    ]
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider.");
  }
  return ctx;
}
