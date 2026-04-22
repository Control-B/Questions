import { defineAgent, type JobContext } from "@livekit/agents";

import { getAgentConfig } from "../config.js";
import { createLogger } from "../logger.js";
import { runVoiceAnswerSession } from "./session-orchestrator.js";

export default defineAgent({
  entry: async (ctx: JobContext) => {
    const config = getAgentConfig();
    const logger = createLogger({
      component: "voiceanswer-agent",
      room: ctx.job.room?.name ?? "unknown",
    });

    logger.info({ provider: config.realtimeProvider }, "Starting VoiceAnswer LiveKit agent");
    await runVoiceAnswerSession(ctx, config, logger);
  },
});
