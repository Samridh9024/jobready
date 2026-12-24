import { sanitizeHttpUrl } from "@/lib/portfolio-storage";
import type { PortfolioData, PortfolioTheme } from "@/types/portfolio";

/**
 * Escapes HTML special characters to prevent XSS in generated standalone HTML.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/`/g, "&#96;");
}

function getThemeColors(theme: PortfolioTheme): {
  accent: string;
  accentSoft: string;
  accentBorder: string;
  gradient: string;
} {
  switch (theme) {
    case "minimal-slate":
      return {
        accent: "#0f172a",
        accentSoft: "#f1f5f9",
        accentBorder: "#cbd5e1",
        gradient: "linear-gradient(135deg, #0f172a, #334155)",
      };
    case "emerald-tech":
      return {
        accent: "#047857",
        accentSoft: "#ecfdf5",
        accentBorder: "#a7f3d0",
        gradient: "linear-gradient(135deg, #059669, #0284c7)",
      };
    case "classic-blue":
    default:
      return {
        accent: "#2563eb",
        accentSoft: "#eff6ff",
        accentBorder: "#bfdbfe",
        gradient: "linear-gradient(135deg, #2563eb, #7c3aed)",
      };
  }
}

function buildSafeSlug(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "student-portfolio";
}

/**
 * Generates a self-contained, offline-ready HTML5 portfolio file with escaped text
 * and strictly validated HTTP/HTTPS links.
 */
