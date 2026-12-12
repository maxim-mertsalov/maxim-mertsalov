"use client";

import { unlockAchievement } from "@/lib/achievements";

export function SecretCatWord() {
  return (
    <span onClick={() => unlockAchievement("meow")}>
      cat
    </span>
  );
}
