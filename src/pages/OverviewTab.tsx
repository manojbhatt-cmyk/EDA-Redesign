import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Columns3,
  Database,
  Lock,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import {
  BASE_TREND_WEEKLY,
  DATASET_COLUMNS,
  FILTER_OPTIONS,
  RATE_BY_CATEGORY,
  TIME_COLUMNS,
  WORKSPACE_META,
} from '../data/hotelWorkspaceData';
import type { DatasetColumn, SemanticType } from '../types/workspace';
import {
  ColumnStatusBadge,
  SemanticTypeBadge,
} from '../components/ui/Badges';
import { Tooltip } from '../components/ui/Tooltip';
import { SideDrawer } from '../components/ui/SideDrawer';
import { ReservationTrendsChart } from '../components/charts/ReservationTrendsChart';
import { VariableCompositionChart } from '../components/charts/VariableCompositionChart';
import { RateByCategoryChart } from '../components/charts/RateByCategoryChart';
import { NightsDistributionChart } from '../components/charts/NightsDistributionChart';

interface OverviewTabProps {
  onToggleChat: (question?: string) => void;
  onNavigateToData: (issueId?: string, semanticType?: SemanticType) => void;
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
  onToggleChat,
  onNavigateToData,
  onShowToast,
}) => {
  const [selectedDataset, setSelectedDataset] = useState(WORKSPACE_META.name);
  const [dateRange, setDateRange] = useState(FILTER_OPTIONS.dateRanges[0]);
  const [timeRef, setTimeRef] = useState(TIME_COLUMNS[0].name);
  const [hotelChain, setHotelChain] = useState(FILTER_OPTIONS.hotelChains[0]);
  const [resStatus, setResStatus] = useState(FILTER_OPTIONS.statuses[0]);
  const [isRefreshing, setIsRefreshing] = useState(false);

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

  const hasActiveFilter =
    selectedDataset !== WORKSPACE_META.name ||
    dateRange !== FILTER_OPTIONS.dateRanges[0] ||
    timeRef !== TIME_COLUMNS[0].name ||
    hotelChain !== FILTER_OPTIONS.hotelChains[0] ||
    resStatus !== FILTER_OPTIONS.statuses[0];

  const resetFilters = () => {
    setSelectedDataset(WORKSPACE_META.name);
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

  const topProfileColumns = DATASET_COLUMNS.slice(0, 8);

  return (
    <div className="space-y-4">
      {/* A. Refined Page Header (No duplicate workspace label or Insights/Chat buttons) */}
      <section className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
        <h1 className="text-[24px] font-semibold leading-tight tracking-tight text-[#172B45]">
          Data Overview
        </h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#667085]">
          <span>
            Records <strong className="font-semibold text-[#172B45] tabular-nums">{WORKSPACE_META.recordCount.toLocaleString()}</strong>
          </span>
          <span className="text-[#D0D7E2]" aria-hidden="true">|</span>
          <span>
            Variables <strong className="font-semibold text-[#172B45] tabular-nums">{WORKSPACE_META.columnCount}</strong>
          </span>
          <span className="text-[#D0D7E2]" aria-hidden="true">|</span>
          <span>
            Source <strong className="font-medium text-[#172B45]">{WORKSPACE_META.sourceType}</strong>
          </span>
          <span className="text-[#D0D7E2]" aria-hidden="true">|</span>
          <span>
            Updated <strong className="font-medium text-[#172B45]">9 Dec 2026</strong>
          </span>
        </div>
      </section>

      {/* B. Compact Filter Toolbar (Single-line on laptop & desktop) */}
      <section
        aria-label="Dataset filters"
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5EAF0] bg-white px-3 py-2 lg:flex-nowrap"
      >
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 lg:flex-nowrap">
          <label className="inline-flex shrink-0 items-center gap-1.5 border-r border-[#E5EAF0] pr-2.5 text-[12px]">
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-[#667085]" aria-hidden="true" />
            <span className="text-[#667085]">Dataset</span>
            <span className="relative inline-flex items-center">
              <select
                value={selectedDataset}
                onChange={(e) => {
                  setSelectedDataset(e.target.value);
                  onShowToast(`Dataset set to ${e.target.value}.`, 'info');
                }}
                className="min-w-[116px] appearance-none rounded-md border border-[#E5EAF0] bg-[#F5F7FA] py-1 pl-2 pr-5 text-[12px] font-semibold text-[#172B45] transition-colors hover:border-[#D0D7E2] focus:border-[#2568B2] focus:bg-white"
              >
                <option value={WORKSPACE_META.name}>{WORKSPACE_META.name}</option>
                <option value={WORKSPACE_META.fileName}>{WORKSPACE_META.fileName}</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-1.5 h-3 w-3 text-[#667085]"
                aria-hidden="true"
              />
            </span>
          </label>

          {[
            {
              label: 'Period',
              value: dateRange,
              onChange: setDateRange,
              options: FILTER_OPTIONS.dateRanges,
            },
            {
              label: 'Time Ref',
              value: timeRef,
              onChange: setTimeRef,
              options: TIME_COLUMNS.map((tc) => tc.name),
              displayMap: Object.fromEntries(TIME_COLUMNS.map((tc) => [tc.name, tc.label])),
            },
            {
              label: 'Chain',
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
            <label key={f.label} className="inline-flex shrink-0 items-center gap-1.5 text-[12px]">
              <span className="whitespace-nowrap text-[#667085]">{f.label}</span>
              <span className="relative inline-flex items-center">
                <select
                  value={f.value}
                  onChange={(e) => f.onChange(e.target.value)}
                  className="appearance-none rounded-md border border-[#E5EAF0] bg-[#F5F7FA] py-1 pl-2 pr-5 text-[12px] font-medium text-[#172B45] transition-colors hover:border-[#D0D7E2] focus:border-[#2568B2] focus:bg-white"
                >
                  {f.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {f.displayMap ? f.displayMap[opt] : opt}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-1.5 h-3 w-3 text-[#667085]"
                  aria-hidden="true"
                />
              </span>
            </label>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-[#2568B2] hover:bg-[#EBF3FB]/60"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            title="Refresh analysis"
            aria-label="Refresh dataset analysis"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E5EAF0] bg-[#F5F7FA] text-[#667085] transition-colors hover:border-[#D0D7E2] hover:bg-white hover:text-[#2568B2] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-[#2568B2]' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </section>

      {/* C. Uniform Dataset Summary Cards (4 KPI cards) */}
      <section
        aria-label="Dataset summary KPIs"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="flex flex-col justify-between rounded-xl border border-[#E5EAF0] border-t-2 border-t-[#2568B2] bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[12px] font-medium text-[#667085]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EFF6FF] text-[#2568B2]">
                <Database className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              Total Records
            </span>
            <Tooltip text="Total reservation rows matching the active workspace filters." />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-[28px] font-bold leading-none tracking-tight text-[#172B45] tabular-nums">
              {formattedRecords}
            </span>
            <span className="text-[12px] font-medium text-[#667085]">rows</span>
          </div>
          <div className="mt-2.5 border-t border-[#F2F4F7] pt-2 text-[12px] text-[#667085]">
            {WORKSPACE_META.fileName} ({filteredRecordCount.toLocaleString()})
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#E5EAF0] border-t-2 border-t-[#4FC6DF] bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[12px] font-medium text-[#667085]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#ECFEFF] text-[#0E7490]">
                <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              Total Variables
            </span>
            <Tooltip text="30 profiled variables plus 2 protected PII/ID columns." />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-[28px] font-bold leading-none tracking-tight text-[#172B45] tabular-nums">
              {WORKSPACE_META.columnCount}
            </span>
            <span className="text-[12px] font-medium text-[#667085]">variables</span>
          </div>
          <div className="mt-2.5 border-t border-[#F2F4F7] pt-2 text-[12px] text-[#667085]">
            30 profiled · 2 protected
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#E5EAF0] border-t-2 border-t-[#F59E0B] bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[12px] font-medium text-[#667085]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#FFFAEB] text-[#D97706]">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              Data Quality
            </span>
            <Tooltip text="21 automated quality checks flagged across 8 issue categories." />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-[28px] font-bold leading-none tracking-tight text-[#B54708] tabular-nums">
              21
            </span>
            <span className="text-[12px] font-medium text-[#B54708]">issues</span>
          </div>
          <div className="mt-2.5 border-t border-[#F2F4F7] pt-2 text-[12px] text-[#667085]">
            7 needs attention · 8 needs review · 6 info
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#E5EAF0] border-t-2 border-t-[#0D9488] bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[12px] font-medium text-[#667085]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#F0FDFA] text-[#0D9488]">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              Date Coverage
            </span>
            <Tooltip text="Date span covered by the selected time reference column." />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-[28px] font-bold leading-none tracking-tight text-[#172B45] tabular-nums">
              {dateRange === 'Last 12 months' ? '10' : dateRange === 'Jul 2025 – Dec 2025' ? '6' : '4'}
            </span>
            <span className="text-[12px] font-medium text-[#667085]">months</span>
          </div>
          <div className="mt-2.5 border-t border-[#F2F4F7] pt-2 text-[12px] font-medium text-[#027A48]">
            {dateRange === 'Last 12 months' ? WORKSPACE_META.dateCoverage : dateRange} · {timeRef}
          </div>
        </div>
      </section>

      {/* D. Data Volume Over Time & Variable Composition (Side by side) */}
      <section
        aria-label="Data volume and variable composition"
        className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-stretch"
      >
        <div className="xl:col-span-7">
          <ReservationTrendsChart data={filteredTrends} granularity="Weekly" />
        </div>
        <div className="xl:col-span-5">
          <VariableCompositionChart
            onSelectType={(semanticType) => onNavigateToData(undefined, semanticType)}
          />
        </div>
      </section>

      {/* E. Field Profiling (Compact top 8 variables + View all variables ->) */}
      <section aria-labelledby="field-profiling-heading" className="rounded-xl border border-[#E5EAF0] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EAF0] px-5 py-4">
          <h2 id="field-profiling-heading" className="text-[18px] font-semibold text-[#172B45]">
            Field Profiling
          </h2>
          <button
            type="button"
            onClick={() => onNavigateToData()}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#2568B2] hover:underline"
          >
            <span>View all variables</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="field-profiling-heading"
          className="tiq-table-wrapper"
        >
          <table className="w-full min-w-[720px] border-collapse text-left text-[13px]">
            <thead className="border-b border-[#E5EAF0] bg-[#F5F7FA] text-[12px] text-[#667085]">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Column Name</th>
                <th scope="col" className="px-4 py-3 font-semibold">Semantic Type</th>
                <th scope="col" className="px-4 py-3 font-semibold">Completeness</th>
                <th scope="col" className="px-4 py-3 font-semibold">Distinct Values</th>
                <th scope="col" className="px-5 py-3 font-semibold">Distribution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF0]">
              {topProfileColumns.map((col) => (
                <tr
                  key={col.name}
                  onClick={() => setSelectedColumn(col)}
                  className="cursor-pointer transition-colors hover:bg-[#EBF3FB]/40"
                >
                  <td className="px-5 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[13px] font-semibold text-[#2568B2]">
                        {col.name}
                      </span>
                      {col.protected && (
                        <span className="inline-flex items-center gap-1 rounded bg-[#F2F4F7] px-1.5 py-0.5 text-[11px] font-medium text-[#475467]">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          Protected
                        </span>
                      )}
                    </div>
                    <div className="text-[12px] text-[#667085]">{col.businessName}</div>
                  </td>
                  <td className="px-4 py-3">
                    <SemanticTypeBadge type={col.semanticType} />
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[#F2F4F7]">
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
                  <td className="px-4 py-3 text-[13px] font-medium text-[#172B45] tabular-nums">
                    {col.distinctValues.toLocaleString()}
                  </td>
                  <td className="px-5 py-3">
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* F. Know More About Your Data (Matches Field Profiling section container & hierarchy) */}
      <section aria-labelledby="know-more-heading" className="rounded-xl border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(23,50,77,0.04)] overflow-hidden">
        <div className="border-b border-[#E2E8F0] bg-[#F3F8FD] px-5 py-3.5">
          <h2 id="know-more-heading" className="text-[16px] font-semibold text-[#203247]">
            Know More About Your Data
          </h2>
          <p className="mt-0.5 text-[12px] text-[#687789]">
            Explore additional trends, patterns and meaningful information within your dataset.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 bg-[#F4F6FA]/50 p-4 xl:grid-cols-2 xl:items-stretch">
          <RateByCategoryChart
            items={filteredCategories}
            onSelectCategory={(code) =>
              onToggleChat(`Tell me more about rate type group ${code} performance.`)
            }
          />
          <NightsDistributionChart scaleFactor={scaleFactor} />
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
