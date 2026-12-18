import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Code2,
  Filter,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  UNIVARIATE_COLUMNS,
  type UnivariateColumnProfile,
  type UnivariateGroup,
} from '../data/statisticalAnalysisData';
import { SemanticTypeBadge } from '../components/ui/Badges';
import { ModalDialog } from '../components/ui/ModalDialog';

interface UnivariateTabProps {
  onCompareInBivariate: (xCol: string, yCol: string) => void;
  onShowToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

type ChartMode = 'Histogram' | 'Log' | 'Cumulative' | 'Box';

const GROUPS: UnivariateGroup[] = ['Numbers', 'Categories', 'Dates', 'Identifiers', 'Other'];

const FILTER_PRESETS = [
  { id: 'taj', label: 'Chain_NM is Taj Hotels', scale: 0.46, rows: 216991 },
  { id: 'confirmed', label: 'Res_Status_Cd is Checked Out', scale: 0.68, rows: 320770 },
  { id: 'direct', label: 'Channel_Cd is WEB', scale: 0.38, rows: 179254 },
];

export const UnivariateTab: React.FC<UnivariateTabProps> = ({
  onCompareInBivariate,
  onShowToast,
}) => {
  const [colSearch, setColSearch] = useState('');
  const [selectedColName, setSelectedColName] = useState(UNIVARIATE_COLUMNS[0].name);
  const [chartMode, setChartMode] = useState<ChartMode>('Histogram');
  const [sensitivity, setSensitivity] = useState<'Standard' | 'High' | 'Custom'>('Standard');
  const [activeFilterId, setActiveFilterId] = useState<string | null>(null);
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [hoveredBin, setHoveredBin] = useState<string | null>(null);
  const [codeModal, setCodeModal] = useState<{ title: string; code: string } | null>(null);

  const activeCol: UnivariateColumnProfile = useMemo(
    () => UNIVARIATE_COLUMNS.find((c) => c.name === selectedColName) ?? UNIVARIATE_COLUMNS[0],
    [selectedColName]
  );

  const activeFilter = FILTER_PRESETS.find((f) => f.id === activeFilterId) ?? null;
  const scaleFactor = activeFilter ? activeFilter.scale : 1;
  const activeRows = activeFilter ? activeFilter.rows : 471720;

  const filteredCols = useMemo(() => {
    if (!colSearch.trim()) return UNIVARIATE_COLUMNS;
    const q = colSearch.toLowerCase();
    return UNIVARIATE_COLUMNS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.businessName.toLowerCase().includes(q) ||
        c.observation.toLowerCase().includes(q)
    );
  }, [colSearch]);

  const flaggedCount = UNIVARIATE_COLUMNS.filter((c) => c.flagged).length;
  const isNumeric = activeCol.group === 'Numbers';

  const maxBinVal = useMemo(() => {
    if (chartMode === 'Log') {
      return Math.max(...activeCol.bins.map((b) => b.logCount), 1);
    }
    if (chartMode === 'Cumulative') return 100;
    return Math.max(...activeCol.bins.map((b) => Math.round(b.count * scaleFactor)), 1);
  }, [activeCol, chartMode, scaleFactor]);

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
      {/* LEFT SIDEBAR (~19% width): Column Explorer */}
      <aside
        aria-label="Univariate column explorer"
        className="w-full shrink-0 rounded-xl border border-[#E5EAF0] bg-white lg:w-[240px] xl:w-[255px]"
      >
        <div className="border-b border-[#E5EAF0] p-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-[#172B45]">Columns</h2>
            <span className="text-[11px] font-medium text-[#667085]">
              {UNIVARIATE_COLUMNS.length} ·{' '}
              <span className="text-[#B54708]">{flaggedCount} flagged</span>
            </span>
          </div>

          <div className="relative mt-2.5">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#98A2B3]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={colSearch}
              onChange={(e) => setColSearch(e.target.value)}
              placeholder="Search columns..."
              aria-label="Search columns"
              className="w-full rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] py-1.5 pl-8 pr-2.5 text-[12px] text-[#172B45] placeholder:text-[#98A2B3] focus:border-[#2568B2] focus:bg-white"
            />
          </div>
        </div>

