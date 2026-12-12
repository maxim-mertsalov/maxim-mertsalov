import { codeToTokens, type BundledLanguage } from "shiki";

export type HighlightToken = {
  content: string;
  color?: string;
};

export type HighlightedLine = HighlightToken[];

const LANG_MAP: Record<string, BundledLanguage | "text"> = {
  rust: "rust",
  rs: "rust",
  toml: "toml",
  json: "json",
  ts: "typescript",
  typescript: "typescript",
  js: "javascript",
  md: "markdown",
  markdown: "markdown",
  bash: "bash",
  sh: "bash",
  c: "c",
  cpp: "cpp",
  java: "java",
  sql: "sql",
  yaml: "yaml",
  text: "text",
};

function highlightGitLog(code: string): HighlightedLine[] {
  return code.split("\n").map((line) => {
    if (line.startsWith("* commit ")) {
      const match = line.match(/^(\* commit )([a-f0-9]+)(.*)$/);
      if (match) {
        return [
          { content: match[1], color: "#f78166" },
          { content: match[2], color: "#d29922" },
          { content: match[3], color: "#3fb950" },
        ];
      }
    }
    if (line.startsWith("| Date:") || line.startsWith("| Role:")) {
      const colonIdx = line.indexOf(":");
      return [
        { content: "|", color: "#30363d" },
        { content: line.slice(1, colonIdx + 1), color: "#79c0ff" },
        { content: line.slice(colonIdx + 1), color: "#e6edf3" },
      ];
    }
    if (line.startsWith("|   stack:")) {
      return [
        { content: "|", color: "#30363d" },
        { content: "   stack:", color: "#a371f7" },
        { content: line.slice(10), color: "#8b949e" },
      ];
    }
    if (line.startsWith("|")) {
      return [
        { content: "|", color: "#30363d" },
        { content: line.slice(1), color: "#c9d1d9" },
      ];
    }
    return [{ content: line, color: "#c9d1d9" }];
  });
}

export async function highlightCodeLines(
  code: string,
  language: string
): Promise<HighlightedLine[]> {
  const normalized = language.trim().toLowerCase();
  if (normalized === "git-log") {
    return highlightGitLog(code);
  }

  const shikiLang = LANG_MAP[normalized];
  if (!shikiLang || shikiLang === "text") {
    return code.split("\n").map((line) => [{ content: line, color: "#e6edf3" }]);
  }

  try {
    const result = await codeToTokens(code, {
      lang: shikiLang,
      theme: "github-dark-default",
    });

    return result.tokens.map((line) =>
      line.length > 0
        ? line.map((token) => ({
            content: token.content,
            color: token.color,
          }))
        : [{ content: "" }]
    );
  } catch {
    return code.split("\n").map((line) => [{ content: line, color: "#e6edf3" }]);
  }
}
