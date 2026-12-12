"use client";

import dynamic from "next/dynamic";
import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { useShell } from "@components/shell/window-shell";
import { resetAllAchievements, unlockAchievement } from "@/lib/achievements";
import type { PublicProfile } from "@/lib/content";
import { runTerminalCommand } from "./terminal-commands";

const SnakeModal = dynamic(
  () => import("./snake-modal").then((mod) => mod.SnakeModal),
  { ssr: false }
);

const HackModal = dynamic(
  () => import("./hack-modal").then((mod) => mod.HackModal),
  { ssr: false }
);

type TerminalEntry = {
  id: number;
  command: string;
  lines: string[];
  danger?: boolean;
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
  const hollowCountRef = useRef(0);
  const wipeTimersRef = useRef<number[]>([]);

  const [clock, setClock] = useState<string>("--:--");
  const [input, setInput] = useState("");
  const [entries, setEntries] = useState<TerminalEntry[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [snakeOpen, setSnakeOpen] = useState(false);
  const [hackOpen, setHackOpen] = useState(false);
  const [halted, setHalted] = useState(false);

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

  useEffect(() => {
    const timers = wipeTimersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const appendEntry = (command: string, lines: string[], danger = false) => {
    const id = nextIdRef.current++;
    setEntries((prev) => [...prev.slice(-14), { id, command, lines, danger }]);
    return id;
  };

  const execute = (raw: string) => {
    if (halted) return;
    const trimmed = raw.trim();
    if (!trimmed) return;

    const nextHistory = [...history.slice(-29), trimmed];
    setHistory(nextHistory);
    setHistoryIdx(-1);

    const firstWord = trimmed.split(/\s+/)[0]?.toLowerCase();
    const hollowIdx =
      firstWord === "hollow" || firstWord === "knight" || firstWord === "hornet"
        ? hollowCountRef.current++
        : hollowCountRef.current;

    const action = runTerminalCommand(trimmed, profile, history, hollowIdx);

    if (action.type === "clear") {
      setEntries([]);
      return;
    }

    if (action.type === "wipe") {
      setHalted(true);
      resetAllAchievements();
      const entryId = appendEntry(trimmed, [action.lines[0]], true);
      action.lines.slice(1).forEach((line, idx) => {
        const timer = window.setTimeout(() => {
          setEntries((prev) =>
            prev.map((entry) =>
              entry.id === entryId
                ? { ...entry, lines: [...entry.lines, line] }
                : entry
            )
          );
        }, (idx + 1) * 180);
        wipeTimersRef.current.push(timer);
      });
      return;
    }

    appendEntry(trimmed, action.lines);

    if (action.type === "navigate") {
      navigateTo(action.href);
    } else if (action.type === "external") {
      window.open(action.url, "_blank", "noopener,noreferrer");
    } else if (action.type === "snake") {
      setSnakeOpen(true);
    } else if (action.type === "hack") {
      setHackOpen(true);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    execute(input);
    setInput("");
  };

  const onInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (history.length === 0) return;

    if (e.key === "ArrowUp") {
      e.preventDefault();
      const nextIdx =
        historyIdx === -1 ? history.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx === -1) return;
      if (historyIdx >= history.length - 1) {
        setHistoryIdx(-1);
        setInput("");
      } else {
        const nextIdx = historyIdx + 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  };

  const handleCloseSnake = (score: number, best: number) => {
    setSnakeOpen(false);
    appendEntry("bin/snake", [`exited · score: ${score} (best: ${best})`]);
    window.setTimeout(() => inputRef.current?.focus(), 20);
  };

  const handleCloseHack = (won: boolean) => {
    setHackOpen(false);
    appendEntry("hack .secrets", [
      won
        ? "\"That's not how this works. That's not how any of this works.\""
        : "hack: aborted (.secrets locked)",
    ]);
    window.setTimeout(() => inputRef.current?.focus(), 20);
  };

  return (
    <>
      <div
        className="border-border bg-bg flex w-full flex-col overflow-hidden rounded-xl border shadow-2xl"
        onClick={() => !halted && inputRef.current?.focus()}
      >
        <div className="border-border bg-surface-raised/60 flex items-center justify-between border-b px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            <span
              onClick={(e) => {
                e.stopPropagation();
                unlockAchievement("kill_9");
              }}
              className="bg-border h-2.5 w-2.5 rounded-full"
            />
            <span className="bg-border h-2.5 w-2.5 rounded-full" />
            <span className="bg-border h-2.5 w-2.5 rounded-full" />
            <span className="text-fg-muted ml-2">
              {halted ? "kernel panic" : "maksym@bratislava ~"}
            </span>
          </div>
          <span className="text-fg-subtle">{clock} CET</span>
        </div>

        <div
          ref={outputRef}
          className="max-h-[300px] min-h-[230px] space-y-3 overflow-y-auto p-4 text-xs leading-relaxed"
        >
          {!halted && (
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
          )}

          {entries.map((entry) => (
            <div key={entry.id} className="space-y-1">
              <div className="text-fg">
                <span className={entry.danger ? "text-red" : "text-green"}>$</span>{" "}
                {entry.command}
              </div>
              <div className={entry.danger ? "text-red/90 pl-3" : "text-fg-muted pl-3"}>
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
            <span className={halted ? "text-red select-none" : "text-green select-none"}>
              {halted ? "#" : "$"}
            </span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              disabled={halted}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onInputKeyDown}
              placeholder={
                halted
                  ? "system halted — reload page to recover"
                  : "type 'help' or click a command..."
              }
              aria-label="Interactive terminal input"
              autoComplete="off"
              spellCheck={false}
              className="text-fg placeholder:text-fg-subtle w-full bg-transparent outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
          </form>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                disabled={halted}
                onClick={(e) => {
                  e.stopPropagation();
                  execute(cmd);
                }}
                className="border-border bg-bg text-fg-muted hover:border-fg-subtle hover:text-fg cursor-pointer rounded border px-2 py-0.5 text-[11px] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
              >
                {cmd}
              </button>
            ))}
          </div>
        </div>
      </div>

      {snakeOpen && <SnakeModal onClose={handleCloseSnake} />}
      {hackOpen && (
        <HackModal
          onWin={() => unlockAchievement("hackerman")}
          onClose={handleCloseHack}
        />
      )}
    </>
  );
}
