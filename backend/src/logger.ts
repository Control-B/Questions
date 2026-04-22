import pino from "pino";

export function createLogger(bindings?: Record<string, string | number | boolean | null | undefined>) {
  return pino({
    level: process.env.LOG_LEVEL ?? "info",
    base: bindings,
  });
}
