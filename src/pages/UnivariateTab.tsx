import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Hash,
  MessageSquare,
  Search,
  Sigma,
  Tag,
} from 'lucide-react';
import {
  UNIVARIATE_COLUMNS,
  type UnivariateColumnProfile,
  type UnivariateGroup,
} from '../data/statisticalAnalysisData';
import {
  DATA_TYPE_THEME,
  SidebarDistributionPreview,
  type PreviewKind,
} from '../components/charts/SidebarDistributionPreview';

interface UnivariateTabProps {
  onCompareInBivariate: (xCol: string, yCol: string) => void;
  onAskInChat?: (question: string) => void;
  onShowToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

type UnusualRule = 'Auto' | '1.5 × IQR' | '3 × IQR' | '3 × SD' | 'My own';
type UnusualDirection = 'Both' | 'High' | 'Low';

const GROUPS: UnivariateGroup[] = ['Numbers', 'Categories', 'Dates', 'Identifiers', 'Other'];

export const UnivariateTab: React.FC<UnivariateTabProps> = ({
  onCompareInBivariate,
  onAskInChat,
  onShowToast,
}) => {
  // Top shared filter bar state
  const [period, setPeriod] = useState('All dates');
  const [dateFrom, setDateFrom] = useState('2025-07-31');
  const [dateTo, setDateTo] = useState('2026-04-30');
  const [chainFilter, setChainFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);

  // Left sidebar state
  const [colSearch, setColSearch] = useState('');
  const [selectedColName, setSelectedColName] = useState(UNIVARIATE_COLUMNS[0].name);

  // Center controls
  const [splitBy, setSplitBy] = useState('Nothing');
  const [chartView, setChartView] = useState<'Bars' | 'Running total'>('Bars');

  // Right sidebar: Adjust this analysis
  const [unusualRule, setUnusualRule] = useState<UnusualRule>('Auto');
  const [customFactor, setCustomFactor] = useState('2.0');
  const [countDirection, setCountDirection] = useState<UnusualDirection>('Both');
  const [barCount, setBarCount] = useState(20);
  const [barScale, setBarScale] = useState<'Normal' | 'Log'>('Normal');

  // Right sidebar: Worth noting accordions
  const [showMoreNotes, setShowMoreNotes] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);

  const activeCol: UnivariateColumnProfile = useMemo(
    () => UNIVARIATE_COLUMNS.find((c) => c.name === selectedColName) ?? UNIVARIATE_COLUMNS[0],
    [selectedColName]
  );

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

  const scaleFactor =
    (chainFilter === 'Taj Hotels' ? 0.46 : chainFilter === 'Vivanta' ? 0.24 : 1) *
    (statusFilter === 'Cancelled' ? 0.152 : statusFilter === 'Checked Out' ? 0.68 : 1);
  const activeRows = Math.round(471720 * scaleFactor);

  const isNumeric = activeCol.group === 'Numbers';
  const comparePartner =
    activeCol.name === 'Total_Res_Rate'
      ? 'Nights_Qty'
      : activeCol.name === 'Nights_Qty'
        ? 'Total_Res_Rate'
        : 'Total_Res_Rate';

  // Extract 5 key summary figures matching screenshot layout
  const summaryStats = useMemo(() => {
    const s = activeCol.stats;
    if (isNumeric && activeCol.boxPlot) {
      return [
        { label: 'Middle value', value: s[1]?.value ?? '—' },
        { label: 'Average', value: s[0]?.value ?? '—' },
        {
          label: 'Lowest to highest',
          value: `${activeCol.boxPlot.unit}${activeCol.boxPlot.min.toLocaleString()} to ${activeCol.boxPlot.unit}${activeCol.boxPlot.max.toLocaleString()}`,
        },
        { label: 'Missing', value: s[3]?.value ?? '0%' },
        { label: 'Unusual', value: `${activeCol.boxPlot.outliersCount.toLocaleString()} (${s[4]?.value ?? '0%'})` },
      ];
    }
    return s.slice(0, 5).map((item) => ({ label: item.label, value: item.value }));
  }, [activeCol, isNumeric]);

