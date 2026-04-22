import { AutoSubscribe, type JobContext, voice } from "@livekit/agents";
import type { Logger } from "pino";

import type { AgentConfig } from "../config.js";
import { buildGroundingPrompt, buildSystemPrompt } from "../prompts.js";
import { registerSessionEvents } from "./events.js";
import { createRealtimeProvider } from "./provider.js";
import { PlaceholderRetrievalService } from "./retrieval.js";

export async function runVoiceAnswerSession(ctx: JobContext, config: AgentConfig, logger: Logger) {
  const provider = createRealtimeProvider(config);
  const retrieval = new PlaceholderRetrievalService();

  const session = new voice.AgentSession({
    llm: provider.createModel(),
    turnHandling: {
      interruption: {
        enabled: true,
        minWords: 1,
      },
      endpointing: {
        minDelay: 200,
        maxDelay: 1200,
      },
    },
  });

  registerSessionEvents(session, logger);

  ctx.addShutdownCallback(async () => {
    await session.close();
  });

  await session.start({
    agent: new voice.Agent({
      instructions: buildSystemPrompt(config.systemPromptOverride),
    }),
    room: ctx.room,
    inputOptions: {
      textEnabled: true,
      audioEnabled: true,
      textInputCallback: async (activeSession, event) => {
        logger.info({ text: event.text, participantIdentity: event.participantIdentity }, "Text question received");

        const context = await retrieval.retrieveContext(event.text);
        const grounding = buildGroundingPrompt(retrieval.formatGroundedAnswer(context, event.text));

        activeSession.interrupt();
        activeSession.generateReply({
          userInput: event.text,
          instructions: grounding,
          allowInterruptions: true,
        });

        // TODO: Apply the same retrieval grounding to spoken turns before generation.
      },
    },
    outputOptions: {
      audioEnabled: true,
      transcriptionEnabled: true,
      syncTranscription: true,
    },
  });

  await ctx.connect(undefined, AutoSubscribe.AUDIO_ONLY);
  const participant = await ctx.waitForParticipant();

  logger.info(
    {
      participantIdentity: participant.identity,
      roomName: ctx.job.room?.name,
      provider: provider.providerName,
    },
    "VoiceAnswer session connected",
  );
}
