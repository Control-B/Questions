import clsx from "clsx";

import { OUTPUT_MODE_OPTIONS } from "@/lib/modes";
import type { OutputMode } from "@/lib/types";

interface ModeSelectorProps {
  value: OutputMode;
  onChange: (value: OutputMode) => void;
}

export function ModeSelector({ value, onChange }: ModeSelectorProps) {
  return (
    <div>
      <p className="text-sm font-medium text-slate-100">Answer mode</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Answer mode">
        {OUTPUT_MODE_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            onClick={() => onChange(option.value)}
            className={clsx(
              "rounded-2xl border px-4 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300",
              value === option.value
                ? "border-violet-300/50 bg-violet-500/10 text-white"
                : "border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:bg-white/10",
            )}
          >
            <div className="text-sm font-semibold">{option.label}</div>
            <div className="mt-1 text-xs text-slate-400">{option.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
