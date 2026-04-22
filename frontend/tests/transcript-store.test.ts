import { describe, expect, it } from "vitest";

import { appendTypedUserTurn, applyTranscriptSegments, emptyTranscriptStore } from "@/lib/transcript-store";

describe("transcript store", () => {
  it("keeps live user transcript drafts and finalizes them", () => {
    const base = emptyTranscriptStore();

    const withDraft = applyTranscriptSegments({
      store: base,
      segments: [
        {
          id: "seg-1",
          text: "What is the weather",
          language: "en",
          startTime: 0,
          endTime: 1,
          final: false,
          firstReceivedTime: 0,
          lastReceivedTime: 0,
        },
      ],
      participantIdentity: "user-1",
      localParticipantIdentity: "user-1",
      agentParticipantIdentity: "agent-1",
    });

    expect(withDraft.live.user?.content).toBe("What is the weather");
    expect(withDraft.history).toHaveLength(0);

    const finalized = applyTranscriptSegments({
      store: withDraft,
      segments: [
        {
          id: "seg-1",
          text: "What is the weather today?",
          language: "en",
          startTime: 0,
          endTime: 1,
          final: true,
          firstReceivedTime: 0,
          lastReceivedTime: 0,
        },
      ],
      participantIdentity: "user-1",
      localParticipantIdentity: "user-1",
      agentParticipantIdentity: "agent-1",
    });

    expect(finalized.live.user).toBeUndefined();
    expect(finalized.history[0]?.content).toBe("What is the weather today?");
  });

  it("records typed turns immediately", () => {
    const next = appendTypedUserTurn(emptyTranscriptStore(), "Summarize LiveKit.");

    expect(next.history).toHaveLength(1);
    expect(next.history[0]?.inputKind).toBe("text");
    expect(next.history[0]?.content).toBe("Summarize LiveKit.");
  });
});
