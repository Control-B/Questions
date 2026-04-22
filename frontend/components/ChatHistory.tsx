import clsx from "clsx";

import { modeShowsAssistantText } from "@/lib/modes";
import type { ConversationTurn, OutputMode } from "@/lib/types";

interface ChatHistoryProps {
  turns: ConversationTurn[];
  outputMode: OutputMode;
}

export function ChatHistory({ turns, outputMode }: ChatHistoryProps) {
  const visibleTurns = turns.filter((turn) => turn.role === "user" || modeShowsAssistantText(outputMode));

  return (
    <div className="space-y-3">
      {visibleTurns.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 px-4 py-6 text-sm text-slate-400">
          Your session history will build here turn by turn.
        </div>
      ) : null}

      {visibleTurns.map((turn) => (
        <article
          key={turn.id}
          className={clsx(
            "rounded-2xl border px-4 py-3",
            turn.role === "user"
              ? "border-sky-300/15 bg-sky-500/10"
              : "border-violet-300/15 bg-violet-500/10",
          )}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
              {turn.role === "user" ? "User" : "Assistant"}
            </p>
            {turn.inputKind ? <p className="text-xs text-slate-400">{turn.inputKind}</p> : null}
          </div>
          <p className="mt-2 text-sm text-white">{turn.content}</p>
        </article>
      ))}
    </div>
  );
}
