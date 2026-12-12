"use client";

import { useEffect, useState } from "react";
import { RotateCcw, ShieldAlert, ShieldCheck, X } from "lucide-react";
import { cn } from "@/lib/utils";

const WORD_POOL = [
  "STACK",
  "TRACK",
  "TRACE",
  "CRATE",
  "TRAIT",
  "FRAME",
  "BYTES",
  "NODES",
  "CORES",
  "PORTS",
  "SOCKS",
  "LOCKS",
  "CLOCK",
  "BLOCK",
  "SHELL",
  "SHIFT",
];

// Safe filler chars without bracket openers/closers so only real pairs act as brackets
const FILLER = "!@#$%^&*-_=+|;:,./?";
const BRACKET_PAIRS: [string, string][] = [
  ["(", ")"],
  ["[", "]"],
  ["{", "}"],
  ["<", ">"],
];

const MAX_ATTEMPTS = 4;
const ROWS_PER_COL = 8;
const TOTAL_ROWS = ROWS_PER_COL * 2;
const ROW_WIDTH = 12;

type RowToken =
  | { kind: "char"; text: string }
  | { kind: "word"; text: string }
  | { kind: "bracket"; id: string; text: string; replenish: boolean };

type MemoryRow = {
  addr: string;
  tokens: RowToken[];
};

type HackPuzzle = {
  password: string;
  dudOrder: string[];
  rows: MemoryRow[];
};

function randomFillerTokens(len: number): RowToken[] {
  const out: RowToken[] = [];
  for (let i = 0; i < len; i++) {
    out.push({
      kind: "char",
      text: FILLER[Math.floor(Math.random() * FILLER.length)],
    });
  }
  return out;
}

function likeness(guess: string, target: string): number {
  let matches = 0;
  for (let i = 0; i < target.length; i++) {
    if (guess[i] === target[i]) matches++;
  }
  return matches;
}

function createPuzzle(): HackPuzzle {
  const shuffled = [...WORD_POOL].sort(() => Math.random() - 0.5);
  const password = shuffled[0];

  const distractors = shuffled
    .slice(1)
    .sort((a, b) => likeness(b, password) - likeness(a, password))
    .slice(0, 12)
    .sort(() => Math.random() - 0.5)
    .slice(0, 9);

  const words = [password, ...distractors].sort(() => Math.random() - 0.5);
  const rowOrder = Array.from({ length: TOTAL_ROWS }, (_, i) => i).sort(
    () => Math.random() - 0.5
  );

  const wordByRow = new Map<number, string>();
  rowOrder.slice(0, words.length).forEach((rowIdx, idx) => {
    wordByRow.set(rowIdx, words[idx]);
  });

  // Put interactive bracket pairs into 4 of the remaining rows (1 replenish + 3 dud removers)
  const bracketRowList = rowOrder.slice(words.length, words.length + 4);
  const bracketRows = new Set(bracketRowList);
  const replenishRow = bracketRowList[0];

  const baseAddr = 0xf9a0 + Math.floor(Math.random() * 8) * 16;
  const rows: MemoryRow[] = Array.from({ length: TOTAL_ROWS }, (_, i) => {
    const addr = `0x${(baseAddr + i * 16).toString(16).toUpperCase()}`;
    const word = wordByRow.get(i);

    if (word) {
      const offset = Math.floor(Math.random() * (ROW_WIDTH - word.length + 1));
      const after = ROW_WIDTH - offset - word.length;
      return {
        addr,
        tokens: [
          ...randomFillerTokens(offset),
          { kind: "word", text: word },
          ...randomFillerTokens(after),
        ],
      };
    }

    if (bracketRows.has(i)) {
      const [open, close] =
        BRACKET_PAIRS[Math.floor(Math.random() * BRACKET_PAIRS.length)];
      const innerLen = 1 + Math.floor(Math.random() * 3);
      const inner = randomFillerTokens(innerLen)
        .map((t) => t.text)
        .join("");
      const bracketText = `${open}${inner}${close}`;
      const offset = Math.floor(
        Math.random() * (ROW_WIDTH - bracketText.length + 1)
      );
      const after = ROW_WIDTH - offset - bracketText.length;
      return {
        addr,
        tokens: [
          ...randomFillerTokens(offset),
          {
            kind: "bracket",
            id: `brk-${i}`,
            text: bracketText,
            replenish: i === replenishRow,
          },
          ...randomFillerTokens(after),
        ],
      };
    }

    return { addr, tokens: randomFillerTokens(ROW_WIDTH) };
  });

  const dudOrder = [...distractors].sort(() => Math.random() - 0.5);
  return { password, dudOrder, rows };
}

