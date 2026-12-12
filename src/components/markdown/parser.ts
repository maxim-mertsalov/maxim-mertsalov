export type MarkdownBlock =
  | { type: "heading"; level: number; text: string }
  | { type: "code"; lang: string; content: string }
  | { type: "list"; items: string[] }
  | { type: "blockquote"; text: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "image"; alt: string; src: string; width?: number; height?: number }
  | { type: "hr" }
  | { type: "paragraph"; text: string };

export type ParsedImg = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
};

function parseDimension(
  tag: string,
  attr: "width" | "height"
): number | undefined {
  const match = tag.match(new RegExp(`${attr}=["']?(\\d+)(?:px)?["']?`, "i"));
  if (!match) return undefined;
  const val = Number(match[1]);
  if (!Number.isFinite(val) || val < 8 || val > 1200) return undefined;
  return val;
}

export function parseHtmlImgTag(tag: string): ParsedImg | null {
  const srcMatch = tag.match(/src=["']([^"']+)["']/i);
  if (!srcMatch) return null;
  const altMatch = tag.match(/alt=["']([^"']*)["']/i);
  return {
    src: srcMatch[1],
    alt: altMatch?.[1] ?? "",
    width: parseDimension(tag, "width"),
    height: parseDimension(tag, "height"),
  };
}

export function resolveMediaUrl(
  rawUrl: string,
  repoFullName?: string | null
): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  if (trimmed.startsWith("/") && !repoFullName) {
    return trimmed;
  }
  if (repoFullName && !trimmed.includes("..") && !trimmed.includes(":")) {
    const clean = trimmed.replace(/^\.\//, "").replace(/^\/+/, "");
    return `https://raw.githubusercontent.com/${repoFullName}/HEAD/${clean}`;
  }
  return null;
}

export function resolveLinkUrl(
  rawUrl: string,
  repoFullName?: string | null
): { href: string; external: boolean } | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return { href: trimmed, external: true };
  }
  if (trimmed.startsWith("#")) {
    return { href: trimmed, external: false };
  }
  if (trimmed.startsWith("mailto:")) {
    return { href: trimmed, external: false };
  }
  if (trimmed.includes(":")) {
    return null;
  }
  if (repoFullName && !trimmed.includes("..")) {
    const clean = trimmed.replace(/^\.\//, "").replace(/^\/+/, "");
    return {
      href: `https://github.com/${repoFullName}/blob/HEAD/${clean}`,
      external: true,
    };
  }
  if (trimmed.startsWith("/")) {
    return { href: trimmed, external: false };
  }
  return null;
}

export function isBadgeUrl(src: string): boolean {
  return (
    src.includes("shields.io") ||
    src.includes("badgen.net") ||
    src.includes("skillicons.dev") ||
    src.includes("simpleicons.org") ||
    src.includes("devicons/devicon")
  );
}

function parseTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|")) return false;
  const cells = parseTableRow(trimmed);
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}

function isStandaloneHtmlImgLine(trimmed: string): boolean {
  const stripped = trimmed
    .replace(/^<(?:p|div)[^>]*>/i, "")
    .replace(/<\/(?:p|div)>$/i, "")
    .trim();
  return /^<img\s+[^>]*\/?>$/i.test(stripped);
}

function isPureHtmlWrapper(trimmed: string): boolean {
  return trimmed.startsWith("<") && trimmed.endsWith(">") && !/<img\s/i.test(trimmed);
}

export function parseMarkdownBlocks(
  markdown: string,
  repoFullName?: string | null
): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (/^([-*_])\1{2,}$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: "heading",
        level: headingMatch[1].length,
        text: headingMatch[2],
      });
      i++;
      continue;
    }

    if (isStandaloneHtmlImgLine(trimmed)) {
      const parsed = parseHtmlImgTag(trimmed);
      if (parsed) {
        const src = resolveMediaUrl(parsed.src, repoFullName);
        if (src) {
          blocks.push({
            type: "image",
            alt: parsed.alt,
            src,
            width: parsed.width,
            height: parsed.height,
          });
        }
      }
      i++;
      continue;
    }

    if (isPureHtmlWrapper(trimmed)) {
      i++;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({ type: "code", lang, content: codeLines.join("\n") });
      continue;
    }

    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = parseTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (
        i < lines.length &&
        lines[i].trim() !== "" &&
        lines[i].trim().includes("|")
      ) {
        rows.push(parseTableRow(lines[i]));
        i++;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push({ type: "blockquote", text: quoteLines.join(" ") });
      continue;
    }

    if (/^([-*+]|\d+\.)\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^([-*+]|\d+\.)\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^([-*+]|\d+\.)\s+/, ""));
        i++;
      }
      blocks.push({ type: "list", items });
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith(">") &&
      !/^([-*+]|\d+\.)\s+/.test(lines[i].trim()) &&
      !isStandaloneHtmlImgLine(lines[i].trim()) &&
      !isPureHtmlWrapper(lines[i].trim()) &&
      !(
        lines[i].trim().includes("|") &&
        i + 1 < lines.length &&
        isTableSeparator(lines[i + 1])
      )
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: "paragraph", text: paraLines.join(" ") });
    }
  }

  return blocks;
}
