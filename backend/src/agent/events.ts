import { voice } from "@livekit/agents";
import type { Logger } from "pino";

export function registerSessionEvents(session: voice.AgentSession, logger: Logger) {
  session.on(voice.AgentSessionEventTypes.UserStateChanged, (event) => {
    logger.info({ from: event.oldState, to: event.newState }, "User speech state changed");
  });

  session.on(voice.AgentSessionEventTypes.UserInputTranscribed, (event) => {
    logger.debug(
      {
        transcript: event.transcript,
        isFinal: event.isFinal,
        language: event.language,
      },
      "User transcript update",
    );
  });

  session.on(voice.AgentSessionEventTypes.AgentStateChanged, (event) => {
    logger.info({ from: event.oldState, to: event.newState }, "Assistant state changed");
  });

  session.on(voice.AgentSessionEventTypes.ConversationItemAdded, (event) => {
    logger.debug({ role: event.item.role, text: event.item.textContent }, "Conversation item added");
  });

  session.on(voice.AgentSessionEventTypes.OverlappingSpeech, () => {
    logger.info("User interrupted assistant speech");
  });

  session.on(voice.AgentSessionEventTypes.Error, (event) => {
    logger.error({ error: event.error }, "LiveKit agent session error");
  });

  session.on(voice.AgentSessionEventTypes.Close, (event) => {
    logger.info({ reason: event.reason }, "LiveKit agent session closed");
  });
}
