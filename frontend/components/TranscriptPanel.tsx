import type { LiveDraft, OutputMode } from "@/lib/types";
import { modeShowsAssistantText } from "@/lib/modes";

interface TranscriptPanelProps {
  outputMode: OutputMode;
  liveUserDraft?: LiveDraft;
  liveAssistantDraft?: LiveDraft;
}

function EmptyCopy() {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 px-4 py-6 text-sm text-slate-400">
      Live speech transcripts and streamed answers will appear here as soon as the session is active.
    </div>
  );
}

export function TranscriptPanel({ outputMode, liveUserDraft, liveAssistantDraft }: TranscriptPanelProps) {
  const showAssistant = modeShowsAssistantText(outputMode);

  if (!liveUserDraft && !(showAssistant && liveAssistantDraft)) {
    return <EmptyCopy />;
  }

  return (
    <div className="space-y-3">
      {liveUserDraft ? (
        <div className="rounded-2xl border border-sky-300/20 bg-sky-500/10 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-200">Live user transcript</p>
          <p className="mt-2 text-sm text-white">{liveUserDraft.content}</p>
        </div>
      ) : null}

      {showAssistant && liveAssistantDraft ? (
        <div className="rounded-2xl border border-violet-300/20 bg-violet-500/10 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-200">Streaming answer</p>
          <p className="mt-2 text-sm text-white">{liveAssistantDraft.content}</p>
        </div>
      ) : null}
    </div>
  );
}
