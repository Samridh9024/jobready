"use client";

import { ExternalLinkIcon, PortfolioIcon } from "@/components/Icons";
import { sanitizeHttpUrl } from "@/lib/portfolio-storage";
import type { PortfolioData, PortfolioTheme } from "@/types/portfolio";

function getPreviewThemeClasses(theme: PortfolioTheme) {
  switch (theme) {
    case "minimal-slate":
      return {
        hero: "bg-gradient-to-br from-slate-900 to-slate-700 text-white",
        subhead: "text-slate-800",
        skillTag: "border-slate-300 bg-slate-100 text-slate-800",
        linkText: "text-slate-900 hover:text-slate-700",
      };
    case "emerald-tech":
      return {
        hero: "bg-gradient-to-br from-emerald-600 to-sky-600 text-white",
        subhead: "text-emerald-700",
        skillTag: "border-emerald-200 bg-emerald-50 text-emerald-800",
        linkText: "text-emerald-700 hover:text-emerald-900",
      };
    case "classic-blue":
    default:
      return {
        hero: "bg-gradient-to-br from-blue-600 to-purple-600 text-white",
        subhead: "text-blue-700",
        skillTag: "border-blue-200 bg-blue-50 text-blue-800",
        linkText: "text-blue-700 hover:text-blue-900",
      };
  }
}

export function PortfolioPreview({ data }: { data: PortfolioData }) {
  const themeStyles = getPreviewThemeClasses(data.theme);

  const safeGithub = sanitizeHttpUrl(data.links.githubUrl);
  const safeLinkedin = sanitizeHttpUrl(data.links.linkedinUrl);
  const safeWebsite = sanitizeHttpUrl(data.links.websiteUrl);
  const safeEmail =
    data.links.email.trim() &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.links.email.trim())
      ? data.links.email.trim()
      : "";

  const hasContent =
    Boolean(data.profile.fullName.trim()) ||
    Boolean(data.profile.headline.trim()) ||
    Boolean(data.profile.bio.trim()) ||
    data.skills.length > 0 ||
    data.projects.length > 0 ||
    data.education.length > 0 ||
    data.achievements.length > 0;

  if (!hasContent) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
        <PortfolioIcon className="mx-auto h-9 w-9 text-slate-400" />
        <p className="mt-3 text-sm font-bold text-slate-800">
          Your live portfolio preview will appear here
        </p>
        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
          Fill in your profile, projects, education, and skills on the left—or
          click <strong>Import from Workspace</strong> or{" "}
          <strong>Load Sample</strong> to get started quickly.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      {/* Hero Card */}
      <header className={`rounded-2xl p-5 shadow-xs sm:p-6 ${themeStyles.hero}`}>
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
          {data.profile.fullName.trim() || "Your Name"}
        </h2>
        {data.profile.headline.trim() && (
          <p className="mt-1.5 text-sm font-medium text-white/95">
            {data.profile.headline.trim()}
          </p>
        )}
        {(data.profile.location.trim() || data.profile.availability.trim()) && (
          <p className="mt-2 text-xs text-white/85">
            {[data.profile.location.trim(), data.profile.availability.trim()]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
        {data.profile.bio.trim() && (
          <p className="mt-3 text-xs leading-relaxed text-white/95 sm:text-sm">
            {data.profile.bio.trim()}
          </p>
        )}

        {(safeEmail || safeGithub || safeLinkedin || safeWebsite) && (
          <div className="mt-4 flex flex-wrap gap-2">
            {safeEmail && (
              <a
                href={`mailto:${safeEmail}`}
                className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold text-white hover:bg-white/25"
              >
                {safeEmail}
              </a>
            )}
            {safeGithub && (
              <a
                href={safeGithub}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold text-white hover:bg-white/25"
              >
                GitHub
                <ExternalLinkIcon className="h-3 w-3" />
              </a>
            )}
            {safeLinkedin && (
              <a
                href={safeLinkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold text-white hover:bg-white/25"
              >
                LinkedIn
                <ExternalLinkIcon className="h-3 w-3" />
              </a>
            )}
            {safeWebsite && (
              <a
                href={safeWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold text-white hover:bg-white/25"
              >
                Website
                <ExternalLinkIcon className="h-3 w-3" />
              </a>
            )}
          </div>
        )}
      </header>

      {/* Skills */}
      {data.skills.length > 0 && (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">Skills</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {data.skills.map((skill) => (
              <span
                key={skill}
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${themeStyles.skillTag}`}
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {data.projects.length > 0 && (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">Projects</h3>
          <div className="mt-3 space-y-3">
            {data.projects.map((project) => {
              const repo = sanitizeHttpUrl(project.repoUrl);
              const live = sanitizeHttpUrl(project.liveUrl);
              return (
                <article
                  key={project.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-900">
                      {project.title || "Untitled Project"}
                    </h4>
                    {project.roleOrTag && (
                      <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                        {project.roleOrTag}
                      </span>
                    )}
                  </div>
                  {project.summary && (
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                      {project.summary}
                    </p>
                  )}
                  {project.techStack.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {project.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                  {project.highlights.length > 0 && (
                    <ul className="mt-2.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700">
                      {project.highlights.map((bullet, idx) => (
                        <li key={`${project.id}-hl-${idx}`}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                  {(repo || live) && (
                    <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold">
                      {repo && (
                        <a
                          href={repo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1 ${themeStyles.linkText}`}
                        >
                          Source Code
                          <ExternalLinkIcon className="h-3 w-3" />
                        </a>
                      )}
                      {live && (
                        <a
                          href={live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1 ${themeStyles.linkText}`}
                        >
                          Live Demo
                          <ExternalLinkIcon className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Education */}
      {data.education.length > 0 && (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">Education</h3>
          <div className="mt-3 space-y-3">
            {data.education.map((edu) => (
              <article
                key={edu.id}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-900">
                    {edu.degree || edu.institution || "Degree / Program"}
                  </h4>
                  {edu.period && (
                    <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      {edu.period}
                    </span>
                  )}
                </div>
                {edu.institution && edu.degree && (
                  <p className={`mt-1 text-xs font-semibold ${themeStyles.subhead}`}>
                    {edu.institution}
                  </p>
                )}
                {edu.focus && (
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {edu.focus}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Achievements */}
      {data.achievements.length > 0 && (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">
            Achievements &amp; Certifications
          </h3>
          <div className="mt-3 space-y-3">
            {data.achievements.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-900">
                    {item.title || "Achievement"}
                  </h4>
                  {item.year && (
                    <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      {item.year}
                    </span>
                  )}
                </div>
                {item.issuer && (
                  <p className={`mt-1 text-xs font-semibold ${themeStyles.subhead}`}>
                    {item.issuer}
                  </p>
                )}
                {item.description && (
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
