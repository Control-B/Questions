import clsx from "clsx";

import type { SessionStatus } from "@/lib/types";

const STATUS_COPY: Record<SessionStatus, { label: string; tone: string }> = {
  disconnected: { label: "Disconnected", tone: "bg-slate-500/10 text-slate-200 ring-slate-400/20" },
  connecting: { label: "Connecting", tone: "bg-amber-500/10 text-amber-200 ring-amber-400/20" },
  ready: { label: "Ready", tone: "bg-emerald-500/10 text-emerald-200 ring-emerald-400/20" },
  listening: { label: "Listening", tone: "bg-sky-500/10 text-sky-200 ring-sky-400/20" },
  thinking: { label: "Thinking", tone: "bg-violet-500/10 text-violet-200 ring-violet-400/20" },
  speaking: { label: "Speaking", tone: "bg-fuchsia-500/10 text-fuchsia-200 ring-fuchsia-400/20" },
  interrupted: { label: "Interrupted", tone: "bg-rose-500/10 text-rose-200 ring-rose-400/20" },
  error: { label: "Error", tone: "bg-red-500/10 text-red-200 ring-red-400/20" },
};

export function ConnectionStatusBadge({ status }: { status: SessionStatus }) {
  const copy = STATUS_COPY[status];

  return (
    <div
      className={clsx(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ring-1 backdrop-blur",
        copy.tone,
      )}
      aria-live="polite"
    >
      <span className="h-2 w-2 rounded-full bg-current" />
      {copy.label}
    </div>
  );
}
