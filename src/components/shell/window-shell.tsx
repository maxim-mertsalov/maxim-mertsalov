"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Header } from "./header";
import { CommandPalette } from "./command-palette";

type ShellContextValue = {
  navigateTo: (href: string) => void;
  openCommandPalette: () => void;
  isExpanded: boolean;
  isHome: boolean;
  pendingHref: string | null;
};

const ShellContext = createContext<ShellContextValue | null>(null);

export function useShell() {
  const ctx = useContext(ShellContext);
  if (!ctx) {
    throw new Error("useShell must be used inside WindowShell");
  }
  return ctx;
}

const EXPAND_SCROLL_DISTANCE = 200;
const CONTRACT_NAV_DELAY_MS = 160;
const CONTRACT_TOTAL_MS = 270;

export function WindowShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";

  const frameRef = useRef<HTMLDivElement>(null);
  const bezelRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);

  const [isExpanded, setIsExpanded] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  const [contracting, setContracting] = useState(false);
  const [contractAnimate, setContractAnimate] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    const bezel = bezelRef.current;

    if (!isHome) {
      frame?.style.setProperty("--expand", "0");
      bezel?.style.setProperty("--expand", "0");
      return;
    }

    let rafId = 0;

    const syncScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      const progress = Math.min(1, Math.max(0, y / EXPAND_SCROLL_DISTANCE));
      frame?.style.setProperty("--expand", progress.toFixed(4));
      bezel?.style.setProperty("--expand", progress.toFixed(4));
      setIsExpanded((prev) => (progress > 0.85 ? true : progress < 0.75 ? false : prev));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncScroll);
      }
    };

    syncScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isHome]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const navigateTo = useCallback(
    (href: string) => {
      if (href === pathname) {
        if (isHome && window.scrollY > 0) {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const isDesktop = window.innerWidth >= 768;
      const shouldContract =
        isHome && isDesktop && window.scrollY > 24 && !prefersReducedMotion;

      if (!shouldContract) {
        router.push(href);
        return;
      }

      clearTimers();
      setPendingHref(href);
      setContracting(true);
      setContractAnimate(false);

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setContractAnimate(true);
        });
      });

      const pushTimer = window.setTimeout(() => {
        router.push(href);
        window.scrollTo({ top: 0, behavior: "instant" });
      }, CONTRACT_NAV_DELAY_MS);

      const finishTimer = window.setTimeout(() => {
        setContracting(false);
        setContractAnimate(false);
        setPendingHref(null);
      }, CONTRACT_TOTAL_MS);

      timersRef.current.push(pushTimer, finishTimer);
    },
    [pathname, isHome, router, clearTimers]
  );

  const openCommandPalette = useCallback(() => {
    setCommandOpen(true);
  }, []);

  const contextValue = useMemo(
    () => ({
      navigateTo,
      openCommandPalette,
      isExpanded: isHome && isExpanded,
      isHome,
      pendingHref,
    }),
    [navigateTo, openCommandPalette, isHome, isExpanded, pendingHref]
  );

  return (
    <ShellContext.Provider value={contextValue}>
      <div
        ref={frameRef}
        className={cn("window-frame", isHome ? "window-frame--home" : "window-frame--app")}
        data-mode={isHome ? "home" : "app"}
        data-expanded={isHome && isExpanded ? "true" : "false"}
      >
        <Header />
        <main key={pathname} className="window-main page-enter">
          {children}
        </main>
      </div>

      {isHome && (
        <div
          ref={bezelRef}
          className="home-bottom-bezel hidden md:block"
          aria-hidden="true"
        >
          <div className="home-bottom-bezel__cap" />
        </div>
      )}

      {contracting && (
        <div
          className={cn("shell-contract-stage", contractAnimate && "is-contracted")}
          aria-hidden="true"
        >
          <div className="shell-contract-window">
            <Header previewHref={pendingHref ?? undefined} />
            <div className="flex-1 bg-surface" />
          </div>
        </div>
      )}

      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
    </ShellContext.Provider>
  );
}
