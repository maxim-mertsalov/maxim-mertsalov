"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ACHIEVEMENT_UNLOCK_EVENT,
  getAchievementById,
  unlockAchievement,
  type AchievementDef,
  type AchievementId,
} from "@/lib/achievements";

const IDLE_MS = 2 * 60 * 1000;
const BOTTOM_SETTLE_MS = 450;
const SEGFAULT_BURSTS = 5;
const SEGFAULT_DELTA = 600;
const NERVOUS_CLICKS = 5;

function AchievementBadgeIcon({ id }: { id: AchievementId }) {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      {id === "hackerman" && (
        <>
          <rect x="2" y="4" width="28" height="22" rx="3" fill="#0d1117" stroke="#3fb950" strokeWidth="1.5" />
          <rect x="6" y="10" width="8" height="5" rx="1" fill="#3fb950" />
          <rect x="18" y="10" width="8" height="5" rx="1" fill="#3fb950" />
          <line x1="14" y1="12" x2="18" y2="12" stroke="#3fb950" strokeWidth="1.5" />
          <path d="M9 20L12 18L9 16" stroke="#f78166" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="14" y1="20" x2="22" y2="20" stroke="#e6edf3" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}
      {id === "meow" && (
        <>
          <path d="M6 12L9 5L13 10H19L23 5L26 12V22C26 24.5 23 27 16 27C9 27 6 24.5 6 22V12Z" fill="#0d1117" stroke="#f78166" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="12.5" cy="16" r="1.5" fill="#e6edf3" />
          <circle cx="19.5" cy="16" r="1.5" fill="#e6edf3" />
          <path d="M14.5 20.5L16 22L17.5 20.5" stroke="#f78166" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {id === "idle" && (
        <>
          <circle cx="16" cy="16" r="11" fill="#0d1117" stroke="#8b949e" strokeWidth="1.5" />
          <path d="M16 10V16L20 19" stroke="#2f81f7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {id === "segfault" && (
        <>
          <path d="M16 4L29 26H3L16 4Z" fill="#0d1117" stroke="#ee746b" strokeWidth="1.5" strokeLinejoin="round" />
          <line x1="16" y1="12" x2="16" y2="19" stroke="#ee746b" strokeWidth="2" strokeLinecap="round" />
          <circle cx="16" cy="23" r="1.2" fill="#ee746b" />
        </>
      )}
      {id === "import_python" && (
        <>
          <rect x="4" y="6" width="24" height="20" rx="4" fill="#0d1117" stroke="#3fb950" strokeWidth="1.5" />
          <path d="M9 19H15V13H23" stroke="#3fb950" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="23" cy="13" r="2" fill="#f78166" />
        </>
      )}
      {id === "senior_python" && (
        <>
          <path d="M5 23L8 10L16 15L24 10L27 23H5Z" fill="#0d1117" stroke="#d29922" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="8" cy="9" r="1.5" fill="#d29922" />
          <circle cx="16" cy="7" r="1.5" fill="#d29922" />
          <circle cx="24" cy="9" r="1.5" fill="#d29922" />
        </>
      )}
      {id === "nervous_tic" && (
        <>
          <path d="M10 6L22 17L16 18L19 25L16 26L13 19L9 23V6Z" fill="#0d1117" stroke="#a371f7" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="23" cy="9" r="2" stroke="#f78166" strokeWidth="1.3" />
        </>
      )}
      {id === "kill_9" && (
        <>
          <circle cx="16" cy="16" r="11" fill="#0d1117" stroke="#ee746b" strokeWidth="1.5" />
          <path d="M11.5 11.5L20.5 20.5M20.5 11.5L11.5 20.5" stroke="#ee746b" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {id === "classified" && (
        <>
          <path d="M4 16C7 10.5 11.2 8 16 8C20.8 8 25 10.5 28 16C25 21.5 20.8 24 16 24C11.2 24 7 21.5 4 16Z" fill="#0d1117" stroke="#2f81f7" strokeWidth="1.5" />
          <circle cx="16" cy="16" r="3.5" fill="#2f81f7" />
        </>
      )}
    </svg>
  );
}

export function AchievementToastHost({ isHome }: { isHome: boolean }) {
  const [queue, setQueue] = useState<AchievementDef[]>([]);
  const active = queue[0] ?? null;

  const dismissCurrent = useCallback(() => {
    setQueue((prev) => prev.slice(1));
  }, []);

  useEffect(() => {
    const onUnlock = (event: Event) => {
      const custom = event as CustomEvent<{ id?: AchievementId }>;
      const id = custom.detail?.id;
      if (!id) return;
      const def = getAchievementById(id);
      if (!def) return;
      setQueue((prev) => (prev.some((a) => a.id === def.id) ? prev : [...prev, def]));
    };

    window.addEventListener(ACHIEVEMENT_UNLOCK_EVENT, onUnlock);
    return () => window.removeEventListener(ACHIEVEMENT_UNLOCK_EVENT, onUnlock);
  }, []);

  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(dismissCurrent, 5500);
    return () => window.clearTimeout(timer);
  }, [active, dismissCurrent]);

  // Passive achievement: 2 minutes idle while tab is visible
  useEffect(() => {
    let timer = 0;

    const resetIdleTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (document.visibilityState === "visible") {
          unlockAchievement("idle");
        }
      }, IDLE_MS);
    };

    const events = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"];
    events.forEach((ev) => window.addEventListener(ev, resetIdleTimer, { passive: true }));
    resetIdleTimer();

    return () => {
      window.clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, resetIdleTimer));
    };
  }, []);

  // Passive achievement: persistently trying to scroll past EOF on Home
  useEffect(() => {
    if (!isHome) return;

    let reachedBottomAt = 0;
    let bursts = 0;
    let accumDelta = 0;
    let lastBurstAt = 0;
    let touchStartY = 0;

    const isAtBottom = () =>
      window.scrollY > 200 &&
      window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 4;

    const reset = () => {
      bursts = 0;
      accumDelta = 0;
      lastBurstAt = 0;
    };

    const onScroll = () => {
      if (isAtBottom()) {
        if (reachedBottomAt === 0) reachedBottomAt = Date.now();
      } else {
        reachedBottomAt = 0;
        reset();
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (e.deltaY < 0) {
        reset();
        return;
      }
      if (!isAtBottom()) return;

      const now = Date.now();
      if (reachedBottomAt === 0) {
        reachedBottomAt = now;
        return;
      }
      // Wait past trackpad momentum settle window before counting intentional pushes
      if (now - reachedBottomAt < BOTTOM_SETTLE_MS) return;

      if (lastBurstAt > 0 && now - lastBurstAt > 3000) {
        reset();
      }

      accumDelta += e.deltaY;
      if (now - lastBurstAt >= 220) {
        bursts += 1;
        lastBurstAt = now;
      }

      if (bursts >= SEGFAULT_BURSTS && accumDelta >= SEGFAULT_DELTA) {
        reset();
        unlockAchievement("segfault");
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };

    const onTouchEnd = (e: TouchEvent) => {
      const endY = e.changedTouches[0]?.clientY ?? touchStartY;
      const dy = touchStartY - endY;
      if (dy < -18) {
        reset();
      } else if (dy > 30 && isAtBottom() && reachedBottomAt > 0) {
        const now = Date.now();
        if (now - reachedBottomAt < BOTTOM_SETTLE_MS) return;
        bursts += 1;
        lastBurstAt = now;
        if (bursts >= SEGFAULT_BURSTS) {
          reset();
          unlockAchievement("segfault");
        }
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [isHome]);

  // Passive achievement: clicking the dark void around the home window at the top
  useEffect(() => {
    if (!isHome) return;

    let voidClicks = 0;
    let lastClickAt = 0;

    const onPointerDown = (e: PointerEvent) => {
      const clickedVoid =
        (e.target === document.body || e.target === document.documentElement) &&
        window.scrollY < 40;

      if (!clickedVoid) {
        voidClicks = 0;
        return;
      }

      const now = Date.now();
      if (lastClickAt > 0 && now - lastClickAt > 8000) {
        voidClicks = 0;
      }
      lastClickAt = now;
      voidClicks += 1;

      if (voidClicks >= NERVOUS_CLICKS) {
        voidClicks = 0;
        unlockAchievement("nervous_tic");
      }
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [isHome]);

  if (!active) return null;

  return (
    <div
      key={active.id}
      role="status"
      aria-live="polite"
      onClick={dismissCurrent}
      className="page-enter border-border/90 bg-[#171a21]/95 fixed right-5 bottom-5 z-[60] flex max-w-xs cursor-pointer items-center gap-3 rounded-lg border p-3 shadow-2xl backdrop-blur-md"
    >
      <div className="border-green/40 bg-[#0b1015] flex h-12 w-12 shrink-0 items-center justify-center rounded border shadow-inner">
        <AchievementBadgeIcon id={active.id} />
      </div>

      <div className="min-w-0 font-mono">
        <div className="text-fg-subtle text-[10px] uppercase tracking-wider">
          Achievement Unlocked
        </div>
        <div className="text-fg text-xs font-semibold">{active.title}</div>
        <div className="text-fg-muted mt-0.5 text-[11px] leading-snug">
          {active.description}
        </div>
      </div>
    </div>
  );
}
