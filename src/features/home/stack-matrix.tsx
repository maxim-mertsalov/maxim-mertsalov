import { Cpu } from "lucide-react";
import type { SkillGroup } from "@/db/schema";
import type { GitHubOverview } from "@/lib/github";
import { SecretCatWord } from "./secret-cat";

type StackMatrixProps = {
  skillGroups: SkillGroup[];
  github: GitHubOverview;
};

export function StackMatrix({ skillGroups, github }: StackMatrixProps) {
  return (
    <section id="stack" className="border-border border-t" aria-label="Tech stack">
      <div className="mx-auto w-full max-w-[1156px] px-5 py-20 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-fg-subtle flex items-center gap-2 text-xs">
              <Cpu className="text-accent h-3.5 w-3.5" />
              <span>
                $ <SecretCatWord /> stack.toml
              </span>
            </div>
            <h2 className="text-fg mt-2 text-2xl font-normal tracking-tight">
              Core Stack &amp; Languages
            </h2>
          </div>

          <span className="text-fg-subtle text-xs">
            prefer lean, predictable systems over unnecessary complexity
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {skillGroups.map((group) => (
            <div
              key={group.section}
              className="border-border bg-bg rounded-xl border p-5"
            >
              <div className="text-accent text-xs">[{group.section}]</div>
              <div className="mt-4 divide-y divide-border/60">
                {group.items.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs first:pt-0 last:pb-0"
                  >
                    <span className="text-fg">{item.name}</span>
                    <span className="text-fg-subtle text-right">{item.note}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* GitHub language distribution bar */}
        <div className="border-border bg-bg mt-6 rounded-xl border p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-fg-muted">
              github language distribution ({github.publicRepos} repos)
            </span>
            <span className="text-fg-subtle">public repositories</span>
          </div>

          <div className="bg-surface mt-3 flex h-2.5 w-full overflow-hidden rounded-full">
            {github.topLanguages.map((lang) => (
              <div
                key={lang.name}
                style={{
                  width: `${lang.percent}%`,
                  backgroundColor: lang.color,
                }}
                title={`${lang.name}: ${lang.percent}%`}
              />
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs">
            {github.topLanguages.map((lang) => (
              <span key={lang.name} className="inline-flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: lang.color }}
                />
                <span className="text-fg">{lang.name}</span>
                <span className="text-fg-subtle">{lang.percent}%</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
