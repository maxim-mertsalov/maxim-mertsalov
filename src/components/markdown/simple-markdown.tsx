import React from "react";
import {
  isBadgeUrl,
  parseHtmlImgTag,
  parseMarkdownBlocks,
  resolveLinkUrl,
  resolveMediaUrl,
} from "./parser";

function renderInline(
  text: string,
  repoFullName?: string | null
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex =
    /(<img\s+[^>]*\/?>|\[!\[[^\]]*\]\([^)]+\)\]\([^)]+\)|!\[[^\]]*\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/gi;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];

    if (/^<img\s/i.test(token)) {
      const parsed = parseHtmlImgTag(token);
      if (parsed) {
        const src = resolveMediaUrl(parsed.src, repoFullName);
        if (src) {
          const sized = Boolean(parsed.width || parsed.height);
          const badge = isBadgeUrl(src);
          nodes.push(
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={key++}
              src={src}
              alt={parsed.alt}
              loading="lazy"
              style={
                sized
                  ? {
                      width: parsed.width ? `${parsed.width}px` : undefined,
                      height: parsed.height ? `${parsed.height}px` : undefined,
                    }
                  : undefined
              }
              className={
                sized
                  ? "mr-1.5 inline-block shrink-0 object-contain align-middle"
                  : badge
                    ? "mr-1.5 inline-block h-5 w-auto align-middle"
                    : "border-border my-2 block max-h-[420px] max-w-full rounded-lg border"
              }
            />
          );
        }
      }
    } else if (token.startsWith("[![")) {
      const linkedImg = token.match(/^\[!\[([^\]]*)\]\(([^)]+)\)\]\(([^)]+)\)$/);
      if (linkedImg) {
        const [, alt, rawSrc, rawHref] = linkedImg;
        const src = resolveMediaUrl(rawSrc, repoFullName);
        const resolvedLink = resolveLinkUrl(rawHref, repoFullName);
        if (src && resolvedLink) {
          const badge = isBadgeUrl(src);
          nodes.push(
            <a
              key={key++}
              href={resolvedLink.href}
              target={resolvedLink.external ? "_blank" : undefined}
              rel={resolvedLink.external ? "noopener noreferrer" : undefined}
              className="mr-1.5 inline-block align-middle"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={alt}
                loading="lazy"
                className={
                  badge
                    ? "inline-block h-5 w-auto rounded-xs"
                    : "border-border my-2 max-h-[420px] max-w-full rounded-lg border"
                }
              />
            </a>
          );
        }
      }
    } else if (token.startsWith("![")) {
      const imgMatch = token.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      if (imgMatch) {
        const [, alt, rawSrc] = imgMatch;
        const src = resolveMediaUrl(rawSrc, repoFullName);
        if (src) {
          const badge = isBadgeUrl(src);
          nodes.push(
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={key++}
              src={src}
              alt={alt}
              loading="lazy"
              className={
                badge
                  ? "mr-1.5 inline-block h-5 w-auto align-middle"
                  : "border-border my-2 block max-h-[420px] max-w-full rounded-lg border"
              }
            />
          );
        }
      }
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key++}
          className="border-border bg-surface text-accent rounded border px-1.5 py-0.5 text-[0.9em]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={key++} className="text-fg font-semibold">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, rawHref] = linkMatch;
        const resolved = resolveLinkUrl(rawHref, repoFullName);
        if (resolved) {
          nodes.push(
            <a
              key={key++}
              href={resolved.href}
              target={resolved.external ? "_blank" : undefined}
              rel={resolved.external ? "noopener noreferrer" : undefined}
              className="text-blue hover:underline"
            >
              {label}
            </a>
          );
        } else {
          nodes.push(label);
        }
      } else {
        nodes.push(token);
      }
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export function SimpleMarkdown({
  content,
  repoFullName,
}: {
  content: string;
  repoFullName?: string | null;
}) {
  const blocks = parseMarkdownBlocks(content, repoFullName);

  return (
    <div className="space-y-4 text-xs leading-relaxed text-fg-muted sm:text-sm">
      {blocks.map((block, idx) => {
        if (block.type === "hr") {
          return <hr key={idx} className="border-border my-4" />;
        }

        if (block.type === "heading") {
          if (block.level === 1) {
            return (
              <h2
                key={idx}
                className="text-fg border-border flex flex-wrap items-center gap-1.5 border-b pb-2.5 pt-2 text-lg font-normal"
              >
                {renderInline(block.text, repoFullName)}
              </h2>
            );
          }
          if (block.level === 2) {
            return (
              <h3
                key={idx}
                className="text-fg flex flex-wrap items-center gap-1.5 pt-2 text-base font-normal"
              >
                <span className="text-accent">##</span>
                {renderInline(block.text, repoFullName)}
              </h3>
            );
          }
          return (
            <h4
              key={idx}
              className="text-fg flex flex-wrap items-center gap-1.5 pt-1 text-sm font-normal"
            >
              {renderInline(block.text, repoFullName)}
            </h4>
          );
        }

        if (block.type === "image") {
          const sized = Boolean(block.width || block.height);
          const badge = isBadgeUrl(block.src);
          return (
            <div key={idx}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={block.src}
                alt={block.alt}
                loading="lazy"
                style={
                  sized
                    ? {
                        width: block.width ? `${block.width}px` : undefined,
                        height: block.height ? `${block.height}px` : undefined,
                      }
                    : undefined
                }
                className={
                  sized
                    ? "max-w-full object-contain"
                    : badge
                      ? "h-6 w-auto"
                      : "border-border max-h-[460px] max-w-full rounded-lg border"
                }
              />
            </div>
          );
        }

        if (block.type === "table") {
          return (
            <div
              key={idx}
              className="border-border overflow-x-auto rounded-lg border"
            >
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-surface-raised/70 text-fg border-border border-b">
                  <tr>
                    {block.headers.map((header, hIdx) => (
                      <th
                        key={hIdx}
                        className="border-border/60 border-r px-3 py-2 font-normal last:border-r-0"
                      >
                        {renderInline(header, repoFullName)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {block.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-hover/40">
                      {block.headers.map((_, cIdx) => (
                        <td
                          key={cIdx}
                          className="border-border/60 border-r px-3 py-2 align-top last:border-r-0"
                        >
                          {renderInline(row[cIdx] ?? "", repoFullName)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type === "blockquote") {
          return (
            <blockquote
              key={idx}
              className="border-accent/60 bg-surface/60 text-fg-muted rounded-r-md border-l-2 px-4 py-2.5 text-xs"
            >
              {renderInline(block.text, repoFullName)}
            </blockquote>
          );
        }

        if (block.type === "code") {
          return (
            <div
              key={idx}
              className="border-border bg-bg overflow-x-auto rounded-lg border"
            >
              {block.lang && (
                <div className="border-border text-fg-subtle border-b px-3 py-1 text-[11px]">
                  {block.lang}
                </div>
              )}
              <pre className="text-fg overflow-x-auto p-3.5 text-xs leading-relaxed">
                <code>{block.content}</code>
              </pre>
            </div>
          );
        }

        if (block.type === "list") {
          return (
            <ul key={idx} className="space-y-1.5 pl-1">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex gap-2">
                  <span className="text-accent select-none">-</span>
                  <span>{renderInline(item, repoFullName)}</span>
                </li>
              ))}
            </ul>
          );
        }

        return <p key={idx}>{renderInline(block.text, repoFullName)}</p>;
      })}
    </div>
  );
}
