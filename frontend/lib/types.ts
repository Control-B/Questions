export type OutputMode = "text" | "voice" | "both";

export type SessionStatus =
  | "disconnected"
  | "connecting"
  | "ready"
  | "listening"
  | "thinking"
  | "speaking"
  | "interrupted"
  | "error";

export type AgentState = "initializing" | "idle" | "listening" | "thinking" | "speaking";

export type ConversationRole = "user" | "assistant";

export type InputKind = "voice" | "text";

export interface ConversationTurn {
  id: string;
  role: ConversationRole;
  content: string;
  createdAt: number;
  final: boolean;
  inputKind?: InputKind;
}

export interface LiveDraft {
  id: string;
  role: ConversationRole;
  content: string;
  createdAt: number;
}

export interface TranscriptStore {
  history: ConversationTurn[];
  live: Partial<Record<ConversationRole, LiveDraft>>;
}

export interface ConnectionPayload {
  roomName: string;
  participantName: string;
}

export interface ConnectionResponse {
  serverUrl: string;
  participantToken: string;
  roomName: string;
  participantIdentity: string;
}