export function generatePortfolioHtml(data: PortfolioData): string {
  const colors = getThemeColors(data.theme);
  const displayName = data.profile.fullName.trim() || "Student Portfolio";
  const headline = data.profile.headline.trim();
  const location = data.profile.location.trim();
  const availability = data.profile.availability.trim();
  const bio = data.profile.bio.trim();

  const safeGithub = sanitizeHttpUrl(data.links.githubUrl);
  const safeLinkedin = sanitizeHttpUrl(data.links.linkedinUrl);
  const safeWebsite = sanitizeHttpUrl(data.links.websiteUrl);
  const safeEmail = data.links.email.trim();

  const contactItems: string[] = [];
  if (safeEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeEmail)) {
    contactItems.push(
      `<a class="chip-link" href="mailto:${escapeHtml(safeEmail)}">${escapeHtml(safeEmail)}</a>`
    );
  }
  if (safeGithub) {
    contactItems.push(
      `<a class="chip-link" href="${escapeHtml(safeGithub)}" target="_blank" rel="noopener noreferrer">GitHub</a>`
    );
  }
  if (safeLinkedin) {
    contactItems.push(
      `<a class="chip-link" href="${escapeHtml(safeLinkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>`
    );
  }
  if (safeWebsite) {
    contactItems.push(
      `<a class="chip-link" href="${escapeHtml(safeWebsite)}" target="_blank" rel="noopener noreferrer">Website</a>`
    );
  }

  const skillsHtml =
    data.skills.length > 0
      ? `<section class="card">
          <h2>Skills</h2>
          <div class="tags">${data.skills
            .map((s) => `<span class="tag">${escapeHtml(s)}</span>`)
            .join("")}</div>
        </section>`
      : "";

  const projectsHtml =
    data.projects.length > 0
      ? `<section class="card">
          <h2>Projects</h2>
          <div class="stack">
            ${data.projects
              .map((project) => {
                const repo = sanitizeHttpUrl(project.repoUrl);
                const live = sanitizeHttpUrl(project.liveUrl);
                const links: string[] = [];
                if (repo) {
                  links.push(
                    `<a href="${escapeHtml(repo)}" target="_blank" rel="noopener noreferrer">Source Code</a>`
                  );
                }
                if (live) {
                  links.push(
                    `<a href="${escapeHtml(live)}" target="_blank" rel="noopener noreferrer">Live Demo</a>`
                  );
                }
                return `<article class="subcard">
                  <div class="row-between">
                    <h3>${escapeHtml(project.title)}</h3>
                    ${
                      project.roleOrTag
                        ? `<span class="pill">${escapeHtml(project.roleOrTag)}</span>`
                        : ""
                    }
                  </div>
                  ${
                    project.summary
                      ? `<p class="muted">${escapeHtml(project.summary)}</p>`
                      : ""
                  }
                  ${
                    project.techStack.length > 0
                      ? `<div class="tags">${project.techStack
                          .map((t) => `<span class="tag-sm">${escapeHtml(t)}</span>`)
                          .join("")}</div>`
                      : ""
                  }
                  ${
                    project.highlights.length > 0
                      ? `<ul>${project.highlights
                          .map((h) => `<li>${escapeHtml(h)}</li>`)
                          .join("")}</ul>`
                      : ""
                  }
                  ${
                    links.length > 0
                      ? `<div class="link-row">${links.join(" · ")}</div>`
                      : ""
                  }
                </article>`;
              })
              .join("")}
          </div>
        </section>`
      : "";

  const educationHtml =
    data.education.length > 0
      ? `<section class="card">
          <h2>Education</h2>
          <div class="stack">
            ${data.education
              .map(
                (edu) => `<article class="subcard">
                  <div class="row-between">
                    <h3>${escapeHtml(edu.degree || edu.institution)}</h3>
                    ${
                      edu.period
                        ? `<span class="pill">${escapeHtml(edu.period)}</span>`
                        : ""
                    }
                  </div>
                  ${
                    edu.institution && edu.degree
                      ? `<p class="subhead">${escapeHtml(edu.institution)}</p>`
                      : ""
                  }
                  ${
                    edu.focus
                      ? `<p class="muted">${escapeHtml(edu.focus)}</p>`
                      : ""
                  }
                </article>`
              )
              .join("")}
          </div>
        </section>`
      : "";

  const achievementsHtml =
    data.achievements.length > 0
      ? `<section class="card">
          <h2>Achievements &amp; Certifications</h2>
          <div class="stack">
            ${data.achievements
              .map(
                (item) => `<article class="subcard">
                  <div class="row-between">
                    <h3>${escapeHtml(item.title)}</h3>
                    ${
                      item.year
                        ? `<span class="pill">${escapeHtml(item.year)}</span>`
                        : ""
                    }
                  </div>
                  ${
                    item.issuer
                      ? `<p class="subhead">${escapeHtml(item.issuer)}</p>`
                      : ""
                  }
                  ${
                    item.description
                      ? `<p class="muted">${escapeHtml(item.description)}</p>`
                      : ""
                  }
                </article>`
              )
              .join("")}
          </div>
        </section>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(displayName)} — Portfolio</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #f8fafc;
      color: #0f172a;
      line-height: 1.6;
      padding: 32px 16px 48px;
    }
    .container { max-width: 880px; margin: 0 auto; display: grid; gap: 20px; }
    .hero {
      background: ${colors.gradient};
      color: #ffffff;
      border-radius: 18px;
      padding: 28px;
    }
    .hero h1 { margin: 0; font-size: 1.85rem; line-height: 1.2; }
    .hero .headline { margin: 8px 0 0; font-size: 1rem; opacity: 0.95; font-weight: 500; }
    .hero .meta { margin: 10px 0 0; font-size: 0.85rem; opacity: 0.9; }
    .hero .bio { margin: 14px 0 0; font-size: 0.95rem; opacity: 0.95; }
    .links { margin-top: 16px; display: flex; flex-wrap: wrap; gap: 8px; }
    .chip-link {
      display: inline-block;
      background: rgba(255, 255, 255, 0.16);
      color: #ffffff;
      text-decoration: none;
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 0.82rem;
      font-weight: 600;
      border: 1px solid rgba(255, 255, 255, 0.25);
    }
    .card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 22px;
    }
    .card h2 { margin: 0 0 14px; font-size: 1.1rem; color: #0f172a; }
    .stack { display: grid; gap: 14px; }
    .subcard {
      border: 1px solid #e2e8f0;
      background: #f8fafc;
      border-radius: 12px;
      padding: 16px;
    }
    .subcard h3 { margin: 0; font-size: 1rem; color: #0f172a; }
    .row-between { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; flex-wrap: wrap; }
    .subhead { margin: 4px 0 0; font-size: 0.86rem; font-weight: 600; color: ${colors.accent}; }
    .muted { margin: 8px 0 0; font-size: 0.9rem; color: #334155; }
    .tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
    .tag {
      background: ${colors.accentSoft};
      color: ${colors.accent};
      border: 1px solid ${colors.accentBorder};
      border-radius: 999px;
      padding: 4px 12px;
      font-size: 0.82rem;
      font-weight: 600;
    }
    .tag-sm {
      background: #ffffff;
      color: #334155;
      border: 1px solid #cbd5e1;
      border-radius: 999px;
      padding: 2px 10px;
      font-size: 0.76rem;
      font-weight: 600;
    }
    .pill {
      background: #ffffff;
      color: #475569;
      border: 1px solid #cbd5e1;
      border-radius: 999px;
      padding: 2px 10px;
      font-size: 0.76rem;
      font-weight: 600;
    }
    ul { margin: 10px 0 0; padding-left: 18px; color: #334155; font-size: 0.88rem; }
    li + li { margin-top: 4px; }
    .link-row { margin-top: 10px; font-size: 0.84rem; font-weight: 600; }
    .link-row a { color: ${colors.accent}; text-decoration: none; }
    .link-row a:hover { text-decoration: underline; }
    footer { text-align: center; font-size: 0.78rem; color: #64748b; margin-top: 8px; }
    @media print {
      body { background: #ffffff; padding: 0; }
      .hero { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <main class="container">
    <header class="hero">
      <h1>${escapeHtml(displayName)}</h1>
      ${headline ? `<p class="headline">${escapeHtml(headline)}</p>` : ""}
      ${
        location || availability
          ? `<p class="meta">${[location, availability]
              .filter(Boolean)
              .map(escapeHtml)
              .join(" · ")}</p>`
          : ""
      }
      ${bio ? `<p class="bio">${escapeHtml(bio)}</p>` : ""}
      ${
        contactItems.length > 0
          ? `<div class="links">${contactItems.join("")}</div>`
          : ""
      }
    </header>
    ${skillsHtml}
    ${projectsHtml}
    ${educationHtml}
    ${achievementsHtml}
    <footer>Exported locally using JobReady Portfolio Builder</footer>
  </main>
</body>
</html>`;
}

