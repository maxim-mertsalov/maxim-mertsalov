import { StyleSheet } from "@react-pdf/renderer";
import type { ResumeFontFamily } from "@/db/schema";
import type { NormalizedResumeSettings } from "./defaults";

export interface PdfFontSet {
  regular: string;
  bold: string;
  italic: string;
  boldItalic: string;
}

export function resolvePdfFonts(family: ResumeFontFamily): PdfFontSet {
  switch (family) {
    case "serif":
      return {
        regular: "Times-Roman",
        bold: "Times-Bold",
        italic: "Times-Italic",
        boldItalic: "Times-BoldItalic",
      };
    case "mono":
      return {
        regular: "Courier",
        bold: "Courier-Bold",
        italic: "Courier-Oblique",
        boldItalic: "Courier-BoldOblique",
      };
    default:
      return {
        regular: "Helvetica",
        bold: "Helvetica-Bold",
        italic: "Helvetica-Oblique",
        boldItalic: "Helvetica-BoldOblique",
      };
  }
}

export function cleanDisplayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");
}

export function safePdfHref(url: string): string {
  const trimmed = url.trim();
  if (!trimmed || /^(javascript|data|vbscript):/i.test(trimmed)) return "";
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/**
 * Prevents server-side PDF renderer from fetching localhost or private network URLs.
 */
export function isSafePublicAvatarUrl(raw: string | undefined): boolean {
  const trimmed = raw?.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host.endsWith(".local") ||
      host === "0.0.0.0" ||
      host === "::1" ||
      host === "[::1]" ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function createPdfStyles(settings: NormalizedResumeSettings) {
  const fonts = resolvePdfFonts(settings.fontFamily);
  const baseSize = settings.fontSize;

  return StyleSheet.create({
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
    headerInfo: { flex: 1 },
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
    plainContact: { color: "#1a1a1a" },
    section: { marginBottom: settings.sectionGap },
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
    entryBlock: { marginBottom: 4.5 },
    entryHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "baseline",
      gap: 8,
    },
    entryTitle: {
      fontFamily: fonts.bold,
      fontSize: baseSize,
      color: "#111111",
    },
    entryTitleLink: {
      fontFamily: fonts.bold,
      fontSize: baseSize,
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
    boldLabel: { fontFamily: fonts.bold },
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
}
