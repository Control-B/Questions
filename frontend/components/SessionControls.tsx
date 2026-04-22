import { Mic, MicOff, PhoneOff, PlayCircle } from "lucide-react";

interface SessionControlsProps {
  connected: boolean;
  connecting: boolean;
  micEnabled: boolean;
  onConnect: () => void | Promise<void>;
  onDisconnect: () => void | Promise<void>;
  onToggleMic: () => void | Promise<void>;
}

export function SessionControls({
  connected,
  connecting,
  micEnabled,
  onConnect,
  onDisconnect,
  onToggleMic,
}: SessionControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {!connected ? (
        <button
          type="button"
          onClick={() => void onConnect()}
          disabled={connecting}
          className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 disabled:cursor-not-allowed disabled:opacity-70"
        >
          <PlayCircle className="h-4 w-4" />
          {connecting ? "Connecting..." : "Start session"}
        </button>
      ) : (
        <>
          <button
            type="button"
            onClick={() => void onToggleMic()}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
            aria-label={micEnabled ? "Mute microphone" : "Unmute microphone"}
          >
            {micEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
            {micEnabled ? "Mic on" : "Mic off"}
          </button>

          <button
            type="button"
            onClick={() => void onDisconnect()}
            className="inline-flex items-center gap-2 rounded-full border border-rose-300/20 bg-rose-500/10 px-5 py-3 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
          >
            <PhoneOff className="h-4 w-4" />
            Stop session
          </button>
        </>
      )}
    </div>
  );
}
