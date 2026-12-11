import React from 'react';
import {
  Bell,
  Database,
  FileBarChart2,
  LayoutDashboard,
  Sliders,
  Sparkles,
} from 'lucide-react';
import type { WorkspaceTabId } from '../../types/workspace';

interface WorkspaceTabsProps {
  activeTab: WorkspaceTabId;
  onSelectTab: (tab: WorkspaceTabId) => void;
  onOpenAiDrawer: () => void;
  issueCount?: number;
  alertAttentionCount?: number;
}

const TABS: {
  id: WorkspaceTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'data', label: 'Data', icon: Database },
  { id: 'source', label: 'Source', icon: Sliders },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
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
    <div className="border-b border-[#E5EAF0] bg-white px-6 lg:px-12">
      <div className="flex h-[52px] w-full max-w-[1440px] items-center justify-between gap-6">
        <div
          role="tablist"
          aria-label="Workspace sections"
          onKeyDown={handleKeyDown}
          className="flex h-full items-center gap-6 overflow-x-auto sm:gap-8"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectTab(tab.id)}
                className={`tiq-tab inline-flex h-full shrink-0 items-center gap-2 px-1 text-[14px] transition-colors duration-150 ${
                  isSelected
                    ? 'font-semibold text-[#2568B2]'
                    : 'font-medium text-[#667085] hover:text-[#172B45]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isSelected ? 'text-[#2568B2]' : 'text-[#98A2B3]'
                  }`}
                  aria-hidden="true"
                />
                <span>{tab.label}</span>
                {tab.id === 'data' && issueCount !== undefined && issueCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold leading-none ${
                      isSelected
                        ? 'bg-[#EBF3FB] text-[#2568B2]'
                        : 'bg-[#F2F4F7] text-[#667085]'
                    }`}
                  >
                    {issueCount}
                  </span>
                )}
                {tab.id === 'alerts' &&
                  alertAttentionCount !== undefined &&
                  alertAttentionCount > 0 && (
                    <span
                      aria-label={`${alertAttentionCount} alerts need attention`}
                      className="rounded-full bg-[#FFFAEB] px-2 py-0.5 text-[11px] font-semibold leading-none text-[#B54708]"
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
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#E5EAF0] bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#172B45] transition-colors hover:border-[#2568B2]/40 hover:bg-[#EBF3FB]/60 hover:text-[#2568B2]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#4FC6DF]" aria-hidden="true" />
          <span className="hidden sm:inline">Ask about this page</span>
          <span className="sm:hidden">Ask AI</span>
        </button>
      </div>
    </div>
  );
};
