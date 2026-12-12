import {
  Document,
  Font,
  Image,
  Link,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import type { ResumeDocument, ResumeFontFamily } from "@/db/schema";
import {
  DEFAULT_SECTION_TITLES,
  normalizeResumeDocument,
} from "./defaults";
import { PdfIcon, type PdfIconName } from "./pdf-icons";

// Prevent awkward mid-word hyphenation of technical terms like "Actix-Web" or "Docker"
Font.registerHyphenationCallback((word) => [word]);

function resolveFonts(family: ResumeFontFamily) {
  switch (family) {
    case "serif":
      return { regular: "Times-Roman", bold: "Times-Bold" };
    case "mono":
      return { regular: "Courier", bold: "Courier-Bold" };
    default:
      return { regular: "Helvetica", bold: "Helvetica-Bold" };
  }
}

function cleanDisplayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");
}

function safeHref(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function ResumePdfDocument({ data }: { data: ResumeDocument }) {
  const doc = normalizeResumeDocument(data);
  const { basics, settings } = doc;
  const fonts = resolveFonts(settings.fontFamily);
  const accent = settings.accentColor;
  const baseSize = settings.fontSize;
  const hidden = new Set(settings.hiddenSections);

  const styles = StyleSheet.create({
    page: {
      paddingVertical: Math.round(settings.pageMargin * 0.85),
      paddingHorizontal: settings.pageMargin,
      fontFamily: fonts.regular,
      fontSize: baseSize,
      lineHeight: settings.lineHeight,
      color: "#1a1a1a",
      backgroundColor: "#ffffff",
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginBottom: settings.sectionGap + 2,
    },
    avatar: {
      width: 62,
      height: 62,
      objectFit: "cover",
      borderRadius:
        settings.avatarShape === "circle"
          ? 31
          : settings.avatarShape === "rounded"
            ? 5
            : 0,
    },
    headerInfo: {
      flex: 1,
    },
    name: {
      fontFamily: fonts.bold,
      fontSize: baseSize * 2.15,
      lineHeight: 1.15,
      color: "#111111",
      marginBottom: 2,
    },
    headline: {
      fontSize: baseSize * 1.08,
      color: "#333333",
      marginBottom: 6,
    },
    contactRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 10,
      marginBottom: 2.5,
    },
    contactItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    link: {
      color: "#1a1a1a",
      textDecoration: "underline",
    },
    plainContact: {
      color: "#1a1a1a",
    },
    section: {
      marginBottom: settings.sectionGap,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      marginBottom: 4.5,
    },
    sectionTitle: {
      fontFamily: fonts.bold,
      fontSize: baseSize * 1.12,
      color: "#111111",
    },
    gridRow: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
    langCell: {
      width: `${100 / settings.languagesColumns}%`,
      paddingRight: 8,
      marginBottom: 2,
    },
    langText: {
      fontFamily: fonts.bold,
      fontSize: baseSize * 0.96,
      color: "#111111",
    },
    skillCell: {
      width: `${100 / settings.skillsColumns}%`,
      paddingRight: 10,
      marginBottom: 4,
    },
    skillTitle: {
      fontFamily: fonts.bold,
      fontSize: baseSize * 0.95,
      color: "#111111",
      marginBottom: 2,
    },
    skillItems: {
      fontSize: baseSize * 0.9,
      color: "#2a2a2a",
      lineHeight: 1.32,
    },
    entryBlock: {
      marginBottom: 4.5,
    },
    entryHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "baseline",
      gap: 8,
    },
    entryTitle: {
      fontFamily: fonts.bold,
      fontSize: baseSize * 1.0,
      color: "#111111",
    },
    entryTitleLink: {
      fontFamily: fonts.bold,
      fontSize: baseSize * 1.0,
      color: "#111111",
      textDecoration: "underline",
    },
    entryPeriod: {
      fontSize: baseSize * 0.92,
      color: "#333333",
      flexShrink: 0,
    },
    entrySub: {
      fontSize: baseSize * 0.95,
      color: "#2a2a2a",
      marginTop: 1,
      marginBottom: 2.5,
    },
    stackLine: {
      fontSize: baseSize * 0.92,
      color: "#222222",
      marginTop: 1,
      marginBottom: 3,
    },
    boldLabel: {
      fontFamily: fonts.bold,
    },
    bulletRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginBottom: 2,
      paddingLeft: 6,
    },
    bulletDot: {
      width: 9,
      fontSize: baseSize,
      color: "#222222",
    },
    bulletText: {
      flex: 1,
      fontSize: baseSize * 0.95,
      color: "#1f1f1f",
    },
    summaryText: {
      fontSize: baseSize * 0.96,
      color: "#1f1f1f",
    },
  });

  const renderSectionHeader = (title: string, icon: PdfIconName) => (
    <View style={styles.sectionHeader} minPresenceAhead={40}>
      {settings.showSectionIcons && (
        <PdfIcon name={icon} color={accent} size={baseSize * 1.05} />
      )}
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );

  const showAvatarImg =
    settings.showAvatar &&
    Boolean(basics.avatarUrl?.trim()) &&
    /^https?:\/\//i.test(basics.avatarUrl!.trim());

  return (
    <Document
      title={`${basics.name} — Resume`}
      author={basics.name}
      subject={basics.headline}
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.headerRow}>
          {showAvatarImg && (
            // eslint-disable-next-line jsx-a11y/alt-text
            <Image src={basics.avatarUrl!.trim()} style={styles.avatar} />
          )}

          <View style={styles.headerInfo}>
            <Text style={styles.name}>{basics.name}</Text>
            {basics.headline ? (
              <Text style={styles.headline}>{basics.headline}</Text>
            ) : null}

            <View style={styles.contactRow}>
              {basics.email ? (
                <View style={styles.contactItem}>
                  <PdfIcon name="mail" color={accent} size={baseSize * 0.95} />
                  <Link src={`mailto:${basics.email}`} style={styles.link}>
                    {basics.email}
                  </Link>
                </View>
              ) : null}

              {basics.phone ? (
                <View style={styles.contactItem}>
                  <PdfIcon name="phone" color={accent} size={baseSize * 0.95} />
                  <Link
                    src={`tel:${basics.phone.replace(/\s+/g, "")}`}
                    style={styles.link}
                  >
                    {basics.phone}
                  </Link>
                </View>
              ) : null}

              {basics.location ? (
                <View style={styles.contactItem}>
                  <PdfIcon name="pin" color={accent} size={baseSize * 0.95} />
                  <Text style={styles.plainContact}>{basics.location}</Text>
                </View>
              ) : null}
            </View>

            <View style={styles.contactRow}>
              {basics.website ? (
                <View style={styles.contactItem}>
                  <PdfIcon name="globe" color={accent} size={baseSize * 0.95} />
                  <Link src={safeHref(basics.website)} style={styles.link}>
                    Website / Portfolio
                  </Link>
                </View>
              ) : null}

              {basics.github ? (
                <View style={styles.contactItem}>
                  <PdfIcon name="github" color={accent} size={baseSize * 0.95} />
                  <Link src={safeHref(basics.github)} style={styles.link}>
                    {cleanDisplayUrl(basics.github)}
                  </Link>
                </View>
              ) : null}

              {basics.linkedin ? (
                <View style={styles.contactItem}>
                  <PdfIcon
                    name="linkedin"
                    color={accent}
                    size={baseSize * 0.95}
                  />
                  <Link src={safeHref(basics.linkedin)} style={styles.link}>
                    {cleanDisplayUrl(basics.linkedin)}
                  </Link>
                </View>
              ) : null}
            </View>
          </View>
        </View>

        {settings.sectionOrder.map((key) => {
          if (hidden.has(key)) return null;

          if (key === "summary" && basics.summary.trim()) {
            return (
              <View key={key} style={styles.section}>
                {renderSectionHeader(
                  settings.sectionTitles.summary ?? DEFAULT_SECTION_TITLES.summary,
                  "summary"
                )}
                <Text style={styles.summaryText}>{basics.summary.trim()}</Text>
              </View>
            );
          }

          if (key === "languages" && doc.languages.length > 0) {
            return (
              <View key={key} style={styles.section}>
                {renderSectionHeader(
                  settings.sectionTitles.languages ??
                    DEFAULT_SECTION_TITLES.languages,
                  "languages"
                )}
                <View style={styles.gridRow}>
                  {doc.languages.map((lang, idx) => (
                    <View key={`${lang.name}-${idx}`} style={styles.langCell}>
                      <Text style={styles.langText}>
                        {lang.name}
                        {lang.level ? ` (${lang.level})` : ""}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            );
          }

          if (key === "skills" && doc.skills.length > 0) {
            return (
              <View key={key} style={styles.section}>
                {renderSectionHeader(
                  settings.sectionTitles.skills ?? DEFAULT_SECTION_TITLES.skills,
                  "skills"
                )}
                <View style={styles.gridRow}>
                  {doc.skills.map((cat) => (
                    <View key={cat.id} style={styles.skillCell}>
                      <Text style={styles.skillTitle}>{cat.title}</Text>
                      <Text style={styles.skillItems}>
                        {cat.items.join(", ")}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            );
          }

          if (key === "education" && doc.education.length > 0) {
            return (
              <View key={key} style={styles.section}>
                {renderSectionHeader(
                  settings.sectionTitles.education ??
                    DEFAULT_SECTION_TITLES.education,
                  "education"
                )}
                {doc.education.map((ed, idx) => (
                  <View
                    key={ed.id}
                    wrap={false}
                    style={[
                      styles.entryBlock,
                      idx === doc.education.length - 1 ? { marginBottom: 0 } : {},
                    ]}
                  >
                    <View style={styles.entryHeader}>
                      <Text style={styles.entryTitle}>{ed.institution}</Text>
                      <Text style={styles.entryPeriod}>{ed.period}</Text>
                    </View>
                    <Text style={styles.entrySub}>
                      {[ed.degree, ed.location].filter(Boolean).join(" · ")}
                    </Text>
                    {ed.details ? (
                      <Text style={styles.summaryText}>{ed.details}</Text>
                    ) : null}
                  </View>
                ))}
              </View>
            );
          }

          if (key === "experience" && doc.experience.length > 0) {
            return (
              <View key={key} style={styles.section}>
                {renderSectionHeader(
                  settings.sectionTitles.experience ??
                    DEFAULT_SECTION_TITLES.experience,
                  "experience"
                )}
                {doc.experience.map((exp, idx) => (
                  <View
                    key={exp.id}
                    wrap={false}
                    style={[
                      styles.entryBlock,
                      idx === doc.experience.length - 1 ? { marginBottom: 0 } : {},
                    ]}
                  >
                    <View style={styles.entryHeader}>
                      <Text style={styles.entryTitle}>{exp.company}</Text>
                      <Text style={styles.entryPeriod}>{exp.period}</Text>
                    </View>
                    <Text style={styles.entrySub}>
                      {[exp.role, exp.location].filter(Boolean).join(" · ")}
                    </Text>
                    {exp.bullets.map((bullet, bIdx) => (
                      <View key={bIdx} style={styles.bulletRow}>
                        <Text style={styles.bulletDot}>•</Text>
                        <Text style={styles.bulletText}>{bullet}</Text>
                      </View>
                    ))}
                  </View>
                ))}
              </View>
            );
          }

          if (key === "projects" && doc.projects.length > 0) {
            return (
              <View key={key} style={styles.section}>
                {renderSectionHeader(
                  settings.sectionTitles.projects ??
                    DEFAULT_SECTION_TITLES.projects,
                  "projects"
                )}
                {doc.projects.map((proj, idx) => (
                  <View
                    key={proj.id}
                    wrap={false}
                    style={[
                      styles.entryBlock,
                      idx === doc.projects.length - 1 ? { marginBottom: 0 } : {},
                    ]}
                  >
                    <View style={styles.entryHeader}>
                      {proj.url ? (
                        <Link
                          src={safeHref(proj.url)}
                          style={styles.entryTitleLink}
                        >
                          {proj.name}
                        </Link>
                      ) : (
                        <Text style={styles.entryTitle}>{proj.name}</Text>
                      )}
                      <Text style={styles.entryPeriod}>{proj.period}</Text>
                    </View>
                    {proj.stack.length > 0 ? (
                      <Text style={styles.stackLine}>
                        <Text style={styles.boldLabel}>Tech Stack: </Text>
                        {proj.stack.join(", ")}
                      </Text>
                    ) : null}
                    {proj.bullets.map((bullet, bIdx) => (
                      <View key={bIdx} style={styles.bulletRow}>
                        <Text style={styles.bulletDot}>•</Text>
                        <Text style={styles.bulletText}>{bullet}</Text>
                      </View>
                    ))}
                  </View>
                ))}
              </View>
            );
          }

          if (key.startsWith("custom:")) {
            const id = key.slice("custom:".length);
            const section = doc.customSections.find((s) => s.id === id);
            if (!section || section.items.length === 0) return null;

            return (
              <View key={key} style={styles.section}>
                {renderSectionHeader(
                  settings.sectionTitles[key] ?? section.title,
                  "custom"
                )}
                {section.items.map((item, idx) => (
                  <View
                    key={item.id}
                    wrap={false}
                    style={[
                      styles.entryBlock,
                      idx === section.items.length - 1 ? { marginBottom: 0 } : {},
                    ]}
                  >
                    <View style={styles.entryHeader}>
                      {item.url ? (
                        <Link
                          src={safeHref(item.url)}
                          style={styles.entryTitleLink}
                        >
                          {item.title}
                        </Link>
                      ) : (
                        <Text style={styles.entryTitle}>{item.title}</Text>
                      )}
                      {item.period ? (
                        <Text style={styles.entryPeriod}>{item.period}</Text>
                      ) : null}
                    </View>
                    {item.subtitle ? (
                      <Text style={styles.entrySub}>{item.subtitle}</Text>
                    ) : null}
                    {item.description ? (
                      <Text style={styles.summaryText}>{item.description}</Text>
                    ) : null}
                    {item.bullets.map((bullet, bIdx) => (
                      <View key={bIdx} style={styles.bulletRow}>
                        <Text style={styles.bulletDot}>•</Text>
                        <Text style={styles.bulletText}>{bullet}</Text>
                      </View>
                    ))}
                  </View>
                ))}
              </View>
            );
          }

          return null;
        })}
      </Page>
    </Document>
  );
}
