import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

export const ToastContainer: React.FC<{
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#12B76A]" aria-hidden="true" />
          ) : toast.tone === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-[#F04438]" aria-hidden="true" />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-[#2568B2]" aria-hidden="true" />
          );

        return (
          <div
            key={toast.id}
            className="flex items-start gap-2.5 rounded-lg border border-[#E5EAF0] bg-white px-3.5 py-2.5 text-xs font-medium text-[#172B45] shadow-lg"
          >
            {icon}
            <span className="flex-1 leading-4">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-[#98A2B3] hover:text-[#172B45]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
