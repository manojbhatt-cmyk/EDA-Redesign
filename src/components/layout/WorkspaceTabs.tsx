import React from 'react';
import {
  BarChart2,
  Bell,
  Database,
  GitCompareArrows,
  LayoutDashboard,
  MessageSquare,
  Network,
  Sliders,
  Sparkles,
} from 'lucide-react';
import type { WorkspaceTabId } from '../../types/workspace';

interface WorkspaceTabsProps {
  activeTab: WorkspaceTabId;
  onSelectTab: (tab: WorkspaceTabId) => void;
  activePanel: 'none' | 'insights' | 'chat';
  onToggleInsights: () => void;
  onToggleChat: () => void;
  issueCount?: number;
  alertAttentionCount?: number;
  insightsCount?: number;
}

const TABS: {
  id: WorkspaceTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'data', label: 'Data Quality', icon: Database },
  { id: 'univariate', label: 'Univariate', icon: BarChart2 },
  { id: 'bivariate', label: 'Bivariate', icon: GitCompareArrows },
  { id: 'multivariate', label: 'Multivariate', icon: Network },
  { id: 'source', label: 'Source', icon: Sliders },
  { id: 'alerts-reports', label: 'Alerts & Reports', icon: Bell },
];

export const WorkspaceTabs: React.FC<WorkspaceTabsProps> = ({
  activeTab,
  onSelectTab,
  activePanel,
  onToggleInsights,
  onToggleChat,
  issueCount,
  alertAttentionCount,
  insightsCount = 4,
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
      <div className="flex h-[44px] w-full max-w-[1440px] items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Workspace sections"
          onKeyDown={handleKeyDown}
          className="flex h-full items-center gap-3.5 overflow-x-auto xl:gap-5"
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
                {tab.id === 'alerts-reports' &&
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

        {/* Separate Insights & Chat Entry Points */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleInsights}
            aria-pressed={activePanel === 'insights'}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-colors ${
              activePanel === 'insights'
                ? 'border-[#2568B2] bg-[#EBF3FB] text-[#2568B2]'
                : 'border-[#E5EAF0] bg-white text-[#172B45] hover:border-[#2568B2]/40 hover:bg-[#EBF3FB]/60 hover:text-[#2568B2]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#4FC6DF]" aria-hidden="true" />
            <span className="hidden sm:inline">Insights</span>
            <span className="rounded-full bg-[#EBF3FB] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[#2568B2]">
              {insightsCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleChat}
            aria-pressed={activePanel === 'chat'}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-colors ${
              activePanel === 'chat'
                ? 'border-[#2568B2] bg-[#EBF3FB] text-[#2568B2]'
                : 'border-[#E5EAF0] bg-white text-[#172B45] hover:border-[#2568B2]/40 hover:bg-[#EBF3FB]/60 hover:text-[#2568B2]'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5 text-[#2568B2]" aria-hidden="true" />
            <span className="hidden sm:inline">Chat</span>
          </button>
        </div>
      </div>
    </div>
  );
};
