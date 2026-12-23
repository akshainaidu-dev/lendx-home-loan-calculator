'use client';

import { useState } from 'react';
import { Info } from 'lucide-react';

interface TooltipInfoProps {
  label: string;
  description: string;
}

export function TooltipInfo({ label, description }: TooltipInfoProps) {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        aria-label={`More information about ${label}`}
        onClick={() => setOpen((prev) => !prev)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
      >
        <Info className="h-3.5 w-3.5" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 z-30 mb-2 w-64 -translate-x-1/2 rounded-lg border border-slate-200 bg-slate-900 px-3 py-2 text-xs leading-relaxed text-white shadow-lg"
        >
          {description}
        </span>
      )}
    </span>
  );
}
