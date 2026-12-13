"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Ban, Eye, EyeOff, RotateCcw } from "lucide-react";
import type { ResumeAvatarShape, ResumeFontFamily } from "@/db/schema";
import {
  DEFAULT_RESUME_SETTINGS,
  DEFAULT_SECTION_TITLES,
  type NormalizedResumeDocument,
} from "@/features/resume/defaults";
import {
  HtmlSectionIcon,
  SECTION_ICON_OPTIONS,
  resolveSectionIconId,
} from "@/features/resume/section-icons";
import { cn } from "@/lib/utils";
import { moveItem } from "./editor-primitives";

const ACCENT_PRESETS = [
  { label: "Rust", hex: "#a0442a" },
  { label: "Cobalt", hex: "#1d4ed8" },
  { label: "Forest", hex: "#15803d" },
  { label: "Slate", hex: "#1f2937" },
  { label: "Violet", hex: "#6d28d9" },
];

function SegmentPicker<T extends string | number>({
  label,
  options,
  value,
  onSelect,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onSelect: (val: T) => void;
}) {
  return (
    <div>
      <div className="text-fg-subtle mb-1.5 text-[11px]">{label}</div>
      <div className="grid grid-cols-3 gap-1">
        {options.map((opt) => (
          <button
            key={String(opt)}
            type="button"
            onClick={() => onSelect(opt)}
            className={cn(
              "cursor-pointer rounded border py-1 text-[11px] capitalize",
              value === opt
                ? "border-accent bg-accent/15 text-fg"
                : "border-border bg-surface text-fg-muted hover:text-fg"
            )}
          >
            {String(opt)}
          </button>
        ))}
      </div>
    </div>
  );
}

function RangeSlider({
  label,
  display,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  display: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (val: number) => void;
}) {
  return (
    <label className="space-y-1">
      <div className="flex justify-between text-[11px]">
        <span className="text-fg-subtle">{label}</span>
        <span className="text-fg">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="accent-accent w-full"
      />
    </label>
  );
}

