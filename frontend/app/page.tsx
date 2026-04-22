"use client";

import { useState } from "react";
import { AudioLines, MessageSquareText, Mic } from "lucide-react";

import { ChatHistory } from "@/components/ChatHistory";
import { ConnectionStatusBadge } from "@/components/ConnectionStatusBadge";
import { ModeSelector } from "@/components/ModeSelector";
import { SessionControls } from "@/components/SessionControls";
import { SettingsPanel } from "@/components/SettingsPanel";
import { TextQuestionInput } from "@/components/TextQuestionInput";
import { TranscriptPanel } from "@/components/TranscriptPanel";
import { VoiceOrb } from "@/components/VoiceOrb";
import { publicEnv } from "@/lib/config";
import type { OutputMode } from "@/lib/types";
import { useVoiceAnswerSession } from "@/lib/use-voice-answer-session";

const FEATURE_ITEMS = [
  { icon: Mic, title: "Voice in", copy: "Capture live microphone input with interruption support." },
  { icon: MessageSquareText, title: "Text fallback", copy: "Switch to typed questions without leaving the room." },
  { icon: AudioLines, title: "Voice or text answers", copy: "Choose the output that fits the moment." },
];

export default function HomePage() {
  const [outputMode, setOutputMode] = useState<OutputMode>("both");
  const {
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
    conversation,
    liveUserDraft,
    liveAssistantDraft,
  } = useVoiceAnswerSession(outputMode);

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <audio ref={audioRef} autoPlay playsInline className="hidden" />

      <section className="grid gap-6 lg:grid-cols-[1.45fr_0.95fr]">
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-panel backdrop-blur sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-violet-200/80">
                {publicEnv.NEXT_PUBLIC_APP_NAME}
              </p>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Ask naturally. Get answers fast.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-slate-300">
                A voice-first question-answer system built for fast, conversational answers with live
                speech, text fallback, and streamed transcripts.
              </p>
            </div>

            <ConnectionStatusBadge status={status} />
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
            <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
              <VoiceOrb status={status} />
              <SessionControls
                connected={isConnected}
                connecting={isConnecting}
                micEnabled={isMicEnabled}
                onConnect={connectSession}
                onDisconnect={disconnectSession}
                onToggleMic={toggleMicrophone}
              />

              <p className="mt-4 text-sm text-slate-400">
                Start a session, speak naturally, or type a question into the same realtime room.
              </p>

              {error ? (
                <div className="mt-4 rounded-2xl border border-red-300/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">
                  {error}
                </div>
              ) : null}
            </div>

            <div className="space-y-5 rounded-3xl border border-white/10 bg-slate-950/35 p-5">
              <ModeSelector value={outputMode} onChange={setOutputMode} />
              <TextQuestionInput disabled={!isConnected} onSubmit={sendTextQuestion} />
              <TranscriptPanel
                outputMode={outputMode}
                liveUserDraft={liveUserDraft}
                liveAssistantDraft={liveAssistantDraft}
              />
            </div>
          </div>
        </div>

        <div className="grid gap-6">
          <SettingsPanel outputMode={outputMode} roomName={roomName} agentState={agentState} />

          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-panel">
            <h2 className="text-sm font-semibold text-white">How it works</h2>
            <div className="mt-4 grid gap-3">
              {FEATURE_ITEMS.map((item) => (
                <div key={item.title} className="rounded-2xl border border-white/10 bg-slate-950/35 p-4">
                  <item.icon className="h-5 w-5 text-violet-200" aria-hidden="true" />
                  <p className="mt-3 text-sm font-semibold text-white">{item.title}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-400">{item.copy}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-panel">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-white">Conversation history</h2>
              <p className="mt-1 text-sm text-slate-400">
                Recent turns are preserved in client state for the active session.
              </p>
            </div>
          </div>
          <div className="mt-5">
            <ChatHistory turns={conversation} outputMode={outputMode} />
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-panel">
          <h2 className="text-lg font-semibold text-white">Product notes</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-300">
            <li>Low-latency LiveKit room transport keeps voice and transcript updates synchronized.</li>
            <li>Realtime interruption support lets the user barge in while the assistant is speaking.</li>
            <li>Backend orchestration is prepared for retrieval, citations, personas, and persistence later.</li>
          </ul>
        </div>
      </section>
    </main>
  );
}
