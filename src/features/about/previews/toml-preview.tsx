"use client";

type TomlSection = {
  name: string;
  entries: { key: string; value: string }[];
};

function stripQuotes(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseSimpleToml(content: string): TomlSection[] {
  const sections: TomlSection[] = [];
  let current: TomlSection = { name: "root", entries: [] };

  for (const rawLine of content.split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const sectionMatch = line.match(/^\[([^\]]+)\]$/);
    if (sectionMatch) {
      if (current.entries.length > 0) sections.push(current);
      current = { name: sectionMatch[1].trim(), entries: [] };
      continue;
    }

    const eqIdx = line.indexOf("=");
    if (eqIdx > 0) {
      const key = stripQuotes(line.slice(0, eqIdx));
      const val = stripQuotes(line.slice(eqIdx + 1));
      current.entries.push({ key, value: val });
    }
  }

  if (current.entries.length > 0) sections.push(current);
  return sections;
}

export function TomlPreview({ content }: { content: string }) {
  const sections = parseSimpleToml(content);

  if (sections.length === 0) {
    return (
      <div className="border-border bg-bg text-fg-subtle rounded-xl border p-4 text-xs">
        No TOML key/value entries found.
      </div>
    );
  }

  return (
    <div className="space-y-4 text-xs">
      {sections.map((section) => (
        <div
          key={section.name}
          className="border-border bg-bg rounded-xl border p-4"
        >
          <div className="text-accent text-[11px]">[{section.name}]</div>
          <div className="mt-3 divide-y divide-border/60">
            {section.entries.map((entry) => (
              <div
                key={entry.key}
                className="flex items-start justify-between gap-3 py-2 first:pt-0 last:pb-0"
              >
                <span className="text-fg shrink-0">{entry.key}</span>
                <span className="text-fg-muted text-right break-words">
                  {entry.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