export function ResumeStyleLayoutEditor({
  doc,
  onChange,
}: {
  doc: NormalizedResumeDocument;
  onChange: (next: NormalizedResumeDocument) => void;
}) {
  const [openIconKey, setOpenIconKey] = useState<string | null>(null);
  const { settings } = doc;
  const hiddenSet = new Set(settings.hiddenSections);

  const patch = (partial: Partial<NormalizedResumeDocument["settings"]>) => {
    onChange({ ...doc, settings: { ...settings, ...partial } });
  };

  const toggleSection = (key: string) => {
    patch({
      hiddenSections: hiddenSet.has(key)
        ? settings.hiddenSections.filter((k) => k !== key)
        : [...settings.hiddenSections, key],
    });
  };

  const defaultLabelFor = (key: string) => {
    if (key.startsWith("custom:")) {
      const id = key.slice("custom:".length);
      return doc.customSections.find((s) => s.id === id)?.title ?? "Custom";
    }
    return DEFAULT_SECTION_TITLES[key as keyof typeof DEFAULT_SECTION_TITLES] ?? key;
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="border-border bg-bg/60 rounded-xl border p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-fg">Section Order, Visibility &amp; Titles</span>
          <span className="text-fg-subtle text-[10px]">top to bottom on A4</span>
        </div>

        <div className="mt-3 space-y-2">
          {settings.sectionOrder.map((key, idx) => {
            const isHidden = hiddenSet.has(key);
            const iconId = resolveSectionIconId(key, settings.sectionIcons);
            const pickerOpen = openIconKey === key;

            return (
              <div
                key={key}
                className={cn(
                  "border-border/70 bg-surface/60 rounded-lg border px-2.5 py-2",
                  isHidden && "opacity-50"
                )}
              >
                <div className="flex items-center gap-2">
                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() =>
                        patch({ sectionOrder: moveItem(settings.sectionOrder, idx, -1) })
                      }
                      disabled={idx === 0}
                      className="text-fg-subtle hover:text-fg cursor-pointer p-1 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        patch({ sectionOrder: moveItem(settings.sectionOrder, idx, 1) })
                      }
                      disabled={idx === settings.sectionOrder.length - 1}
                      className="text-fg-subtle hover:text-fg cursor-pointer p-1 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setOpenIconKey(pickerOpen ? null : key)}
                    title="Change section icon"
                    className={cn(
                      "border-border bg-bg flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded border transition-colors",
                      pickerOpen ? "border-blue" : "hover:border-fg-subtle"
                    )}
                  >
                    {iconId === "none" ? (
                      <Ban className="text-fg-subtle h-3.5 w-3.5" />
                    ) : (
                      <HtmlSectionIcon
                        id={iconId}
                        color={settings.accentColor}
                        size={14}
                      />
                    )}
                  </button>

                  <input
                    value={settings.sectionTitles[key] ?? defaultLabelFor(key)}
                    onChange={(e) =>
                      patch({
                        sectionTitles: { ...settings.sectionTitles, [key]: e.target.value },
                      })
                    }
                    className="border-border bg-bg text-fg focus:border-blue min-w-0 flex-1 rounded border px-2 py-1 text-xs focus:outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => toggleSection(key)}
                    className={cn(
                      "cursor-pointer rounded p-1 transition-colors",
                      isHidden ? "text-fg-subtle hover:text-fg" : "text-green hover:text-fg"
                    )}
                    title={isHidden ? "Show section" : "Hide section"}
                  >
                    {isHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>

                {pickerOpen && (
                  <div className="border-border/60 mt-2 grid grid-cols-7 gap-1 border-t pt-2">
                    {SECTION_ICON_OPTIONS.map((opt) => {
                      const active = opt.id === iconId;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          title={opt.label}
                          onClick={() => {
                            patch({
                              sectionIcons: {
                                ...settings.sectionIcons,
                                [key]: opt.id,
                              },
                            });
                            setOpenIconKey(null);
                          }}
                          className={cn(
                            "flex h-7 cursor-pointer items-center justify-center rounded border transition-colors",
                            active
                              ? "border-accent bg-accent/15"
                              : "border-border/70 bg-bg hover:border-fg-subtle"
                          )}
                        >
                          {opt.id === "none" ? (
                            <Ban className="text-fg-subtle h-3.5 w-3.5" />
                          ) : (
                            <HtmlSectionIcon
                              id={opt.id}
                              color={settings.accentColor}
                              size={13}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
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
              patch({
                ...DEFAULT_RESUME_SETTINGS,
                sectionOrder: settings.sectionOrder,
                hiddenSections: settings.hiddenSections,
                sectionTitles: settings.sectionTitles,
                sectionIcons: settings.sectionIcons,
              })
            }
            className="text-fg-subtle hover:text-fg inline-flex cursor-pointer items-center gap-1 text-[11px]"
          >
            <RotateCcw className="h-3 w-3" />
            reset styles
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ACCENT_PRESETS.map((preset) => (
            <button
              key={preset.hex}
              type="button"
              onClick={() => patch({ accentColor: preset.hex })}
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
            onChange={(e) => patch({ accentColor: e.target.value })}
            className="border-border h-7 w-9 cursor-pointer rounded border bg-transparent"
            aria-label="Custom accent color"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SegmentPicker<ResumeFontFamily>
            label="Font family"
            options={["sans", "serif", "mono"]}
            value={settings.fontFamily}
            onSelect={(fontFamily) => patch({ fontFamily })}
          />
          <SegmentPicker<ResumeAvatarShape>
            label="Avatar shape"
            options={["rounded", "circle", "square"]}
            value={settings.avatarShape}
            onSelect={(avatarShape) => patch({ avatarShape })}
          />
          <RangeSlider
            label="Font size"
            display={`${settings.fontSize} pt`}
            min={8.5}
            max={11.5}
            step={0.25}
            value={settings.fontSize}
            onChange={(fontSize) => patch({ fontSize })}
          />
          <RangeSlider
            label="Line height"
            display={settings.lineHeight.toFixed(2)}
            min={1.2}
            max={1.6}
            step={0.02}
            value={settings.lineHeight}
            onChange={(lineHeight) => patch({ lineHeight })}
          />
          <RangeSlider
            label="Page margin"
            display={`${settings.pageMargin} pt`}
            min={10}
            max={48}
            step={2}
            value={settings.pageMargin}
            onChange={(pageMargin) => patch({ pageMargin })}
          />
          <RangeSlider
            label="Section gap"
            display={`${settings.sectionGap} pt`}
            min={4}
            max={20}
            step={1}
            value={settings.sectionGap}
            onChange={(sectionGap) => patch({ sectionGap })}
          />
          <SegmentPicker<2 | 3 | 4>
            label="Skills columns"
            options={[2, 3, 4]}
            value={settings.skillsColumns}
            onSelect={(skillsColumns) => patch({ skillsColumns })}
          />
          <SegmentPicker<2 | 3 | 4>
            label="Languages columns"
            options={[2, 3, 4]}
            value={settings.languagesColumns}
            onSelect={(languagesColumns) => patch({ languagesColumns })}
          />
        </div>

        <div className="flex flex-wrap gap-4 pt-1">
          <label className="text-fg-muted flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={settings.showAvatar}
              onChange={(e) => patch({ showAvatar: e.target.checked })}
              className="accent-accent"
            />
            <span>Show avatar</span>
          </label>
          <label className="text-fg-muted flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={settings.showSectionIcons}
              onChange={(e) => patch({ showSectionIcons: e.target.checked })}
              className="accent-accent"
            />
            <span>Show section icons</span>
          </label>
        </div>
      </div>
    </div>
  );
}
