import type { TranscriptionSegment } from "livekit-client";

import type { ConversationRole, InputKind, TranscriptStore } from "@/lib/types";

export const emptyTranscriptStore = (): TranscriptStore => ({
  history: [],
  live: {},
});

interface TranscriptUpdateArgs {
  store: TranscriptStore;
  segments: TranscriptionSegment[];
  participantIdentity?: string;
  localParticipantIdentity?: string | null;
  agentParticipantIdentity?: string | null;
}

function resolveRole({
  participantIdentity,
  localParticipantIdentity,
  agentParticipantIdentity,
}: Omit<TranscriptUpdateArgs, "store" | "segments">): ConversationRole {
  if (participantIdentity && agentParticipantIdentity && participantIdentity === agentParticipantIdentity) {
    return "assistant";
  }

  if (participantIdentity && localParticipantIdentity && participantIdentity === localParticipantIdentity) {
    return "user";
  }

  return participantIdentity === agentParticipantIdentity ? "assistant" : "user";
}

function inputKindForRole(role: ConversationRole): InputKind | undefined {
  return role === "user" ? "voice" : undefined;
}

export function applyTranscriptSegments({
  store,
  segments,
  participantIdentity,
  localParticipantIdentity,
  agentParticipantIdentity,
}: TranscriptUpdateArgs): TranscriptStore {
  const nextStore: TranscriptStore = {
    history: [...store.history],
    live: { ...store.live },
  };

  const role = resolveRole({
    participantIdentity,
    localParticipantIdentity,
    agentParticipantIdentity,
  });

  for (const segment of segments) {
    const content = segment.text.trim();
    if (!content) {
      continue;
    }

    const draft = {
      id: segment.id,
      role,
      content,
      createdAt: Date.now(),
    };

    if (segment.final) {
      const existingIndex = nextStore.history.findIndex((turn) => turn.id === segment.id);
      const completedTurn = {
        ...draft,
        final: true,
        inputKind: inputKindForRole(role),
      };

      if (existingIndex >= 0) {
        nextStore.history[existingIndex] = completedTurn;
      } else {
        nextStore.history.push(completedTurn);
      }

      if (nextStore.live[role]?.id === segment.id) {
        delete nextStore.live[role];
      }

      continue;
    }

    nextStore.live[role] = draft;
  }

  return nextStore;
}

export function appendTypedUserTurn(store: TranscriptStore, text: string): TranscriptStore {
  const trimmed = text.trim();
  if (!trimmed) {
    return store;
  }

  return {
    history: [
      ...store.history,
      {
        id: `user-text-${crypto.randomUUID()}`,
        role: "user",
        content: trimmed,
        createdAt: Date.now(),
        final: true,
        inputKind: "text",
      },
    ],
    live: { ...store.live, user: undefined },
  };
}
