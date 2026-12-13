import {
  Briefcase,
  Code2,
  FileText,
  GraduationCap,
  Languages,
  PlusCircle,
  Wrench,
} from "lucide-react";
import {
  DEFAULT_SECTION_TITLES,
  type NormalizedResumeDocument,
} from "./defaults";

type PreviewMetrics = {
  accent: string;
  basePx: number;
  gapPx: number;
  iconSize: number;
};

export function cleanDisplayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");
}

export function safeHref(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "#";
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return "#";
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function SectionHeading({
  title,
  icon,
  showIcon,
  basePx,
}: {
  title: string;
  icon: React.ReactNode;
  showIcon: boolean;
  basePx: number;
}) {
  return (
    <div className="mb-1.5 flex items-center gap-[7px]">
      {showIcon && icon}
      <h2
        className="m-0 font-bold text-[#111111]"
        style={{ fontSize: `${basePx * 1.12}px`, lineHeight: 1.2 }}
      >
        {title}
      </h2>
    </div>
  );
}

function EntryHeader({
  title,
  url,
  period,
  basePx,
}: {
  title: string;
  url?: string;
  period?: string;
  basePx: number;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2.5">
      {url ? (
        <a
          href={safeHref(url)}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#111111] underline"
        >
          {title}
        </a>
      ) : (
        <div className="font-bold text-[#111111]">{title}</div>
      )}
      {period && (
        <div
          className="shrink-0 text-[#333333]"
          style={{ fontSize: `${basePx * 0.92}px` }}
        >
          {period}
        </div>
      )}
    </div>
  );
}

function BulletList({ bullets, basePx }: { bullets: string[]; basePx: number }) {
  const visible = bullets.map((b) => b.trim()).filter(Boolean);
  if (visible.length === 0) return null;
  return (
    <ul className="m-0 list-disc pl-[18px]">
      {visible.map((bullet, idx) => (
        <li
          key={idx}
          className="mb-[2.5px] text-[#1f1f1f]"
          style={{ fontSize: `${basePx * 0.95}px` }}
        >
          {bullet}
        </li>
      ))}
    </ul>
  );
}

export function ResumePreviewSections({
  doc,
  metrics,
}: {
  doc: NormalizedResumeDocument;
  metrics: PreviewMetrics;
}) {
  const { basics, settings } = doc;
  const { accent, basePx, gapPx, iconSize } = metrics;
  const hidden = new Set(settings.hiddenSections);
  const showIcons = settings.showSectionIcons;

  return (
    <>
      {settings.sectionOrder.map((key) => {
        if (hidden.has(key)) return null;

        if (key === "summary" && basics.summary.trim()) {
          return (
            <section key={key} style={{ marginBottom: `${gapPx}px` }}>
              <SectionHeading
                title={settings.sectionTitles.summary ?? DEFAULT_SECTION_TITLES.summary}
                icon={<FileText size={iconSize} color={accent} />}
                showIcon={showIcons}
                basePx={basePx}
              />
              <p
                className="m-0 text-[#1f1f1f]"
                style={{ fontSize: `${basePx * 0.96}px` }}
              >
                {basics.summary.trim()}
              </p>
            </section>
          );
        }

        if (key === "languages" && doc.languages.length > 0) {
          return (
            <section key={key} style={{ marginBottom: `${gapPx}px` }}>
              <SectionHeading
                title={
                  settings.sectionTitles.languages ?? DEFAULT_SECTION_TITLES.languages
                }
                icon={<Languages size={iconSize} color={accent} />}
                showIcon={showIcons}
                basePx={basePx}
              />
              <div
                className="grid gap-x-2.5 gap-y-1"
                style={{
                  gridTemplateColumns: `repeat(${settings.languagesColumns}, minmax(0, 1fr))`,
                }}
              >
                {doc.languages.map((lang, idx) => (
                  <div
                    key={`${lang.name}-${idx}`}
                    className="font-bold text-[#111111]"
                    style={{ fontSize: `${basePx * 0.96}px` }}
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
              <SectionHeading
                title={settings.sectionTitles.skills ?? DEFAULT_SECTION_TITLES.skills}
                icon={<Wrench size={iconSize} color={accent} />}
                showIcon={showIcons}
                basePx={basePx}
              />
              <div
                className="grid gap-x-3.5 gap-y-2"
                style={{
                  gridTemplateColumns: `repeat(${settings.skillsColumns}, minmax(0, 1fr))`,
                }}
              >
                {doc.skills.map((cat) => (
                  <div key={cat.id}>
                    <div
                      className="mb-0.5 font-bold text-[#111111]"
                      style={{ fontSize: `${basePx * 0.95}px` }}
                    >
                      {cat.title}
                    </div>
                    <div
                      className="text-[#2a2a2a]"
                      style={{ fontSize: `${basePx * 0.9}px`, lineHeight: 1.32 }}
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
              <SectionHeading
                title={
                  settings.sectionTitles.education ?? DEFAULT_SECTION_TITLES.education
                }
                icon={<GraduationCap size={iconSize} color={accent} />}
                showIcon={showIcons}
                basePx={basePx}
              />
              <div className="flex flex-col gap-2">
                {doc.education.map((ed) => (
                  <div key={ed.id}>
                    <EntryHeader
                      title={ed.institution}
                      period={ed.period}
                      basePx={basePx}
                    />
                    <div
                      className="mt-px mb-0.5 text-[#2a2a2a]"
                      style={{ fontSize: `${basePx * 0.95}px` }}
                    >
                      {[ed.degree, ed.location].filter(Boolean).join(" · ")}
                    </div>
                    {ed.details && (
                      <div
                        className="text-[#1f1f1f]"
                        style={{ fontSize: `${basePx * 0.96}px` }}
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
              <SectionHeading
                title={
                  settings.sectionTitles.experience ??
                  DEFAULT_SECTION_TITLES.experience
                }
                icon={<Briefcase size={iconSize} color={accent} />}
                showIcon={showIcons}
                basePx={basePx}
              />
              <div className="flex flex-col gap-2.5">
                {doc.experience.map((exp) => (
                  <div key={exp.id}>
                    <EntryHeader
                      title={exp.company}
                      period={exp.period}
                      basePx={basePx}
                    />
                    <div
                      className="mt-px mb-1 text-[#2a2a2a]"
                      style={{ fontSize: `${basePx * 0.95}px` }}
                    >
                      {[exp.role, exp.location].filter(Boolean).join(" · ")}
                    </div>
                    <BulletList bullets={exp.bullets} basePx={basePx} />
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (key === "projects" && doc.projects.length > 0) {
          return (
            <section key={key} style={{ marginBottom: `${gapPx}px` }}>
              <SectionHeading
                title={
                  settings.sectionTitles.projects ?? DEFAULT_SECTION_TITLES.projects
                }
                icon={<Code2 size={iconSize} color={accent} />}
                showIcon={showIcons}
                basePx={basePx}
              />
              <div className="flex flex-col gap-1.5">
                {doc.projects.map((proj) => (
                  <div key={proj.id}>
                    <EntryHeader
                      title={proj.name}
                      url={proj.url}
                      period={proj.period}
                      basePx={basePx}
                    />
                    {proj.stack.length > 0 && (
                      <div
                        className="mt-px mb-1 text-[#222222]"
                        style={{ fontSize: `${basePx * 0.92}px` }}
                      >
                        <strong>Tech Stack:</strong> {proj.stack.join(", ")}
                      </div>
                    )}
                    <BulletList bullets={proj.bullets} basePx={basePx} />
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
              <SectionHeading
                title={settings.sectionTitles[key] ?? section.title}
                icon={<PlusCircle size={iconSize} color={accent} />}
                showIcon={showIcons}
                basePx={basePx}
              />
              <div className="flex flex-col gap-2">
                {section.items.map((item) => (
                  <div key={item.id}>
                    <EntryHeader
                      title={item.title}
                      url={item.url}
                      period={item.period}
                      basePx={basePx}
                    />
                    {item.subtitle && (
                      <div
                        className="mt-px text-[#2a2a2a]"
                        style={{ fontSize: `${basePx * 0.95}px` }}
                      >
                        {item.subtitle}
                      </div>
                    )}
                    {item.description && (
                      <div
                        className="mt-0.5 text-[#1f1f1f]"
                        style={{ fontSize: `${basePx * 0.95}px` }}
                      >
                        {item.description}
                      </div>
                    )}
                    <div className="mt-0.5">
                      <BulletList bullets={item.bullets} basePx={basePx} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        }

        return null;
      })}
    </>
  );
}
