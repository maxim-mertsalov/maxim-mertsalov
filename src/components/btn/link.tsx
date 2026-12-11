"use client";

import { ShellLink } from "@components/shell/shell-link";
import s from "./link.module.scss";

type SpecLinkType = {
  children: React.ReactNode;
  isLocal?: boolean;
  href: string;
};

export const SpecLink = ({ children, isLocal = true, href = "/" }: SpecLinkType) => {
  return (
    <span className={s.link}>
      {isLocal ? (
        <ShellLink className={s.a} href={href}>
          {children}
        </ShellLink>
      ) : (
        <a className={s.a} href={href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      )}
      {isLocal ? (
        <ShellLink href={href} className={s.link_label}>
          <span className="bl">Follow link</span>(click)
        </ShellLink>
      ) : (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={s.link_label}
        >
          <span className="bl">Follow link</span>(click)
        </a>
      )}
    </span>
  );
};
