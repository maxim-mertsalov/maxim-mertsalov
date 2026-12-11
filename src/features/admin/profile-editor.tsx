"use client";

import { FormEvent, useState } from "react";
import { Check, Plus, Save, Trash2 } from "lucide-react";
import type { PublicProfile } from "@/lib/content";

const inputClass =
  "border-border bg-surface text-fg placeholder:text-fg-subtle focus:border-blue w-full rounded-md border px-3 py-2 text-xs outline-none transition-colors";

export function ProfileEditor({ initialProfile }: { initialProfile: PublicProfile }) {
  const [profile, setProfile] = useState<PublicProfile>(initialProfile);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });

      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setStatus({ type: "err", text: payload.error ?? "Save failed" });
        return;
      }

      setStatus({ type: "ok", text: "Saved and revalidated live site." });
    } catch {
      setStatus({ type: "err", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  const updateLanguage = (index: number, field: "name" | "level", value: string) => {
    setProfile((prev) => ({
      ...prev,
      languages: prev.languages.map((lang, i) =>
        i === index ? { ...lang, [field]: value } : lang
      ),
    }));
  };

  const addLanguage = () => {
    setProfile((prev) => ({
      ...prev,
      languages: [...prev.languages, { name: "", level: "" }],
    }));
  };

  const removeLanguage = (index: number) => {
    setProfile((prev) => ({
      ...prev,
      languages: prev.languages.filter((_, i) => i !== index),
    }));
  };

  const updateSkillItem = (
    groupIdx: number,
    itemIdx: number,
    field: "name" | "note",
    value: string
  ) => {
    setProfile((prev) => ({
      ...prev,
      skillGroups: prev.skillGroups.map((group, gIdx) =>
        gIdx === groupIdx
          ? {
              ...group,
              items: group.items.map((item, iIdx) =>
                iIdx === itemIdx ? { ...item, [field]: value } : item
              ),
            }
          : group
      ),
    }));
  };

  const addSkillItem = (groupIdx: number) => {
    setProfile((prev) => ({
      ...prev,
      skillGroups: prev.skillGroups.map((group, gIdx) =>
        gIdx === groupIdx
          ? { ...group, items: [...group.items, { name: "", note: "" }] }
          : group
      ),
    }));
  };

  const removeSkillItem = (groupIdx: number, itemIdx: number) => {
    setProfile((prev) => ({
      ...prev,
      skillGroups: prev.skillGroups.map((group, gIdx) =>
        gIdx === groupIdx
          ? { ...group, items: group.items.filter((_, iIdx) => iIdx !== itemIdx) }
          : group
      ),
    }));
  };

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-fg text-2xl font-normal">Profile &amp; Stack</h1>
          <p className="text-fg-muted mt-1 text-xs">
            Updates Hero, Telemetry Strip, Stack Matrix, and serves as defaults for Resume.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="border-accent/60 bg-accent/15 text-fg hover:bg-accent/25 inline-flex cursor-pointer items-center gap-2 rounded-md border px-4 py-2 text-xs transition-colors disabled:opacity-50"
        >
          <Save className="text-accent h-3.5 w-3.5" />
          <span>{saving ? "saving..." : "save changes"}</span>
        </button>
      </div>

      {status && (
        <div
          className={
            status.type === "ok"
              ? "border-green/40 bg-green/10 text-green flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs"
              : "border-red/40 bg-red/10 text-red rounded-lg border px-4 py-2.5 text-xs"
          }
        >
          {status.type === "ok" && <Check className="h-3.5 w-3.5" />}
          <span>{status.text}</span>
        </div>
      )}

      {/* Identity */}
      <section className="border-border bg-bg space-y-4 rounded-xl border p-5">
        <h2 className="text-accent text-xs">[identity]</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs">
            <span className="text-fg-muted">Name</span>
            <input
              className={inputClass}
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              required
            />
          </label>
          <label className="space-y-1.5 text-xs">
            <span className="text-fg-muted">Role / Headline</span>
            <input
              className={inputClass}
              value={profile.role}
              onChange={(e) => setProfile({ ...profile, role: e.target.value })}
              required
            />
          </label>
          <label className="space-y-1.5 text-xs">
            <span className="text-fg-muted">Current Work (Status bar)</span>
            <input
              className={inputClass}
              value={profile.currentWork}
              onChange={(e) => setProfile({ ...profile, currentWork: e.target.value })}
              required
            />
          </label>
          <label className="space-y-1.5 text-xs">
            <span className="text-fg-muted">Current Study (Status bar)</span>
            <input
              className={inputClass}
              value={profile.currentStudy}
              onChange={(e) => setProfile({ ...profile, currentStudy: e.target.value })}
              required
            />
          </label>
          <label className="space-y-1.5 text-xs">
            <span className="text-fg-muted">Location</span>
            <input
              className={inputClass}
              value={profile.location}
              onChange={(e) => setProfile({ ...profile, location: e.target.value })}
              required
            />
          </label>
          <label className="space-y-1.5 text-xs">
            <span className="text-fg-muted">Email</span>
            <input
              type="email"
              className={inputClass}
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              required
            />
          </label>
          <label className="space-y-1.5 text-xs">
            <span className="text-fg-muted">Phone</span>
            <input
              className={inputClass}
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              required
            />
          </label>
          <label className="space-y-1.5 text-xs">
            <span className="text-fg-muted">Timezone</span>
            <input
              className={inputClass}
              value={profile.timezone}
              onChange={(e) => setProfile({ ...profile, timezone: e.target.value })}
              required
            />
          </label>
        </div>

        <label className="block space-y-1.5 text-xs">
          <span className="text-fg-muted">Tagline (Hero)</span>
          <input
            className={inputClass}
            value={profile.tagline}
            onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
            required
          />
        </label>

        <label className="block space-y-1.5 text-xs">
          <span className="text-fg-muted">Summary (Bio / Resume)</span>
          <textarea
            rows={4}
            className={inputClass}
            value={profile.summary}
            onChange={(e) => setProfile({ ...profile, summary: e.target.value })}
            required
          />
        </label>
      </section>

      {/* Links */}
      <section className="border-border bg-bg space-y-4 rounded-xl border p-5">
        <h2 className="text-accent text-xs">[links]</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {(["github", "linkedin", "telegram", "genubar", "instagram"] as const).map(
            (key) => (
              <label key={key} className="space-y-1.5 text-xs">
                <span className="text-fg-muted">{key}</span>
                <input
                  className={inputClass}
                  value={profile.links[key] ?? ""}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      links: { ...profile.links, [key]: e.target.value },
                    })
                  }
                />
              </label>
            )
          )}
        </div>
      </section>

      {/* Spoken languages */}
      <section className="border-border bg-bg space-y-4 rounded-xl border p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-accent text-xs">[languages]</h2>
          <button
            type="button"
            onClick={addLanguage}
            className="border-border bg-surface text-fg-muted hover:text-fg inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-1 text-xs"
          >
            <Plus className="h-3 w-3" /> add
          </button>
        </div>

        <div className="space-y-2">
          {profile.languages.map((lang, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                className={inputClass}
                placeholder="Language"
                value={lang.name}
                onChange={(e) => updateLanguage(idx, "name", e.target.value)}
              />
              <input
                className={inputClass}
                placeholder="Level"
                value={lang.level}
                onChange={(e) => updateLanguage(idx, "level", e.target.value)}
              />
              <button
                type="button"
                onClick={() => removeLanguage(idx)}
                className="border-border text-red hover:border-red/60 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded border"
                aria-label="Remove language"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Stack Matrix */}
      <section className="border-border bg-bg space-y-5 rounded-xl border p-5">
        <h2 className="text-accent text-xs">[stack.toml]</h2>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {profile.skillGroups.map((group, gIdx) => (
            <div
              key={group.section}
              className="border-border bg-surface/50 space-y-3 rounded-lg border p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-blue text-xs">[{group.section}]</span>
                <button
                  type="button"
                  onClick={() => addSkillItem(gIdx)}
                  className="border-border bg-bg text-fg-muted hover:text-fg inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-0.5 text-[11px]"
                >
                  <Plus className="h-3 w-3" /> item
                </button>
              </div>

              <div className="space-y-2">
                {group.items.map((item, iIdx) => (
                  <div key={iIdx} className="flex items-center gap-2">
                    <input
                      className={inputClass}
                      placeholder="Skill"
                      value={item.name}
                      onChange={(e) =>
                        updateSkillItem(gIdx, iIdx, "name", e.target.value)
                      }
                    />
                    <input
                      className={inputClass}
                      placeholder="Short note"
                      value={item.note}
                      onChange={(e) =>
                        updateSkillItem(gIdx, iIdx, "note", e.target.value)
                      }
                    />
                    <button
                      type="button"
                      onClick={() => removeSkillItem(gIdx, iIdx)}
                      className="border-border text-red hover:border-red/60 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded border"
                      aria-label="Remove skill"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
