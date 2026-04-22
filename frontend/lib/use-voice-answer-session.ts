"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Room, RoomEvent, Track, type RemoteTrack, type TranscriptionSegment } from "livekit-client";

import { modePlaysAssistantVoice } from "@/lib/modes";
import { deriveSessionStatus } from "@/lib/session-state";
import { applyTranscriptSegments, appendTypedUserTurn, emptyTranscriptStore } from "@/lib/transcript-store";
import type { AgentState, ConnectionResponse, OutputMode, TranscriptStore } from "@/lib/types";

const AGENT_STATE_ATTRIBUTE = "lk.agent.state";
const CHAT_TOPIC = "lk.chat";

function safeMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

function randomRoomName() {
  return `voiceanswer-${Date.now()}`;
}

function normalizeAgentState(value?: string | null): AgentState | null {
  if (!value) {
    return null;
  }

  if (
    value === "initializing" ||
    value === "idle" ||
    value === "listening" ||
    value === "thinking" ||
    value === "speaking"
  ) {
    return value;
  }

  return null;
}

export function useVoiceAnswerSession(outputMode: OutputMode) {
  const [store, setStore] = useState<TranscriptStore>(() => emptyTranscriptStore());
  const [error, setError] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [roomName, setRoomName] = useState<string | null>(null);
  const [participantIdentity, setParticipantIdentity] = useState<string | null>(null);
  const [agentIdentity, setAgentIdentity] = useState<string | null>(null);
  const [agentState, setAgentState] = useState<AgentState | null>(null);
  const [isMicEnabled, setIsMicEnabled] = useState(false);
  const [interrupted, setInterrupted] = useState(false);

  const roomRef = useRef<Room | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const agentIdentityRef = useRef<string | null>(null);
  const participantIdentityRef = useRef<string | null>(null);
  const agentStateRef = useRef<AgentState | null>(null);
  const interruptionTimerRef = useRef<number | null>(null);
  const disconnectingRef = useRef(false);

  const clearInterruptionFlag = useCallback(() => {
    if (interruptionTimerRef.current) {
      window.clearTimeout(interruptionTimerRef.current);
    }

    interruptionTimerRef.current = window.setTimeout(() => setInterrupted(false), 1200);
  }, []);

  const flagInterruption = useCallback(() => {
    setInterrupted(true);
    clearInterruptionFlag();
  }, [clearInterruptionFlag]);

  const syncAudioPreference = useCallback(
    (mode: OutputMode) => {
      if (audioRef.current) {
        audioRef.current.muted = !modePlaysAssistantVoice(mode);
      }
    },
    [audioRef],
  );

  useEffect(() => {
    syncAudioPreference(outputMode);
  }, [outputMode, syncAudioPreference]);

  useEffect(() => {
    return () => {
      if (interruptionTimerRef.current) {
        window.clearTimeout(interruptionTimerRef.current);
      }
    };
  }, []);

  const registerAgentParticipant = useCallback((identity: string, nextState?: string | null) => {
    agentIdentityRef.current = identity;
    setAgentIdentity(identity);

    const normalized = normalizeAgentState(nextState);
    agentStateRef.current = normalized;
    setAgentState(normalized);
  }, []);

  const inspectParticipantsForAgent = useCallback(
    (room: Room) => {
      for (const participant of room.remoteParticipants.values()) {
        const nextState = participant.attributes?.[AGENT_STATE_ATTRIBUTE];
        if (nextState) {
          registerAgentParticipant(participant.identity, nextState);
          return;
        }
      }
    },
    [registerAgentParticipant],
  );

  const resetSessionRuntime = useCallback(() => {
    roomRef.current = null;
    agentIdentityRef.current = null;
    participantIdentityRef.current = null;
    agentStateRef.current = null;
    setIsConnected(false);
    setIsConnecting(false);
    setAgentIdentity(null);
    setAgentState(null);
    setParticipantIdentity(null);
    setIsMicEnabled(false);
    setInterrupted(false);
  }, []);

  const disconnectSession = useCallback(async () => {
    const room = roomRef.current;
    disconnectingRef.current = true;

    try {
      if (room?.localParticipant) {
        await room.localParticipant.setMicrophoneEnabled(false);
      }
    } catch {
      // Ignore microphone shutdown errors during disconnect.
    }

    room?.disconnect();
    resetSessionRuntime();
    setError(null);
    disconnectingRef.current = false;
  }, [resetSessionRuntime]);

  const attachAgentAudioTrack = useCallback(
    async (track: RemoteTrack) => {
      if (track.kind !== Track.Kind.Audio || !audioRef.current) {
        return;
      }

      track.attach(audioRef.current);
      syncAudioPreference(outputMode);

      try {
        await audioRef.current.play();
      } catch {
        setError("Browser audio playback was blocked. Interact with the page and try again.");
      }
    },
    [outputMode, syncAudioPreference],
  );

  const connectSession = useCallback(async () => {
    if (roomRef.current || isConnecting) {
      return;
    }

    if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("This browser does not support microphone capture for realtime voice sessions.");
      return;
    }

    setError(null);
    setStore(emptyTranscriptStore());
    setRoomName(null);
    setInterrupted(false);
    setIsConnecting(true);
    disconnectingRef.current = false;

    try {
      const response = await fetch("/api/livekit/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomName: randomRoomName(),
          participantName: "Guest",
        }),
      });

      const payload = (await response.json()) as ConnectionResponse | { error?: string };
      if (!response.ok) {
        throw new Error("error" in payload ? payload.error ?? "Unable to create a LiveKit session token." : "Unable to create a LiveKit session token.");
      }

      if (!("participantToken" in payload)) {
        throw new Error("Unable to create a LiveKit session token.");
      }

      const room = new Room({
        adaptiveStream: true,
        dynacast: false,
      });

      room.on(RoomEvent.ParticipantConnected, (participant) => {
        if (participant.attributes?.[AGENT_STATE_ATTRIBUTE]) {
          registerAgentParticipant(participant.identity, participant.attributes[AGENT_STATE_ATTRIBUTE]);
        }
      });

      room.on(RoomEvent.ParticipantAttributesChanged, (changed, participant) => {
        const nextState = changed[AGENT_STATE_ATTRIBUTE] ?? participant.attributes?.[AGENT_STATE_ATTRIBUTE];
        if (!nextState) {
          return;
        }

        registerAgentParticipant(participant.identity, nextState);
      });

      room.on(RoomEvent.ParticipantDisconnected, (participant) => {
        if (participant.identity === agentIdentityRef.current && !disconnectingRef.current) {
          setError("The assistant disconnected from the LiveKit room.");
        }
      });

      room.on(RoomEvent.TrackSubscribed, (track, _publication, participant) => {
        if (
          track.kind === Track.Kind.Audio &&
          (participant.identity === agentIdentityRef.current ||
            Boolean(participant.attributes?.[AGENT_STATE_ATTRIBUTE]))
        ) {
          void attachAgentAudioTrack(track);
        }
      });

      room.on(RoomEvent.TrackUnsubscribed, (track) => {
        if (track.kind === Track.Kind.Audio && audioRef.current) {
          track.detach(audioRef.current);
        }
      });

      room.on(
        RoomEvent.TranscriptionReceived,
        (segments: TranscriptionSegment[], participant) => {
          const senderIdentity = participant?.identity;

          setStore((current) =>
            applyTranscriptSegments({
              store: current,
              segments,
              participantIdentity: senderIdentity,
              localParticipantIdentity: participantIdentityRef.current,
              agentParticipantIdentity: agentIdentityRef.current,
            }),
          );

          if (senderIdentity === participantIdentityRef.current && agentStateRef.current === "speaking") {
            flagInterruption();
          }
        },
      );

      room.on(RoomEvent.AudioPlaybackStatusChanged, () => {
        if (!room.canPlaybackAudio && modePlaysAssistantVoice(outputMode)) {
          setError("Audio playback is paused by the browser. Interact with the page to resume voice output.");
        }
      });

      room.on(RoomEvent.Disconnected, () => {
        if (!disconnectingRef.current) {
          setError("The realtime connection dropped. Start a new session to continue.");
        }

        resetSessionRuntime();
      });

      roomRef.current = room;

      await room.connect(payload.serverUrl, payload.participantToken);
      inspectParticipantsForAgent(room);

      setRoomName(payload.roomName);
      setParticipantIdentity(payload.participantIdentity);
      participantIdentityRef.current = payload.participantIdentity;
      setIsConnected(true);

      await room.localParticipant.setMicrophoneEnabled(true, {
        autoGainControl: true,
        echoCancellation: true,
        noiseSuppression: true,
      });

      setIsMicEnabled(true);
      setIsConnecting(false);
      syncAudioPreference(outputMode);
    } catch (connectError) {
      resetSessionRuntime();
      setError(safeMessage(connectError, "Failed to connect to the LiveKit session."));
      setIsConnecting(false);
    }
  }, [
    attachAgentAudioTrack,
    flagInterruption,
    inspectParticipantsForAgent,
    isConnecting,
    outputMode,
    registerAgentParticipant,
    resetSessionRuntime,
    syncAudioPreference,
  ]);

  const toggleMicrophone = useCallback(async () => {
    const room = roomRef.current;
    if (!room) {
      return;
    }

    try {
      const nextEnabled = !isMicEnabled;
      await room.localParticipant.setMicrophoneEnabled(nextEnabled, {
        autoGainControl: true,
        echoCancellation: true,
        noiseSuppression: true,
      });
      setIsMicEnabled(nextEnabled);
      setError(null);
    } catch (micError) {
      setError(
        safeMessage(
          micError,
          "Microphone access failed. Check browser permissions and your selected input device.",
        ),
      );
    }
  }, [isMicEnabled]);

  const sendTextQuestion = useCallback(
    async (question: string) => {
      const trimmed = question.trim();
      const room = roomRef.current;

      if (!room || !trimmed) {
        return;
      }

      try {
        if (agentStateRef.current === "speaking") {
          flagInterruption();
        }

        await room.localParticipant.sendText(trimmed, { topic: CHAT_TOPIC });
        setStore((current) => appendTypedUserTurn(current, trimmed));
        setError(null);
      } catch (sendError) {
        setError(safeMessage(sendError, "Unable to send your text question into the active session."));
      }
    },
    [flagInterruption],
  );

  const status = useMemo(
    () =>
      deriveSessionStatus({
        connected: isConnected,
        connecting: isConnecting,
        error,
        agentState,
        interrupted,
      }),
    [agentState, error, interrupted, isConnected, isConnecting],
  );

  return {
    audioRef,
    connectSession,
    disconnectSession,
    sendTextQuestion,
    toggleMicrophone,
    status,
    error,
    roomName,
    isConnected,
    isConnecting,
    isMicEnabled,
    agentState,
    participantIdentity,
    agentIdentity,
    conversation: store.history,
    liveUserDraft: store.live.user,
    liveAssistantDraft: store.live.assistant,
  };
}