  // Histogram bars (supports Bars vs Running total & Normal vs Log)
  const displayBins = useMemo(() => {
    const base = activeCol.bins;
    return base.slice(0, Math.max(4, Math.min(base.length, barCount)));
  }, [activeCol.bins, barCount]);

  const maxBarValue = useMemo(() => {
    if (chartView === 'Running total') return 100;
    if (barScale === 'Log') return Math.max(...displayBins.map((b) => b.logCount), 1);
    return Math.max(...displayBins.map((b) => Math.round(b.count * scaleFactor)), 1);
  }, [displayBins, chartView, barScale, scaleFactor]);

  const iconForGroup = (group: UnivariateGroup) => {
    if (group === 'Numbers') return Hash;
    if (group === 'Dates') return Calendar;
    return Tag;
  };

  const kindForGroup = (group: UnivariateGroup): PreviewKind => {
    if (group === 'Numbers') return 'Number';
    if (group === 'Categories') return 'Category';
    if (group === 'Dates') return 'Date';
    if (group === 'Identifiers') return 'ID';
    return 'Other';
  };

  const handleCopyChart = () => {
    onShowToast(`Copied summary for ${activeCol.name} to clipboard.`, 'success');
  };

  const handleDownloadCsv = () => {
    const csv =
      'Bin,Count,Cumulative_Pct\n' +
      displayBins.map((b) => `"${b.label}",${b.count},${b.cumulativePct}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeCol.name}-distribution.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast(`Downloaded ${activeCol.name}-distribution.csv.`, 'success');
  };

  return (
    <div className="space-y-4">
      {/* Shared Top Filter Bar */}
      <section
        aria-label="Analysis filters"
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5EAF0] bg-white px-4 py-2.5 text-[12px]"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <label className="inline-flex items-center gap-1.5">
            <span className="text-[#667085]">Period</span>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="rounded-md border border-[#E5EAF0] bg-[#F5F7FA] px-2.5 py-1 font-medium text-[#172B45]"
            >
              <option value="All dates">All dates</option>
              <option value="Jul 2025 – Dec 2025">Jul 2025 – Dec 2025</option>
              <option value="Jan 2026 – Apr 2026">Jan 2026 – Apr 2026</option>
            </select>
          </label>

          <div className="inline-flex items-center gap-1.5">
            <input
              type="date"
              aria-label="Start date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="rounded-md border border-[#E5EAF0] bg-[#F5F7FA] px-2 py-1 text-[12px] text-[#172B45]"
            />
            <span className="text-[#98A2B3]">to</span>
            <input
              type="date"
              aria-label="End date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="rounded-md border border-[#E5EAF0] bg-[#F5F7FA] px-2 py-1 text-[12px] text-[#172B45]"
            />
          </div>

          <label className="inline-flex items-center gap-1.5">
            <span className="text-[#667085]">Chain</span>
            <select
              value={chainFilter}
              onChange={(e) => setChainFilter(e.target.value)}
              className="rounded-md border border-[#E5EAF0] bg-[#F5F7FA] px-2.5 py-1 font-medium text-[#172B45]"
            >
              <option value="All">All</option>
              <option value="Taj Hotels">Taj Hotels</option>
              <option value="Vivanta">Vivanta</option>
            </select>
          </label>

          <label className="inline-flex items-center gap-1.5">
            <span className="text-[#667085]">Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-[#E5EAF0] bg-[#F5F7FA] px-2.5 py-1 font-medium text-[#172B45]"
            >
              <option value="All">All</option>
              <option value="Checked Out">Checked Out</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => setMoreFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-1 font-medium text-[#2568B2] hover:underline"
          >
            <span>More filters</span>
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <span className="font-medium text-[#667085] tabular-nums">
          {activeRows.toLocaleString()} of 471,720 rows
        </span>
      </section>

      {moreFiltersOpen && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#E5EAF0] bg-white px-4 py-2 text-[12px] text-[#667085]">
          <span>Additional filter:</span>
          <button
            type="button"
            onClick={() => {
              setChainFilter('All');
              setStatusFilter('All');
              setPeriod('All dates');
            }}
            className="font-medium text-[#2568B2] hover:underline"
          >
            Reset all filters
          </button>
        </div>
      )}

      {/* 3-Column Body */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start">
        {/* LEFT SIDEBAR: Searchable Grouped Column List (2 cols) */}
        <aside
          aria-label="Columns"
          className="rounded-xl border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(23,50,77,0.04)] xl:col-span-2"
        >
          <div className="border-b border-[#E5EAF0] p-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#98A2B3]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={colSearch}
                onChange={(e) => setColSearch(e.target.value)}
                placeholder="Search columns"
                aria-label="Search columns"
                className="w-full rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] py-1.5 pl-8 pr-2 text-[12px] text-[#172B45] placeholder:text-[#98A2B3] focus:border-[#2568B2] focus:bg-white"
              />
            </div>
          </div>

          <div className="max-h-[340px] overflow-y-auto p-2 xl:max-h-[580px]">
            {GROUPS.map((group) => {
              const items = filteredCols.filter((c) => c.group === group);
              if (items.length === 0) return null;
              const Icon = iconForGroup(group);
              const kind = kindForGroup(group);
              const theme = DATA_TYPE_THEME[kind];
              return (
                <div key={group} className="mb-3 last:mb-0">
                  <div className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#667085]">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: theme.accent }}
                      aria-hidden="true"
                    />
                    <span>{group}</span>
                  </div>
                  <div className="space-y-1">
                    {items.map((col) => {
                      const isSel = col.name === activeCol.name;
                      const secondaryMetric =
                        group === 'Numbers'
                          ? `Middle ${col.stats[1]?.value ?? '—'}`
                          : group === 'Categories'
                            ? `${col.stats[0]?.value ?? col.bins.length} values`
                            : group === 'Dates'
                              ? "Jul '25 – Apr '26"
                              : col.stats[0]?.value ?? col.observation;
                      return (
                        <button
                          key={col.name}
                          type="button"
                          onClick={() => setSelectedColName(col.name)}
                          className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors ${
                            isSel
                              ? `${theme.softBg} ${theme.border} text-[#172B45] shadow-[0_1px_2px_rgba(16,24,40,0.04)]`
                              : 'border-transparent text-[#172B45] hover:border-[#E5EAF0] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${theme.softBg}`}
                              aria-hidden="true"
                            >
                              <Icon className={`h-3.5 w-3.5 ${theme.iconColor}`} />
                            </span>
                            <div className="min-w-0">
                              <div className="truncate font-mono text-[11.5px] font-semibold text-[#203247]">
                                {col.name}
                              </div>
                              <div className="truncate text-[10.5px] text-[#687789]">
                                {secondaryMetric}
                              </div>
                            </div>
                          </div>
                          <SidebarDistributionPreview
                            columnName={col.name}
                            kind={kind}
                            isSelected={isSel}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-[#E5EAF0] px-3 py-2 text-[11px] text-[#98A2B3]">
            2 protected columns are not shown.
          </div>
        </aside>

        {/* CENTER MAIN AREA (7 cols) */}
        <div className="min-w-0 space-y-4 xl:col-span-7">
          {/* Look at + Split by + Compare with */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3 py-1.5 text-[12px]">
                <Hash className="h-3.5 w-3.5 text-[#667085]" aria-hidden="true" />
                <span className="text-[#667085]">Look at</span>
                <select
                  value={activeCol.name}
                  onChange={(e) => setSelectedColName(e.target.value)}
                  className="bg-transparent font-mono font-semibold text-[#172B45] focus:outline-none"
                >
                  {UNIVARIATE_COLUMNS.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3 py-1.5 text-[12px]">
                <span className="text-[#667085]">Split by</span>
                <select
                  value={splitBy}
                  onChange={(e) => setSplitBy(e.target.value)}
                  className="bg-transparent font-medium text-[#172B45] focus:outline-none"
                >
                  <option value="Nothing">Nothing</option>
                  <option value="Chain_NM">Chain_NM</option>
                  <option value="Channel_Cd">Channel_Cd</option>
                  <option value="Res_Status_Cd">Res_Status_Cd</option>
                </select>
              </label>
            </div>

            <button
              type="button"
              onClick={() => onCompareInBivariate(activeCol.name, comparePartner)}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2568B2] hover:underline"
            >
              <span>Compare with {comparePartner}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Plain-English Readout + 5 Inline Stats */}
          <section className="rounded-xl border border-[#E5EAF0] border-t-2 border-t-[#2568B2] bg-white p-5">
            <p className="text-[14px] font-medium leading-relaxed text-[#172B45]">
              {activeCol.agentReadout}
            </p>
            {splitBy !== 'Nothing' && (
              <p className="mt-1 text-[12px] text-[#2568B2]">
                Split preview active by {splitBy}.
              </p>
            )}

            <div className="mt-4 grid grid-cols-2 gap-4 border-t border-[#F2F4F7] pt-4 sm:grid-cols-5">
              {summaryStats.map((st) => {
                const isMissing = st.label === 'Missing';
                const isZeroMissing = isMissing && st.value.startsWith('0');
                const isUnusual = st.label === 'Unusual' && !st.value.startsWith('0');
                const valueColor = isZeroMissing
                  ? 'text-[#059669]'
                  : isMissing || isUnusual
                    ? 'text-[#D97706]'
                    : 'text-[#172B45]';
                return (
                  <div key={st.label}>
                    <div className="text-[11px] font-medium text-[#667085]">{st.label}</div>
                    <div className={`mt-0.5 text-[14px] font-bold tabular-nums ${valueColor}`}>
                      {st.value}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Main Histogram Chart Card with Top Box-Plot */}
          <section className="rounded-xl border border-[#E5EAF0] bg-white p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[14px] font-semibold text-[#172B45]">
                Number of rows at each value of {activeCol.name}
              </h3>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-0.5 text-[11px]">
                  {(['Bars', 'Running total'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setChartView(m)}
                      className={`rounded-md px-2.5 py-1 font-medium ${
                        chartView === m
                          ? 'bg-white text-[#172B45] shadow-sm'
                          : 'text-[#667085] hover:text-[#172B45]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleCopyChart}
                  title="Copy distribution summary"
                  aria-label="Copy distribution summary"
                  className="rounded-md border border-[#E5EAF0] p-1.5 text-[#667085] hover:bg-[#F5F7FA] hover:text-[#172B45]"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  title="Download distribution CSV"
                  aria-label="Download distribution CSV"
                  className="rounded-md border border-[#E5EAF0] p-1.5 text-[#667085] hover:bg-[#F5F7FA] hover:text-[#172B45]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Top Box-and-Whisker Overlay (for numeric columns) */}
            {isNumeric && activeCol.boxPlot && (
              <div className="mb-3 rounded-lg bg-[#F5F7FA] px-4 py-2.5">
                <div className="mb-1 flex justify-between text-[11px] font-medium text-[#667085]">
                  <span>Middle (Median): {activeCol.stats[1]?.value}</span>
                  <span>Average: {activeCol.stats[0]?.value}</span>
                  <span className="text-[#B54708]">
                    Unusual above {activeCol.boxPlot.unit}
                    {activeCol.boxPlot.max.toLocaleString()}
                  </span>
                </div>
                <div className="relative flex h-5 items-center">
                  <div className="h-0.5 w-full bg-[#CBD5E1]" />
                  <div
                    className="absolute h-3.5 rounded border border-[#2568B2] bg-[#2568B2]/25"
                    style={{
                      left: `${((activeCol.boxPlot.q1 - activeCol.boxPlot.min) / (activeCol.boxPlot.max - activeCol.boxPlot.min || 1)) * 78}%`,
                      width: `${Math.max(10, ((activeCol.boxPlot.q3 - activeCol.boxPlot.q1) / (activeCol.boxPlot.max - activeCol.boxPlot.min || 1)) * 78)}%`,
                    }}
                  />
                  <div
                    className="absolute h-5 w-0.5 bg-[#172B45]"
                    style={{
                      left: `${((activeCol.boxPlot.median - activeCol.boxPlot.min) / (activeCol.boxPlot.max - activeCol.boxPlot.min || 1)) * 78}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Vertical Column Histogram */}
            <div className="relative flex h-[230px] items-end gap-2 border-b border-l border-[#E5EAF0] px-3 pb-2 pt-6">
              {displayBins.map((bin, idx) => {
                const rawVal =
                  chartView === 'Running total'
                    ? bin.cumulativePct
                    : barScale === 'Log'
                      ? bin.logCount
                      : Math.round(bin.count * scaleFactor);
                const heightPct = Math.max(4, (rawVal / maxBarValue) * 100);
                const isMiddleHalf = isNumeric && (idx === 1 || idx === 2);

                return (
                  <div
                    key={bin.label}
                    className="group relative flex h-full flex-1 flex-col items-center justify-end"
                  >
                    <div
                      title={`${bin.label}: ${rawVal.toLocaleString()}`}
                      className={`w-full rounded-t transition-all duration-150 ${
                        bin.isOutlier
                          ? 'bg-[#F79009]'
                          : isMiddleHalf
                            ? 'bg-[#2568B2]'
                            : 'bg-[#2568B2]/45 group-hover:bg-[#2568B2]/75'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                );
              })}
            </div>

            {/* X-axis Labels */}
            <div className="mt-1.5 flex gap-2 px-3 text-center text-[11px] text-[#667085]">
              {displayBins.map((bin) => (
                <div key={bin.label} className="flex-1 truncate">
                  {bin.label}
                </div>
              ))}
            </div>

            <div className="mt-3 text-[11px] text-[#667085]">
              {isNumeric
                ? 'The darker bars hold the middle half of the values.'
                : `Showing top ${displayBins.length} groups for ${activeCol.name}.`}
            </div>
          </section>
        </div>

        {/* RIGHT SIDEBAR: Adjust this analysis + Worth noting (3 cols) */}
        <aside className="space-y-4 xl:col-span-3">
          {/* Card 1: Adjust this analysis */}
          <section className="rounded-xl border border-[#E5EAF0] bg-white p-4">
            <h3 className="text-[13px] font-semibold text-[#172B45]">Adjust this analysis</h3>

            <div className="mt-3 space-y-3 text-[12px]">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#667085]">Unusual values</span>
                  <span className="text-[11px] text-[#98A2B3]">
                    {unusualRule === 'Auto' ? 'Auto: 1.5 × IQR' : unusualRule}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {(['Auto', '1.5 × IQR', '3 × IQR', '3 × SD', 'My own'] as const).map((rule) => (
                    <button
                      key={rule}
                      type="button"
                      onClick={() => setUnusualRule(rule)}
                      className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                        unusualRule === rule
                          ? 'border-[#2568B2] bg-[#EBF3FB] text-[#2568B2]'
                          : 'border-[#E5EAF0] bg-white text-[#172B45] hover:bg-[#F5F7FA]'
                      }`}
                    >
                      {rule}
                    </button>
                  ))}
                </div>
                {unusualRule === 'My own' && (
                  <input
                    type="number"
                    step="0.1"
                    value={customFactor}
                    onChange={(e) => setCustomFactor(e.target.value)}
                    aria-label="Custom IQR multiplier"
                    className="mt-2 w-24 rounded border border-[#E5EAF0] bg-[#F5F7FA] px-2 py-1 text-[12px]"
                  />
                )}
                <p className="mt-1.5 text-[11px] leading-snug text-[#667085]">
                  Why this rule: Values are skewed, so IQR fences handle the long tail better than SD.
                </p>
              </div>

              <div>
                <div className="mb-1.5 font-medium text-[#667085]">Count as unusual</div>
                <div className="grid grid-cols-3 rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-0.5 text-[11px]">
                  {(['Both', 'High', 'Low'] as const).map((dir) => (
                    <button
                      key={dir}
                      type="button"
                      onClick={() => setCountDirection(dir)}
                      className={`rounded-md py-1 font-medium ${
                        countDirection === dir
                          ? 'bg-white text-[#172B45] shadow-sm'
                          : 'text-[#667085]'
                      }`}
                    >
                      {dir}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#E5EAF0] pt-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#667085]">Number of bars</span>
                  <span className="text-[11px] text-[#98A2B3]">Auto: {barCount}</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={20}
                  value={barCount}
                  onChange={(e) => setBarCount(Number(e.target.value))}
                  aria-label="Number of bars"
                  className="mt-1.5 w-full accent-[#2568B2]"
                />
              </div>

              <div>
                <div className="mb-1.5 font-medium text-[#667085]">Scale of the bars</div>
                <div className="grid grid-cols-2 rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-0.5 text-[11px]">
                  {(['Normal', 'Log'] as const).map((sc) => (
                    <button
                      key={sc}
                      type="button"
                      onClick={() => setBarScale(sc)}
                      className={`rounded-md py-1 font-medium ${
                        barScale === sc
                          ? 'bg-white text-[#172B45] shadow-sm'
                          : 'text-[#667085]'
                      }`}
                    >
                      {sc}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Card 2: Worth noting */}
          <section className="rounded-xl border border-[#E5EAF0] bg-white p-4 text-[12px]">
            <h3 className="text-[13px] font-semibold text-[#172B45]">Worth noting</h3>
            <p className="mt-2 leading-relaxed text-[#667085]">{activeCol.agentReadout}</p>

            {showMoreNotes && (
              <dl className="mt-2.5 space-y-1 border-t border-[#F2F4F7] pt-2.5 text-[11px]">
                {activeCol.details.map((d) => (
                  <div key={d.label} className="flex justify-between">
                    <dt className="text-[#667085]">{d.label}</dt>
                    <dd className="font-medium text-[#172B45]">{d.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <button
              type="button"
              onClick={() => setShowMoreNotes((v) => !v)}
              className="mt-2 text-[11px] font-medium text-[#2568B2] hover:underline"
            >
              {showMoreNotes ? 'Show less' : `Show ${activeCol.details.length} more`}
            </button>

            <div className="mt-3 space-y-2 border-t border-[#E5EAF0] pt-3">
              <div>
                <div className="font-semibold text-[#172B45]">The spread</div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion(openAccordion === 'spread-how' ? null : 'spread-how')
                  }
                  className="mt-1 flex items-center gap-1 text-[11px] text-[#667085] hover:text-[#2568B2]"
                >
                  <ChevronRight className="h-3 w-3" aria-hidden="true" />
                  <span>How this was worked out</span>
                </button>
                {openAccordion === 'spread-how' && (
                  <p className="mt-1 pl-4 text-[11px] text-[#667085]">
                    Computed from non-null quartiles (Q1, median, Q3) across {activeRows.toLocaleString()} rows.
                  </p>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion(openAccordion === 'spread-math' ? null : 'spread-math')
                  }
                  className="mt-1 flex items-center gap-1 text-[11px] text-[#667085] hover:text-[#2568B2]"
                >
                  <Sigma className="h-3 w-3" aria-hidden="true" />
                  <span>See the math</span>
                </button>
                {openAccordion === 'spread-math' && (
                  <p className="mt-1 pl-4 font-mono text-[11px] text-[#667085]">
                    IQR = Q3 − Q1
                  </p>
                )}
              </div>

              <div>
                <div className="font-semibold text-[#172B45]">Unusual values</div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion(openAccordion === 'out-how' ? null : 'out-how')
                  }
                  className="mt-1 flex items-center gap-1 text-[11px] text-[#667085] hover:text-[#2568B2]"
                >
                  <ChevronRight className="h-3 w-3" aria-hidden="true" />
                  <span>How this was worked out</span>
                </button>
                {openAccordion === 'out-how' && (
                  <p className="mt-1 pl-4 text-[11px] text-[#667085]">
                    Values outside Q1 − k×IQR and Q3 + k×IQR using {unusualRule}.
                  </p>
                )}
              </div>

              {onAskInChat && (
                <button
                  type="button"
                  onClick={() => onAskInChat(`Tell me more about ${activeCol.name} distribution and outliers.`)}
                  className="mt-2 inline-flex items-center gap-1.5 pt-1 text-[12px] font-medium text-[#2568B2] hover:underline"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ask in chat</span>
                </button>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};
