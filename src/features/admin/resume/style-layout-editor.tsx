"use client";

import { ArrowDown, ArrowUp, Eye, EyeOff, RotateCcw } from "lucide-react";
import type { ResumeAvatarShape, ResumeFontFamily } from "@/db/schema";
import {
  DEFAULT_RESUME_SETTINGS,
  DEFAULT_SECTION_TITLES,
  type NormalizedResumeDocument,
} from "@/features/resume/defaults";
import { cn } from "@/lib/utils";

type Props = {
  doc: NormalizedResumeDocument;
  onChange: (next: NormalizedResumeDocument) => void;
};

const ACCENT_PRESETS = [
  { label: "Rust", hex: "#9f3a2f" },
  { label: "Cobalt", hex: "#1d4ed8" },
  { label: "Forest", hex: "#15803d" },
  { label: "Slate", hex: "#1f2937" },
  { label: "Violet", hex: "#6d28d9" },
];

export function ResumeStyleLayoutEditor({ doc, onChange }: Props) {
  const { settings } = doc;
  const hiddenSet = new Set(settings.hiddenSections);

  const patchSettings = (
    partial: Partial<NormalizedResumeDocument["settings"]>
  ) => {
    onChange({
      ...doc,
      settings: { ...settings, ...partial },
    });
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= settings.sectionOrder.length) return;
    const copy = [...settings.sectionOrder];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    patchSettings({ sectionOrder: copy });
  };

  const toggleSection = (key: string) => {
    const nextHidden = hiddenSet.has(key)
      ? settings.hiddenSections.filter((k) => k !== key)
      : [...settings.hiddenSections, key];
    patchSettings({ hiddenSections: nextHidden });
  };

  const renameSection = (key: string, title: string) => {
    patchSettings({
      sectionTitles: {
        ...settings.sectionTitles,
        [key]: title,
      },
    });
  };

  const defaultLabelFor = (key: string) => {
    if (key.startsWith("custom:")) {
      const id = key.slice("custom:".length);
      return doc.customSections.find((s) => s.id === id)?.title ?? "Custom";
    }
    return (
      DEFAULT_SECTION_TITLES[key as keyof typeof DEFAULT_SECTION_TITLES] ?? key
    );
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="border-border bg-bg/60 rounded-xl border p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-fg">Section Order, Visibility &amp; Titles</span>
          <span className="text-fg-subtle text-[10px]">
            top to bottom on A4
          </span>
        </div>

        <div className="mt-3 space-y-2">
          {settings.sectionOrder.map((key, idx) => {
            const isHidden = hiddenSet.has(key);
            const titleVal = settings.sectionTitles[key] ?? defaultLabelFor(key);

            return (
              <div
                key={key}
                className={cn(
                  "border-border/70 bg-surface/60 flex items-center gap-2 rounded-lg border px-2.5 py-2",
                  isHidden && "opacity-50"
                )}
              >
                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    disabled={idx === 0}
                    className="text-fg-subtle hover:text-fg cursor-pointer p-1 disabled:opacity-30"
                    title="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    disabled={idx === settings.sectionOrder.length - 1}
                    className="text-fg-subtle hover:text-fg cursor-pointer p-1 disabled:opacity-30"
                    title="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>

                <input
                  value={titleVal}
                  onChange={(e) => renameSection(key, e.target.value)}
                  className="border-border bg-bg text-fg focus:border-blue min-w-0 flex-1 rounded border px-2 py-1 text-xs focus:outline-none"
                />

                <span className="text-fg-subtle hidden shrink-0 text-[10px] sm:inline">
                  {key}
                </span>

                <button
                  type="button"
                  onClick={() => toggleSection(key)}
                  className={cn(
                    "cursor-pointer rounded p-1 transition-colors",
                    isHidden
                      ? "text-fg-subtle hover:text-fg"
                      : "text-green hover:text-fg"
                  )}
                  title={isHidden ? "Show section" : "Hide section"}
                >
                  {isHidden ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-border bg-bg/60 space-y-4 rounded-xl border p-4">
        <div className="flex items-center justify-between">
          <span className="text-fg">Accent &amp; Typography</span>
          <button
            type="button"
            onClick={() =>
              patchSettings({
                ...DEFAULT_RESUME_SETTINGS,
                sectionOrder: settings.sectionOrder,
                hiddenSections: settings.hiddenSections,
                sectionTitles: settings.sectionTitles,
              })
            }
            className="text-fg-subtle hover:text-fg inline-flex cursor-pointer items-center gap-1 text-[11px]"
          >
            <RotateCcw className="h-3 w-3" />
            reset styles
          </button>
        </div>

        <div className="space-y-2">
          <div className="text-fg-subtle text-[11px]">Accent color</div>
          <div className="flex flex-wrap items-center gap-2">
            {ACCENT_PRESETS.map((preset) => (
              <button
                key={preset.hex}
                type="button"
                onClick={() => patchSettings({ accentColor: preset.hex })}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1 text-[11px]",
                  settings.accentColor.toLowerCase() === preset.hex
                    ? "border-fg text-fg"
                    : "border-border text-fg-muted hover:text-fg"
                )}
              >
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: preset.hex }}
                />
                <span>{preset.label}</span>
              </button>
            ))}
            <input
              type="color"
              value={settings.accentColor}
              onChange={(e) => patchSettings({ accentColor: e.target.value })}
              className="border-border h-7 w-9 cursor-pointer rounded border bg-transparent"
              aria-label="Custom accent color"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <div className="text-fg-subtle mb-1.5 text-[11px]">Font family</div>
            <div className="grid grid-cols-3 gap-1">
              {(["sans", "serif", "mono"] as ResumeFontFamily[]).map((fam) => (
                <button
                  key={fam}
                  type="button"
                  onClick={() => patchSettings({ fontFamily: fam })}
                  className={cn(
                    "cursor-pointer rounded border py-1.5 text-[11px] capitalize",
                    settings.fontFamily === fam
                      ? "border-accent bg-accent/15 text-fg"
                      : "border-border bg-surface text-fg-muted hover:text-fg"
                  )}
                >
                  {fam}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-fg-subtle mb-1.5 text-[11px]">Avatar shape</div>
            <div className="grid grid-cols-3 gap-1">
              {(["rounded", "circle", "square"] as ResumeAvatarShape[]).map(
                (shape) => (
                  <button
                    key={shape}
                    type="button"
                    onClick={() => patchSettings({ avatarShape: shape })}
                    className={cn(
                      "cursor-pointer rounded border py-1.5 text-[11px] capitalize",
                      settings.avatarShape === shape
                        ? "border-accent bg-accent/15 text-fg"
                        : "border-border bg-surface text-fg-muted hover:text-fg"
                    )}
                  >
                    {shape}
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-fg-subtle">Font size</span>
              <span className="text-fg">{settings.fontSize} pt</span>
            </div>
            <input
              type="range"
              min={8.5}
              max={11.5}
              step={0.25}
              value={settings.fontSize}
              onChange={(e) =>
                patchSettings({ fontSize: Number(e.target.value) })
              }
              className="accent-accent w-full"
            />
          </label>

          <label className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-fg-subtle">Line height</span>
              <span className="text-fg">{settings.lineHeight.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={1.2}
              max={1.6}
              step={0.02}
              value={settings.lineHeight}
              onChange={(e) =>
                patchSettings({ lineHeight: Number(e.target.value) })
              }
              className="accent-accent w-full"
            />
          </label>

          <label className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-fg-subtle">Page margin</span>
              <span className="text-fg">{settings.pageMargin} pt</span>
            </div>
            <input
              type="range"
              min={20}
              max={50}
              step={2}
              value={settings.pageMargin}
              onChange={(e) =>
                patchSettings({ pageMargin: Number(e.target.value) })
              }
              className="accent-accent w-full"
            />
          </label>

          <label className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-fg-subtle">Section gap</span>
              <span className="text-fg">{settings.sectionGap} pt</span>
            </div>
            <input
              type="range"
              min={6}
              max={20}
              step={1}
              value={settings.sectionGap}
              onChange={(e) =>
                patchSettings({ sectionGap: Number(e.target.value) })
              }
              className="accent-accent w-full"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-fg-subtle mb-1.5 text-[11px]">
              Skills columns
            </div>
            <div className="grid grid-cols-3 gap-1">
              {([2, 3, 4] as const).map((cols) => (
                <button
                  key={cols}
                  type="button"
                  onClick={() => patchSettings({ skillsColumns: cols })}
                  className={cn(
                    "cursor-pointer rounded border py-1 text-[11px]",
                    settings.skillsColumns === cols
                      ? "border-accent bg-accent/15 text-fg"
                      : "border-border bg-surface text-fg-muted"
                  )}
                >
                  {cols}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-fg-subtle mb-1.5 text-[11px]">
              Languages columns
            </div>
            <div className="grid grid-cols-3 gap-1">
              {([2, 3, 4] as const).map((cols) => (
                <button
                  key={cols}
                  type="button"
                  onClick={() => patchSettings({ languagesColumns: cols })}
                  className={cn(
                    "cursor-pointer rounded border py-1 text-[11px]",
                    settings.languagesColumns === cols
                      ? "border-accent bg-accent/15 text-fg"
                      : "border-border bg-surface text-fg-muted"
                  )}
                >
                  {cols}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-1">
          <label className="text-fg-muted flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={settings.showAvatar}
              onChange={(e) => patchSettings({ showAvatar: e.target.checked })}
              className="accent-accent"
            />
            <span>Show avatar</span>
          </label>

          <label className="text-fg-muted flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={settings.showSectionIcons}
              onChange={(e) =>
                patchSettings({ showSectionIcons: e.target.checked })
              }
              className="accent-accent"
            />
            <span>Show section icons</span>
          </label>
        </div>
      </div>
    </div>
  );
}
