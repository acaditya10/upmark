"use client";

import { Loader2 } from "lucide-react";

interface MediaSpinnerProps {
  className?: string;
  label?: string;
}

export function MediaSpinner({ className = "", label = "Loading media" }: MediaSpinnerProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={`pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-black/20 ${className}`}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black/55 text-[#F4C401] shadow-lg backdrop-blur-sm">
        <Loader2 size={22} className="animate-spin" aria-hidden="true" />
      </span>
    </div>
  );
}
