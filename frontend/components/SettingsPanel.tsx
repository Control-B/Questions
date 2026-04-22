import type { AgentState, OutputMode } from "@/lib/types";

interface SettingsPanelProps {
  outputMode: OutputMode;
  roomName: string | null;
  agentState: AgentState | null;
}

export function SettingsPanel({ outputMode, roomName, agentState }: SettingsPanelProps) {
  return (
    <aside className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-panel">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">Session settings</h2>
        <span className="text-xs text-slate-400">MVP</span>
      </div>

      <dl className="mt-4 space-y-4 text-sm">
        <div>
          <dt className="text-slate-400">Current mode</dt>
          <dd className="mt-1 text-white">{outputMode}</dd>
        </div>
        <div>
          <dt className="text-slate-400">Room</dt>
          <dd className="mt-1 break-all text-white">{roomName ?? "Not connected"}</dd>
        </div>
        <div>
          <dt className="text-slate-400">Agent state</dt>
          <dd className="mt-1 text-white">{agentState ?? "Waiting for session"}</dd>
        </div>
      </dl>

      <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/40 p-4 text-xs leading-6 text-slate-300">
        Voice in, text fallback, and voice-or-text answers are available in one session. Future RAG,
        custom personas, and persistence can plug into the backend orchestration without changing this UI
        surface.
      </div>
    </aside>
  );
}