/**
 * Generates a clean Markdown (README.md) representation of the student portfolio.
 */
export function generatePortfolioMarkdown(data: PortfolioData): string {
  const lines: string[] = [];
  const displayName = data.profile.fullName.trim() || "Student Portfolio";

  lines.push(`# ${displayName}`);
  if (data.profile.headline.trim()) {
    lines.push("", `**${data.profile.headline.trim()}**`);
  }
  const metaParts = [
    data.profile.location.trim(),
    data.profile.availability.trim(),
  ].filter(Boolean);
  if (metaParts.length > 0) {
    lines.push("", metaParts.join(" · "));
  }
  if (data.profile.bio.trim()) {
    lines.push("", data.profile.bio.trim());
  }

  const linkLines: string[] = [];
  if (data.links.email.trim()) {
    linkLines.push(`- Email: ${data.links.email.trim()}`);
  }
  const github = sanitizeHttpUrl(data.links.githubUrl);
  if (github) {
    linkLines.push(`- GitHub: ${github}`);
  }
  const linkedin = sanitizeHttpUrl(data.links.linkedinUrl);
  if (linkedin) {
    linkLines.push(`- LinkedIn: ${linkedin}`);
  }
  const website = sanitizeHttpUrl(data.links.websiteUrl);
  if (website) {
    linkLines.push(`- Website: ${website}`);
  }
  if (linkLines.length > 0) {
    lines.push("", "## Contact & Links", ...linkLines);
  }

  if (data.skills.length > 0) {
    lines.push("", "## Skills", data.skills.map((s) => `- ${s}`).join("\n"));
  }

  if (data.projects.length > 0) {
    lines.push("", "## Projects");
    for (const project of data.projects) {
      const tag = project.roleOrTag ? ` (${project.roleOrTag})` : "";
      lines.push("", `### ${project.title}${tag}`);
      if (project.summary) {
        lines.push(project.summary);
      }
      if (project.techStack.length > 0) {
        lines.push(`- **Tech Stack:** ${project.techStack.join(", ")}`);
      }
      for (const highlight of project.highlights) {
        lines.push(`- ${highlight}`);
      }
      const repo = sanitizeHttpUrl(project.repoUrl);
      if (repo) {
        lines.push(`- **Repository:** ${repo}`);
      }
      const live = sanitizeHttpUrl(project.liveUrl);
      if (live) {
        lines.push(`- **Live Demo:** ${live}`);
      }
    }
  }

  if (data.education.length > 0) {
    lines.push("", "## Education");
    for (const edu of data.education) {
      const period = edu.period ? ` (${edu.period})` : "";
      lines.push(
        "",
        `- **${edu.degree || edu.institution}**${edu.institution && edu.degree ? ` — ${edu.institution}` : ""}${period}`
      );
      if (edu.focus) {
        lines.push(`  ${edu.focus}`);
      }
    }
  }

  if (data.achievements.length > 0) {
    lines.push("", "## Achievements & Certifications");
    for (const item of data.achievements) {
      const meta = [item.issuer, item.year].filter(Boolean).join(" · ");
      lines.push("", `- **${item.title}**${meta ? ` (${meta})` : ""}`);
      if (item.description) {
        lines.push(`  ${item.description}`);
      }
    }
  }

  lines.push("");
  return lines.join("\n");
}

export function generatePortfolioJson(data: PortfolioData): string {
  return JSON.stringify(data, null, 2);
}

export function getPortfolioExportFilename(
  fullName: string,
  ext: "html" | "md" | "json"
): string {
  return `${buildSafeSlug(fullName)}.${ext}`;
}

export function downloadTextFile(
  filename: string,
  content: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
