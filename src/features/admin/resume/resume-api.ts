import type { NormalizedResumeDocument } from "@/features/resume/defaults";
import type { ResumeDiffItem } from "@/features/resume/sync-diff";
import type { AdminResumeRecord } from "./resume-workspace";

async function parseJson<T>(res: Response): Promise<T & { error?: string }> {
  return (await res.json().catch(() => ({}))) as T & { error?: string };
}

export async function apiSaveDraft(id: number, data: NormalizedResumeDocument) {
  const res = await fetch(`/api/admin/resumes/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data }),
  });
  const payload = await parseJson<{ resume?: AdminResumeRecord }>(res);
  if (!res.ok || !payload.resume) {
    throw new Error(payload.error ?? "Failed to save draft");
  }
  return payload.resume;
}

export async function apiPublishResume(
  id: number,
  data: NormalizedResumeDocument
) {
  const res = await fetch(`/api/admin/resumes/${id}/publish`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data }),
  });
  const payload = await parseJson<{
    resume?: AdminResumeRecord;
    pdfBytes?: number;
  }>(res);
  if (!res.ok || !payload.resume) {
    throw new Error(payload.error ?? "Publish failed");
  }
  return { resume: payload.resume, pdfBytes: payload.pdfBytes ?? 0 };
}

export async function apiRevertResume(id: number) {
  const res = await fetch(`/api/admin/resumes/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "revert" }),
  });
  const payload = await parseJson<{ resume?: AdminResumeRecord }>(res);
  if (!res.ok || !payload.resume) {
    throw new Error(payload.error ?? "Revert failed");
  }
  return payload.resume;
}

export async function apiFetchSyncDiff(
  id: number,
  data: NormalizedResumeDocument
) {
  const res = await fetch(`/api/admin/resumes/${id}/sync-diff`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data }),
  });
  const payload = await parseJson<{
    items?: ResumeDiffItem[];
    unchangedCount?: number;
  }>(res);
  if (!res.ok || !payload.items) {
    throw new Error(payload.error ?? "Failed to compute diff");
  }
  return {
    items: payload.items,
    unchangedCount: payload.unchangedCount ?? 0,
  };
}

export async function apiRenderPdf(
  slug: string,
  data: NormalizedResumeDocument
): Promise<Blob> {
  const res = await fetch("/api/admin/resumes/render-pdf", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug, data }),
  });
  if (!res.ok) {
    const err = await parseJson<Record<string, never>>(res);
    throw new Error(err.error ?? "PDF render failed");
  }
  return res.blob();
}

export async function apiCreateResume(input: {
  name: string;
  slug: string;
  cloneFromId?: number;
  data?: NormalizedResumeDocument;
}) {
  const res = await fetch("/api/admin/resumes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await parseJson<{ resume?: AdminResumeRecord }>(res);
  if (!res.ok || !payload.resume) {
    throw new Error(payload.error ?? "Create failed");
  }
  return payload.resume;
}

export async function apiUpdateResumeMeta(
  id: number,
  patch: { isPrimary?: boolean; isPublic?: boolean }
) {
  const res = await fetch(`/api/admin/resumes/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  const payload = await parseJson<{ resume?: AdminResumeRecord }>(res);
  if (!res.ok || !payload.resume) {
    throw new Error(payload.error ?? "Update failed");
  }
  return payload.resume;
}

export async function apiDeleteResume(id: number) {
  const res = await fetch(`/api/admin/resumes/${id}`, { method: "DELETE" });
  const payload = await parseJson<Record<string, never>>(res);
  if (!res.ok) {
    throw new Error(payload.error ?? "Delete failed");
  }
}
