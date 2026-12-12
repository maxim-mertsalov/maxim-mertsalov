import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="text-fg-muted flex h-full min-h-[240px] w-full items-center justify-center gap-2 text-xs">
      <Loader2 className="text-accent h-4 w-4 animate-spin" />
      <span>loading...</span>
    </div>
  );
}
