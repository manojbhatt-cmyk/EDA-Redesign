import React, { useEffect, useId } from 'react';
import { X } from 'lucide-react';

interface SideDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  widthClass?: string;
  nonModal?: boolean;
}

export const SideDrawer: React.FC<SideDrawerProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  widthClass = 'w-full max-w-[440px]',
  nonModal = false,
}) => {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className={`fixed inset-0 z-40 flex justify-end ${nonModal ? 'pointer-events-none' : ''}`}>
      {!nonModal && (
        <div
          className="fixed inset-0 bg-[#172B45]/25 transition-opacity duration-200"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        role="dialog"
        aria-modal={!nonModal}
        aria-labelledby={titleId}
        className={`pointer-events-auto relative z-10 flex h-full ${widthClass} flex-col border-l border-[#E5EAF0] bg-white shadow-xl`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E5EAF0] px-5 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="truncate text-[16px] font-semibold text-[#172B45]">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-xs text-[#667085]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="rounded-lg p-1.5 text-[#667085] transition-colors hover:bg-[#F5F7FA] hover:text-[#172B45]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </aside>
    </div>
  );
};
