import { useCallback, useState } from 'react';
import { INITIAL_ALERTS, KEY_FINDINGS, WORKSPACE_META } from './data/hotelWorkspaceData';
import type { AlertRule, ScheduledReport, SemanticType, WorkspaceTabId } from './types/workspace';
import { type NavSection, Sidebar } from './components/layout/Sidebar';
import { WorkspaceHeader } from './components/layout/WorkspaceHeader';
import { WorkspaceTabs } from './components/layout/WorkspaceTabs';
import { OverviewTab } from './pages/OverviewTab';
import { DataTab } from './pages/DataTab';
import { UnivariateTab } from './pages/UnivariateTab';
import { BivariateTab } from './pages/BivariateTab';
import { MultivariateTab } from './pages/MultivariateTab';
import { SourceTab } from './pages/SourceTab';
import { AlertsReportsTab } from './pages/AlertsReportsTab';
import { AiAssistantDrawer } from './components/ai/AiAssistantDrawer';
import { InsightsPanel } from './components/ai/InsightsPanel';
import { ModalDialog } from './components/ui/ModalDialog';
import { ToastContainer, type ToastItem } from './components/ui/Toast';

export function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('workspace');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [workspaceName, setWorkspaceName] = useState(WORKSPACE_META.name);
  const [activeTab, setActiveTab] = useState<WorkspaceTabId>('overview');

  const [pendingIssueId, setPendingIssueId] = useState<string | null>(null);
  const [pendingSemanticType, setPendingSemanticType] = useState<SemanticType | null>(null);
  const [pendingBivariatePair, setPendingBivariatePair] = useState<{ x: string; y: string } | null>(null);
  const [alerts, setAlerts] = useState<AlertRule[]>(INITIAL_ALERTS);
  const [schedules, setSchedules] = useState<ScheduledReport[]>([]);

  const [activePanel, setActivePanel] = useState<'none' | 'insights' | 'chat'>('none');
  const [aiQuestion, setAiQuestion] = useState<string | null>(null);

  const [usageModalOpen, setUsageModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, tone: ToastItem['tone'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const handleNavigateToData = (issueId?: string, semanticType?: SemanticType) => {
    if (issueId) setPendingIssueId(issueId);
    if (semanticType) setPendingSemanticType(semanticType);
    setActiveTab('data');
  };

  const handleOpenInBivariate = (xCol: string, yCol: string) => {
    setPendingBivariatePair({ x: xCol, y: yCol });
    setActiveTab('bivariate');
  };

  const handleToggleInsights = () => {
    setActivePanel((prev) => (prev === 'insights' ? 'none' : 'insights'));
  };

  const handleToggleChat = (question?: string) => {
    if (question) {
      setAiQuestion(question);
      setActivePanel('chat');
      return;
    }
    setActivePanel((prev) => (prev === 'chat' ? 'none' : 'chat'));
  };

  const attentionCount = alerts.filter((a) => a.status === 'needs_attention').length;

  return (
    <div className="flex min-h-screen bg-[#F5F7FA] text-[#172B45]">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={(nav) => setActiveNav(nav)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenUsageModal={() => setUsageModalOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <WorkspaceHeader
          workspaceName={workspaceName}
          onRenameOrSwitch={(name) => setWorkspaceName(name)}
          lastUpdated={WORKSPACE_META.lastUpdated}
          updatedAgo={WORKSPACE_META.updatedAgo}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenHelp={() => setHelpModalOpen(true)}
        />

        {activeNav === 'workspace' ? (
          <>
            <WorkspaceTabs
              activeTab={activeTab}
              onSelectTab={(tab) => setActiveTab(tab)}
              activePanel={activePanel}
              onToggleInsights={handleToggleInsights}
              onToggleChat={() => handleToggleChat()}
              issueCount={21}
              alertAttentionCount={attentionCount}
              insightsCount={KEY_FINDINGS.length}
            />

            <main
              role="tabpanel"
              aria-labelledby={`tab-${activeTab}`}
              className={`w-full flex-1 px-6 py-4 transition-[padding] duration-200 lg:px-12 ${
                activePanel !== 'none' ? 'sm:pr-[416px]' : ''
              }`}
            >
              <div className="w-full max-w-[1440px]">
                {activeTab === 'overview' && (
                  <OverviewTab
                    onToggleChat={handleToggleChat}
                    onNavigateToData={handleNavigateToData}
                    onShowToast={showToast}
                  />
                )}
                {activeTab === 'data' && (
                  <DataTab
                    initialIssueId={pendingIssueId}
                    onClearInitialIssue={() => setPendingIssueId(null)}
                    initialSemanticFilter={pendingSemanticType}
                    onClearInitialSemanticFilter={() => setPendingSemanticType(null)}
                  />
                )}
                {activeTab === 'univariate' && (
                  <UnivariateTab
                    onCompareInBivariate={handleOpenInBivariate}
                    onAskInChat={handleToggleChat}
                    onShowToast={showToast}
                  />
                )}
                {activeTab === 'bivariate' && (
                  <BivariateTab
                    initialPair={pendingBivariatePair}
                    onClearInitialPair={() => setPendingBivariatePair(null)}
                    onAskInChat={handleToggleChat}
                    onShowToast={showToast}
                  />
                )}
                {activeTab === 'multivariate' && (
                  <MultivariateTab
                    onOpenInBivariate={handleOpenInBivariate}
                    onShowToast={showToast}
                  />
                )}
                {activeTab === 'source' && (
                  <SourceTab
                    workspaceName={workspaceName}
                    onRenameWorkspace={setWorkspaceName}
                    onShowToast={showToast}
                  />
                )}
                {activeTab === 'alerts-reports' && (
                  <AlertsReportsTab
                    alerts={alerts}
                    onUpdateAlerts={setAlerts}
                    schedules={schedules}
                    onUpdateSchedules={setSchedules}
                    onShowToast={showToast}
                  />
                )}
              </div>
            </main>
          </>
        ) : (
          <main className="mx-auto w-full max-w-[960px] flex-1 px-6 py-10">
            <div className="rounded-xl border border-[#E5EAF0] bg-white p-8 text-center">
              <h1 className="text-[20px] font-semibold capitalize text-[#172B45]">
                {activeNav.replace('-', ' ')}
              </h1>
              <p className="mt-2 text-xs text-[#667085]">
                This section is outside the active Workspace module. Return to{' '}
                <strong>Workspace</strong> to inspect the redesigned 5-tab{' '}
                <strong>{workspaceName}</strong> experience.
              </p>
              <button
                type="button"
                onClick={() => setActiveNav('workspace')}
                className="mt-4 rounded-lg bg-[#2568B2] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E5696]"
              >
                Back to Workspace
              </button>
            </div>
          </main>
        )}
      </div>

      <InsightsPanel
        open={activePanel === 'insights'}
        onClose={() => setActivePanel('none')}
        onExploreInChat={(q) => handleToggleChat(q)}
        onInspectDataQuality={() => {
          setActivePanel('none');
          handleNavigateToData();
        }}
      />

      <AiAssistantDrawer
        open={activePanel === 'chat'}
        onClose={() => setActivePanel('none')}
        activeTab={activeTab}
        initialQuestion={aiQuestion}
        onClearInitialQuestion={() => setAiQuestion(null)}
      />

      {/* Usage & Limits Modal */}
      <ModalDialog
        open={usageModalOpen}
        onClose={() => setUsageModalOpen(false)}
        title="Usage & Tier Limits"
        description="Current Demo tier allocation for TransorgIQ."
      >
        <div className="space-y-4 text-xs">
          <div className="rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-3.5">
            <div className="flex justify-between font-medium text-[#172B45]">
              <span>AI &amp; Profiling Credits</span>
              <span>2 / 300 used</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5EAF0]">
              <div className="h-full w-[1%] rounded-full bg-[#2568B2]" />
            </div>
          </div>
          <div className="rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-3.5">
            <div className="flex justify-between font-medium text-[#172B45]">
              <span>Active Workspaces</span>
              <span>1 / 4 used</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5EAF0]">
              <div className="h-full w-1/4 rounded-full bg-[#4FC6DF]" />
            </div>
          </div>
        </div>
      </ModalDialog>

      {/* Help Modal */}
      <ModalDialog
        open={helpModalOpen}
        onClose={() => setHelpModalOpen(false)}
        title="TransorgIQ Workspace Guide"
        description="Quick overview of the 5 workspace tabs."
      >
        <ul className="space-y-2.5 text-xs text-[#667085]">
          <li>
            <strong className="text-[#172B45]">Overview:</strong> Executive KPIs, top data health
            issues, AI findings, and trend charts.
          </li>
          <li>
            <strong className="text-[#172B45]">Data Quality:</strong> Detailed quality issue breakdown and
            searchable 32-column explorer.
          </li>
          <li>
            <strong className="text-[#172B45]">Source:</strong> Time column configuration, semantic
            classifications, row appends, and supporting documents.
          </li>
          <li>
            <strong className="text-[#172B45]">Alerts &amp; Reports:</strong> Metric threshold
            monitoring, instant PDF/Excel exports, and scheduled report delivery.
          </li>
        </ul>
      </ModalDialog>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}

export default App;
