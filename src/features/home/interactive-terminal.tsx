"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import type { PublicProfile } from "@/lib/content";
import { useShell } from "@components/shell/window-shell";

type TerminalEntry = {
  id: number;
  command: string;
  lines: string[];
};

const QUICK_COMMANDS = ["whoami", "stack", "projects", "contact", "help"] as const;

function getLocalTime(timezone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

export function InteractiveTerminal({ profile }: { profile: PublicProfile }) {
  const { navigateTo } = useShell();
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextIdRef = useRef(1);

  const [clock, setClock] = useState<string>("--:--");
  const [input, setInput] = useState("");
  const [entries, setEntries] = useState<TerminalEntry[]>([]);

  useEffect(() => {
    const update = () => setClock(getLocalTime(profile.timezone));
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, [profile.timezone]);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [entries]);

  const execute = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === "clear") {
      setEntries([]);
      return;
    }

    let lines: string[];

    switch (cmd) {
      case "help":
        lines = [
          "available commands:",
          "  whoami     — profile & current role",
          "  stack      — primary languages & systems",
          "  projects   — open /projects",
          "  about      — open /about",
          "  resume     — open /resume",
          "  contact    — open /contact",
          "  github     — open github.com/maxim-mertsalov",
          "  clear      — reset terminal log",
        ];
        break;
      case "whoami":
        lines = [
          `${profile.name} — ${profile.role}`,
          `work  : ${profile.currentWork}`,
          `study : ${profile.currentStudy}`,
          `loc   : ${profile.location}`,
        ];
        break;
      case "stack":
        lines = profile.skillGroups.map(
          (g) => `${g.section}: ${g.items.map((i) => i.name).join(", ")}`
        );
        break;
      case "projects":
      case "ls projects":
        lines = ["opening /projects ..."];
        navigateTo("/projects");
        break;
      case "about":
        lines = ["opening /about ..."];
        navigateTo("/about");
        break;
      case "resume":
      case "cv":
        lines = ["opening /resume ..."];
        navigateTo("/resume");
        break;
      case "contact":
        lines = ["opening /contact ..."];
        navigateTo("/contact");
        break;
      case "github":
        lines = [`opening ${profile.links.github} ...`];
        window.open(profile.links.github, "_blank", "noopener,noreferrer");
        break;
      default:
        lines = [`command not found: ${cmd} (try "help")`];
        break;
    }

    const id = nextIdRef.current++;
    setEntries((prev) => [...prev.slice(-10), { id, command: raw.trim(), lines }]);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    execute(input);
    setInput("");
  };

  return (
    <div
      className="border-border bg-bg flex w-full flex-col overflow-hidden rounded-xl border shadow-2xl"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="border-border bg-surface-raised/60 flex items-center justify-between border-b px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2">
          <span className="bg-border h-2.5 w-2.5 rounded-full" />
          <span className="bg-border h-2.5 w-2.5 rounded-full" />
          <span className="bg-border h-2.5 w-2.5 rounded-full" />
          <span className="text-fg-muted ml-2">maksym@bratislava ~</span>
        </div>
        <span className="text-fg-subtle">{clock} CET</span>
      </div>

      <div
        ref={outputRef}
        className="max-h-[300px] min-h-[230px] space-y-3 overflow-y-auto p-4 text-xs leading-relaxed"
      >
        <div className="space-y-1">
          <div className="text-fg-subtle">
            <span className="text-green">$</span> sysinfo --brief
          </div>
          <div className="border-border/80 mt-2 grid grid-cols-[84px_1fr] gap-x-3 gap-y-1 border-l-2 pl-3">
            <span className="text-comment">role</span>
            <span className="text-fg">{profile.role}</span>
            <span className="text-comment">work</span>
            <span className="text-fg">{profile.currentWork}</span>
            <span className="text-comment">edu</span>
            <span className="text-fg">{profile.currentStudy}</span>
            <span className="text-comment">focus</span>
            <span className="text-accent">Rust · Linux · ESP32-C6 · IoT</span>
            <span className="text-comment">location</span>
            <span className="text-fg-muted">{profile.location}</span>
          </div>
        </div>

        {entries.map((entry) => (
          <div key={entry.id} className="space-y-1">
            <div className="text-fg">
              <span className="text-green">$</span> {entry.command}
            </div>
            <div className="text-fg-muted pl-3">
              {entry.lines.map((line, idx) => (
                <div key={idx} className="whitespace-pre-wrap">
                  {line}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="border-border bg-surface/60 border-t px-4 py-2.5">
        <form onSubmit={onSubmit} className="flex items-center gap-2 text-xs">
          <span className="text-green select-none">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="type 'help' or click a command..."
            aria-label="Interactive terminal input"
            autoComplete="off"
            spellCheck={false}
            className="text-fg placeholder:text-fg-subtle w-full bg-transparent outline-none"
          />
        </form>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                execute(cmd);
              }}
              className="border-border bg-bg text-fg-muted hover:border-fg-subtle hover:text-fg cursor-pointer rounded border px-2 py-0.5 text-[11px] transition-colors"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
