import {
  Document,
  Font,
  Image,
  Link,
  Page,
  Text,
  View,
} from "@react-pdf/renderer";
import type { ResumeDocument } from "@/db/schema";
import {
  DEFAULT_SECTION_TITLES,
  normalizeResumeDocument,
} from "./defaults";
import { PdfIcon } from "./pdf-icons";
import { PdfRichBlocks, PdfRichInline } from "./pdf-rich-text";
import {
  cleanDisplayUrl,
  createPdfStyles,
  isSafePublicAvatarUrl,
  resolvePdfFonts,
  safePdfHref,
} from "./pdf-styles";
import { stripBulletPrefix } from "./rich-text";
import { resolveSectionIconId } from "./section-icons";

Font.registerHyphenationCallback((word) => [word]);

export function ResumePdfDocument({ data }: { data: ResumeDocument }) {
  const doc = normalizeResumeDocument(data);
  const { basics, settings } = doc;
  const accent = settings.accentColor;
  const baseSize = settings.fontSize;
  const hidden = new Set(settings.hiddenSections);
  const styles = createPdfStyles(settings);
  const fonts = resolvePdfFonts(settings.fontFamily);

  const renderSectionHeader = (sectionKey: string, title: string) => {
    const iconId = resolveSectionIconId(sectionKey, settings.sectionIcons);
    return (
      <View style={styles.sectionHeader} minPresenceAhead={40}>
        {settings.showSectionIcons && iconId !== "none" && (
          <PdfIcon name={iconId} color={accent} size={baseSize * 1.05} />
        )}
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
    );
  };

  const renderRichBlocks = (text: string) => (
    <PdfRichBlocks
      text={text}
      fonts={fonts}
      paragraphStyle={styles.summaryText}
      bulletRowStyle={styles.bulletRow}
      bulletDotStyle={styles.bulletDot}
      bulletTextStyle={styles.bulletText}
    />
  );

  const showAvatarImg =
    settings.showAvatar && isSafePublicAvatarUrl(basics.avatarUrl);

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
              {basics.website && safePdfHref(basics.website) ? (
                <View style={styles.contactItem}>
                  <PdfIcon name="globe" color={accent} size={baseSize * 0.95} />
                  <Link src={safePdfHref(basics.website)} style={styles.link}>
                    {basics.websiteLabel?.trim() || cleanDisplayUrl(basics.website)}
                  </Link>
                </View>
              ) : null}

              {basics.github && safePdfHref(basics.github) ? (
                <View style={styles.contactItem}>
                  <PdfIcon name="github" color={accent} size={baseSize * 0.95} />
                  <Link src={safePdfHref(basics.github)} style={styles.link}>
                    {basics.githubLabel?.trim() || cleanDisplayUrl(basics.github)}
                  </Link>
                </View>
              ) : null}

              {basics.linkedin && safePdfHref(basics.linkedin) ? (
                <View style={styles.contactItem}>
                  <PdfIcon
                    name="linkedin"
                    color={accent}
                    size={baseSize * 0.95}
                  />
                  <Link src={safePdfHref(basics.linkedin)} style={styles.link}>
                    {basics.linkedinLabel?.trim() || cleanDisplayUrl(basics.linkedin)}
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
                  key,
                  settings.sectionTitles.summary ?? DEFAULT_SECTION_TITLES.summary
                )}
                {renderRichBlocks(basics.summary)}
              </View>
            );
          }

          if (key === "languages" && doc.languages.length > 0) {
            return (
              <View key={key} style={styles.section}>
                {renderSectionHeader(
                  key,
                  settings.sectionTitles.languages ??
                    DEFAULT_SECTION_TITLES.languages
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
                  key,
                  settings.sectionTitles.skills ?? DEFAULT_SECTION_TITLES.skills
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
                  key,
                  settings.sectionTitles.education ??
                    DEFAULT_SECTION_TITLES.education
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
                    {ed.details.trim() ? renderRichBlocks(ed.details) : null}
                  </View>
                ))}
              </View>
            );
          }

          if (key === "experience" && doc.experience.length > 0) {
            return (
              <View key={key} style={styles.section}>
                {renderSectionHeader(
                  key,
                  settings.sectionTitles.experience ??
                    DEFAULT_SECTION_TITLES.experience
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
                    {exp.bullets
                      .map((b) => stripBulletPrefix(b))
                      .filter(Boolean)
                      .map((bullet, bIdx) => (
                        <View key={bIdx} style={styles.bulletRow}>
                          <Text style={styles.bulletDot}>•</Text>
                          <Text style={styles.bulletText}>
                            <PdfRichInline text={bullet} fonts={fonts} />
                          </Text>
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
                  key,
                  settings.sectionTitles.projects ??
                    DEFAULT_SECTION_TITLES.projects
                )}
                {doc.projects.map((proj, idx) => {
                  const href = proj.url ? safePdfHref(proj.url) : "";
                  return (
                    <View
                      key={proj.id}
                      wrap={false}
                      style={[
                        styles.entryBlock,
                        idx === doc.projects.length - 1 ? { marginBottom: 0 } : {},
                      ]}
                    >
                      <View style={styles.entryHeader}>
                        {href ? (
                          <Link src={href} style={styles.entryTitleLink}>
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
                      {proj.bullets
                        .map((b) => stripBulletPrefix(b))
                        .filter(Boolean)
                        .map((bullet, bIdx) => (
                          <View key={bIdx} style={styles.bulletRow}>
                            <Text style={styles.bulletDot}>•</Text>
                            <Text style={styles.bulletText}>
                              <PdfRichInline text={bullet} fonts={fonts} />
                            </Text>
                          </View>
                        ))}
                    </View>
                  );
                })}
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
                  key,
                  settings.sectionTitles[key] ?? section.title
                )}
                {section.items.map((item, idx) => {
                  const href = item.url ? safePdfHref(item.url) : "";
                  return (
                    <View
                      key={item.id}
                      wrap={false}
                      style={[
                        styles.entryBlock,
                        idx === section.items.length - 1 ? { marginBottom: 0 } : {},
                      ]}
                    >
                      <View style={styles.entryHeader}>
                        {href ? (
                          <Link src={href} style={styles.entryTitleLink}>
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
                      {item.description?.trim()
                        ? renderRichBlocks(item.description)
                        : null}
                      {item.bullets
                        .map((b) => stripBulletPrefix(b))
                        .filter(Boolean)
                        .map((bullet, bIdx) => (
                          <View key={bIdx} style={styles.bulletRow}>
                            <Text style={styles.bulletDot}>•</Text>
                            <Text style={styles.bulletText}>
                              <PdfRichInline text={bullet} fonts={fonts} />
                            </Text>
                          </View>
                        ))}
                    </View>
                  );
                })}
              </View>
            );
          }

          return null;
        })}
      </Page>
    </Document>
  );
}
