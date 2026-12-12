"use client";

import { useSyncExternalStore } from "react";
import {
  ACHIEVEMENTS,
  ACHIEVEMENTS_CHANGE_EVENT,
  getUnlockedAchievements,
} from "@/lib/achievements";

function subscribe(callback: () => void) {
  window.addEventListener(ACHIEVEMENTS_CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(ACHIEVEMENTS_CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getUnlockedCount() {
  return getUnlockedAchievements().length;
}

export function TrophyCounter() {
  const count = useSyncExternalStore(subscribe, getUnlockedCount, () => 0);

  return (
    <span
      className="text-fg-subtle/70 text-[11px]"
      title="Try typing 'achievements' in the terminal"
    >
      trophies: {count}/{ACHIEVEMENTS.length}
    </span>
  );
}
