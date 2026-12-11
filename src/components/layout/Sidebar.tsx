import React from 'react';
import {
  Home,
  LayoutGrid,
  Sparkles,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
  X,
} from 'lucide-react';

export type NavSection = 'home' | 'workspace' | 'deep-research' | 'admin';

interface SidebarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenUsageModal: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'workspace', label: 'Workspace', icon: LayoutGrid },
  { id: 'deep-research', label: 'Deep Research', icon: Sparkles },
  { id: 'admin', label: 'Admin', icon: ShieldCheck },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeNav,
  onSelectNav,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onOpenUsageModal,
}) => {
  const sidebarBody = (isMobile = false) => {
    const isCompact = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col justify-between bg-white">
        <div>
          {/* Logo & Collapse */}
          <div className="flex h-14 items-center justify-between border-b border-[#E5EAF0] px-4">
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#2568B2] text-xs font-bold text-white">
                IQ
              </div>
              {!isCompact && (
                <span className="truncate text-[14px] font-bold tracking-tight text-[#172B45]">
                  TRANSORG<span className="text-[#2568B2]">IQ</span>
                </span>
              )}
            </div>
            {isMobile ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation"
                className="rounded-md p-1.5 text-[#667085] hover:bg-[#F5F7FA] hover:text-[#172B45]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="rounded-md p-1 text-[#667085] transition-colors hover:bg-[#F5F7FA] hover:text-[#172B45]"
              >
                {collapsed ? (
                  <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            )}
          </div>

          {/* Primary Navigation */}
          <nav aria-label="Primary navigation" className="space-y-1 p-2.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectNav(item.id);
                    if (isMobile) onCloseMobile();
                  }}
                  title={isCompact ? item.label : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#EBF3FB] text-[#2568B2]'
                      : 'text-[#667085] hover:bg-[#F5F7FA] hover:text-[#172B45]'
                  } ${isCompact ? 'justify-center px-2' : ''}`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#2568B2]' : 'text-[#667085]'}`}
                    aria-hidden="true"
                  />
                  {!isCompact && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Account & Usage Footer */}
        <div className="border-t border-[#E5EAF0] p-3">
          {isCompact ? (
            <button
              type="button"
              onClick={onOpenUsageModal}
              title="Demo tier · Credits 2 / 300"
              className="mx-auto flex h-8 w-8 items-center justify-center rounded-md bg-[#F5F7FA] text-[11px] font-semibold text-[#2568B2] hover:bg-[#EBF3FB]"
            >
              2/300
            </button>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#98A2B3]">
                  Account
                </span>
                <span className="rounded bg-[#EBF3FB] px-1.5 py-0.5 text-[10px] font-semibold text-[#2568B2]">
                  Demo tier
                </span>
              </div>

              <div className="space-y-2 text-[12px]">
                <div>
                  <div className="flex items-center justify-between text-[#667085]">
                    <span>Credits</span>
                    <span className="font-medium text-[#172B45]">2 / 300</span>
                  </div>
                  <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[#E5EAF0]">
                    <div className="h-full w-[1%] rounded-full bg-[#2568B2]" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[#667085]">
                    <span>Workspaces</span>
                    <span className="font-medium text-[#172B45]">1 / 4</span>
                  </div>
                  <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[#E5EAF0]">
                    <div className="h-full w-1/4 rounded-full bg-[#4FC6DF]" />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenUsageModal}
                className="flex w-full items-center justify-between rounded-md px-1 py-1 text-[11px] font-medium text-[#2568B2] transition-colors hover:bg-[#EBF3FB]"
              >
                <span>View usage and limits</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar — locked to viewport height so full sidebar stays visible */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 overflow-hidden border-r border-[#E5EAF0] bg-white transition-[width] duration-200 lg:block ${
          collapsed ? 'w-[64px]' : 'w-[210px]'
        }`}
      >
        {sidebarBody(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#172B45]/30"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[230px] border-r border-[#E5EAF0] bg-white shadow-xl">
            {sidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  );
};
