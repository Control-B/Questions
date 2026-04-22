import type { AgentConfig } from "../config.js";
import { createOpenAIRealtimeModel } from "./providers/openai-realtime.js";

export function createRealtimeProvider(config: AgentConfig) {
  switch (config.realtimeProvider) {
    case "openai":
      return {
        providerName: "openai-realtime",
        createModel: () => createOpenAIRealtimeModel(config),
      };
    default:
      throw new Error(`Unsupported realtime provider: ${String(config.realtimeProvider)}`);
  }
}
