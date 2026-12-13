"use client";

import { useState } from "react";
import { Images, Upload } from "lucide-react";
import { MediaPickerModal } from "@/components/admin/media-picker-modal";
import type { NormalizedResumeDocument } from "@/features/resume/defaults";
import { INPUT_CLS, SectionCard } from "../editor-primitives";
import { MarkdownTextarea } from "../markdown-textarea";

const BASIC_FIELDS: {
  key: keyof NormalizedResumeDocument["basics"];
  label: string;
  placeholder?: string;
  wide?: boolean;
}[] = [
  { key: "name", label: "Name" },
  { key: "location", label: "Location" },
  { key: "headline", label: "Headline", wide: true },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "website", label: "Website URL", placeholder: "https://maxmei.dev" },
  { key: "websiteLabel", label: "Website label", placeholder: "auto (maxmei.dev)" },
  { key: "github", label: "GitHub URL" },
  { key: "githubLabel", label: "GitHub label", placeholder: "auto (github.com/...)" },
  { key: "linkedin", label: "LinkedIn URL" },
  { key: "linkedinLabel", label: "LinkedIn label", placeholder: "auto (linkedin.com/...)" },
];

export function BasicsSection({
  doc,
  onChange,
  onNotify,
}: {
  doc: NormalizedResumeDocument;
  onChange: (next: NormalizedResumeDocument) => void;
  onNotify?: (tone: "saving" | "saved" | "error", msg: string) => void;
}) {
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);

  const updateBasics = (
    field: keyof NormalizedResumeDocument["basics"],
    value: string
  ) => {
    onChange({ ...doc, basics: { ...doc.basics, [field]: value } });
  };

  const uploadAvatar = async (file: File) => {
    setUploadingAvatar(true);
    onNotify?.("saving", "Uploading avatar...");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", "resume");
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        onNotify?.("error", data.error ?? "Upload failed");
        return;
      }
      updateBasics("avatarUrl", data.url);
      onNotify?.("saved", "Avatar uploaded");
    } catch {
      onNotify?.("error", "Avatar upload error");
    } finally {
      setUploadingAvatar(false);
    }
  };

  return (
    <SectionCard title="Basics & Summary" defaultOpen>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {BASIC_FIELDS.map((field) => (
          <div key={field.key} className={field.wide ? "sm:col-span-2" : undefined}>
            <label className="text-fg-subtle mb-1 block text-[11px]">
              {field.label}
            </label>
            <input
              value={doc.basics[field.key] ?? ""}
              placeholder={field.placeholder}
              onChange={(e) => updateBasics(field.key, e.target.value)}
              className={INPUT_CLS}
            />
          </div>
        ))}

        <div className="sm:col-span-2">
          <label className="text-fg-subtle mb-1 block text-[11px]">
            Avatar URL (https://...)
          </label>
          <div className="flex gap-2">
            <input
              value={doc.basics.avatarUrl ?? ""}
              onChange={(e) => updateBasics("avatarUrl", e.target.value)}
              placeholder="https://avatars.githubusercontent.com/..."
              className={INPUT_CLS}
            />
            <button
              type="button"
              onClick={() => setMediaOpen(true)}
              className="border-border bg-surface text-fg-muted hover:text-fg inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] transition-colors"
              title="Choose from uploaded media"
            >
              <Images className="h-3.5 w-3.5" />
              <span>library</span>
            </button>
            <label className="border-border bg-surface text-fg-muted hover:text-fg inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] transition-colors">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingAvatar ? "..." : "upload"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                disabled={uploadingAvatar}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void uploadAvatar(file);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          {mediaOpen && (
            <MediaPickerModal
              folder="resume"
              currentUrl={doc.basics.avatarUrl}
              onClose={() => setMediaOpen(false)}
              onSelect={(url) => updateBasics("avatarUrl", url)}
              onDeleted={(url) => {
                if (doc.basics.avatarUrl === url) {
                  updateBasics("avatarUrl", "");
                }
              }}
            />
          )}
        </div>

        <div className="sm:col-span-2">
          <MarkdownTextarea
            label="Summary (**bold**, *italic*, ~~strike~~, - bullets)"
            rows={4}
            allowList
            value={doc.basics.summary}
            onChange={(summary) => updateBasics("summary", summary)}
          />
        </div>
      </div>
    </SectionCard>
  );
}
