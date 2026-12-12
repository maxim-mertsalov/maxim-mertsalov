"use client";

import { useEffect, useRef, useState } from "react";
import {
  Briefcase,
  Code2,
  FileText,
  Globe,
  GraduationCap,
  Languages,
  Mail,
  MapPin,
  Phone,
  PlusCircle,
  Wrench,
} from "lucide-react";
import type { ResumeDocument, ResumeFontFamily } from "@/db/schema";
import {
  DEFAULT_SECTION_TITLES,
  normalizeResumeDocument,
} from "./defaults";

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
const PT_TO_PX = 96 / 72;

function fontStack(family: ResumeFontFamily): string {
  switch (family) {
    case "serif":
      return 'Georgia, "Times New Roman", Times, serif';
    case "mono":
      return '"Fira Code", ui-monospace, SFMono-Regular, Menlo, monospace';
    default:
      return 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';
  }
}

function cleanDisplayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");
}

function safeHref(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "#";
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function GithubGlyph({ color, size }: { color: string; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
  );
}

function LinkedinGlyph({ color, size }: { color: string; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export function ResumePreview({
  data,
  showPageGuide = false,
}: {
  data: ResumeDocument;
  showPageGuide?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [sheetHeight, setSheetHeight] = useState(A4_HEIGHT_PX);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateScale = () => {
      const width = container.clientWidth;
      if (width > 0) {
        setScale(Math.min(1, width / A4_WIDTH_PX));
      }
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const ro = new ResizeObserver(() => {
      setSheetHeight(Math.max(A4_HEIGHT_PX, sheet.scrollHeight));
    });
    ro.observe(sheet);
    return () => ro.disconnect();
  }, []);

  const doc = normalizeResumeDocument(data);
  const { basics, settings } = doc;
  const accent = settings.accentColor;
  const hidden = new Set(settings.hiddenSections);
  const basePx = settings.fontSize * PT_TO_PX;
  const marginPx = settings.pageMargin * PT_TO_PX;
  const gapPx = settings.sectionGap * PT_TO_PX;
  const iconSize = Math.round(basePx * 1.05);
  const contactIconSize = Math.round(basePx * 0.95);

  const sectionHeader = (
    title: string,
    icon: React.ReactNode
  ) => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "7px",
        marginBottom: "6px",
      }}
    >
      {settings.showSectionIcons && icon}
      <h2
        style={{
          margin: 0,
          fontWeight: 700,
          fontSize: `${basePx * 1.12}px`,
          color: "#111111",
          lineHeight: 1.2,
        }}
      >
        {title}
      </h2>
    </div>
  );

  const avatarRadius =
    settings.avatarShape === "circle"
      ? "9999px"
      : settings.avatarShape === "rounded"
        ? "8px"
        : "0px";

  const showAvatarImg =
    settings.showAvatar && Boolean(basics.avatarUrl?.trim());

  const exceedsOnePage = sheetHeight > A4_HEIGHT_PX + 12;

  return (
    <div ref={containerRef} className="w-full">
      <div
        className="mx-auto overflow-hidden"
        style={{
          width: `${A4_WIDTH_PX * scale}px`,
          height: `${sheetHeight * scale}px`,
        }}
      >
        <div
          ref={sheetRef}
          className="relative bg-white text-[#1a1a1a] shadow-2xl"
          style={{
            width: `${A4_WIDTH_PX}px`,
            minHeight: `${A4_HEIGHT_PX}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            padding: `${marginPx}px`,
            fontFamily: fontStack(settings.fontFamily),
            fontSize: `${basePx}px`,
            lineHeight: settings.lineHeight,
          }}
        >
          {showPageGuide && exceedsOnePage && (
            <div
              className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-[#ef4444]/70"
              style={{ top: `${A4_HEIGHT_PX}px` }}
            >
              <span className="absolute right-2 -top-5 rounded bg-[#ef4444] px-1.5 py-0.5 text-[10px] font-medium text-white">
                Page 1 (A4) limit
              </span>
            </div>
          )}

          <header
            style={{
              display: "flex",
              alignItems: "center",
              gap: "18px",
              marginBottom: `${gapPx + 5}px`,
            }}
          >
            {showAvatarImg && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={basics.avatarUrl!.trim()}
                alt={basics.name}
                style={{
                  width: "88px",
                  height: "88px",
                  objectFit: "cover",
                  borderRadius: avatarRadius,
                  flexShrink: 0,
                }}
              />
            )}

            <div style={{ flex: 1, minWidth: 0 }}>
              <h1
                style={{
                  margin: 0,
                  fontWeight: 700,
                  fontSize: `${basePx * 2.15}px`,
                  lineHeight: 1.15,
                  color: "#111111",
                  marginBottom: "3px",
                }}
              >
                {basics.name}
              </h1>

              {basics.headline && (
                <div
                  style={{
                    fontSize: `${basePx * 1.08}px`,
                    color: "#333333",
                    marginBottom: "8px",
                  }}
                >
                  {basics.headline}
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "13px",
                  marginBottom: "4px",
                }}
              >
                {basics.email && (
                  <a
                    href={`mailto:${basics.email}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      color: "#1a1a1a",
                      textDecoration: "underline",
                    }}
                  >
                    <Mail size={contactIconSize} color={accent} />
                    <span>{basics.email}</span>
                  </a>
                )}

                {basics.phone && (
                  <a
                    href={`tel:${basics.phone.replace(/\s+/g, "")}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      color: "#1a1a1a",
                      textDecoration: "underline",
                    }}
                  >
                    <Phone size={contactIconSize} color={accent} />
                    <span>{basics.phone}</span>
                  </a>
                )}

                {basics.location && (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      color: "#1a1a1a",
                    }}
                  >
                    <MapPin size={contactIconSize} color={accent} />
                    <span>{basics.location}</span>
                  </span>
                )}
              </div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "13px",
                }}
              >
                {basics.website && (
                  <a
                    href={safeHref(basics.website)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      color: "#1a1a1a",
                      textDecoration: "underline",
                    }}
                  >
                    <Globe size={contactIconSize} color={accent} />
                    <span>Website / Portfolio</span>
                  </a>
                )}

                {basics.github && (
                  <a
                    href={safeHref(basics.github)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      color: "#1a1a1a",
                      textDecoration: "underline",
                    }}
                  >
                    <GithubGlyph color={accent} size={contactIconSize} />
                    <span>{cleanDisplayUrl(basics.github)}</span>
                  </a>
                )}

                {basics.linkedin && (
                  <a
                    href={safeHref(basics.linkedin)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      color: "#1a1a1a",
                      textDecoration: "underline",
                    }}
                  >
                    <LinkedinGlyph color={accent} size={contactIconSize} />
                    <span>{cleanDisplayUrl(basics.linkedin)}</span>
                  </a>
                )}
              </div>
            </div>
          </header>

          {settings.sectionOrder.map((key) => {
            if (hidden.has(key)) return null;

            if (key === "summary" && basics.summary.trim()) {
              return (
                <section key={key} style={{ marginBottom: `${gapPx}px` }}>
                  {sectionHeader(
                    settings.sectionTitles.summary ?? DEFAULT_SECTION_TITLES.summary,
                    <FileText size={iconSize} color={accent} />
                  )}
                  <p
                    style={{
                      margin: 0,
                      fontSize: `${basePx * 0.96}px`,
                      color: "#1f1f1f",
                    }}
                  >
                    {basics.summary.trim()}
                  </p>
                </section>
              );
            }

            if (key === "languages" && doc.languages.length > 0) {
              return (
                <section key={key} style={{ marginBottom: `${gapPx}px` }}>
                  {sectionHeader(
                    settings.sectionTitles.languages ??
                      DEFAULT_SECTION_TITLES.languages,
                    <Languages size={iconSize} color={accent} />
                  )}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: `repeat(${settings.languagesColumns}, minmax(0, 1fr))`,
                      gap: "4px 10px",
                    }}
                  >
                    {doc.languages.map((lang, idx) => (
                      <div
                        key={`${lang.name}-${idx}`}
                        style={{
                          fontWeight: 700,
                          fontSize: `${basePx * 0.96}px`,
                          color: "#111111",
                        }}
                      >
                        {lang.name}
                        {lang.level ? ` (${lang.level})` : ""}
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (key === "skills" && doc.skills.length > 0) {
              return (
                <section key={key} style={{ marginBottom: `${gapPx}px` }}>
                  {sectionHeader(
                    settings.sectionTitles.skills ?? DEFAULT_SECTION_TITLES.skills,
                    <Wrench size={iconSize} color={accent} />
                  )}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: `repeat(${settings.skillsColumns}, minmax(0, 1fr))`,
                      gap: "8px 14px",
                    }}
                  >
                    {doc.skills.map((cat) => (
                      <div key={cat.id}>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: `${basePx * 0.95}px`,
                            color: "#111111",
                            marginBottom: "2px",
                          }}
                        >
                          {cat.title}
                        </div>
                        <div
                          style={{
                            fontSize: `${basePx * 0.9}px`,
                            color: "#2a2a2a",
                            lineHeight: 1.32,
                          }}
                        >
                          {cat.items.join(", ")}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (key === "education" && doc.education.length > 0) {
              return (
                <section key={key} style={{ marginBottom: `${gapPx}px` }}>
                  {sectionHeader(
                    settings.sectionTitles.education ??
                      DEFAULT_SECTION_TITLES.education,
                    <GraduationCap size={iconSize} color={accent} />
                  )}
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {doc.education.map((ed) => (
                      <div key={ed.id}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "baseline",
                            gap: "10px",
                          }}
                        >
                          <div style={{ fontWeight: 700, color: "#111111" }}>
                            {ed.institution}
                          </div>
                          <div
                            style={{
                              fontSize: `${basePx * 0.92}px`,
                              color: "#333333",
                              flexShrink: 0,
                            }}
                          >
                            {ed.period}
                          </div>
                        </div>
                        <div
                          style={{
                            fontSize: `${basePx * 0.95}px`,
                            color: "#2a2a2a",
                            marginTop: "1px",
                            marginBottom: "3px",
                          }}
                        >
                          {[ed.degree, ed.location].filter(Boolean).join(" · ")}
                        </div>
                        {ed.details && (
                          <div
                            style={{
                              fontSize: `${basePx * 0.96}px`,
                              color: "#1f1f1f",
                            }}
                          >
                            {ed.details}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (key === "experience" && doc.experience.length > 0) {
              return (
                <section key={key} style={{ marginBottom: `${gapPx}px` }}>
                  {sectionHeader(
                    settings.sectionTitles.experience ??
                      DEFAULT_SECTION_TITLES.experience,
                    <Briefcase size={iconSize} color={accent} />
                  )}
                  <div style={{ display: "flex", flexDirection: "column", gap: "9px" }}>
                    {doc.experience.map((exp) => (
                      <div key={exp.id}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "baseline",
                            gap: "10px",
                          }}
                        >
                          <div style={{ fontWeight: 700, color: "#111111" }}>
                            {exp.company}
                          </div>
                          <div
                            style={{
                              fontSize: `${basePx * 0.92}px`,
                              color: "#333333",
                              flexShrink: 0,
                            }}
                          >
                            {exp.period}
                          </div>
                        </div>
                        <div
                          style={{
                            fontSize: `${basePx * 0.95}px`,
                            color: "#2a2a2a",
                            marginTop: "1px",
                            marginBottom: "4px",
                          }}
                        >
                          {[exp.role, exp.location].filter(Boolean).join(" · ")}
                        </div>
                        <ul
                          style={{
                            margin: 0,
                            paddingLeft: "18px",
                            listStyleType: "disc",
                          }}
                        >
                          {exp.bullets.map((bullet, bIdx) => (
                            <li
                              key={bIdx}
                              style={{
                                fontSize: `${basePx * 0.95}px`,
                                color: "#1f1f1f",
                                marginBottom: "2.5px",
                              }}
                            >
                              {bullet}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (key === "projects" && doc.projects.length > 0) {
              return (
                <section key={key} style={{ marginBottom: `${gapPx}px` }}>
                  {sectionHeader(
                    settings.sectionTitles.projects ??
                      DEFAULT_SECTION_TITLES.projects,
                    <Code2 size={iconSize} color={accent} />
                  )}
                  <div style={{ display: "flex", flexDirection: "column", gap: "9px" }}>
                    {doc.projects.map((proj) => (
                      <div key={proj.id}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "baseline",
                            gap: "10px",
                          }}
                        >
                          {proj.url ? (
                            <a
                              href={safeHref(proj.url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                fontWeight: 700,
                                color: "#111111",
                                textDecoration: "underline",
                              }}
                            >
                              {proj.name}
                            </a>
                          ) : (
                            <div style={{ fontWeight: 700, color: "#111111" }}>
                              {proj.name}
                            </div>
                          )}
                          <div
                            style={{
                              fontSize: `${basePx * 0.92}px`,
                              color: "#333333",
                              flexShrink: 0,
                            }}
                          >
                            {proj.period}
                          </div>
                        </div>
                        {proj.stack.length > 0 && (
                          <div
                            style={{
                              fontSize: `${basePx * 0.92}px`,
                              color: "#222222",
                              marginTop: "1px",
                              marginBottom: "4px",
                            }}
                          >
                            <strong>Tech Stack:</strong> {proj.stack.join(", ")}
                          </div>
                        )}
                        <ul
                          style={{
                            margin: 0,
                            paddingLeft: "18px",
                            listStyleType: "disc",
                          }}
                        >
                          {proj.bullets.map((bullet, bIdx) => (
                            <li
                              key={bIdx}
                              style={{
                                fontSize: `${basePx * 0.95}px`,
                                color: "#1f1f1f",
                                marginBottom: "2.5px",
                              }}
                            >
                              {bullet}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (key.startsWith("custom:")) {
              const id = key.slice("custom:".length);
              const section = doc.customSections.find((s) => s.id === id);
              if (!section || section.items.length === 0) return null;

              return (
                <section key={key} style={{ marginBottom: `${gapPx}px` }}>
                  {sectionHeader(
                    settings.sectionTitles[key] ?? section.title,
                    <PlusCircle size={iconSize} color={accent} />
                  )}
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {section.items.map((item) => (
                      <div key={item.id}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "baseline",
                            gap: "10px",
                          }}
                        >
                          {item.url ? (
                            <a
                              href={safeHref(item.url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                fontWeight: 700,
                                color: "#111111",
                                textDecoration: "underline",
                              }}
                            >
                              {item.title}
                            </a>
                          ) : (
                            <div style={{ fontWeight: 700, color: "#111111" }}>
                              {item.title}
                            </div>
                          )}
                          {item.period && (
                            <div
                              style={{
                                fontSize: `${basePx * 0.92}px`,
                                color: "#333333",
                                flexShrink: 0,
                              }}
                            >
                              {item.period}
                            </div>
                          )}
                        </div>
                        {item.subtitle && (
                          <div
                            style={{
                              fontSize: `${basePx * 0.95}px`,
                              color: "#2a2a2a",
                              marginTop: "1px",
                            }}
                          >
                            {item.subtitle}
                          </div>
                        )}
                        {item.description && (
                          <div
                            style={{
                              fontSize: `${basePx * 0.95}px`,
                              color: "#1f1f1f",
                              marginTop: "2px",
                            }}
                          >
                            {item.description}
                          </div>
                        )}
                        {item.bullets.length > 0 && (
                          <ul
                            style={{
                              margin: "3px 0 0",
                              paddingLeft: "18px",
                              listStyleType: "disc",
                            }}
                          >
                            {item.bullets.map((bullet, bIdx) => (
                              <li
                                key={bIdx}
                                style={{
                                  fontSize: `${basePx * 0.95}px`,
                                  color: "#1f1f1f",
                                  marginBottom: "2.5px",
                                }}
                              >
                                {bullet}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            return null;
          })}
        </div>
      </div>
    </div>
  );
}
