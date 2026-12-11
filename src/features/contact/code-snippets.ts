export type SnippetLang = "curl" | "rust" | "ts" | "java";

export type TokenTone =
  | "kw"
  | "fn"
  | "str"
  | "key"
  | "comment"
  | "plain";

export type CodeToken = {
  text: string;
  tone?: TokenTone;
};

export type CodeLine = CodeToken[];

export type ContactPayloadPreview = {
  name: string;
  email: string;
  body: string;
  date: string;
  endpoint: string;
};

export const SNIPPET_TABS: { id: SnippetLang; label: string; filename: string }[] = [
  { id: "curl", label: "curl", filename: "send.sh" },
  { id: "rust", label: "Rust", filename: "send.rs" },
  { id: "ts", label: "TS", filename: "send.ts" },
  { id: "java", label: "Java", filename: "Send.java" },
];

function escJson(value: string): string {
  return JSON.stringify(value);
}

function escShellSingle(value: string): string {
  return value.replace(/'/g, "'\\''");
}

function t(text: string, tone: TokenTone = "plain"): CodeToken {
  return { text, tone };
}

function buildCurlLines(p: ContactPayloadPreview): CodeLine[] {
  const jsonObj = {
    name: p.name,
    email: p.email,
    body: p.body,
    date: p.date,
  };
  const bodyLines = JSON.stringify(jsonObj, null, 2).split("\n");

  const lines: CodeLine[] = [
    [
      t("curl", "fn"),
      t(" -X "),
      t("POST", "kw"),
      t(" "),
      t(`"${p.endpoint}"`, "str"),
      t(" \\"),
    ],
    [
      t("  -H "),
      t('"Content-Type: application/json"', "str"),
      t(" \\"),
    ],
    [t("  -d "), t("'{", "str")],
  ];

  for (let i = 1; i < bodyLines.length - 1; i++) {
    const raw = escShellSingle(bodyLines[i]);
    const match = raw.match(/^(\s*)"([^"]+)":\s*(.+)$/);
    if (match) {
      lines.push([
        t(`  ${match[1]}`),
        t(`"${match[2]}"`, "key"),
        t(": "),
        t(match[3], "str"),
      ]);
    } else {
      lines.push([t(`  ${raw}`, "str")]);
    }
  }

  lines.push([t("  }'", "str")]);
  return lines;
}

function buildRustLines(p: ContactPayloadPreview): CodeLine[] {
  return [
    [t("use", "kw"), t(" serde_json::"), t("json", "fn"), t(";")],
    [],
    [t("let", "kw"), t(" payload = "), t("json!", "fn"), t("({")],
    [t("    "), t('"name"', "key"), t(": "), t(escJson(p.name), "str"), t(",")],
    [t("    "), t('"email"', "key"), t(": "), t(escJson(p.email), "str"), t(",")],
    [t("    "), t('"body"', "key"), t(": "), t(escJson(p.body), "str"), t(",")],
    [t("    "), t('"date"', "key"), t(": "), t(escJson(p.date), "str")],
    [t("});")],
    [],
    [
      t("let", "kw"),
      t(" res = reqwest::"),
      t("Client::new", "fn"),
      t("()"),
    ],
    [t("    ."), t("post", "fn"), t("("), t(escJson(p.endpoint), "str"), t(")")],
    [t("    ."), t("json", "fn"), t("(&payload)")],
    [t("    ."), t("send", "fn"), t("()."), t("await", "kw"), t("?;")],
  ];
}

function buildTsLines(p: ContactPayloadPreview): CodeLine[] {
  return [
    [t("const", "kw"), t(" payload = {")],
    [t("  "), t("name", "key"), t(": "), t(escJson(p.name), "str"), t(",")],
    [t("  "), t("email", "key"), t(": "), t(escJson(p.email), "str"), t(",")],
    [t("  "), t("body", "key"), t(": "), t(escJson(p.body), "str"), t(",")],
    [t("  "), t("date", "key"), t(": "), t(escJson(p.date), "str"), t(",")],
    [t("};")],
    [],
    [
      t("const", "kw"),
      t(" res = "),
      t("await", "kw"),
      t(" "),
      t("fetch", "fn"),
      t("("),
      t(escJson(p.endpoint), "str"),
      t(", {"),
    ],
    [t("  "), t("method", "key"), t(": "), t('"POST"', "str"), t(",")],
    [
      t("  "),
      t("headers", "key"),
      t(": { "),
      t('"Content-Type"', "str"),
      t(": "),
      t('"application/json"', "str"),
      t(" },"),
    ],
    [t("  "), t("body", "key"), t(": JSON."), t("stringify", "fn"), t("(payload),")],
    [t("});")],
  ];
}

function buildJavaLines(p: ContactPayloadPreview): CodeLine[] {
  const compactJson = JSON.stringify({
    name: p.name,
    email: p.email,
    body: p.body,
    date: p.date,
  });

  return [
    [t("var", "kw"), t(" json = "), t(escJson(compactJson), "str"), t(";")],
    [],
    [t("var", "kw"), t(" req = HttpRequest."), t("newBuilder", "fn"), t("()")],
    [
      t("    ."),
      t("uri", "fn"),
      t("(URI."),
      t("create", "fn"),
      t("("),
      t(escJson(p.endpoint), "str"),
      t("))"),
    ],
    [
      t("    ."),
      t("header", "fn"),
      t("("),
      t('"Content-Type"', "str"),
      t(", "),
      t('"application/json"', "str"),
      t(")"),
    ],
    [
      t("    ."),
      t("POST", "fn"),
      t("(BodyPublishers."),
      t("ofString", "fn"),
      t("(json))"),
    ],
    [t("    ."), t("build", "fn"), t("();")],
    [],
    [
      t("var", "kw"),
      t(" res = HttpClient."),
      t("newHttpClient", "fn"),
      t("()"),
    ],
    [t("    ."), t("send", "fn"), t("(req, BodyHandlers."), t("ofString", "fn"), t("());")],
  ];
}

export function buildSnippetLines(
  lang: SnippetLang,
  payload: ContactPayloadPreview
): CodeLine[] {
  switch (lang) {
    case "curl":
      return buildCurlLines(payload);
    case "rust":
      return buildRustLines(payload);
    case "ts":
      return buildTsLines(payload);
    case "java":
      return buildJavaLines(payload);
  }
}

export function snippetToPlainText(lines: CodeLine[]): string {
  return lines.map((line) => line.map((tok) => tok.text).join("")).join("\n");
}
