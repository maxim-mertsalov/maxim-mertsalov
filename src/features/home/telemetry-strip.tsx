import { GitCommitHorizontal, GraduationCap, Radio } from "lucide-react";
import type { PublicProfile } from "@/lib/content";
import { formatRelativeDate, type GitHubOverview } from "@/lib/github";

type TelemetryStripProps = {
  profile: PublicProfile;
  github: GitHubOverview;
};

export function TelemetryStrip({ profile, github }: TelemetryStripProps) {
  return (
    <section
      id="telemetry"
      className="border-border bg-bg border-y"
      aria-label="Current status"
    >
      <div className="mx-auto flex w-full max-w-[1156px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-3.5 text-xs md:px-8">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="inline-flex items-center gap-2 text-fg">
            <Radio className="text-green h-3.5 w-3.5" />
            <span>{profile.currentWork}</span>
          </span>

          <span className="text-border hidden sm:inline">|</span>

          <span className="text-fg-muted inline-flex items-center gap-1.5">
            <GraduationCap className="text-blue h-3.5 w-3.5" />
            <span>{profile.currentStudy}</span>
          </span>
        </div>

        <div className="text-fg-muted flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            <strong className="text-fg font-normal">{github.publicRepos}</strong> public repos
          </span>
          {github.latestRepo && (
            <a
              href={github.latestRepo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-fg inline-flex items-center gap-1.5 transition-colors"
            >
              <GitCommitHorizontal className="text-accent h-3.5 w-3.5" />
              <span>{github.latestRepo.fullName}</span>
              {github.latestRepo.pushedAt && (
                <span className="text-fg-subtle">
                  · {formatRelativeDate(github.latestRepo.pushedAt)}
                </span>
              )}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
