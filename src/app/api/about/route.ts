import { readFileSync } from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import aboutDb from "@content/about_db.json";

type AboutNode =
  | { type: "file"; path: string }
  | { type: "folder"; items?: AboutNode[] };

const ABOUT_ROOT = path.resolve(process.cwd(), "about");

function collectAllowedPaths(nodes: AboutNode[]): Set<string> {
  const paths = new Set<string>();
  for (const node of nodes) {
    if (node.type === "file" && node.path) {
      paths.add(node.path);
    } else if (node.type === "folder" && node.items) {
      for (const p of collectAllowedPaths(node.items)) {
        paths.add(p);
      }
    }
  }
  return paths;
}

const ALLOWED_PATHS = collectAllowedPaths(aboutDb as AboutNode[]);

export async function GET(request: NextRequest) {
  const directory = request.nextUrl.searchParams.get("dir");

  if (!directory) {
    return NextResponse.json(
      { error: "Missing required parameter: dir" },
      { status: 400 }
    );
  }

  if (!ALLOWED_PATHS.has(directory)) {
    return NextResponse.json({ error: "File not allowed" }, { status: 403 });
  }

  const resolved = path.resolve(ABOUT_ROOT, directory);
  if (!resolved.startsWith(ABOUT_ROOT + path.sep)) {
    return NextResponse.json({ error: "Invalid path" }, { status: 403 });
  }

  try {
    const data = readFileSync(resolved, "utf8");
    return NextResponse.json({ data }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}
