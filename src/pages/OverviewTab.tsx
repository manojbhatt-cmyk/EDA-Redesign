import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  Calendar,
  ChevronDown,
  ChevronRight,
  Columns3,
  Database,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BASE_TREND_WEEKLY,
  DATA_QUALITY_ISSUES,
  DATASET_COLUMNS,
  FILTER_OPTIONS,
  KEY_FINDINGS,
  RATE_BY_CATEGORY,
  TIME_COLUMNS,
  WORKSPACE_META,
} from '../data/hotelWorkspaceData';
import type { DatasetColumn, SemanticType } from '../types/workspace';
import {
  ColumnStatusBadge,
  SemanticTypeBadge,
  SeverityBadge,
} from '../components/ui/Badges';
import { Tooltip } from '../components/ui/Tooltip';
import { SideDrawer } from '../components/ui/SideDrawer';
import { ReservationTrendsChart } from '../components/charts/ReservationTrendsChart';
import { RateByCategoryChart } from '../components/charts/RateByCategoryChart';
import { NightsDistributionChart } from '../components/charts/NightsDistributionChart';

interface OverviewTabProps {
  activePanel: 'none' | 'insights' | 'chat';
  onToggleInsights: () => void;
  onToggleChat: (question?: string) => void;
  onNavigateToData: (issueId?: string) => void;
  onShowToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

const CHAIN_SCALE: Record<string, number> = {
  All: 1,
  'Taj Hotels': 0.46,
  Vivanta: 0.24,
  SeleQtions: 0.16,
  Ginger: 0.14,
};

const STATUS_SCALE: Record<string, number> = {
  All: 1,
  Confirmed: 0.148,
  'Checked Out': 0.68,
  Cancelled: 0.152,
};

export const OverviewTab: React.FC<OverviewTabProps> = ({
  activePanel,
  onToggleInsights,
  onToggleChat,
  onNavigateToData,
  onShowToast,
}) => {
  // Global Dataset Filters
  const [dateRange, setDateRange] = useState(FILTER_OPTIONS.dateRanges[0]);
  const [timeRef, setTimeRef] = useState(TIME_COLUMNS[0].name);
  const [hotelChain, setHotelChain] = useState(FILTER_OPTIONS.hotelChains[0]);
  const [resStatus, setResStatus] = useState(FILTER_OPTIONS.statuses[0]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Data Quality inline expansion
  const [expandedIssueId, setExpandedIssueId] = useState<string | null>(null);

  // Variable / Column Profiling table state
  const [colSearch, setColSearch] = useState('');
  const [semanticFilter, setSemanticFilter] = useState('All');
  const [qualityFilter, setQualityFilter] = useState('All');
  const [sortCompleteness, setSortCompleteness] = useState<'none' | 'asc' | 'desc'>('none');
  const [showAllCols, setShowAllCols] = useState(false);
  const [selectedColumn, setSelectedColumn] = useState<DatasetColumn | null>(null);

  const scaleFactor = useMemo(() => {
    const chainFactor = CHAIN_SCALE[hotelChain] ?? 1;
    const statusFactor = STATUS_SCALE[resStatus] ?? 1;
    const rangeFactor =
      dateRange === 'Jul 2025 – Dec 2025' ? 0.89 : dateRange === 'Jan 2026 – Apr 2026' ? 0.11 : 1;
    return chainFactor * statusFactor * rangeFactor;
  }, [hotelChain, resStatus, dateRange]);

  const filteredRecordCount = Math.round(WORKSPACE_META.recordCount * scaleFactor);
  const formattedRecords =
    filteredRecordCount >= 1000
      ? `${(filteredRecordCount / 1000).toFixed(1)}K`
      : filteredRecordCount.toLocaleString();

  const filteredTrends = useMemo(() => {
    let base = BASE_TREND_WEEKLY;
    if (dateRange === 'Jul 2025 – Dec 2025') {
      base = BASE_TREND_WEEKLY.slice(0, 12);
    } else if (dateRange === 'Jan 2026 – Apr 2026') {
      base = BASE_TREND_WEEKLY.slice(12);
    }
    return base.map((pt) => ({
      ...pt,
      reservations: Math.max(1, Math.round(pt.reservations * scaleFactor)),
      totalRateM: Number((pt.totalRateM * scaleFactor).toFixed(1)),
    }));
  }, [dateRange, scaleFactor]);

  const filteredCategories = useMemo(
    () =>
      RATE_BY_CATEGORY.map((c) => ({
        ...c,
        totalRate: Math.round(c.totalRate * scaleFactor),
      })),
    [scaleFactor]
  );

  const filteredColumns = useMemo(() => {
    let cols = [...DATASET_COLUMNS];

    if (colSearch.trim()) {
      const q = colSearch.toLowerCase();
      cols = cols.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.businessName.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      );
    }
    if (semanticFilter !== 'All') {
      cols = cols.filter((c) => c.semanticType === (semanticFilter as SemanticType));
    }
    if (qualityFilter !== 'All') {
      if (qualityFilter === 'Has Issues') cols = cols.filter((c) => c.issueIds.length > 0);
      else if (qualityFilter === 'Healthy') cols = cols.filter((c) => c.status === 'healthy');
      else if (qualityFilter === 'Protected') cols = cols.filter((c) => c.protected);
    }

    if (sortCompleteness === 'asc') {
      cols.sort((a, b) => a.completeness - b.completeness);
    } else if (sortCompleteness === 'desc') {
      cols.sort((a, b) => b.completeness - a.completeness);
    }

    return cols;
  }, [colSearch, semanticFilter, qualityFilter, sortCompleteness]);

  const displayedColumns =
    showAllCols || colSearch || semanticFilter !== 'All' || qualityFilter !== 'All'
      ? filteredColumns
      : filteredColumns.slice(0, 8);

  const hasActiveFilter =
    dateRange !== FILTER_OPTIONS.dateRanges[0] ||
    timeRef !== TIME_COLUMNS[0].name ||
    hotelChain !== FILTER_OPTIONS.hotelChains[0] ||
    resStatus !== FILTER_OPTIONS.statuses[0];

  const resetFilters = () => {
    setDateRange(FILTER_OPTIONS.dateRanges[0]);
    setTimeRef(TIME_COLUMNS[0].name);
    setHotelChain(FILTER_OPTIONS.hotelChains[0]);
    setResStatus(FILTER_OPTIONS.statuses[0]);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      onShowToast('Dataset profiling refreshed.', 'success');
    }, 450);
  };

  const priorityIssues = DATA_QUALITY_ISSUES.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* A. Dataset Header */}
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="min-w-0">
          <div className="text-[12px] font-semibold uppercase tracking-wider text-[#2568B2]">
            {WORKSPACE_META.name}
          </div>
          <h1 className="mt-1 text-[26px] font-semibold leading-tight tracking-tight text-[#172B45]">
            Data Overview
          </h1>
          <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-[#667085]">
            Explore your dataset, understand data quality and inspect the structure of your information.
          </p>
          <div className="mt-3.5 flex flex-wrap items-center gap-2.5 text-[13px]">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3 py-1 text-[#667085]">
              <span>Records:</span>
              <strong className="font-semibold text-[#172B45] tabular-nums">
                {WORKSPACE_META.recordCount.toLocaleString()}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3 py-1 text-[#667085]">
              <span>Columns:</span>
              <strong className="font-semibold text-[#172B45] tabular-nums">
                {WORKSPACE_META.columnCount}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3 py-1 text-[#667085]">
              <span>Source:</span>
              <strong className="font-semibold text-[#172B45]">{WORKSPACE_META.sourceType}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3 py-1 text-[#667085]">
              <span>Updated:</span>
              <strong className="font-semibold text-[#172B45]">9 Dec 2026</strong>
            </span>
          </div>
        </div>

        {/* Dedicated Insights & Chat Panel Controls */}
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleInsights}
            aria-pressed={activePanel === 'insights'}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-[13px] font-medium transition-colors ${
              activePanel === 'insights'
                ? 'border-[#2568B2] bg-[#2568B2] text-white'
                : 'border-[#E5EAF0] bg-white text-[#172B45] hover:border-[#2568B2]/40 hover:bg-[#EBF3FB]/60 hover:text-[#2568B2]'
            }`}
          >
            <Sparkles
              className={`h-4 w-4 ${activePanel === 'insights' ? 'text-[#4FC6DF]' : 'text-[#4FC6DF]'}`}
              aria-hidden="true"
            />
            <span>Insights</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${
                activePanel === 'insights'
                  ? 'bg-white/20 text-white'
                  : 'bg-[#EBF3FB] text-[#2568B2]'
              }`}
            >
              {KEY_FINDINGS.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onToggleChat()}
            aria-pressed={activePanel === 'chat'}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-[13px] font-medium transition-colors ${
              activePanel === 'chat'
                ? 'border-[#2568B2] bg-[#2568B2] text-white'
                : 'border-[#E5EAF0] bg-white text-[#172B45] hover:border-[#2568B2]/40 hover:bg-[#EBF3FB]/60 hover:text-[#2568B2]'
            }`}
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>Chat</span>
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            aria-label="Refresh dataset analysis"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3.5 py-2 text-[13px] font-medium text-[#172B45] transition-colors hover:bg-[#F5F7FA] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 text-[#667085] ${isRefreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </section>

      {/* B. Dataset Filters */}
      <section
        aria-label="Dataset filters"
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5EAF0] bg-white px-4 py-2.5"
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
          <div className="flex items-center gap-2 border-r border-[#E5EAF0] pr-4 text-[13px]">
            <SlidersHorizontal className="h-4 w-4 text-[#667085]" aria-hidden="true" />
            <span className="text-[#667085]">Dataset:</span>
            <span className="font-semibold text-[#172B45]">{WORKSPACE_META.name}</span>
          </div>

          {[
            {
              label: 'Period',
              value: dateRange,
              onChange: setDateRange,
              options: FILTER_OPTIONS.dateRanges,
            },
            {
              label: 'Time reference',
              value: timeRef,
              onChange: setTimeRef,
              options: TIME_COLUMNS.map((tc) => tc.name),
              displayMap: Object.fromEntries(TIME_COLUMNS.map((tc) => [tc.name, tc.label])),
            },
            {
              label: 'Hotel chain',
              value: hotelChain,
              onChange: setHotelChain,
              options: FILTER_OPTIONS.hotelChains,
            },
            {
              label: 'Status',
              value: resStatus,
              onChange: setResStatus,
              options: FILTER_OPTIONS.statuses,
            },
          ].map((f) => (
            <label key={f.label} className="inline-flex items-center gap-2 text-[13px]">
              <span className="text-[#667085]">{f.label}</span>
              <span className="relative inline-flex items-center">
                <select
                  value={f.value}
                  onChange={(e) => f.onChange(e.target.value)}
                  className="appearance-none rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] py-1.5 pl-3 pr-7 text-[13px] font-medium text-[#172B45] transition-colors hover:border-[#D0D7E2] focus:border-[#2568B2] focus:bg-white"
                >
                  {f.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {f.displayMap ? f.displayMap[opt] : opt}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[#667085]"
                  aria-hidden="true"
                />
              </span>
            </label>
          ))}
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[13px] font-medium text-[#2568B2] hover:bg-[#EBF3FB]/60"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </section>

      {/* C. Dataset KPI Section (4 balanced, baseline-aligned cards) */}
      <section
        aria-label="Dataset summary KPIs"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {/* 1. Total Records */}
        <div className="flex flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#667085]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EBF3FB] text-[#2568B2]">
                <Database className="h-4 w-4" aria-hidden="true" />
              </span>
              Total Records
            </span>
            <Tooltip text="Total reservation rows matching the active workspace filters." />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-[30px] font-bold leading-none tracking-tight text-[#172B45] tabular-nums">
              {formattedRecords}
            </span>
            <span className="text-[13px] font-medium text-[#667085]">rows</span>
          </div>
          <div className="mt-4 truncate border-t border-[#F2F4F7] pt-3 text-[13px] text-[#667085]">
            {WORKSPACE_META.fileName} ({filteredRecordCount.toLocaleString()})
          </div>
        </div>

        {/* 2. Total Columns */}
        <div className="flex flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#667085]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EBF9FC] text-[#0E7490]">
                <Columns3 className="h-4 w-4" aria-hidden="true" />
              </span>
              Total Columns
            </span>
            <Tooltip text="30 profiled columns plus 2 protected PII/ID columns." />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-[30px] font-bold leading-none tracking-tight text-[#172B45] tabular-nums">
              {WORKSPACE_META.columnCount}
            </span>
            <span className="text-[13px] font-medium text-[#667085]">columns</span>
          </div>
          <div className="mt-4 truncate border-t border-[#F2F4F7] pt-3 text-[13px] text-[#667085]">
            30 profiled · 2 protected
          </div>
        </div>

        {/* 3. Data Quality */}
        <div className="flex flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#667085]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFFAEB] text-[#B54708]">
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              </span>
              Data Quality
            </span>
            <Tooltip text="21 automated quality checks flagged across 8 issue categories." />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-[30px] font-bold leading-none tracking-tight text-[#B54708] tabular-nums">
              21
            </span>
            <span className="text-[13px] font-medium text-[#B54708]">issues</span>
          </div>
          <div className="mt-4 truncate border-t border-[#F2F4F7] pt-3 text-[13px] text-[#667085]">
            7 needs attention · 8 needs review · 6 informational
          </div>
        </div>

        {/* 4. Date Coverage */}
        <div className="flex flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#667085]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ECFDF3] text-[#027A48]">
                <Calendar className="h-4 w-4" aria-hidden="true" />
              </span>
              Date Coverage
            </span>
            <Tooltip text="Date span covered by the selected time reference column." />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-[30px] font-bold leading-none tracking-tight text-[#172B45] tabular-nums">
              {dateRange === 'Last 12 months' ? '10' : dateRange === 'Jul 2025 – Dec 2025' ? '6' : '4'}
            </span>
            <span className="text-[13px] font-medium text-[#667085]">months</span>
          </div>
          <div className="mt-4 truncate border-t border-[#F2F4F7] pt-3 text-[13px] font-medium text-[#027A48]">
            {dateRange === 'Last 12 months' ? WORKSPACE_META.dateCoverage : dateRange} · {timeRef}
          </div>
        </div>
      </section>

      {/* D. Data Quality Section */}
      <section aria-labelledby="dq-overview-heading" className="rounded-xl border border-[#E5EAF0] bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-[#E5EAF0] px-5 py-4 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 id="dq-overview-heading" className="text-[18px] font-semibold text-[#172B45]">
                Data Quality
              </h2>
              <span className="rounded-full bg-[#FFFAEB] px-2.5 py-0.5 text-[12px] font-semibold text-[#B54708]">
                21 issues detected
              </span>
            </div>
            <p className="mt-0.5 text-[13px] text-[#667085]">
              Understand the completeness and reliability of your dataset.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[13px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#B42318]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F04438]" />7 Needs attention
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#B54708]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F79009]" />8 Needs review
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#475467]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#98A2B3]" />6 Informational
            </span>
            <button
              type="button"
              onClick={() => onNavigateToData()}
              className="inline-flex items-center gap-1 font-medium text-[#2568B2] hover:underline"
            >
              <span>Explore all 8 issue groups</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="divide-y divide-[#E5EAF0]">
          {priorityIssues.map((issue) => {
            const isExpanded = expandedIssueId === issue.id;
            return (
              <div key={issue.id} className="px-5 py-3.5">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedIssueId(isExpanded ? null : issue.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#667085]" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#667085]" aria-hidden="true" />
                    )}
                    <SeverityBadge severity={issue.severity} />
                    <span className="text-[14px] font-semibold text-[#172B45]">
                      {issue.title}
                    </span>
                    <span className="rounded bg-[#F2F4F7] px-2 py-0.5 text-[12px] font-medium text-[#667085]">
                      {issue.affectedColumns.length} columns
                    </span>
                  </button>

                  <div className="flex items-center gap-3 pl-7 sm:pl-0">
                    <button
                      type="button"
                      onClick={() => setExpandedIssueId(isExpanded ? null : issue.id)}
                      className="text-[13px] font-medium text-[#2568B2] hover:underline"
                    >
                      {isExpanded ? 'Hide details' : 'View details'}
                    </button>
                  </div>
                </div>

                {!isExpanded && (
                  <p className="mt-1 pl-7 text-[13px] text-[#667085]">{issue.whatIsIt}</p>
                )}

                {isExpanded && (
                  <div className="mt-3 grid grid-cols-1 gap-4 rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-4 text-[13px] md:grid-cols-2">
                    <div className="space-y-2">
                      <div>
                        <span className="font-semibold text-[#172B45]">What is wrong: </span>
                        <span className="text-[#667085]">{issue.whatIsIt}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-[#172B45]">Why it matters: </span>
                        <span className="text-[#667085]">{issue.whyItMatters}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <span className="font-semibold text-[#172B45]">Affected columns:</span>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {issue.affectedColumns.map((colName) => (
                            <button
                              key={colName}
                              type="button"
                              onClick={() => {
                                const col = DATASET_COLUMNS.find((c) => c.name === colName);
                                if (col) setSelectedColumn(col);
                              }}
                              className="rounded border border-[#D0D7E2] bg-white px-2 py-0.5 font-mono text-[12px] text-[#2568B2] hover:border-[#2568B2]"
                            >
                              {colName}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="font-semibold text-[#172B45]">Suggested next steps: </span>
                        <span className="text-[#667085]">{issue.recommendedAction}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigateToData(issue.id)}
                        className="inline-flex items-center gap-1 pt-1 text-[13px] font-medium text-[#2568B2] hover:underline"
                      >
                        <span>Inspect in Details tab</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* E. Data Visualizations */}
      <section aria-label="Data visualizations" className="space-y-4">
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-stretch">
          <div className="xl:col-span-7">
            <ReservationTrendsChart data={filteredTrends} granularity="Weekly" />
          </div>
          <div className="xl:col-span-5">
            <RateByCategoryChart
              items={filteredCategories}
              onSelectCategory={(code) =>
                onToggleChat(`Tell me more about rate type group ${code} performance.`)
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <NightsDistributionChart scaleFactor={scaleFactor} />
        </div>
      </section>

      {/* F. Variable / Column Profiling */}
      <section aria-labelledby="col-profiling-heading" className="rounded-xl border border-[#E5EAF0] bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-[#E5EAF0] px-5 py-4 lg:flex-row lg:items-center">
          <div>
            <h2 id="col-profiling-heading" className="text-[18px] font-semibold text-[#172B45]">
              Column Profiling
            </h2>
            <p className="mt-0.5 text-[13px] text-[#667085]">
              Explore the structure, completeness and distribution of your dataset columns.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-56">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#98A2B3]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={colSearch}
                onChange={(e) => setColSearch(e.target.value)}
                placeholder="Search columns..."
                aria-label="Search columns"
                className="w-full rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] py-1.5 pl-8 pr-3 text-[13px] text-[#172B45] placeholder:text-[#98A2B3] focus:border-[#2568B2] focus:bg-white"
              />
            </div>

            <select
              aria-label="Filter by semantic type"
              value={semanticFilter}
              onChange={(e) => setSemanticFilter(e.target.value)}
              className="rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-3 py-1.5 text-[13px] font-medium text-[#172B45]"
            >
              <option value="All">All types</option>
              <option value="Category">Category</option>
              <option value="ID">ID</option>
              <option value="Date">Date</option>
              <option value="Quantity">Quantity</option>
              <option value="Other">Other</option>
            </select>

            <select
              aria-label="Filter by quality status"
              value={qualityFilter}
              onChange={(e) => setQualityFilter(e.target.value)}
              className="rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-3 py-1.5 text-[13px] font-medium text-[#172B45]"
            >
              <option value="All">All statuses</option>
              <option value="Has Issues">Has issues</option>
              <option value="Healthy">Healthy</option>
              <option value="Protected">Protected</option>
            </select>

            {(colSearch || semanticFilter !== 'All' || qualityFilter !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setColSearch('');
                  setSemanticFilter('All');
                  setQualityFilter('All');
                }}
                className="inline-flex items-center gap-1 text-[13px] font-medium text-[#2568B2] hover:underline"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="col-profiling-heading"
          className="tiq-table-wrapper"
        >
          <table className="w-full min-w-[840px] border-collapse text-left text-[13px]">
            <thead className="border-b border-[#E5EAF0] bg-[#F5F7FA] text-[12px] text-[#667085]">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Column Name</th>
                <th scope="col" className="px-4 py-3 font-semibold">Business Description</th>
                <th scope="col" className="px-4 py-3 font-semibold">Semantic Type</th>
                <th
                  scope="col"
                  aria-sort={
                    sortCompleteness === 'none'
                      ? undefined
                      : sortCompleteness === 'asc'
                        ? 'ascending'
                        : 'descending'
                  }
                  className="p-0 font-semibold"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setSortCompleteness((p) =>
                        p === 'none' ? 'asc' : p === 'asc' ? 'desc' : 'none'
                      )
                    }
                    aria-description="Sortable"
                    className="flex h-full w-full items-center gap-1 px-4 py-3 text-left font-semibold text-[#667085] hover:text-[#172B45]"
                  >
                    <span>Completeness</span>
                    <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">Distinct Values</th>
                <th scope="col" className="px-4 py-3 font-semibold">Distribution</th>
                <th scope="col" className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF0]">
              {displayedColumns.map((col) => (
                <tr
                  key={col.name}
                  onClick={() => setSelectedColumn(col)}
                  className="cursor-pointer transition-colors hover:bg-[#EBF3FB]/40"
                >
                  <td className="px-5 py-3.5">
                    <div className="font-mono text-[13px] font-semibold text-[#2568B2]">{col.name}</div>
                    <div className="text-[12px] text-[#667085]">{col.businessName}</div>
                  </td>
                  <td className="max-w-[240px] px-4 py-3.5 text-[13px] text-[#667085]">
                    <span className="line-clamp-2">{col.description}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <SemanticTypeBadge type={col.semanticType} />
                  </td>
                  <td className="px-4 py-3.5 tabular-nums">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-14 overflow-hidden rounded-full bg-[#F2F4F7]">
                        <div
                          className={`h-full rounded-full ${
                            col.completeness < 50
                              ? 'bg-[#F04438]'
                              : col.completeness < 95
                                ? 'bg-[#F79009]'
                                : 'bg-[#2568B2]'
                          }`}
                          style={{ width: `${col.completeness}%` }}
                        />
                      </div>
                      <span className="text-[13px] font-medium text-[#172B45]">
                        {col.completeness}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-[13px] font-medium text-[#172B45] tabular-nums">
                    {col.distinctValues.toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex h-3.5 w-24 items-end gap-0.5" aria-hidden="true">
                      {col.distribution.slice(0, 4).map((d) => (
                        <div
                          key={d.label}
                          title={`${d.label}: ${d.pct}%`}
                          className="flex-1 rounded-t-sm bg-[#4FC6DF]"
                          style={{ height: `${Math.max(18, d.pct)}%` }}
                        />
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <ColumnStatusBadge status={col.status} />
                  </td>
                </tr>
              ))}
              {displayedColumns.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-[13px] text-[#667085]">
                    No columns match your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5EAF0] px-5 py-3 text-[13px]">
          <span className="text-[#667085]">
            Showing {displayedColumns.length} of {filteredColumns.length} columns
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShowAllCols((v) => !v)}
              className="font-medium text-[#2568B2] hover:underline"
            >
              {showAllCols ? 'Show top 8 columns' : `View all ${DATASET_COLUMNS.length} columns`}
            </button>
            <button
              type="button"
              onClick={() => onNavigateToData()}
              className="inline-flex items-center gap-1 font-medium text-[#172B45] hover:text-[#2568B2]"
            >
              <span>Open Details tab</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Column Details Side Drawer */}
      <SideDrawer
        open={Boolean(selectedColumn)}
        onClose={() => setSelectedColumn(null)}
        title={selectedColumn?.name ?? ''}
        subtitle={selectedColumn?.businessName}
      >
        {selectedColumn && (
          <div className="space-y-5 text-[13px]">
            <div className="flex flex-wrap items-center gap-2">
              <SemanticTypeBadge type={selectedColumn.semanticType} />
              <ColumnStatusBadge status={selectedColumn.status} />
              <span className="rounded-md bg-[#F2F4F7] px-2 py-0.5 text-[12px] font-medium text-[#475467]">
                {selectedColumn.dataType}
              </span>
            </div>

            <p className="text-[#667085]">{selectedColumn.description}</p>

            <div className="grid grid-cols-3 gap-3 rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-3 text-center">
              <div>
                <div className="text-[12px] text-[#667085]">Completeness</div>
                <div className="mt-0.5 text-[16px] font-semibold text-[#172B45]">
                  {selectedColumn.completeness}%
                </div>
              </div>
              <div>
                <div className="text-[12px] text-[#667085]">Missing</div>
                <div className="mt-0.5 text-[16px] font-semibold text-[#172B45]">
                  {selectedColumn.missingCount.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[12px] text-[#667085]">Distinct</div>
                <div className="mt-0.5 text-[16px] font-semibold text-[#172B45]">
                  {selectedColumn.distinctValues.toLocaleString()}
                </div>
              </div>
            </div>

            {selectedColumn.nullMeaning && (
              <div className="rounded-lg border border-[#BCEAF4] bg-[#EBF9FC] px-3 py-2 text-[13px] text-[#0E7490]">
                Note: {selectedColumn.nullMeaning}
              </div>
            )}

            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#667085]">
                Common Values
              </h3>
              <div className="mt-2 space-y-2">
                {selectedColumn.distribution.map((d) => (
                  <div key={d.label} className="space-y-1 text-[13px]">
                    <div className="flex justify-between">
                      <span className="font-medium text-[#172B45]">{d.label}</span>
                      <span className="text-[#667085] tabular-nums">{d.pct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F2F4F7]">
                      <div className="h-full rounded-full bg-[#2568B2]" style={{ width: `${d.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#667085]">
                Sample Records
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedColumn.sampleValues.map((val, idx) => (
                  <span
                    key={`${val}-${idx}`}
                    className="rounded-md border border-[#E5EAF0] bg-[#F5F7FA] px-2.5 py-1 font-mono text-[12px] text-[#172B45]"
                  >
                    {val}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </SideDrawer>
    </div>
  );
};
