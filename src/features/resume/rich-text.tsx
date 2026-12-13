import { Fragment } from "react";

export interface InlineRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  strike?: boolean;
}

export type RichBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

const BULLET_PREFIX_RE = /^\s*(?:[-*•])\s+/;

export function stripBulletPrefix(line: string): string {
  return line.replace(BULLET_PREFIX_RE, "").trim();
}

const INLINE_TOKEN_RE =
  /(\*\*\*(?!\s)(?:(?!\*\*\*)[^\n])+?(?<!\s)\*\*\*|\*\*(?!\s)(?:(?!\*\*)[^\n])+?(?<!\s)\*\*|~~(?!\s)(?:(?!~~)[^\n])+?(?<!\s)~~|\*(?!\s)[^*\n]+?(?<!\s)\*|(?<![\w])_(?!\s)[^_\n]+?(?<!\s)_(?![\w]))/g;

function parseRunsWithStyle(
  text: string,
  inherited: { bold?: boolean; italic?: boolean; strike?: boolean }
): InlineRun[] {
  const runs: InlineRun[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(INLINE_TOKEN_RE)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      runs.push({ text: text.slice(lastIndex, index), ...inherited });
    }

    const token = match[0];
    if (token.startsWith("***") && token.endsWith("***")) {
      runs.push(
        ...parseRunsWithStyle(token.slice(3, -3), {
          ...inherited,
          bold: true,
          italic: true,
        })
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      runs.push(
        ...parseRunsWithStyle(token.slice(2, -2), { ...inherited, bold: true })
      );
    } else if (token.startsWith("~~") && token.endsWith("~~")) {
      runs.push(
        ...parseRunsWithStyle(token.slice(2, -2), { ...inherited, strike: true })
      );
    } else if (
      (token.startsWith("*") && token.endsWith("*")) ||
      (token.startsWith("_") && token.endsWith("_"))
    ) {
      runs.push(
        ...parseRunsWithStyle(token.slice(1, -1), { ...inherited, italic: true })
      );
    } else {
      runs.push({ text: token, ...inherited });
    }

    lastIndex = index + token.length;
  }

  if (lastIndex < text.length) {
    runs.push({ text: text.slice(lastIndex), ...inherited });
  }

  return runs;
}

export function parseInlineRuns(text: string): InlineRun[] {
  if (!text) return [];
  return parseRunsWithStyle(text, {});
}

export function parseRichBlocks(text: string): RichBlock[] {
  const blocks: RichBlock[] = [];
  let currentList: string[] | null = null;

  for (const rawLine of text.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      currentList = null;
      continue;
    }

    if (BULLET_PREFIX_RE.test(rawLine)) {
      const item = stripBulletPrefix(rawLine);
      if (!item) continue;
      if (!currentList) {
        currentList = [];
        blocks.push({ type: "list", items: currentList });
      }
      currentList.push(item);
    } else {
      currentList = null;
      blocks.push({ type: "paragraph", text: trimmed });
    }
  }

  return blocks;
}

export function HtmlRichInline({ text }: { text: string }) {
  const runs = parseInlineRuns(text);
  return (
    <>
      {runs.map((run, idx) => {
        let node: React.ReactNode = run.text;
        if (run.strike) node = <s>{node}</s>;
        if (run.italic) node = <em>{node}</em>;
        if (run.bold) node = <strong>{node}</strong>;
        return <Fragment key={idx}>{node}</Fragment>;
      })}
    </>
  );
}

export function HtmlRichBlocks({
  text,
  basePx,
  fontScale = 0.96,
}: {
  text: string;
  basePx: number;
  fontScale?: number;
}) {
  const blocks = parseRichBlocks(text);
  if (blocks.length === 0) return null;

  return (
    <div className="space-y-1 text-[#1f1f1f]" style={{ fontSize: `${basePx * fontScale}px` }}>
      {blocks.map((block, idx) =>
        block.type === "paragraph" ? (
          <p key={idx} className="m-0">
            <HtmlRichInline text={block.text} />
          </p>
        ) : (
          <ul key={idx} className="m-0 list-disc pl-[18px]">
            {block.items.map((item, iIdx) => (
              <li key={iIdx} className="mb-[2px]">
                <HtmlRichInline text={item} />
              </li>
            ))}
          </ul>
        )
      )}
    </div>
  );
}
