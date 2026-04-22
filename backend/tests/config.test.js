import { afterEach, describe, expect, it } from "vitest";
import { getAgentConfig } from "../src/config.js";
const originalEnv = { ...process.env };
afterEach(() => {
    process.env = { ...originalEnv };
});
describe("getAgentConfig", () => {
    it("returns parsed config for the OpenAI realtime provider", () => {
        process.env.LIVEKIT_URL = "wss://example.livekit.cloud";
        process.env.LIVEKIT_API_KEY = "lk-key";
        process.env.LIVEKIT_API_SECRET = "lk-secret";
        process.env.REALTIME_PROVIDER = "openai";
        process.env.OPENAI_API_KEY = "openai-key";
        const config = getAgentConfig();
        expect(config.realtimeProvider).toBe("openai");
        expect(config.openAiRealtimeModel).toBe("gpt-realtime");
        expect(config.openAiRealtimeVoice).toBe("marin");
    });
    it("fails fast when required provider credentials are missing", () => {
        process.env.LIVEKIT_URL = "wss://example.livekit.cloud";
        process.env.LIVEKIT_API_KEY = "lk-key";
        process.env.LIVEKIT_API_SECRET = "lk-secret";
        process.env.REALTIME_PROVIDER = "openai";
        delete process.env.OPENAI_API_KEY;
        expect(() => getAgentConfig()).toThrow("OPENAI_API_KEY is required");
    });
});