        <div className="max-h-[320px] overflow-y-auto p-2 lg:max-h-[calc(100vh-220px)]">
          {GROUPS.map((group) => {
            const items = filteredCols.filter((c) => c.group === group);
            if (items.length === 0) return null;
            return (
              <div key={group} className="mb-3 last:mb-0">
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#98A2B3]">
                  {group}
                </div>
                <div className="space-y-0.5">
                  {items.map((col) => {
                    const isSelected = col.name === activeCol.name;
                    return (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => {
                          setSelectedColName(col.name);
                          if (col.group !== 'Numbers' && chartMode !== 'Histogram') {
                            setChartMode('Histogram');
                          }
                        }}
                        className={`block w-full rounded-lg px-2.5 py-2 text-left transition-colors ${
                          isSelected
                            ? 'bg-[#EBF3FB] text-[#2568B2]'
                            : 'text-[#172B45] hover:bg-[#F5F7FA]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="truncate font-mono text-[12px] font-semibold">
                            {col.name}
                          </span>
                          {col.flagged && (
                            <AlertCircle
                              className="h-3.5 w-3.5 shrink-0 text-[#F79009]"
                              aria-label="Flagged"
                            />
                          )}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-[#667085]">
                          {col.observation}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* MAIN CONTENT (~81% width) */}
      <div className="min-w-0 flex-1 space-y-4">
        {/* C. Main Analysis Toolbar */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5EAF0] bg-white px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-[14px] font-semibold text-[#172B45]">
              {activeCol.name}
            </span>
            <span className="text-[12px] text-[#667085]">{activeCol.businessName}</span>
            <SemanticTypeBadge type={activeCol.semanticType} />

            <span className="hidden h-4 w-px bg-[#E5EAF0] sm:inline-block" />

            {activeFilter ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF3FB] px-2.5 py-0.5 text-[12px] font-medium text-[#2568B2]">
                <Filter className="h-3 w-3" aria-hidden="true" />
                <span>{activeFilter.label}</span>
                <button
                  type="button"
                  onClick={() => setActiveFilterId(null)}
                  aria-label="Remove filter"
                  className="hover:text-[#172B45]"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setFilterMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-md border border-dashed border-[#D0D7E2] px-2.5 py-1 text-[12px] font-medium text-[#667085] hover:border-[#2568B2] hover:text-[#2568B2]"
                >
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  <span>Add filter</span>
                </button>
                {filterMenuOpen && (
                  <div className="absolute left-0 top-full z-20 mt-1.5 w-60 rounded-lg border border-[#E5EAF0] bg-white p-1.5 shadow-lg">
                    {FILTER_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setActiveFilterId(preset.id);
                          setFilterMenuOpen(false);
                        }}
                        className="block w-full rounded-md px-2.5 py-1.5 text-left text-[12px] text-[#172B45] hover:bg-[#F5F7FA]"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[12px]">
            <span className="text-[#667085] tabular-nums">
              <strong className="font-semibold text-[#172B45]">
                {activeRows.toLocaleString()}
              </strong>{' '}
              of 471,720 rows
            </span>

            <label className="inline-flex items-center gap-1.5">
              <span className="text-[#667085]">Sensitivity</span>
              <select
                value={sensitivity}
                onChange={(e) =>
                  setSensitivity(e.target.value as 'Standard' | 'High' | 'Custom')
                }
                className="rounded-md border border-[#E5EAF0] bg-[#F5F7FA] px-2 py-1 text-[12px] font-medium text-[#172B45]"
              >
                <option value="Standard">Standard</option>
                <option value="High">High (1.0× IQR)</option>
                <option value="Custom">Custom</option>
              </select>
            </label>
          </div>
        </section>

        {/* D. 6 Compact Statistical Summary Cards */}
        <section
          aria-label="Statistical summary cards"
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6"
        >
          {activeCol.stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[#E5EAF0] bg-white px-3.5 py-3"
            >
              <div className="text-[11px] font-medium text-[#667085]">{stat.label}</div>
              <div className="mt-1 text-[18px] font-bold text-[#172B45] tabular-nums">
                {stat.value}
              </div>
              {stat.subtext && (
                <div className="mt-0.5 truncate text-[11px] text-[#98A2B3]">{stat.subtext}</div>
              )}
            </div>
          ))}
        </section>

        {/* E & F. Main Visualization (65-70%) + Agent Read-out Panel (30-35%) */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-stretch">
          {/* Distribution Analysis Card */}
          <section className="flex flex-col rounded-xl border border-[#E5EAF0] bg-white p-5 xl:col-span-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-[15px] font-semibold text-[#172B45]">
                  Distribution Analysis
                </h3>
                <p className="text-[12px] text-[#667085]">
                  {isNumeric
                    ? 'Value distribution with IQR outlier range'
                    : activeCol.group === 'Dates'
                      ? 'Temporal record distribution'
                      : 'Category frequency distribution'}
                </p>
              </div>

              {isNumeric && (
                <div
                  role="group"
                  aria-label="Visualization mode"
                  className="inline-flex rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-0.5 text-[12px]"
                >
                  {(['Histogram', 'Log', 'Cumulative', 'Box'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setChartMode(mode)}
                      aria-pressed={chartMode === mode}
                      className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                        chartMode === mode
                          ? 'bg-white text-[#2568B2] shadow-sm'
                          : 'text-[#667085] hover:text-[#172B45]'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {chartMode !== 'Box' ? (
              <div className="flex-1 space-y-2.5">
                {activeCol.bins.map((bin) => {
                  const val =
                    chartMode === 'Log'
                      ? bin.logCount
                      : chartMode === 'Cumulative'
                        ? bin.cumulativePct
                        : Math.round(bin.count * scaleFactor);
                  const pct = (val / maxBinVal) * 100;
                  const isHovered = hoveredBin === bin.label;
                  const displayVal =
                    chartMode === 'Log'
                      ? `${bin.logCount.toFixed(2)} (log10)`
                      : chartMode === 'Cumulative'
                        ? `${bin.cumulativePct}%`
                        : val.toLocaleString();

                  return (
                    <div
                      key={bin.label}
                      onMouseEnter={() => setHoveredBin(bin.label)}
                      onMouseLeave={() => setHoveredBin(null)}
                      className="rounded-lg px-2 py-1 transition-colors hover:bg-[#F5F7FA]"
                    >
                      <div className="mb-1 flex items-center justify-between text-[12px]">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[#172B45]">{bin.label}</span>
                          {bin.isOutlier && (
                            <span className="rounded bg-[#FFFAEB] px-1.5 py-0.5 text-[10px] font-semibold text-[#B54708]">
                              Outlier range
                            </span>
                          )}
                        </div>
                        <span className="font-semibold text-[#172B45] tabular-nums">
                          {displayVal}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F2F4F7]">
                        <div
                          className={`h-full rounded-full transition-all duration-200 ${
                            bin.isOutlier
                              ? 'bg-[#F79009]'
                              : isHovered
                                ? 'bg-[#1E5696]'
                                : 'bg-[#2568B2]'
                          }`}
                          style={{ width: `${Math.max(2, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}

            {/* Box Plot (shown beneath Histogram or in dedicated Box mode for numeric columns) */}
            {isNumeric && activeCol.boxPlot && (chartMode === 'Histogram' || chartMode === 'Box') && (
              <div className="mt-5 border-t border-[#E5EAF0] pt-4">
                <div className="mb-2 flex items-center justify-between text-[12px]">
                  <span className="font-semibold text-[#172B45]">Box Plot Summary (IQR)</span>
                  <span className="text-[#667085]">
                    {sensitivity === 'High'
                      ? `${Math.round(activeCol.boxPlot.outliersCount * 1.4).toLocaleString()} outliers (1.0× IQR)`
                      : `${activeCol.boxPlot.outliersCount.toLocaleString()} outliers (1.5× IQR)`}
                  </span>
                </div>
                <div className="relative flex h-10 items-center rounded-lg bg-[#F5F7FA] px-4">
                  {/* Whisker line */}
                  <div className="relative h-0.5 w-full bg-[#98A2B3]">
                    {/* IQR Box */}
                    <div
                      className="absolute top-1/2 h-5 -translate-y-1/2 rounded border border-[#2568B2] bg-[#EBF3FB]"
                      style={{
                        left: `${((activeCol.boxPlot.q1 - activeCol.boxPlot.min) / (activeCol.boxPlot.max - activeCol.boxPlot.min || 1)) * 100}%`,
                        width: `${Math.max(8, ((activeCol.boxPlot.q3 - activeCol.boxPlot.q1) / (activeCol.boxPlot.max - activeCol.boxPlot.min || 1)) * 100)}%`,
                      }}
                    />
                    {/* Median line */}
                    <div
                      className="absolute top-1/2 h-6 w-0.5 -translate-y-1/2 bg-[#2568B2]"
                      style={{
                        left: `${((activeCol.boxPlot.median - activeCol.boxPlot.min) / (activeCol.boxPlot.max - activeCol.boxPlot.min || 1)) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="mt-1.5 flex justify-between text-[11px] text-[#667085] tabular-nums">
                  <span>Min: {activeCol.boxPlot.min.toLocaleString()}</span>
                  <span>Q1: {activeCol.boxPlot.q1.toLocaleString()}</span>
                  <span className="font-semibold text-[#2568B2]">
                    Median: {activeCol.boxPlot.median.toLocaleString()}
                  </span>
                  <span>Q3: {activeCol.boxPlot.q3.toLocaleString()}</span>
                  <span>Upper whisker: {activeCol.boxPlot.max.toLocaleString()}</span>
                </div>
              </div>
            )}
          </section>

          {/* F. Agent Read-out Panel */}
          <aside className="flex flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-5 xl:col-span-4">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#4FC6DF]" aria-hidden="true" />
                <h3 className="text-[15px] font-semibold text-[#172B45]">Agent Read-out</h3>
              </div>

              <p className="mt-3 rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-3.5 text-[13px] leading-relaxed text-[#172B45]">
                {activeCol.agentReadout}
              </p>

              <dl className="mt-4 divide-y divide-[#F2F4F7] text-[12px]">
                {activeCol.details.map((d) => (
                  <div key={d.label} className="flex items-center justify-between py-2">
                    <dt className="text-[#667085]">{d.label}</dt>
                    <dd className="font-medium text-[#172B45]">{d.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-4 border-t border-[#E5EAF0] pt-3 text-[11px] text-[#98A2B3]">
              Computed from profiled statistics for {activeCol.name}.
            </div>
          </aside>
        </div>

        {/* G. Contextual Recommendations */}
        {activeCol.recommendations.length > 0 && (
          <section aria-label="Statistical recommendations" className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {activeCol.recommendations.map((rec) => (
              <div
                key={rec.id}
                className="flex flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-4"
              >
                <div>
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      rec.badge === 'DIG DEEPER'
                        ? 'bg-[#EBF9FC] text-[#0E7490]'
                        : 'bg-[#EBF3FB] text-[#2568B2]'
                    }`}
                  >
                    {rec.badge}
                  </span>
                  <h4 className="mt-2 text-[14px] font-semibold text-[#172B45]">{rec.title}</h4>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#667085]">
                    {rec.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#F2F4F7] pt-3 text-[12px]">
                  <button
                    type="button"
                    onClick={() => {
                      if (rec.secondaryAction === 'Compare in Bivariate') {
                        const targetY =
                          activeCol.name === 'Total_Res_Rate' ? 'Rate_Typ_Grp_Cd' : 'Total_Res_Rate';
                        onCompareInBivariate(activeCol.name, targetY);
                      } else {
                        onShowToast(
                          `Prototype preview: "${rec.title}" requires backend execution to modify the dataset.`,
                          'info'
                        );
                      }
                    }}
                    className="rounded-lg bg-[#2568B2] px-3 py-1.5 font-medium text-white hover:bg-[#1E5696]"
                  >
                    {rec.primaryAction}
                  </button>

                  {rec.secondaryAction === 'View code' && rec.codeSnippet ? (
                    <button
                      type="button"
                      onClick={() => setCodeModal({ title: rec.title, code: rec.codeSnippet! })}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E5EAF0] px-3 py-1.5 font-medium text-[#172B45] hover:bg-[#F5F7FA]"
                    >
                      <Code2 className="h-3.5 w-3.5 text-[#667085]" aria-hidden="true" />
                      <span>View code</span>
                    </button>
                  ) : rec.secondaryAction === 'Compare in Bivariate' ? (
                    <button
                      type="button"
                      onClick={() => {
                        const targetY =
                          activeCol.name === 'Total_Res_Rate' ? 'Rate_Typ_Grp_Cd' : 'Total_Res_Rate';
                        onCompareInBivariate(activeCol.name, targetY);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E5EAF0] px-3 py-1.5 font-medium text-[#2568B2] hover:bg-[#EBF3FB]/60"
                    >
                      <span>Compare in Bivariate</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        onShowToast(
                          `Prototype preview: showing sample rows for ${activeCol.name}.`,
                          'info'
                        )
                      }
                      className="rounded-lg border border-[#E5EAF0] px-3 py-1.5 font-medium text-[#172B45] hover:bg-[#F5F7FA]"
                    >
                      {rec.secondaryAction}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </section>
        )}
      </div>

      {/* View Code Modal */}
      <ModalDialog
        open={Boolean(codeModal)}
        onClose={() => setCodeModal(null)}
        title={codeModal?.title ?? ''}
        description="Python transformation snippet (prototype preview)"
      >
        {codeModal && (
          <pre className="overflow-x-auto rounded-lg border border-[#E5EAF0] bg-[#172B45] p-3.5 font-mono text-[12px] text-[#EBF9FC]">
            {codeModal.code}
          </pre>
        )}
      </ModalDialog>
    </div>
  );
};
