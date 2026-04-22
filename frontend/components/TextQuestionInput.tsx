"use client";

import { useState } from "react";
import { Send } from "lucide-react";

interface TextQuestionInputProps {
  disabled: boolean;
  onSubmit: (value: string) => void | Promise<void>;
}

export function TextQuestionInput({ disabled, onSubmit }: TextQuestionInputProps) {
  const [value, setValue] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!value.trim()) {
      return;
    }

    const nextValue = value;
    setValue("");
    await onSubmit(nextValue);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
      <label className="sr-only" htmlFor="question-input">
        Ask a question by text
      </label>
      <input
        id="question-input"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        disabled={disabled}
        placeholder="Type a question if you prefer text input..."
        className="min-h-12 flex-1 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 disabled:cursor-not-allowed disabled:opacity-60"
      />
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        Send
      </button>
    </form>
  );
}
