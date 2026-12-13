"use client";

import { useEffect, useRef, useState } from "react";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import type { ResumeDocument, ResumeFontFamily } from "@/db/schema";
import { normalizeResumeDocument } from "./defaults";
import {
  cleanDisplayUrl,
  ResumePreviewSections,
  safeHref,
} from "./preview-sections";

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
const PT_TO_PX = 96 / 72;

function fontStack(family: ResumeFontFamily): string {
  switch (family) {
    case "serif":
      return 'Georgia, "Times New Roman", Times, serif';
    case "mono":
      return '"Fira Code", ui-monospace, SFMono-Regular, Menlo, monospace';
    default:
      return 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';
  }
}

function BrandGlyph({
  kind,
  color,
  size,
}: {
  kind: "github" | "linkedin";
  color: string;
  size: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      {kind === "github" ? (
        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
      ) : (
        <>
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect x="2" y="9" width="4" height="12" />
          <circle cx="4" cy="4" r="2" />
        </>
      )}
    </svg>
  );
}

export function ResumePreview({
  data,
  showPageGuide = false,
}: {
  data: ResumeDocument;
  showPageGuide?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [sheetHeight, setSheetHeight] = useState(A4_HEIGHT_PX);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const update = () => {
      if (container.clientWidth > 0) {
        setScale(Math.min(1, container.clientWidth / A4_WIDTH_PX));
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const ro = new ResizeObserver(() => {
      setSheetHeight(Math.max(A4_HEIGHT_PX, sheet.scrollHeight));
    });
    ro.observe(sheet);
    return () => ro.disconnect();
  }, []);

  const doc = normalizeResumeDocument(data);
  const { basics, settings } = doc;
  const accent = settings.accentColor;
  const basePx = settings.fontSize * PT_TO_PX;
  const marginPx = settings.pageMargin * PT_TO_PX;
  const gapPx = settings.sectionGap * PT_TO_PX;
  const contactIconSize = Math.round(basePx * 0.95);
  const avatarRadius =
    settings.avatarShape === "circle"
      ? "9999px"
      : settings.avatarShape === "rounded"
        ? "8px"
        : "0px";

  return (
    <div ref={containerRef} className="w-full">
      <div
        className="mx-auto overflow-hidden"
        style={{
          width: `${A4_WIDTH_PX * scale}px`,
          height: `${sheetHeight * scale}px`,
        }}
      >
        <div
          ref={sheetRef}
          className="relative bg-white text-[#1a1a1a] shadow-2xl"
          style={{
            width: `${A4_WIDTH_PX}px`,
            minHeight: `${A4_HEIGHT_PX}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            padding: `${Math.round(marginPx * 0.85)}px ${marginPx}px`,
            fontFamily: fontStack(settings.fontFamily),
            fontSize: `${basePx}px`,
            lineHeight: settings.lineHeight,
          }}
        >
          {showPageGuide && sheetHeight > A4_HEIGHT_PX + 12 && (
            <div
              className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-[#ef4444]/70"
              style={{ top: `${A4_HEIGHT_PX}px` }}
            >
              <span className="absolute -top-5 right-2 rounded bg-[#ef4444] px-1.5 py-0.5 text-[10px] font-medium text-white">
                Page 1 (A4) limit
              </span>
            </div>
          )}

          <header
            className="flex items-center gap-[18px]"
            style={{ marginBottom: `${gapPx + 5}px` }}
          >
            {settings.showAvatar && basics.avatarUrl?.trim() && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={basics.avatarUrl.trim()}
                alt={basics.name}
                className="h-[88px] w-[88px] shrink-0 object-cover"
                style={{ borderRadius: avatarRadius }}
              />
            )}

            <div className="min-w-0 flex-1">
              <h1
                className="m-0 mb-[3px] font-bold text-[#111111]"
                style={{ fontSize: `${basePx * 2.15}px`, lineHeight: 1.15 }}
              >
                {basics.name}
              </h1>

              {basics.headline && (
                <div
                  className="mb-2 text-[#333333]"
                  style={{ fontSize: `${basePx * 1.08}px` }}
                >
                  {basics.headline}
                </div>
              )}

              <div className="mb-1 flex flex-wrap items-center gap-[13px]">
                {basics.email && (
                  <a
                    href={`mailto:${basics.email}`}
                    className="inline-flex items-center gap-[5px] text-[#1a1a1a] underline"
                  >
                    <Mail size={contactIconSize} color={accent} />
                    <span>{basics.email}</span>
                  </a>
                )}
                {basics.phone && (
                  <a
                    href={`tel:${basics.phone.replace(/\s+/g, "")}`}
                    className="inline-flex items-center gap-[5px] text-[#1a1a1a] underline"
                  >
                    <Phone size={contactIconSize} color={accent} />
                    <span>{basics.phone}</span>
                  </a>
                )}
                {basics.location && (
                  <span className="inline-flex items-center gap-[5px] text-[#1a1a1a]">
                    <MapPin size={contactIconSize} color={accent} />
                    <span>{basics.location}</span>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-[13px]">
                {basics.website && (
                  <a
                    href={safeHref(basics.website)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-[5px] text-[#1a1a1a] underline"
                  >
                    <Globe size={contactIconSize} color={accent} />
                    <span>
                      {basics.websiteLabel?.trim() || cleanDisplayUrl(basics.website)}
                    </span>
                  </a>
                )}
                {basics.github && (
                  <a
                    href={safeHref(basics.github)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-[5px] text-[#1a1a1a] underline"
                  >
                    <BrandGlyph kind="github" color={accent} size={contactIconSize} />
                    <span>
                      {basics.githubLabel?.trim() || cleanDisplayUrl(basics.github)}
                    </span>
                  </a>
                )}
                {basics.linkedin && (
                  <a
                    href={safeHref(basics.linkedin)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-[5px] text-[#1a1a1a] underline"
                  >
                    <BrandGlyph kind="linkedin" color={accent} size={contactIconSize} />
                    <span>
                      {basics.linkedinLabel?.trim() || cleanDisplayUrl(basics.linkedin)}
                    </span>
                  </a>
                )}
              </div>
            </div>
          </header>

          <ResumePreviewSections
            doc={doc}
            metrics={{
              accent,
              basePx,
              gapPx,
              iconSize: Math.round(basePx * 1.05),
            }}
          />
        </div>
      </div>
    </div>
  );
}
