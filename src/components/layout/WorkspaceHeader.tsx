import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, CheckCircle2, HelpCircle, Menu, Check } from 'lucide-react';

interface WorkspaceHeaderProps {
  workspaceName: string;
  onRenameOrSwitch: (name: string) => void;
  lastUpdated: string;
  updatedAgo: string;
  onOpenMobileMenu: () => void;
  onOpenHelp: () => void;
}

const WORKSPACES = [
  { name: 'EDA Testing', subtitle: 'IHCL_REDUCED.csv · 471.7K rows' },
];

export const WorkspaceHeader: React.FC<WorkspaceHeaderProps> = ({
  workspaceName,
  onRenameOrSwitch,
  lastUpdated,
  updatedAgo,
  onOpenMobileMenu,
  onOpenHelp,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <header className="border-b border-[#E5EAF0] bg-white px-6 lg:px-12">
      <div className="flex h-14 w-full max-w-[1440px] items-center justify-between">
      {/* Left: Mobile Menu + Breadcrumb */}
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-md p-1.5 text-[#667085] hover:bg-[#F5F7FA] hover:text-[#172B45] lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px]">
          <span className="hidden text-[#667085] sm:inline">Workspaces</span>
          <span className="hidden text-[#98A2B3] sm:inline">/</span>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((v) => !v)}
              aria-expanded={dropdownOpen}
              aria-haspopup="listbox"
              className="flex items-center gap-1.5 rounded-md px-2 py-1 font-semibold text-[#172B45] transition-colors hover:bg-[#F5F7FA]"
            >
              <span className="truncate">{workspaceName}</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#667085]" aria-hidden="true" />
            </button>

            {dropdownOpen && (
              <div
                role="listbox"
                aria-label="Workspaces"
                className="absolute left-0 top-full z-30 mt-1.5 w-64 rounded-lg border border-[#E5EAF0] bg-white p-1.5 shadow-lg"
              >
                <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#98A2B3]">
                  Active Workspace (1 / 4)
                </div>
                {WORKSPACES.map((ws) => (
                  <button
                    key={ws.name}
                    type="button"
                    role="option"
                    aria-selected={true}
                    onClick={() => {
                      onRenameOrSwitch(workspaceName);
                      setDropdownOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-md bg-[#EBF3FB]/70 px-2.5 py-2 text-left"
                  >
                    <div>
                      <div className="text-[13px] font-semibold text-[#2568B2]">{workspaceName}</div>
                      <div className="text-[11px] text-[#667085]">{ws.subtitle}</div>
                    </div>
                    <Check className="h-4 w-4 text-[#2568B2]" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Timestamp & Synced Status */}
        <div className="hidden items-center gap-2 border-l border-[#E5EAF0] pl-3 md:flex">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF3] px-2 py-0.5 text-[11px] font-medium text-[#027A48]">
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            <span>Profiled</span>
          </span>
          <span className="text-[12px] text-[#98A2B3]" title={`Last updated ${lastUpdated}`}>
            Updated {updatedAgo} ({lastUpdated})
          </span>
        </div>
      </div>

      {/* Right: Help + User Avatar */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenHelp}
          aria-label="Workspace help and documentation"
          className="rounded-lg p-1.5 text-[#667085] transition-colors hover:bg-[#F5F7FA] hover:text-[#172B45]"
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
        </button>

        <div
          title="Devansh (Demo tier)"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2568B2] text-xs font-semibold text-white"
        >
          D
        </div>
      </div>
      </div>
    </header>
  );
};
