import { describe, expect, it } from "vitest";

import { deriveSessionStatus } from "@/lib/session-state";

describe("deriveSessionStatus", () => {
  it("prefers error and connecting states", () => {
    expect(
      deriveSessionStatus({
        connected: true,
        connecting: false,
        error: "boom",
        agentState: "speaking",
        interrupted: false,
      }),
    ).toBe("error");

    expect(
      deriveSessionStatus({
        connected: false,
        connecting: true,
        error: null,
        agentState: null,
        interrupted: false,
      }),
    ).toBe("connecting");
  });

  it("maps agent runtime states into UX states", () => {
    expect(
      deriveSessionStatus({
        connected: true,
        connecting: false,
        error: null,
        agentState: "listening",
        interrupted: false,
      }),
    ).toBe("listening");

    expect(
      deriveSessionStatus({
        connected: true,
        connecting: false,
        error: null,
        agentState: "thinking",
        interrupted: false,
      }),
    ).toBe("thinking");

    expect(
      deriveSessionStatus({
        connected: true,
        connecting: false,
        error: null,
        agentState: "speaking",
        interrupted: false,
      }),
    ).toBe("speaking");
  });

  it("surfaces interrupted when the user barges in", () => {
    expect(
      deriveSessionStatus({
        connected: true,
        connecting: false,
        error: null,
        agentState: "speaking",
        interrupted: true,
      }),
    ).toBe("interrupted");
  });
});
