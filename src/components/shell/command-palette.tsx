"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  Mail,
  Search,
  Terminal,
  User,
} from "lucide-react";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useShell } from "./window-shell";

type CommandItem = {
  id: string;
  label: string;
  hint: string;
  group: "Navigation" | "Actions" | "Links";
  keywords: string;
  icon: React.ReactNode;
  run: () => void;
};

type CommandPaletteProps = {
  open: boolean;
  onClose: () => void;
};

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const { navigateTo } = useShell();
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Map<number, HTMLButtonElement>>(new Map());

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const commands = useMemo<CommandItem[]>(
    () => [
      {
        id: "nav-home",
        label: "_hello",
        hint: "Home page",
        group: "Navigation",
        keywords: "home hello start index main",
        icon: <Terminal className="h-4 w-4" />,
        run: () => {
          onClose();
          navigateTo("/");
        },
      },
      {
        id: "nav-about",
        label: "_about_me",
        hint: "Bio, stack & timeline",
        group: "Navigation",
        keywords: "about bio skills stack experience",
        icon: <User className="h-4 w-4" />,
        run: () => {
          onClose();
          navigateTo("/about");
        },
      },
      {
        id: "nav-projects",
        label: "_projects",
        hint: "Systems, embedded & web work",
        group: "Navigation",
        keywords: "projects repos rust genubar esp32 portfolio",
        icon: <FolderGit2 className="h-4 w-4" />,
        run: () => {
          onClose();
          navigateTo("/projects");
        },
      },
      {
        id: "nav-resume",
        label: "_resume",
        hint: "View CV & PDF",
        group: "Navigation",
        keywords: "resume cv pdf experience education career",
        icon: <FileText className="h-4 w-4" />,
        run: () => {
          onClose();
          navigateTo("/resume");
        },
      },
      {
        id: "nav-contact",
        label: "_contact_me",
        hint: "Send a message",
        group: "Navigation",
        keywords: "contact email message telegram",
        icon: <Mail className="h-4 w-4" />,
        run: () => {
          onClose();
          navigateTo("/contact");
        },
      },
      {
        id: "act-download-pdf",
        label: "Download Resume PDF",
        hint: "/resume.pdf",
        group: "Actions",
        keywords: "download resume cv pdf export",
        icon: <Download className="h-4 w-4" />,
        run: () => {
          window.open("/resume.pdf?download=1", "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "act-copy-email",
        label: copiedEmail ? "Email copied" : `Copy ${siteConfig.email}`,
        hint: "Clipboard",
        group: "Actions",
        keywords: "copy email mail contact clipboard",
        icon: copiedEmail ? (
          <Check className="text-green h-4 w-4" />
        ) : (
          <Copy className="h-4 w-4" />
        ),
        run: () => {
          navigator.clipboard?.writeText(siteConfig.email);
          setCopiedEmail(true);
          window.setTimeout(() => {
            setCopiedEmail(false);
            onClose();
          }, 650);
        },
      },
      {
        id: "link-github",
        label: "github.com/maxim-mertsalov",
        hint: "GitHub profile",
        group: "Links",
        keywords: "github code repositories profile",
        icon: <Code2 className="h-4 w-4" />,
        run: () => {
          window.open(siteConfig.links.github, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "link-genubar",
        label: "github.com/genubar",
        hint: "GNOME global menu org",
        group: "Links",
        keywords: "genubar gnome rust linux org",
        icon: <ExternalLink className="h-4 w-4" />,
        run: () => {
          window.open(siteConfig.links.genubar, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "link-linkedin",
        label: "LinkedIn",
        hint: "linkedin.com/in/maksym-mertsalov",
        group: "Links",
        keywords: "linkedin career work profile",
        icon: <ExternalLink className="h-4 w-4" />,
        run: () => {
          window.open(siteConfig.links.linkedin, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "link-telegram",
        label: "Telegram",
        hint: "@maxmertsalov",
        group: "Links",
        keywords: "telegram chat dm message",
        icon: <ExternalLink className="h-4 w-4" />,
        run: () => {
          window.open(siteConfig.links.telegram, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
    ],
    [copiedEmail, navigateTo, onClose]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.keywords.includes(q)
    );
  }, [commands, query]);

  const activeIndex = filtered.length === 0 ? 0 : Math.min(selectedIndex, filtered.length - 1);

  useEffect(() => {
    if (!open) return;

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);

    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    itemRefs.current.get(activeIndex)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  if (!open) return null;

  const handleClose = () => {
    setQuery("");
    setSelectedIndex(0);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      handleClose();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filtered.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % filtered.length);
      }
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length > 0) {
        setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
      return;
    }
    if (e.key === "Enter" && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].run();
    }
  };

  const groups = Array.from(new Set(filtered.map((item) => item.group)));

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-[14vh] backdrop-blur-xs"
      onClick={handleClose}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="border-border bg-bg w-full max-w-lg overflow-hidden rounded-xl border shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-border flex items-center gap-3 border-b px-4 py-3">
          <Search className="text-fg-subtle h-4 w-4 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command or jump to..."
            className="text-fg placeholder:text-fg-subtle w-full bg-transparent text-sm outline-none"
          />
          <kbd className="border-border text-fg-subtle rounded border px-1.5 py-0.5 text-[10px]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="text-fg-subtle px-3 py-8 text-center text-xs">
              No matching commands for &quot;{query}&quot;
            </div>
          ) : (
            groups.map((group) => (
              <div key={group} className="mb-2 last:mb-0">
                <div className="text-fg-subtle px-2.5 py-1 text-[11px] uppercase tracking-wider">
                  {group}
                </div>
                {filtered
                  .filter((item) => item.group === group)
                  .map((item) => {
                    const flatIndex = filtered.indexOf(item);
                    const isSelected = flatIndex === activeIndex;
                    return (
                      <button
                        key={item.id}
                        ref={(el) => {
                          if (el) itemRefs.current.set(flatIndex, el);
                          else itemRefs.current.delete(flatIndex);
                        }}
                        type="button"
                        onMouseEnter={() => setSelectedIndex(flatIndex)}
                        onClick={item.run}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-left text-sm transition-colors",
                          isSelected
                            ? "bg-hover text-fg"
                            : "text-fg-muted hover:bg-hover hover:text-fg"
                        )}
                      >
                        <span className="flex items-center gap-2.5">
                          <span className={isSelected ? "text-accent" : "text-fg-subtle"}>
                            {item.icon}
                          </span>
                          <span>{item.label}</span>
                        </span>
                        <span className="text-fg-subtle text-xs">{item.hint}</span>
                      </button>
                    );
                  })}
              </div>
            ))
          )}
        </div>

        <div className="border-border text-fg-subtle flex items-center justify-between border-t px-4 py-2 text-[11px]">
          <span>↑↓ navigate · ↵ select</span>
          <span>⌘K toggle</span>
        </div>
      </div>
    </div>
  );
}
