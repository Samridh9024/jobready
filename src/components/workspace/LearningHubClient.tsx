"use client";

import { useMemo, useRef, useState } from "react";
import { LEARNING_RESOURCES, LEARNING_ROADMAPS } from "@/data/learning-data";
import {
  clearLearningState,
  createDefaultLearningState,
  getRoadmapSkillsFlat,
  loadLearningState,
  mapWorkspaceCareerToRoadmap,
  saveLearningState,
  TOTAL_ROADMAP_SKILLS_COUNT,
} from "@/lib/learning-storage";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckCircleIcon,
  ExternalLinkIcon,
  InfoIcon,
  LearningIcon,
  ResetIcon,
  ShieldIcon,
} from "@/components/Icons";
import type {
  LearningRoadmapId,
  LearningStageLevel,
  LearningStorageState,
  ResourceDifficulty,
  ResourceType,
} from "@/types/learning";

type RoadmapFilter = "all" | LearningRoadmapId;
type DifficultyFilter = "all" | ResourceDifficulty;
type ResourceTypeFilter = "all" | ResourceType;

const STAGE_BADGE_META: Record<
  LearningStageLevel,
  { label: string; className: string }
> = {
  beginner: {
    label: "Beginner",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  intermediate: {
    label: "Intermediate",
    className: "border-blue-200 bg-blue-50 text-blue-800",
  },
  advanced: {
    label: "Advanced",
    className: "border-purple-200 bg-purple-50 text-purple-800",
  },
};

const RESOURCE_TYPE_META: Record<
  ResourceType,
  { label: string; className: string }
> = {
  documentation: {
    label: "Free Documentation",
    className: "border-slate-200 bg-slate-100 text-slate-700",
  },
  course: {
    label: "Free Course",
    className: "border-blue-200 bg-blue-50 text-blue-800",
  },
  practice: {
    label: "Free Practice",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
};

export function LearningHubClient() {
  const { state: workspaceState } = useWorkspace();

  const [initialStore] = useState(() => loadLearningState());
  const [learningState, setLearningState] = useState<LearningStorageState>(
    initialStore.state
  );
  const [storageAvailable, setStorageAvailable] = useState<boolean>(
    initialStore.storageAvailable
  );

  // Stage accordion state (expanded by default for smooth exploration)
  const [expandedStages, setExpandedStages] = useState<
    Record<LearningStageLevel, boolean>
  >({
    beginner: true,
    intermediate: true,
    advanced: true,
  });

  // Reset confirmations
  const [confirmResetRoadmap, setConfirmResetRoadmap] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Resource library filters
  const [resourceSearch, setResourceSearch] = useState("");
  const [resourceRoadmapFilter, setResourceRoadmapFilter] =
    useState<RoadmapFilter>("all");
  const [resourceDifficultyFilter, setResourceDifficultyFilter] =
    useState<DifficultyFilter>("all");
  const [resourceTypeFilter, setResourceTypeFilter] =
    useState<ResourceTypeFilter>("all");

  const resourcesSectionRef = useRef<HTMLElement | null>(null);

  const persistNext = (
    updater: (prev: LearningStorageState) => LearningStorageState
  ) => {
    const next: LearningStorageState = {
      ...updater(learningState),
      updatedAt: new Date().toISOString(),
    };
    setLearningState(next);
    setStorageAvailable(saveLearningState(next));
  };

  const selectedRoadmap = useMemo(
    () =>
      LEARNING_ROADMAPS.find((r) => r.id === learningState.selectedRoadmapId) ??
      LEARNING_ROADMAPS[0],
    [learningState.selectedRoadmapId]
  );

  const selectedRoadmapCompletedSet = useMemo(
    () =>
      new Set(
        learningState.completedSkillIdsByRoadmap[selectedRoadmap.id] ?? []
      ),
    [learningState.completedSkillIdsByRoadmap, selectedRoadmap.id]
  );

  const selectedRoadmapSkills = useMemo(
    () => getRoadmapSkillsFlat(selectedRoadmap),
    [selectedRoadmap]
  );

  const selectedCompletedCount = selectedRoadmapCompletedSet.size;
  const selectedTotalCount = selectedRoadmapSkills.length;
  const selectedRemainingCount = Math.max(
    0,
    selectedTotalCount - selectedCompletedCount
  );
  const selectedProgressPercent =
    selectedTotalCount > 0
      ? Math.round((selectedCompletedCount / selectedTotalCount) * 100)
      : 0;

  const nextRecommendedSkill = useMemo(
    () =>
      selectedRoadmapSkills.find(
        (skill) => !selectedRoadmapCompletedSet.has(skill.id)
      ) ?? null,
    [selectedRoadmapSkills, selectedRoadmapCompletedSet]
  );

  const overallCompletedCount = useMemo(() => {
    let total = 0;
    for (const roadmap of LEARNING_ROADMAPS) {
      total += (learningState.completedSkillIdsByRoadmap[roadmap.id] ?? []).length;
    }
    return total;
  }, [learningState.completedSkillIdsByRoadmap]);

  const overallProgressPercent =
    TOTAL_ROADMAP_SKILLS_COUNT > 0
      ? Math.round((overallCompletedCount / TOTAL_ROADMAP_SKILLS_COUNT) * 100)
      : 0;

  const workspaceCareerId =
    workspaceState.profile.targetCareerId ||
    workspaceState.skillGap.targetCareerId;
  const workspaceMatchedRoadmapId = useMemo(
    () => mapWorkspaceCareerToRoadmap(workspaceCareerId),
    [workspaceCareerId]
  );
  const workspaceMatchedRoadmap = useMemo(
    () =>
      workspaceMatchedRoadmapId
        ? LEARNING_ROADMAPS.find((r) => r.id === workspaceMatchedRoadmapId) ??
          null
        : null,
    [workspaceMatchedRoadmapId]
  );

  const savedResourceIdSet = useMemo(
    () => new Set(learningState.savedResourceIds),
    [learningState.savedResourceIds]
  );

  const savedResources = useMemo(
    () =>
      LEARNING_RESOURCES.filter((res) => savedResourceIdSet.has(res.id)),
    [savedResourceIdSet]
  );

  const filteredResources = useMemo(() => {
    const q = resourceSearch.trim().toLowerCase();

    return LEARNING_RESOURCES.filter((res) => {
      if (
        resourceRoadmapFilter !== "all" &&
        !res.roadmapIds.includes(resourceRoadmapFilter)
      ) {
        return false;
      }
      if (
        resourceDifficultyFilter !== "all" &&
        res.difficulty !== resourceDifficultyFilter
      ) {
        return false;
      }
      if (
        resourceTypeFilter !== "all" &&
        res.resourceType !== resourceTypeFilter
      ) {
        return false;
      }
      if (!q) {
        return true;
      }
      const haystack = [
        res.title,
        res.provider,
        res.description,
        ...res.skillTags,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [
    resourceSearch,
    resourceRoadmapFilter,
    resourceDifficultyFilter,
    resourceTypeFilter,
  ]);

  const handleSelectRoadmap = (roadmapId: LearningRoadmapId) => {
    setConfirmResetRoadmap(false);
    persistNext((prev) => ({
      ...prev,
      selectedRoadmapId: roadmapId,
    }));
  };

  const handleToggleSkill = (skillId: string) => {
    setConfirmResetRoadmap(false);
    persistNext((prev) => {
      const current = prev.completedSkillIdsByRoadmap[selectedRoadmap.id] ?? [];
      const exists = current.includes(skillId);
      const updated = exists
        ? current.filter((id) => id !== skillId)
        : [...current, skillId];

      const nextMap = { ...prev.completedSkillIdsByRoadmap };
      if (updated.length > 0) {
        nextMap[selectedRoadmap.id] = updated;
      } else {
        delete nextMap[selectedRoadmap.id];
      }

      return {
        ...prev,
        completedSkillIdsByRoadmap: nextMap,
      };
    });
  };

  const handleToggleSaveResource = (resourceId: string) => {
    persistNext((prev) => {
      const exists = prev.savedResourceIds.includes(resourceId);
      return {
        ...prev,
        savedResourceIds: exists
          ? prev.savedResourceIds.filter((id) => id !== resourceId)
          : [resourceId, ...prev.savedResourceIds],
      };
    });
  };

  const handleResetSelectedRoadmap = () => {
    persistNext((prev) => {
      const nextMap = { ...prev.completedSkillIdsByRoadmap };
      delete nextMap[selectedRoadmap.id];
      return {
        ...prev,
        completedSkillIdsByRoadmap: nextMap,
      };
    });
    setConfirmResetRoadmap(false);
  };

  const handleClearAllLearning = () => {
    const cleared = clearLearningState();
    setLearningState(createDefaultLearningState());
    setStorageAvailable(cleared);
    setConfirmResetRoadmap(false);
    setConfirmClearAll(false);
  };

  const jumpToResourcesForSkill = (
    roadmapId: LearningRoadmapId,
    searchHint?: string
  ) => {
    setResourceRoadmapFilter(roadmapId);
    setResourceDifficultyFilter("all");
    setResourceTypeFilter("all");
    if (searchHint) {
      setResourceSearch(searchHint);
    }
    resourcesSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const resetResourceFilters = () => {
    setResourceSearch("");
    setResourceRoadmapFilter("all");
    setResourceDifficultyFilter("all");
    setResourceTypeFilter("all");
  };

  const hasActiveResourceFilters =
    resourceSearch.trim().length > 0 ||
    resourceRoadmapFilter !== "all" ||
    resourceDifficultyFilter !== "all" ||
    resourceTypeFilter !== "all";

  return (
    <div className="space-y-6">
      {/* Header & Notices */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-purple-200 bg-purple-50 text-purple-700">
              <LearningIcon className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Learning Roadmap &amp; Resource Hub
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
                Follow structured Beginner, Intermediate, and Advanced skill
                roadmaps across six developer paths and explore{" "}
                {LEARNING_RESOURCES.length} genuinely free official docs,
                courses, and practice resources.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!confirmClearAll ? (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <ResetIcon className="h-3.5 w-3.5" />
                <span>Reset All Learning Data</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleClearAllLearning}
                  className="cursor-pointer rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Confirm Reset All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Scope & Privacy Notices */}
        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
            <p>
              <strong className="font-semibold text-slate-900">
                100% Free Learning &amp; Self-Tracked Progress:
              </strong>{" "}
              Every linked resource is free to read or practice without paid
              subscriptions. Completing a roadmap builds foundational skills and
              does not guarantee employment or replace Placement Readiness
              practice.
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
            <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-purple-600" />
            <p>
              <strong className="font-semibold text-slate-900">
                Local Browser Storage (`jobready_learning_v1`):
              </strong>{" "}
              Your selected roadmap, completed skill checklists, and saved
              resource bookmarks stay in this browser only. No external tracking
              or network checks are performed.
            </p>
          </div>
        </div>

        {!storageAvailable && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900 sm:text-sm"
          >
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p>
              <span className="font-semibold">
                Browser storage (`localStorage`) is unavailable:
              </span>{" "}
              You can browse roadmaps and resources normally, but checklist
              progress and bookmarks will not persist after reloading.
            </p>
          </div>
        )}
      </section>

      {/* Dashboard Summary & Next Learning Step */}
      <section
        aria-label="Learning progress summary"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Selected Roadmap
              </p>
              <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                {selectedRoadmap.title}
              </h2>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              {selectedCompletedCount} / {selectedTotalCount} skills (
              {selectedProgressPercent}%)
            </span>
          </div>

          <div
            role="progressbar"
            aria-label={`${selectedRoadmap.title} roadmap progress`}
            aria-valuemin={0}
            aria-valuemax={selectedTotalCount}
            aria-valuenow={selectedCompletedCount}
            className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-300"
              style={{ width: `${selectedProgressPercent}%` }}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              {selectedRemainingCount} remaining skill
              {selectedRemainingCount === 1 ? "" : "s"}
            </span>
            {workspaceMatchedRoadmap &&
              workspaceMatchedRoadmap.id !== selectedRoadmap.id && (
                <button
                  type="button"
                  onClick={() =>
                    handleSelectRoadmap(workspaceMatchedRoadmap.id)
                  }
                  className="cursor-pointer font-semibold text-blue-600 hover:underline"
                >
                  Use Workspace Target ({workspaceMatchedRoadmap.shortLabel})
                </button>
              )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            All 6 Roadmaps Overall
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {overallCompletedCount} / {TOTAL_ROADMAP_SKILLS_COUNT}
          </p>
          <div
            role="progressbar"
            aria-label="Overall completed skills across all 6 roadmaps"
            aria-valuemin={0}
            aria-valuemax={TOTAL_ROADMAP_SKILLS_COUNT}
            aria-valuenow={overallCompletedCount}
            className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${overallProgressPercent}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs text-slate-600">
            {overallProgressPercent}% across all paths ·{" "}
            <strong className="font-semibold text-slate-800">
              {savedResources.length}
            </strong>{" "}
            saved resource{savedResources.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-blue-200/80 bg-blue-50/40 p-5 shadow-xs lg:col-span-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">
              Recommended Next Step
            </p>
            {nextRecommendedSkill ? (
              <>
                <h3 className="mt-1 text-sm font-bold text-slate-900 sm:text-base">
                  {nextRecommendedSkill.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {nextRecommendedSkill.stageTitle} ·{" "}
                  {nextRecommendedSkill.summary}
                </p>
              </>
            ) : (
              <>
                <h3 className="mt-1 text-sm font-bold text-emerald-900">
                  All {selectedRoadmap.title} checklist skills completed
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  Explore another career roadmap below or apply your skills on a
                  stage project.
                </p>
              </>
            )}
          </div>

          {nextRecommendedSkill && (
            <button
              type="button"
              onClick={() => jumpToResourcesForSkill(selectedRoadmap.id)}
              className="mt-3 self-start cursor-pointer rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
            >
              Browse {selectedRoadmap.shortLabel} Free Resources
            </button>
          )}
        </div>
      </section>

      {/* Six Career Path Roadmap Cards */}
      <section aria-labelledby="roadmaps-grid-heading" className="space-y-3">
        <div>
          <h2
            id="roadmaps-grid-heading"
            className="text-lg font-bold text-slate-900"
          >
            Choose a Career Roadmap
          </h2>
          <p className="text-xs text-slate-600 sm:text-sm">
            Select any of the six beginner-to-advanced student paths to view
            stages, projects, and completion checklists.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LEARNING_ROADMAPS.map((roadmap) => {
            const isSelected = roadmap.id === selectedRoadmap.id;
            const total = roadmap.stages.reduce(
              (acc, s) => acc + s.skills.length,
              0
            );
            const completed = (
              learningState.completedSkillIdsByRoadmap[roadmap.id] ?? []
            ).length;
            const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

            return (
              <button
                key={roadmap.id}
                type="button"
                onClick={() => handleSelectRoadmap(roadmap.id)}
                aria-pressed={isSelected}
                className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left shadow-xs transition-all hover:shadow-md ${
                  isSelected
                    ? "border-blue-600 bg-blue-50/40 ring-1 ring-blue-600/20"
                    : "border-slate-200/90 bg-white hover:border-blue-200"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900">
                      {roadmap.title}
                    </h3>
                    {isSelected && (
                      <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        Selected
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {roadmap.introduction}
                  </p>
                </div>

                <div className="mt-4 w-full border-t border-slate-100 pt-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>
                      {completed} / {total} skills
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        pct === 100 ? "bg-emerald-600" : "bg-blue-600"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Roadmap Stages & Interactive Checklists */}
      <section
        aria-labelledby="selected-roadmap-heading"
        className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="selected-roadmap-heading"
              className="text-lg font-bold text-slate-900 sm:text-xl"
            >
              {selectedRoadmap.title} Roadmap
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
              Recommended for: {selectedRoadmap.targetAudience}
            </p>
          </div>

          {selectedCompletedCount > 0 &&
            (!confirmResetRoadmap ? (
              <button
                type="button"
                onClick={() => setConfirmResetRoadmap(true)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <ResetIcon className="h-3.5 w-3.5" />
                <span>Reset {selectedRoadmap.shortLabel} Progress</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleResetSelectedRoadmap}
                  className="cursor-pointer rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Confirm Reset Roadmap
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetRoadmap(false)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            ))}
        </div>

        <div className="space-y-4">
          {selectedRoadmap.stages.map((stage) => {
            const isExpanded = expandedStages[stage.level];
            const stageMeta = STAGE_BADGE_META[stage.level];
            const stageCompleted = stage.skills.filter((s) =>
              selectedRoadmapCompletedSet.has(s.id)
            ).length;

            return (
              <div
                key={stage.level}
                className="rounded-2xl border border-slate-200 bg-slate-50/40"
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() =>
                    setExpandedStages((prev) => ({
                      ...prev,
                      [stage.level]: !prev[stage.level],
                    }))
                  }
                  className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-3 px-5 py-4 text-left hover:bg-slate-50"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${stageMeta.className}`}
                      >
                        {stageMeta.label}
                      </span>
                      <h3 className="text-base font-bold text-slate-900">
                        {stage.title}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600">{stage.goal}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700">
                      {stageCompleted} / {stage.skills.length} completed
                    </span>
                    {isExpanded ? (
                      <ArrowUpIcon className="h-4 w-4 text-slate-500" />
                    ) : (
                      <ArrowDownIcon className="h-4 w-4 text-slate-500" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="space-y-4 border-t border-slate-200/80 px-5 py-4">
                    <ul className="space-y-2.5">
                      {stage.skills.map((skill, idx) => {
                        const isChecked = selectedRoadmapCompletedSet.has(
                          skill.id
                        );
                        return (
                          <li
                            key={skill.id}
                            className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center ${
                              isChecked
                                ? "border-emerald-200 bg-emerald-50/40"
                                : "border-slate-200 bg-white"
                            }`}
                          >
                            <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleToggleSkill(skill.id)}
                                className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-bold text-slate-400">
                                    {idx + 1}.
                                  </span>
                                  <span
                                    className={`text-sm font-bold ${
                                      isChecked
                                        ? "text-emerald-950"
                                        : "text-slate-900"
                                    }`}
                                  >
                                    {skill.title}
                                  </span>
                                  {skill.prerequisitesNote && (
                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                      {skill.prerequisitesNote}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                  {skill.summary}
                                </p>
                              </div>
                            </label>

                            <button
                              type="button"
                              onClick={() =>
                                jumpToResourcesForSkill(
                                  selectedRoadmap.id,
                                  skill.title.split(" ")[0]
                                )
                              }
                              className="shrink-0 self-start cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 sm:self-center"
                            >
                              Find resources
                            </button>
                          </li>
                        );
                      })}
                    </ul>

                    <div className="rounded-xl border border-blue-200/80 bg-blue-50/40 p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-blue-800">
                        Practical Project Suggestion
                      </p>
                      <h4 className="mt-1 text-sm font-bold text-slate-900">
                        {stage.projectSuggestion.title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {stage.projectSuggestion.description}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Saved Favorite Resources */}
      <section
        aria-labelledby="favorites-heading"
        className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="favorites-heading"
              className="text-base font-bold text-slate-900"
            >
              Saved Favorite Resources ({savedResources.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Bookmark study links from the resource library below for quick
              access later.
            </p>
          </div>
        </div>

        {savedResources.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-5 text-center text-xs text-slate-500">
            No saved resources yet. Click &ldquo;Save&rdquo; on any free guide
            or course below to pin it here.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {savedResources.map((res) => {
              const typeMeta = RESOURCE_TYPE_META[res.resourceType];
              return (
                <article
                  key={res.id}
                  className="flex flex-col justify-between rounded-xl border border-blue-200 bg-blue-50/30 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${typeMeta.className}`}
                      >
                        {typeMeta.label}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {res.provider}
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-slate-900">
                      {res.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {res.description}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-blue-100 pt-2.5">
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                    >
                      <span>Open Resource</span>
                      <ExternalLinkIcon className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleToggleSaveResource(res.id)}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Remove
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Searchable & Filterable Free Resource Library */}
      <section
        ref={resourcesSectionRef}
        aria-labelledby="resource-library-heading"
        className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="resource-library-heading"
                className="text-lg font-bold text-slate-900"
              >
                Free Learning Resource Library ({filteredResources.length} of{" "}
                {LEARNING_RESOURCES.length})
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Curated official documentation, free open courses, and free
                browser practice tools.
              </p>
            </div>

            {hasActiveResourceFilters && (
              <button
                type="button"
                onClick={resetResourceFilters}
                className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
              >
                Reset resource filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="res-search"
                className="block text-xs font-semibold text-slate-700"
              >
                Search by Title, Provider, or Skill
              </label>
              <input
                id="res-search"
                type="search"
                value={resourceSearch}
                onChange={(e) => setResourceSearch(e.target.value)}
                placeholder="e.g., React, Python, SQL, MDN..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="res-roadmap"
                className="block text-xs font-semibold text-slate-700"
              >
                Career Path
              </label>
              <select
                id="res-roadmap"
                value={resourceRoadmapFilter}
                onChange={(e) =>
                  setResourceRoadmapFilter(e.target.value as RoadmapFilter)
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="all">All Career Paths</option>
                {LEARNING_ROADMAPS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="res-difficulty"
                className="block text-xs font-semibold text-slate-700"
              >
                Difficulty
              </label>
              <select
                id="res-difficulty"
                value={resourceDifficultyFilter}
                onChange={(e) =>
                  setResourceDifficultyFilter(
                    e.target.value as DifficultyFilter
                  )
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="all">All Difficulties</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="res-type"
                className="block text-xs font-semibold text-slate-700"
              >
                Resource Type
              </label>
              <select
                id="res-type"
                value={resourceTypeFilter}
                onChange={(e) =>
                  setResourceTypeFilter(e.target.value as ResourceTypeFilter)
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="all">All Resource Types</option>
                <option value="documentation">Free Documentation</option>
                <option value="course">Free Course</option>
                <option value="practice">Free Practice</option>
              </select>
            </div>
          </div>
        </div>

        {filteredResources.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
            <p className="text-sm font-semibold text-slate-800">
              No free resources match your current filters.
            </p>
            <button
              type="button"
              onClick={resetResourceFilters}
              className="mt-3 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Show All {LEARNING_RESOURCES.length} Resources
            </button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredResources.map((res) => {
              const typeMeta = RESOURCE_TYPE_META[res.resourceType];
              const diffMeta = STAGE_BADGE_META[res.difficulty];
              const isSaved = savedResourceIdSet.has(res.id);

              return (
                <article
                  key={res.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/40 p-5 transition-colors hover:border-slate-300"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${typeMeta.className}`}
                        >
                          {typeMeta.label}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${diffMeta.className}`}
                        >
                          {diffMeta.label}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {res.provider}
                      </span>
                    </div>

                    <h3 className="mt-3 text-sm font-bold text-slate-900 sm:text-base">
                      {res.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {res.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {res.skillTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-3">
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-600"
                    >
                      <span>Open Resource</span>
                      <ExternalLinkIcon className="h-3.5 w-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleToggleSaveResource(res.id)}
                      aria-pressed={isSaved}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isSaved
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {isSaved && <CheckCircleIcon className="h-3.5 w-3.5" />}
                      <span>{isSaved ? "Saved" : "Save"}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
