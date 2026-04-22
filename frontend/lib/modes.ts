import type { OutputMode } from "@/lib/types";

export const OUTPUT_MODE_OPTIONS: Array<{ value: OutputMode; label: string; description: string }> = [
  { value: "text", label: "Text only", description: "See answers without voice playback." },
  { value: "voice", label: "Voice only", description: "Hear fast spoken answers." },
  { value: "both", label: "Voice + Text", description: "Listen while reading live transcripts." },
];

export function modeShowsAssistantText(mode: OutputMode): boolean {
  return mode === "text" || mode === "both";
}

export function modePlaysAssistantVoice(mode: OutputMode): boolean {
  return mode === "voice" || mode === "both";
}
