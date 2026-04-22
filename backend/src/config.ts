import { z } from "zod";

const baseEnvSchema = z.object({
  LIVEKIT_URL: z.string().url("LIVEKIT_URL must be a valid ws or wss URL."),
  LIVEKIT_API_KEY: z.string().min(1, "LIVEKIT_API_KEY is required."),
  LIVEKIT_API_SECRET: z.string().min(1, "LIVEKIT_API_SECRET is required."),
  AGENT_NAME: z.string().min(1).default("voiceanswer-agent"),
  REALTIME_PROVIDER: z.enum(["openai"]).default("openai"),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_REALTIME_MODEL: z.string().default("gpt-realtime"),
  OPENAI_REALTIME_VOICE: z.string().default("marin"),
  OPENAI_REALTIME_BASE_URL: z.string().url().optional(),
  OPENAI_REALTIME_EAGERNESS: z.enum(["low", "medium", "high", "auto"]).default("medium"),
  VOICEANSWER_SYSTEM_PROMPT: z.string().optional(),
});

export type AgentConfig = ReturnType<typeof getAgentConfig>;

export function getAgentConfig() {
  const parsed = baseEnvSchema.parse({
    LIVEKIT_URL: process.env.LIVEKIT_URL,
    LIVEKIT_API_KEY: process.env.LIVEKIT_API_KEY,
    LIVEKIT_API_SECRET: process.env.LIVEKIT_API_SECRET,
    AGENT_NAME: process.env.AGENT_NAME,
    REALTIME_PROVIDER: process.env.REALTIME_PROVIDER,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    OPENAI_REALTIME_MODEL: process.env.OPENAI_REALTIME_MODEL,
    OPENAI_REALTIME_VOICE: process.env.OPENAI_REALTIME_VOICE,
    OPENAI_REALTIME_BASE_URL: process.env.OPENAI_REALTIME_BASE_URL,
    OPENAI_REALTIME_EAGERNESS: process.env.OPENAI_REALTIME_EAGERNESS,
    VOICEANSWER_SYSTEM_PROMPT: process.env.VOICEANSWER_SYSTEM_PROMPT,
  });

  if (parsed.REALTIME_PROVIDER === "openai" && !parsed.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required when REALTIME_PROVIDER=openai.");
  }

  return {
    livekitUrl: parsed.LIVEKIT_URL,
    livekitApiKey: parsed.LIVEKIT_API_KEY,
    livekitApiSecret: parsed.LIVEKIT_API_SECRET,
    agentName: parsed.AGENT_NAME,
    realtimeProvider: parsed.REALTIME_PROVIDER,
    openAiApiKey: parsed.OPENAI_API_KEY ?? "",
    openAiRealtimeModel: parsed.OPENAI_REALTIME_MODEL,
    openAiRealtimeVoice: parsed.OPENAI_REALTIME_VOICE,
    openAiRealtimeBaseUrl: parsed.OPENAI_REALTIME_BASE_URL,
    openAiRealtimeEagerness: parsed.OPENAI_REALTIME_EAGERNESS,
    systemPromptOverride: parsed.VOICEANSWER_SYSTEM_PROMPT,
  };
}
