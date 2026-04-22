import clsx from "clsx";

import type { SessionStatus } from "@/lib/types";

export function VoiceOrb({ status }: { status: SessionStatus }) {
  const active = status === "listening" || status === "speaking" || status === "thinking";
  const speaking = status === "speaking";

  return (
    <div className="relative flex h-40 items-center justify-center" aria-hidden="true">
      <div
        className={clsx(
          "absolute h-32 w-32 rounded-full bg-violet-500/15 blur-2xl transition-all duration-300",
          active && "animate-pulseSoft",
          speaking && "scale-110 bg-fuchsia-500/20",
        )}
      />
      <div
        className={clsx(
          "relative flex h-24 w-24 items-center justify-center rounded-full border border-white/15 bg-white/10 shadow-panel transition-all duration-300",
          active && "border-violet-300/40",
          speaking && "border-fuchsia-300/50",
        )}
      >
        <div
          className={clsx(
            "h-12 w-12 rounded-full bg-gradient-to-br from-violet-300 to-fuchsia-400 transition-all duration-300",
            active && "animate-pulseSoft",
          )}
        />
      </div>
    </div>
  );
}
