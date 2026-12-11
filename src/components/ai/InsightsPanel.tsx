import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Database,
  MessageSquare,
  Sparkles,
  X,
} from 'lucide-react';
import { KEY_FINDINGS } from '../../data/hotelWorkspaceData';

interface InsightsPanelProps {
  open: boolean;
  onClose: () => void;
  onExploreInChat: (question: string) => void;
  onInspectDataQuality: () => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  'finding-1': 'Volume Trend',
  'finding-2': 'Rate Driver',
  'finding-3': 'Category Mix',
  'finding-4': 'Revenue Shift',
};

export const InsightsPanel: React.FC<InsightsPanelProps> = ({
  open,
  onClose,
  onExploreInChat,
  onInspectDataQuality,
}) => {
  const [expandedEvidenceId, setExpandedEvidenceId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <aside
      aria-label="Insights side panel"
      className="fixed bottom-0 right-0 top-14 z-40 flex w-full flex-col border-l border-[#D0D7E2] bg-white shadow-[-12px_0_32px_-8px_rgba(23,43,69,0.14)] sm:w-[400px]"
    >
      {/* Header with distinct surface */}
      <div className="flex items-start justify-between gap-3 border-b border-[#E5EAF0] border-t-2 border-t-[#4FC6DF] bg-[#F8FAFC] px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#4FC6DF]" aria-hidden="true" />
            <h2 className="text-[16px] font-semibold text-[#172B45]">Insights</h2>
            <span className="rounded-full bg-[#EBF3FB] px-2 py-0.5 text-[11px] font-semibold text-[#2568B2]">
              {KEY_FINDINGS.length}
            </span>
          </div>
          <p className="mt-0.5 text-[12px] text-[#667085]">
            AI-generated observations based on your dataset.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close Insights panel"
          className="rounded-lg p-1.5 text-[#667085] transition-colors hover:bg-[#F5F7FA] hover:text-[#172B45]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Independent Scrollable List */}
      <div className="flex-1 space-y-3.5 overflow-y-auto px-5 py-4">
        {KEY_FINDINGS.map((finding) => {
          const isExpanded = expandedEvidenceId === finding.id;
          return (
            <article
              key={finding.id}
              className="rounded-xl border border-[#E5EAF0] bg-[#F5F7FA]/50 p-4 transition-colors hover:border-[#D0D7E2]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2568B2]">
                  {CATEGORY_LABELS[finding.id] ?? `Finding ${finding.number}`}
                </span>
                <span className="rounded-md bg-[#EBF9FC] px-2 py-0.5 text-[11px] font-semibold text-[#0E7490]">
                  {finding.metricBadge}
                </span>
              </div>

              <h3 className="mt-2 text-[14px] font-semibold leading-snug text-[#172B45]">
                {finding.title}
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#667085]">
                {finding.summary}
              </p>

              {finding.miniBars && (
                <div className="mt-3 space-y-1.5 border-t border-[#E5EAF0] pt-3">
                  {finding.miniBars.map((bar) => (
                    <div key={bar.label} className="flex items-center gap-2 text-[12px]">
                      <span className="w-24 shrink-0 truncate text-[#667085]">{bar.label}</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E5EAF0]">
                        <div
                          className="h-full rounded-full bg-[#2568B2]"
                          style={{ width: `${bar.value}%` }}
                        />
                      </div>
                      <span className="w-11 shrink-0 text-right font-medium text-[#172B45] tabular-nums">
                        {bar.display}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Expandable Evidence */}
              {isExpanded && (
                <div className="mt-3 rounded-lg border border-[#E5EAF0] bg-white p-3 text-[12px] leading-relaxed text-[#172B45]">
                  <div className="font-semibold text-[#2568B2]">{finding.evidenceTitle}</div>
                  <p className="mt-1 text-[#667085]">{finding.evidenceDetails}</p>
                </div>
              )}

              {/* Actions */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5EAF0] pt-3 text-[12px]">
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedEvidenceId(isExpanded ? null : finding.id)}
                  className="inline-flex items-center gap-1 font-medium text-[#172B45] hover:text-[#2568B2]"
                >
                  <span>{isExpanded ? 'Hide evidence' : 'View evidence'}</span>
                  {isExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onExploreInChat(finding.suggestedQuestion)}
                  className="inline-flex items-center gap-1 font-medium text-[#2568B2] hover:underline"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ask AI</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Footer Recommended Action */}
      <div className="border-t border-[#E5EAF0] bg-[#F5F7FA] px-5 py-3">
        <button
          type="button"
          onClick={onInspectDataQuality}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#E5EAF0] bg-white px-3.5 py-2 text-[12px] font-medium text-[#172B45] transition-colors hover:border-[#2568B2]/40 hover:text-[#2568B2]"
        >
          <Database className="h-3.5 w-3.5 text-[#2568B2]" aria-hidden="true" />
          <span>Inspect data quality in Details tab</span>
        </button>
      </div>
    </aside>
  );
};