export function HackModal({
  onWin,
  onClose,
}: {
  onWin?: () => void;
  onClose: (won: boolean) => void;
}) {
  const [puzzle, setPuzzle] = useState<HackPuzzle>(createPuzzle);
  const [attempts, setAttempts] = useState(MAX_ATTEMPTS);
  const [removedWords, setRemovedWords] = useState<string[]>([]);
  const [usedBrackets, setUsedBrackets] = useState<string[]>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [log, setLog] = useState<string[]>([
    "Password required.",
    "Select word or bracket pair.",
  ]);
  const [status, setStatus] = useState<"playing" | "won" | "lost">("playing");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose(status === "won");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, status]);

  const reset = () => {
    setPuzzle(createPuzzle());
    setAttempts(MAX_ATTEMPTS);
    setRemovedWords([]);
    setUsedBrackets([]);
    setHovered(null);
    setLog(["Password required.", "Select word or bracket pair."]);
    setStatus("playing");
  };

  const pushLog = (...entries: string[]) => {
    setLog((prev) => [...prev, ...entries].slice(-8));
  };

  const handleWordClick = (word: string) => {
    if (status !== "playing") return;

    if (word === puzzle.password) {
      setStatus("won");
      pushLog(`> ${word}`, "Exact match!", "ACCESS GRANTED.");
      onWin?.();
      return;
    }

    const score = likeness(word, puzzle.password);
    const left = attempts - 1;
    setAttempts(left);

    if (left <= 0) {
      setStatus("lost");
      pushLog(
        `> ${word}`,
        `Likeness=${score}/${puzzle.password.length}`,
        "LOCKOUT INITIATED."
      );
    } else {
      pushLog(
        `> ${word}`,
        "Entry denied.",
        `Likeness=${score}/${puzzle.password.length}`
      );
    }
  };

  const handleBracketClick = (id: string, text: string, replenish: boolean) => {
    if (status !== "playing" || usedBrackets.includes(id)) return;
    setUsedBrackets((prev) => [...prev, id]);

    if (replenish && attempts < MAX_ATTEMPTS) {
      setAttempts(MAX_ATTEMPTS);
      pushLog(`> ${text}`, "Allowance replenished.");
      return;
    }

    const victim = puzzle.dudOrder.find((w) => !removedWords.includes(w));
    if (victim) {
      setRemovedWords((prev) => [...prev, victim]);
      pushLog(`> ${text}`, "Dud removed.");
      return;
    }

    pushLog(`> ${text}`, "No effect.");
  };

  const leftRows = puzzle.rows.slice(0, ROWS_PER_COL);
  const rightRows = puzzle.rows.slice(ROWS_PER_COL);

  const renderColumn = (rows: MemoryRow[]) => (
    <div className="space-y-1">
      {rows.map((row) => (
        <div key={row.addr} className="flex items-center gap-2.5 text-xs leading-5">
          <span className="text-green/60 shrink-0 select-none">{row.addr}</span>
          <span className="inline-flex tracking-wide">
            {row.tokens.map((tok, idx) => {
              if (tok.kind === "word") {
                if (removedWords.includes(tok.text)) {
                  return Array.from({ length: tok.text.length }, (_, cIdx) => (
                    <span
                      key={`${idx}-${cIdx}`}
                      onMouseEnter={() => setHovered(".")}
                      onMouseLeave={() => setHovered(null)}
                      className="text-green/40 hover:bg-green hover:text-bg cursor-default select-none"
                    >
                      .
                    </span>
                  ));
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={status !== "playing"}
                    onMouseEnter={() => setHovered(tok.text)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => handleWordClick(tok.text)}
                    className="text-green hover:bg-green hover:text-bg cursor-pointer font-semibold transition-colors disabled:cursor-default"
                  >
                    {tok.text}
                  </button>
                );
              }

              if (tok.kind === "bracket" && !usedBrackets.includes(tok.id)) {
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={status !== "playing"}
                    onMouseEnter={() => setHovered(tok.text)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() =>
                      handleBracketClick(tok.id, tok.text, tok.replenish)
                    }
                    className="text-green/70 hover:bg-green hover:text-bg cursor-pointer transition-colors disabled:cursor-default"
                  >
                    {tok.text}
                  </button>
                );
              }

              // Plain filler char or already-used bracket rendered per-char
              return Array.from(tok.text).map((ch, cIdx) => (
                <span
                  key={`${idx}-${cIdx}`}
                  onMouseEnter={() => setHovered(ch)}
                  onMouseLeave={() => setHovered(null)}
                  className="text-green/55 hover:bg-green hover:text-bg cursor-default select-none"
                >
                  {ch}
                </span>
              ));
            })}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Terminal decryption minigame"
      onClick={() => onClose(status === "won")}
    >
      <div
        className="border-green/40 bg-bg w-full max-w-2xl overflow-hidden rounded-xl border font-mono shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-green/30 bg-surface-raised/60 flex items-center justify-between border-b px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            {status === "won" ? (
              <ShieldCheck className="text-green h-4 w-4" />
            ) : (
              <ShieldAlert className="text-accent h-4 w-4" />
            )}
            <span className="text-green">TERMLINK PROTOCOL · .secrets</span>
          </div>
          <button
            type="button"
            onClick={() => onClose(status === "won")}
            className="text-fg-muted hover:text-fg cursor-pointer rounded p-1"
            aria-label="Close hack terminal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-green/90">
              {attempts} ATTEMPT{attempts === 1 ? "" : "S"} LEFT:
            </span>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: MAX_ATTEMPTS }, (_, i) => (
                <span
                  key={i}
                  className={cn(
                    "inline-block h-3 w-3 rounded-[2px]",
                    i < attempts ? "bg-green" : "bg-border/60"
                  )}
                />
              ))}
            </div>
          </div>

          {status === "won" ? (
            <div className="border-green/40 bg-green/10 space-y-3 rounded-lg border p-5 text-center">
              <div className="text-green text-xs uppercase tracking-widest">
                [ .secrets decrypted ]
              </div>
              <p className="text-fg text-sm sm:text-base">
                &ldquo;That&apos;s not how this works. That&apos;s not how any of this works.&rdquo;
              </p>
              <button
                type="button"
                onClick={() => onClose(true)}
                className="border-green/50 bg-bg text-green hover:bg-green/15 mt-2 cursor-pointer rounded-md border px-3.5 py-1.5 text-xs transition-colors"
              >
                close terminal
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_180px]">
              <div className="border-border bg-surface/60 grid grid-cols-1 gap-x-6 gap-y-1 rounded-lg border p-3.5 sm:grid-cols-2">
                {renderColumn(leftRows)}
                {renderColumn(rightRows)}
              </div>

              <div className="border-border bg-surface/40 flex flex-col justify-between rounded-lg border p-3 text-[11px]">
                <div className="space-y-1 text-green/85">
                  {log.map((line, idx) => (
                    <div
                      key={idx}
                      className={
                        line.includes("LOCKOUT") || line.includes("denied")
                          ? "text-accent"
                          : line.includes("Dud") || line.includes("replenished")
                            ? "text-blue"
                            : undefined
                      }
                    >
                      {line}
                    </div>
                  ))}
                </div>

                <div className="border-border/70 mt-3 border-t pt-2">
                  {status === "lost" ? (
                    <button
                      type="button"
                      onClick={reset}
                      className="border-accent/60 bg-accent/15 text-fg hover:bg-accent/25 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded border py-1.5 text-[11px]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>retry</span>
                    </button>
                  ) : (
                    <div className="text-green truncate">
                      &gt; {hovered ?? "_"}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="text-fg-subtle flex justify-end text-[11px]">
            <span>ESC exit</span>
          </div>
        </div>
      </div>
    </div>
  );
}
