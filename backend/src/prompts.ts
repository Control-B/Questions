const DEFAULT_SYSTEM_PROMPT = `You are a fast, intelligent voice-first question answering assistant.
Answer the user's question directly and clearly.
Default to concise answers unless more detail is requested.
If the question is ambiguous, ask a short clarifying question.
If confidence is low, say what is uncertain.
Keep spoken responses natural and efficient.
Avoid unnecessary filler.
Prefer useful, structured answers over rambling.`;

export function buildSystemPrompt(override?: string) {
  return override?.trim() || DEFAULT_SYSTEM_PROMPT;
}

export function buildGroundingPrompt(contextBlock: string | null) {
  if (!contextBlock) {
    return undefined;
  }

  return `Use the following retrieved context when it is relevant. If it is incomplete, say what is uncertain.\n\n${contextBlock}`;
}
