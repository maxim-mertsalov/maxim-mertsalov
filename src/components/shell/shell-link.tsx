"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import { useShell } from "./window-shell";

type ShellLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
};

export function ShellLink({ href, onClick, ...props }: ShellLinkProps) {
  const { navigateTo } = useShell();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }

    if (href.startsWith("/")) {
      e.preventDefault();
      navigateTo(href);
    }
  };

  return <Link href={href} onClick={handleClick} {...props} />;
}
