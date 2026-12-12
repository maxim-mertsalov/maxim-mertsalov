"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw, X } from "lucide-react";
import { SNAKE_BEST_STORAGE_KEY, unlockAchievement } from "@/lib/achievements";

type Point = { x: number; y: number };

const COLS = 18;
const ROWS = 14;
const CELL = 20;
const TICK_MS = 120;
const BEST_KEY = SNAKE_BEST_STORAGE_KEY;

const INITIAL_SNAKE: Point[] = [
  { x: 6, y: 7 },
  { x: 5, y: 7 },
  { x: 4, y: 7 },
];

function spawnFood(snake: Point[]): Point {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  const free: Point[] = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (!occupied.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  return free[Math.floor(Math.random() * free.length)] ?? { x: 10, y: 7 };
}

function readBestScore(): number {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function SnakeModal({
  onClose,
}: {
  onClose: (score: number, best: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const snakeRef = useRef<Point[]>([...INITIAL_SNAKE]);
  const dirRef = useRef<Point>({ x: 1, y: 0 });
  const nextDirRef = useRef<Point>({ x: 1, y: 0 });
  const foodRef = useRef<Point>({ x: 12, y: 7 });
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(readBestScore);
  const [paused, setPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const scoreRef = useRef(0);
  const bestRef = useRef(best);

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#010409";
    ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        ctx.fillStyle = "#161b22";
        ctx.beginPath();
        ctx.roundRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4, 3);
        ctx.fill();
      }
    }

    const food = foodRef.current;
    ctx.fillStyle = "#f78166";
    ctx.beginPath();
    ctx.roundRect(food.x * CELL + 3, food.y * CELL + 3, CELL - 6, CELL - 6, 4);
    ctx.fill();

    snakeRef.current.forEach((part, idx) => {
      ctx.fillStyle = idx === 0 ? "#3fb950" : "#26a641";
      ctx.beginPath();
      ctx.roundRect(part.x * CELL + 2, part.y * CELL + 2, CELL - 4, CELL - 4, 4);
      ctx.fill();
    });
  }, []);

  const setDirection = useCallback((dx: number, dy: number) => {
    const curr = dirRef.current;
    if (curr.x + dx === 0 && curr.y + dy === 0) return;
    nextDirRef.current = { x: dx, y: dy };
  }, []);

  const restart = useCallback(() => {
    snakeRef.current = [...INITIAL_SNAKE];
    dirRef.current = { x: 1, y: 0 };
    nextDirRef.current = { x: 1, y: 0 };
    foodRef.current = spawnFood(INITIAL_SNAKE);
    scoreRef.current = 0;
    setScore(0);
    setPaused(false);
    setGameOver(false);
    draw();
  }, [draw]);

  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    if (paused || gameOver) return;

    const timer = window.setInterval(() => {
      dirRef.current = nextDirRef.current;
      const snake = snakeRef.current;
      const head = {
        x: snake[0].x + dirRef.current.x,
        y: snake[0].y + dirRef.current.y,
      };

      const hitWall = head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS;
      const hitSelf = snake.some((p) => p.x === head.x && p.y === head.y);
      if (hitWall || hitSelf) {
        setGameOver(true);
        return;
      }

      const ate = head.x === foodRef.current.x && head.y === foodRef.current.y;
      const nextSnake = ate ? [head, ...snake] : [head, ...snake.slice(0, -1)];
      snakeRef.current = nextSnake;

      if (ate) {
        const nextScore = scoreRef.current + 1;
        scoreRef.current = nextScore;
        setScore(nextScore);
        if (nextScore >= 3) unlockAchievement("import_python");
        if (nextScore >= 10) unlockAchievement("senior_python");
        if (nextScore > bestRef.current) {
          bestRef.current = nextScore;
          setBest(nextScore);
          try {
            window.localStorage.setItem(BEST_KEY, String(nextScore));
          } catch {
            // Ignore storage issues
          }
        }
        foodRef.current = spawnFood(nextSnake);
      }

      draw();
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [paused, gameOver, draw]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose(scoreRef.current, bestRef.current);
        return;
      }
      if (e.key === " " && !gameOver) {
        e.preventDefault();
        setPaused((p) => !p);
        return;
      }
      if ((e.key === "Enter" || e.key.toLowerCase() === "r") && gameOver) {
        e.preventDefault();
        restart();
        return;
      }

      const key = e.key.toLowerCase();
      if (key === "arrowup" || key === "w") {
        e.preventDefault();
        setDirection(0, -1);
      } else if (key === "arrowdown" || key === "s") {
        e.preventDefault();
        setDirection(0, 1);
      } else if (key === "arrowleft" || key === "a") {
        e.preventDefault();
        setDirection(-1, 0);
      } else if (key === "arrowright" || key === "d") {
        e.preventDefault();
        setDirection(1, 0);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [gameOver, onClose, restart, setDirection]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Snake game"
      onClick={() => onClose(scoreRef.current, bestRef.current)}
    >
      <div
        className="border-border bg-surface w-full max-w-[408px] overflow-hidden rounded-xl border shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-border bg-surface-raised/70 flex items-center justify-between border-b px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-green">bin/snake</span>
            <span className="text-fg-subtle">
              score: <span className="text-fg">{score}</span> · best:{" "}
              <span className="text-accent">{best}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => onClose(scoreRef.current, bestRef.current)}
            className="text-fg-muted hover:text-fg cursor-pointer rounded p-1"
            aria-label="Close game"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="bg-bg relative flex justify-center p-4">
          <canvas
            ref={canvasRef}
            width={COLS * CELL}
            height={ROWS * CELL}
            className="border-border h-auto max-w-full rounded-lg border"
          />

          {(paused || gameOver) && (
            <div className="absolute inset-4 flex flex-col items-center justify-center gap-3 rounded-lg bg-black/70 text-xs">
              <div className={gameOver ? "text-red text-sm" : "text-fg text-sm"}>
                {gameOver ? "GAME OVER" : "PAUSED"}
              </div>
              {gameOver ? (
                <button
                  type="button"
                  onClick={restart}
                  className="border-accent/60 bg-accent/15 text-fg hover:bg-accent/25 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>play again</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setPaused(false)}
                  className="border-border bg-surface text-fg cursor-pointer rounded-md border px-3 py-1.5"
                >
                  resume
                </button>
              )}
            </div>
          )}
        </div>

        <div className="border-border bg-surface/70 flex flex-col items-center gap-2.5 border-t px-4 py-3 text-[11px]">
          <div className="grid grid-cols-3 gap-1.5 sm:hidden">
            <div />
            <button
              type="button"
              onClick={() => setDirection(0, -1)}
              className="border-border bg-bg text-fg flex h-9 w-9 cursor-pointer items-center justify-center rounded border"
              aria-label="Up"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => setDirection(-1, 0)}
              className="border-border bg-bg text-fg flex h-9 w-9 cursor-pointer items-center justify-center rounded border"
              aria-label="Left"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setDirection(0, 1)}
              className="border-border bg-bg text-fg flex h-9 w-9 cursor-pointer items-center justify-center rounded border"
              aria-label="Down"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setDirection(1, 0)}
              className="border-border bg-bg text-fg flex h-9 w-9 cursor-pointer items-center justify-center rounded border"
              aria-label="Right"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="text-fg-subtle flex w-full items-center justify-between">
            <span>WASD / arrows · space pause</span>
            <span>ESC quit</span>
          </div>
        </div>
      </div>
    </div>
  );
}
