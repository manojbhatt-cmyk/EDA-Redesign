import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface TooltipProps {
  text: string;
  label?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({ text, label = 'More information' }) => {
  const [visible, setVisible] = useState(false);

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        aria-label={label}
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
        className="rounded-full p-0.5 text-[#98A2B3] transition-colors hover:text-[#2568B2]"
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      {visible && (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-56 -translate-x-1/2 rounded-lg border border-[#E5EAF0] bg-[#172B45] px-2.5 py-1.5 text-[11px] font-normal leading-4 text-white shadow-md"
        >
          {text}
        </span>
      )}
    </span>
  );
};
