import type { AgentState, SessionStatus } from "@/lib/types";

interface DeriveSessionStatusArgs {
  connected: boolean;
  connecting: boolean;
  error?: string | null;
  agentState?: AgentState | null;
  interrupted: boolean;
}

export function deriveSessionStatus({
  connected,
  connecting,
  error,
  agentState,
  interrupted,
}: DeriveSessionStatusArgs): SessionStatus {
  if (error) {
    return "error";
  }

  if (connecting) {
    return "connecting";
  }

  if (!connected) {
    return "disconnected";
  }

  if (interrupted) {
    return "interrupted";
  }

  switch (agentState) {
    case "listening":
      return "listening";
    case "thinking":
      return "thinking";
    case "speaking":
      return "speaking";
    case "initializing":
    case "idle":
    default:
      return "ready";
  }
}
