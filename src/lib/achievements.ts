export type AchievementId =
  | "hackerman"
  | "meow"
  | "idle"
  | "segfault"
  | "import_python"
  | "senior_python"
  | "nervous_tic"
  | "kill_9"
  | "classified";

export type AchievementDef = {
  id: AchievementId;
  title: string;
  description: string;
};

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "hackerman",
    title: "Hackerman",
    description: "Broke into .secrets. You're in. Mostly.",
  },
  {
    id: "meow",
    title: "Meow",
    description: "Useless Use of Cat.",
  },
  {
    id: "idle",
    title: "Idle Process",
    description: "0% CPU load. Waiting for input... still waiting... you alive?",
  },
  {
    id: "segfault",
    title: "Segmentation Fault",
    description: "Tried reading memory past EOF. Nothing left down here.",
  },
  {
    id: "import_python",
    title: "import python",
    description: "You're officially a Python developer. Feel free to add it to your CV.",
  },
  {
    id: "senior_python",
    title: "Senior Python Dev",
    description: "No $5,000 bootcamp needed — you just mastered Python.",
  },
  {
    id: "nervous_tic",
    title: "Nervous Tic",
    description: "Clicking the void just to keep your hands busy while thinking? Fair enough.",
  },
  {
    id: "kill_9",
    title: "kill -9",
    description: "This process is immune to close buttons. You'll just have to live with it.",
  },
  {
    id: "classified",
    title: "Classified",
    description: "Recruiters weren't supposed to see that, yet nothing gets past you.",
  },
];

const STORAGE_KEY = "portfolio_achievements_v1";
export const SNAKE_BEST_STORAGE_KEY = "portfolio_snake_best";
export const ACHIEVEMENT_UNLOCK_EVENT = "portfolio:achievement-unlock";
export const ACHIEVEMENTS_CHANGE_EVENT = "portfolio:achievements-change";

const VALID_IDS = new Set<string>(ACHIEVEMENTS.map((a) => a.id));

export function getAchievementById(id: AchievementId): AchievementDef | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}

export function getUnlockedAchievements(): AchievementId[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is AchievementId => typeof item === "string" && VALID_IDS.has(item)
    );
  } catch {
    return [];
  }
}

export function unlockAchievement(id: AchievementId): boolean {
  if (typeof window === "undefined" || !VALID_IDS.has(id)) return false;

  const current = getUnlockedAchievements();
  if (current.includes(id)) return false;

  const next = [...current, id];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Still show toast even if storage is unavailable
  }

  window.dispatchEvent(new CustomEvent(ACHIEVEMENT_UNLOCK_EVENT, { detail: { id } }));
  window.dispatchEvent(new Event(ACHIEVEMENTS_CHANGE_EVENT));
  return true;
}

export function resetAllAchievements(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(SNAKE_BEST_STORAGE_KEY);
    window.localStorage.removeItem("portfolio_ach_hackerman");
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new Event(ACHIEVEMENTS_CHANGE_EVENT));
}
