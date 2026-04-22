import * as openai from "@livekit/agents-plugin-openai";

import type { AgentConfig } from "../../config.js";

export function createOpenAIRealtimeModel(config: AgentConfig) {
  return new openai.realtime.RealtimeModel({
    apiKey: config.openAiApiKey,
    baseURL: config.openAiRealtimeBaseUrl,
    model: config.openAiRealtimeModel,
    voice: config.openAiRealtimeVoice,
    modalities: ["text", "audio"],
    turnDetection: {
      type: "semantic_vad",
      eagerness: config.openAiRealtimeEagerness,
      create_response: true,
      interrupt_response: true,
    },
  });
}
