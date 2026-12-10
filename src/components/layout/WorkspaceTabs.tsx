import React from 'react';
import { Sparkles } from 'lucide-react';
import type { WorkspaceTabId } from '../../types/workspace';

interface WorkspaceTabsProps {
  activeTab: WorkspaceTabId;
  onSelectTab: (tab: WorkspaceTabId) => void;
  onOpenAiDrawer: () => void;
  issueCount?: number;
  alertAttentionCount?: number;
}

const TABS: { id: WorkspaceTabId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'data', label: 'Data' },
  { id: 'source', label: 'Source' },
  { id: 'alerts', label: 'Alerts' },
  { id: 'reports', label: 'Reports' },
];

export const WorkspaceTabs: React.FC<WorkspaceTabsProps> = ({
  activeTab,
  onSelectTab,
  onOpenAiDrawer,
  issueCount,
  alertAttentionCount,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = TABS.findIndex((t) => t.id === activeTab);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      onSelectTab(TABS[(idx + 1) % TABS.length].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onSelectTab(TABS[(idx - 1 + TABS.length) % TABS.length].id);
    }
  };

  return (
    <div className="flex h-12 items-center justify-between border-b border-[#E5EAF0] bg-white px-4 lg:px-6">
      <div
        role="tablist"
        aria-label="Workspace sections"
        onKeyDown={handleKeyDown}
        className="flex h-full items-center gap-6 overflow-x-auto"
      >
        {TABS.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectTab(tab.id)}
              className={`tiq-tab flex h-full shrink-0 items-center gap-1.5 text-[13px] font-medium transition-colors duration-150 ${
                isSelected ? 'text-[#2568B2]' : 'text-[#667085] hover:text-[#172B45]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.id === 'data' && issueCount !== undefined && issueCount > 0 && (
                <span className="rounded-full bg-[#F2F4F7] px-1.5 py-0.5 text-[10px] font-semibold text-[#667085]">
                  {issueCount}
                </span>
              )}
              {tab.id === 'alerts' && alertAttentionCount !== undefined && alertAttentionCount > 0 && (
                <span
                  aria-label={`${alertAttentionCount} alerts need attention`}
                  className="rounded-full bg-[#FFFAEB] px-1.5 py-0.5 text-[10px] font-semibold text-[#B54708]"
                >
                  {alertAttentionCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Contextual AI Entry Point */}
      <button
        type="button"
        onClick={onOpenAiDrawer}
        className="ml-3 inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3 py-1.5 text-[12px] font-medium text-[#172B45] transition-colors hover:border-[#2568B2]/40 hover:bg-[#EBF3FB]/60 hover:text-[#2568B2]"
      >
        <Sparkles className="h-3.5 w-3.5 text-[#4FC6DF]" aria-hidden="true" />
        <span className="hidden sm:inline">Ask about this page</span>
        <span className="sm:hidden">Ask AI</span>
      </button>
    </div>
  );
};
