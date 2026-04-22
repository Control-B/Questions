import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().optional().default("VoiceAnswer"),
});

export const publicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
});

const serverEnvSchema = z.object({
  LIVEKIT_URL: z.string().url("LIVEKIT_URL must be a valid URL."),
  LIVEKIT_API_KEY: z.string().min(1, "LIVEKIT_API_KEY is required."),
  LIVEKIT_API_SECRET: z.string().min(1, "LIVEKIT_API_SECRET is required."),
});

export function getServerEnv() {
  return serverEnvSchema.parse({
    LIVEKIT_URL: process.env.LIVEKIT_URL,
    LIVEKIT_API_KEY: process.env.LIVEKIT_API_KEY,
    LIVEKIT_API_SECRET: process.env.LIVEKIT_API_SECRET,
  });
}
