import { describe, expect, it } from "vitest";

import { modePlaysAssistantVoice, modeShowsAssistantText } from "@/lib/modes";

describe("output mode helpers", () => {
  it("shows text only for text and both modes", () => {
    expect(modeShowsAssistantText("text")).toBe(true);
    expect(modeShowsAssistantText("both")).toBe(true);
    expect(modeShowsAssistantText("voice")).toBe(false);
  });

  it("plays voice only for voice and both modes", () => {
    expect(modePlaysAssistantVoice("voice")).toBe(true);
    expect(modePlaysAssistantVoice("both")).toBe(true);
    expect(modePlaysAssistantVoice("text")).toBe(false);
  });
});
