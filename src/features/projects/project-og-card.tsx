import { ImageResponse } from "next/og";
import type { PublicProject } from "@/lib/content";
import { siteConfig } from "@/lib/site";

export const PROJECT_OG_SIZE = { width: 1200, height: 630 };

function truncateText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trimEnd()}…`;
}

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function safeAccentColor(color: string | null | undefined): string {
  if (color && /^#[0-9a-fA-F]{6}$/.test(color)) return color;
  return "#f78166";
}

export function renderProjectOgImage(
  project: PublicProject | null,
  slug: string
) {
  const fullTitle = project
    ? project.titlePrefix
      ? `${project.titlePrefix} ${project.title}`
      : project.title
    : "Project";

  const summary = project
    ? truncateText(project.summary, 175)
    : siteConfig.tagline;

  const accent = safeAccentColor(project?.languageColor);
  const status = project?.status ?? "project";
  const language = project?.language ?? null;
  const stack = (project?.stack ?? []).slice(0, 5);
  const categories = (project?.categories ?? []).slice(0, 3);
  const stars = project?.stars ?? 0;
  const period = project?.period ?? null;

  const titleFontSize =
    fullTitle.length > 42 ? 42 : fullTitle.length > 28 ? 50 : 58;

  const commentParts = [
    period,
    categories.length > 0
      ? categories.map((c) => `#${c}`).join(" ")
      : null,
  ].filter(Boolean);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: "42px",
          backgroundColor: "#010c15",
          backgroundImage: `radial-gradient(circle at 92% 12%, ${hexToRgba(accent, 0.16)} 0%, rgba(1, 12, 21, 0) 52%)`,
          fontFamily: "monospace",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#0d1117",
            border: "2px solid #30363d",
            borderRadius: "20px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "56px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 28px",
              backgroundColor: "#161b22",
              borderBottom: "1px solid #30363d",
              fontSize: "18px",
              color: "#8b949e",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div
                style={{
                  width: "12px",
                  height: "12px",
                  borderRadius: "9999px",
                  backgroundColor: "#30363d",
                }}
              />
              <div
                style={{
                  width: "12px",
                  height: "12px",
                  borderRadius: "9999px",
                  backgroundColor: "#30363d",
                }}
              />
              <div
                style={{
                  width: "12px",
                  height: "12px",
                  borderRadius: "9999px",
                  backgroundColor: "#30363d",
                }}
              />
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginLeft: "12px",
                  color: "#6e7681",
                }}
              >
                <span>./projects/</span>
                <span style={{ color: "#e6edf3" }}>{slug}</span>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              {language ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    color: "#e6edf3",
                  }}
                >
                  <div
                    style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "9999px",
                      backgroundColor: accent,
                    }}
                  />
                  <span>{language}</span>
                </div>
              ) : null}

              <div
                style={{
                  display: "flex",
                  padding: "4px 12px",
                  borderRadius: "6px",
                  border: `1px solid ${hexToRgba(accent, 0.55)}`,
                  backgroundColor: hexToRgba(accent, 0.12),
                  color: accent,
                  fontSize: "15px",
                }}
              >
                {status}
              </div>
            </div>
          </div>

          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "48px 56px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  fontSize: "20px",
                  color: "#607b96",
                }}
              >
                <span>{"//"}</span>
                <span>
                  {commentParts.length > 0
                    ? commentParts.join(" · ")
                    : siteConfig.name}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  fontSize: `${titleFontSize}px`,
                  fontWeight: 700,
                  color: "#e6edf3",
                  lineHeight: 1.12,
                  letterSpacing: "-0.02em",
                }}
              >
                {fullTitle}
              </div>

              <div
                style={{
                  display: "flex",
                  fontSize: "23px",
                  color: "#8b949e",
                  lineHeight: 1.42,
                }}
              >
                {summary}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "24px",
              }}
            >
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                {stack.map((tech, idx) => (
                  <div
                    key={tech}
                    style={{
                      display: "flex",
                      padding: "7px 14px",
                      borderRadius: "8px",
                      border:
                        idx === 0
                          ? `1px solid ${hexToRgba(accent, 0.55)}`
                          : "1px solid #30363d",
                      backgroundColor: "#010409",
                      color: idx === 0 ? accent : "#8b949e",
                      fontSize: "17px",
                    }}
                  >
                    {tech}
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "18px",
                  fontSize: "18px",
                  flexShrink: 0,
                }}
              >
                {stars > 0 ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      color: "#e3b341",
                    }}
                  >
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="#e3b341"
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                    <span>{stars}</span>
                  </div>
                ) : null}
                <span style={{ color: "#6e7681" }}>maxmei.dev</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    { ...PROJECT_OG_SIZE }
  );
}
