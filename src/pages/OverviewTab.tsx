import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  MoreHorizontal,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import {
  BASE_KPIS,
  BASE_TREND_WEEKLY,
  CALCULATION_TRANSPARENCY,
  DATA_QUALITY_ISSUES,
  FILTER_OPTIONS,
  KEY_FINDINGS,
  RATE_BY_CATEGORY,
  WORKSPACE_META,
} from '../data/hotelWorkspaceData';
import type { KeyFinding } from '../types/workspace';
import { SeverityBadge } from '../components/ui/Badges';
import { Tooltip } from '../components/ui/Tooltip';
import { ModalDialog } from '../components/ui/ModalDialog';
import { Sparkline } from '../components/charts/Sparkline';
import { ReservationTrendsChart } from '../components/charts/ReservationTrendsChart';
import { RateByCategoryChart } from '../components/charts/RateByCategoryChart';

interface OverviewTabProps {
  onNavigateToData: (issueId?: string) => void;
  onAskAi: (question?: string) => void;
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
  onNavigateToData,
  onAskAi,
  onShowToast,
}) => {
  const [dateRange, setDateRange] = useState(FILTER_OPTIONS.dateRanges[0]);
  const [granularity, setGranularity] = useState(FILTER_OPTIONS.granularities[0]);
  const [hotelChain, setHotelChain] = useState(FILTER_OPTIONS.hotelChains[0]);
  const [resStatus, setResStatus] = useState(FILTER_OPTIONS.statuses[0]);
  const [showAllFindings, setShowAllFindings] = useState(false);
  const [calcExpanded, setCalcExpanded] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedFinding, setSelectedFinding] = useState<KeyFinding | null>(null);

  const scaleFactor = useMemo(() => {
    const chainFactor = CHAIN_SCALE[hotelChain] ?? 1;
    const statusFactor = STATUS_SCALE[resStatus] ?? 1;
    const rangeFactor =
      dateRange === 'Jul 2025 – Dec 2025' ? 0.89 : dateRange === 'Jan 2026 – Apr 2026' ? 0.11 : 1;
    return chainFactor * statusFactor * rangeFactor;
  }, [hotelChain, resStatus, dateRange]);

  const filteredKpis = useMemo(() => {
    if (scaleFactor === 1) return BASE_KPIS;
    const totalCount = Math.round(WORKSPACE_META.recordCount * scaleFactor);
    const formattedTotal =
      totalCount >= 1000 ? `${(totalCount / 1000).toFixed(1)}K` : totalCount.toLocaleString();
    const rateAdjust = hotelChain === 'Taj Hotels' ? 1.18 : hotelChain === 'Ginger' ? 0.54 : 1;
    const avgRate = Math.round(36315 * rateAdjust);
    const cancelRate = resStatus === 'Cancelled' ? '100.0%' : resStatus === 'Confirmed' ? '0.0%' : '15.2%';

    return BASE_KPIS.map((kpi) => {
      if (kpi.id === 'total_reservations') {
        return {
          ...kpi,
          value: formattedTotal,
          comparison: `${totalCount.toLocaleString()} filtered records`,
        };
      }
      if (kpi.id === 'avg_reservation_rate') {
        return { ...kpi, value: avgRate.toLocaleString() };
      }
      if (kpi.id === 'cancellation_rate') {
        return { ...kpi, value: cancelRate };
      }
      return kpi;
    });
  }, [scaleFactor, hotelChain, resStatus]);

  const filteredTrends = useMemo(() => {
    let base = BASE_TREND_WEEKLY;
    if (dateRange === 'Jul 2025 – Dec 2025') {
      base = BASE_TREND_WEEKLY.slice(0, 12);
    } else if (dateRange === 'Jan 2026 – Apr 2026') {
      base = BASE_TREND_WEEKLY.slice(12);
    }

    if (granularity === 'Monthly') {
      const buckets: Record<string, { reservations: number; totalRateM: number }> = {};
      base.forEach((pt) => {
        const monthKey = pt.label.split(' ')[0] + ' ' + pt.label.split(' ')[2];
        if (!buckets[monthKey]) buckets[monthKey] = { reservations: 0, totalRateM: 0 };
        buckets[monthKey].reservations += Math.round(pt.reservations * scaleFactor);
        buckets[monthKey].totalRateM += Number((pt.totalRateM * scaleFactor).toFixed(1));
      });
      return Object.entries(buckets).map(([label, vals]) => ({
        label,
        reservations: vals.reservations,
        totalRateM: vals.totalRateM,
      }));
    }

    return base.map((pt) => ({
      ...pt,
      reservations: Math.max(1, Math.round(pt.reservations * scaleFactor)),
      totalRateM: Number((pt.totalRateM * scaleFactor).toFixed(1)),
    }));
  }, [dateRange, granularity, scaleFactor]);

  const filteredCategories = useMemo(
    () =>
      RATE_BY_CATEGORY.map((c) => ({
        ...c,
        totalRate: Math.round(c.totalRate * scaleFactor),
      })),
    [scaleFactor]
  );

  const visibleFindings = showAllFindings ? KEY_FINDINGS : KEY_FINDINGS.slice(0, 3);
  const topIssues = DATA_QUALITY_ISSUES.slice(0, 3);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      onShowToast('Analysis refreshed using latest profiled dataset.', 'success');
    }, 450);
  };

  const resetFilters = () => {
    setDateRange(FILTER_OPTIONS.dateRanges[0]);
    setGranularity(FILTER_OPTIONS.granularities[0]);
    setHotelChain(FILTER_OPTIONS.hotelChains[0]);
    setResStatus(FILTER_OPTIONS.statuses[0]);
  };

  const hasActiveFilter =
    dateRange !== FILTER_OPTIONS.dateRanges[0] ||
    granularity !== FILTER_OPTIONS.granularities[0] ||
    hotelChain !== FILTER_OPTIONS.hotelChains[0] ||
    resStatus !== FILTER_OPTIONS.statuses[0];

  return (
    <div className="space-y-6">
      {/* 1. Dataset Overview Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-[#172B45]">
            {WORKSPACE_META.title}
          </h1>
          <p className="mt-1 text-[13px] text-[#667085]">{WORKSPACE_META.subtitle}</p>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#667085]">
            <span>
              <strong className="font-semibold text-[#172B45]">{WORKSPACE_META.recordCountShort}</strong> records
            </span>
            <span className="text-[#D0D7E2]">•</span>
            <span>
              <strong className="font-semibold text-[#172B45]">{WORKSPACE_META.columnCount}</strong> columns
            </span>
            <span className="text-[#D0D7E2]">•</span>
            <span>
              Date coverage: <strong className="font-medium text-[#172B45]">{WORKSPACE_META.dateCoverage}</strong>
            </span>
            <span className="text-[#D0D7E2]">•</span>
            <span>Last updated: {WORKSPACE_META.lastUpdated}</span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onAskAi()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2568B2] px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#1E5696]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#4FC6DF]" aria-hidden="true" />
            <span>Ask AI</span>
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3 py-2 text-[13px] font-medium text-[#172B45] transition-colors hover:bg-[#F5F7FA] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#667085] ${isRefreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMoreMenuOpen((v) => !v)}
              aria-label="More workspace options"
              aria-expanded={moreMenuOpen}
              className="rounded-lg border border-[#E5EAF0] bg-white p-2 text-[#667085] transition-colors hover:bg-[#F5F7FA] hover:text-[#172B45]"
            >
              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
            </button>
            {moreMenuOpen && (
              <div className="absolute right-0 top-full z-20 mt-1.5 w-48 rounded-lg border border-[#E5EAF0] bg-white p-1 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    onNavigateToData();
                  }}
                  className="block w-full rounded-md px-3 py-1.5 text-left text-xs text-[#172B45] hover:bg-[#F5F7FA]"
                >
                  Inspect all 32 columns
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setCalcExpanded(true);
                  }}
                  className="block w-full rounded-md px-3 py-1.5 text-left text-xs text-[#172B45] hover:bg-[#F5F7FA]"
                >
                  View metric formulas
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Global Analysis Filters */}
      <section
        aria-label="Analysis filters"
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5EAF0] bg-white px-4 py-3"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#667085]">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Filters
          </span>

          <label className="flex items-center gap-1.5 text-xs text-[#667085]">
            <span>Date range:</span>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="rounded-md border border-[#E5EAF0] bg-[#F5F7FA] px-2.5 py-1 text-xs font-medium text-[#172B45] focus:border-[#2568B2]"
            >
              {FILTER_OPTIONS.dateRanges.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-1.5 text-xs text-[#667085]">
            <span>Granularity:</span>
            <select
              value={granularity}
              onChange={(e) => setGranularity(e.target.value)}
              className="rounded-md border border-[#E5EAF0] bg-[#F5F7FA] px-2.5 py-1 text-xs font-medium text-[#172B45] focus:border-[#2568B2]"
            >
              {FILTER_OPTIONS.granularities.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-1.5 text-xs text-[#667085]">
            <span>Hotel chain:</span>
            <select
              value={hotelChain}
              onChange={(e) => setHotelChain(e.target.value)}
              className="rounded-md border border-[#E5EAF0] bg-[#F5F7FA] px-2.5 py-1 text-xs font-medium text-[#172B45] focus:border-[#2568B2]"
            >
              {FILTER_OPTIONS.hotelChains.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-1.5 text-xs text-[#667085]">
            <span>Status:</span>
            <select
              value={resStatus}
              onChange={(e) => setResStatus(e.target.value)}
              className="rounded-md border border-[#E5EAF0] bg-[#F5F7FA] px-2.5 py-1 text-xs font-medium text-[#172B45] focus:border-[#2568B2]"
            >
              {FILTER_OPTIONS.statuses.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-[#2568B2] hover:underline"
          >
            Reset filters
          </button>
        )}
      </section>

      {/* 3. KPI Cards (4 in 1 horizontal row) */}
      <section aria-label="Key performance indicators" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {filteredKpis.map((kpi) => (
          <div
            key={kpi.id}
            className="flex flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-4 transition-shadow duration-150 hover:shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-[#667085]">{kpi.label}</span>
              <Tooltip text={kpi.tooltip} label={`Explain ${kpi.label}`} />
            </div>

            <div className="mt-2.5 flex items-end justify-between gap-3">
              <div className="text-[26px] font-bold leading-none tracking-tight text-[#172B45] tabular-nums">
                {kpi.value}
              </div>
              <Sparkline
                values={kpi.sparkline}
                color={kpi.id === 'avg_reservation_rate' ? '#4FC6DF' : '#2568B2'}
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
              {kpi.comparison && (
                <span
                  className={`inline-flex items-center gap-0.5 font-medium ${
                    kpi.trendDirection === 'neutral'
                      ? 'text-[#667085]'
                      : kpi.positiveIsGood
                        ? 'text-[#027A48]'
                        : 'text-[#B42318]'
                  }`}
                >
                  {kpi.trendDirection === 'up' && <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
                  {kpi.trendDirection === 'down' && <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />}
                  {kpi.comparison}
                </span>
              )}
              {kpi.note && <span className="truncate text-[#98A2B3]">{kpi.note}</span>}
            </div>
          </div>
        ))}
      </section>

      {/* 4. Data Health Summary (Moved from Data tab for progressive disclosure) */}
      <section aria-labelledby="data-health-heading" className="rounded-xl border border-[#E5EAF0] bg-white p-5">
        <div className="flex flex-col justify-between gap-3 border-b border-[#E5EAF0] pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFFAEB] text-[#B54708]">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="data-health-heading" className="text-[16px] font-semibold text-[#172B45]">
                  Data Health
                </h2>
                <span className="rounded-full bg-[#FFFAEB] px-2.5 py-0.5 text-[11px] font-semibold text-[#B54708]">
                  21 issues detected
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#667085]">
                Review key data quality checks before drawing conclusions from sparse fields.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#B42318]">
              <span className="h-2 w-2 rounded-full bg-[#F04438]" />7 serious
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#B54708]">
              <span className="h-2 w-2 rounded-full bg-[#F79009]" />8 moderate
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#475467]">
              <span className="h-2 w-2 rounded-full bg-[#98A2B3]" />6 minor
            </span>
            <button
              type="button"
              onClick={() => onNavigateToData()}
              className="ml-1 inline-flex items-center gap-1 font-medium text-[#2568B2] hover:underline"
            >
              <span>Inspect all in Data</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="divide-y divide-[#E5EAF0]">
          {topIssues.map((issue) => (
            <div
              key={issue.id}
              className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                <SeverityBadge severity={issue.severity} />
                <span className="text-[13px] font-medium text-[#172B45]">{issue.title}</span>
                <span className="rounded bg-[#F2F4F7] px-1.5 py-0.5 text-[11px] font-medium text-[#667085]">
                  {issue.affectedColumns.length} columns
                </span>
                <span className="truncate text-xs text-[#667085]">{issue.whatIsIt}</span>
              </div>

              <button
                type="button"
                onClick={() => onNavigateToData(issue.id)}
                className="shrink-0 self-start text-xs font-medium text-[#2568B2] hover:underline sm:self-center"
              >
                View details
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Key Findings */}
      <section aria-labelledby="key-findings-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="key-findings-heading" className="text-[17px] font-semibold text-[#172B45]">
              Key Findings
            </h2>
            <p className="text-xs text-[#667085]">
              Automatically surfaced patterns from {WORKSPACE_META.recordCountShort} hotel reservations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAllFindings((v) => !v)}
            className="text-xs font-medium text-[#2568B2] hover:underline"
          >
            {showAllFindings ? 'Show top 3 findings' : `View all findings (${KEY_FINDINGS.length})`}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {visibleFindings.map((finding) => (
            <article
              key={finding.id}
              className="flex flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2568B2]">
                    Finding {finding.number}
                  </span>
                  <span className="rounded-md bg-[#EBF9FC] px-2 py-0.5 text-[11px] font-semibold text-[#0E7490]">
                    {finding.metricBadge}
                  </span>
                </div>

                <h3 className="mt-2 text-[14px] font-semibold leading-snug text-[#172B45]">
                  {finding.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#667085]">
                  {finding.summary}
                </p>

                {finding.miniBars && (
                  <div className="mt-3 space-y-1.5 border-t border-[#F2F4F7] pt-3">
                    {finding.miniBars.map((bar) => (
                      <div key={bar.label} className="flex items-center gap-2 text-[11px]">
                        <span className="w-20 truncate text-[#667085]">{bar.label}</span>
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F2F4F7]">
                          <div
                            className="h-full rounded-full bg-[#2568B2]"
                            style={{ width: `${bar.value}%` }}
                          />
                        </div>
                        <span className="w-10 text-right font-medium text-[#172B45] tabular-nums">
                          {bar.display}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E5EAF0] pt-3 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedFinding(finding)}
                  className="font-medium text-[#172B45] hover:text-[#2568B2]"
                >
                  View evidence
                </button>
                <button
                  type="button"
                  onClick={() => onAskAi(finding.suggestedQuestion)}
                  className="inline-flex items-center gap-1 font-medium text-[#2568B2] hover:underline"
                >
                  <Sparkles className="h-3 w-3 text-[#4FC6DF]" aria-hidden="true" />
                  Explore further
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 6. Analytical Charts */}
      <section aria-label="Analytical charts" className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ReservationTrendsChart data={filteredTrends} granularity={granularity} />
        <RateByCategoryChart
          items={filteredCategories}
          onSelectCategory={(code) =>
            onAskAi(`Tell me more about rate type group ${code} performance.`)
          }
        />
      </section>

      {/* 7. Suggested Questions */}
      <section aria-labelledby="explore-data-heading" className="rounded-xl border border-[#E5EAF0] bg-white p-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 id="explore-data-heading" className="text-[14px] font-semibold text-[#172B45]">
              Explore your data
            </h2>
            <p className="text-xs text-[#667085]">
              Ask a follow-up question to investigate patterns with TransorgIQ AI.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              'Why did reservations decline?',
              'Which rate type contributes the most?',
              'What factors are associated with cancellations?',
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onAskAi(q)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5EAF0] bg-[#F5F7FA] px-3 py-1.5 text-xs font-medium text-[#172B45] transition-colors hover:border-[#2568B2]/40 hover:bg-[#EBF3FB] hover:text-[#2568B2]"
              >
                <Sparkles className="h-3 w-3 text-[#4FC6DF]" aria-hidden="true" />
                <span>{q}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Calculation Transparency (Expandable) */}
      <section className="rounded-xl border border-[#E5EAF0] bg-white">
        <button
          type="button"
          onClick={() => setCalcExpanded((v) => !v)}
          aria-expanded={calcExpanded}
          className="flex w-full items-center justify-between px-5 py-3.5 text-left transition-colors hover:bg-[#F5F7FA]/60"
        >
          <div>
            <h2 className="text-[14px] font-semibold text-[#172B45]">
              How are these metrics calculated?
            </h2>
            <p className="text-xs text-[#667085]">
              Inspect formulas, source columns, and verification status for workspace KPIs.
            </p>
          </div>
          {calcExpanded ? (
            <ChevronUp className="h-4 w-4 text-[#667085]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#667085]" aria-hidden="true" />
          )}
        </button>

        {calcExpanded && (
          <div className="tiq-table-wrapper border-t border-[#E5EAF0]">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead className="bg-[#F5F7FA] text-[#667085]">
                <tr>
                  <th scope="col" className="px-5 py-2.5 font-semibold">Metric</th>
                  <th scope="col" className="px-5 py-2.5 font-semibold">Calculation formula</th>
                  <th scope="col" className="px-5 py-2.5 font-semibold">Source columns</th>
                  <th scope="col" className="px-5 py-2.5 font-semibold">Last calculated</th>
                  <th scope="col" className="px-5 py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF0]">
                {CALCULATION_TRANSPARENCY.map((row) => (
                  <tr key={row.metric} className="hover:bg-[#F5F7FA]/50">
                    <td className="px-5 py-3 font-medium text-[#172B45]">{row.metric}</td>
                    <td className="px-5 py-3 font-mono text-[11px] text-[#667085]">{row.formula}</td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-1">
                        {row.sourceColumns.map((col) => (
                          <span
                            key={col}
                            className="rounded bg-[#F2F4F7] px-1.5 py-0.5 font-mono text-[11px] text-[#344054]"
                          >
                            {col}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-[#667085]">{row.lastCalculated}</td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF3] px-2 py-0.5 text-[11px] font-medium text-[#027A48]">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Evidence Modal */}
      <ModalDialog
        open={Boolean(selectedFinding)}
        onClose={() => setSelectedFinding(null)}
        title={selectedFinding ? `Finding ${selectedFinding.number}: ${selectedFinding.title}` : ''}
        description={selectedFinding?.evidenceTitle}
      >
        {selectedFinding && (
          <div className="space-y-4">
            <p className="text-[13px] leading-relaxed text-[#172B45]">
              {selectedFinding.evidenceDetails}
            </p>
            <div className="rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-3 text-xs text-[#667085]">
              Source dataset: <strong className="text-[#172B45]">{WORKSPACE_META.fileName}</strong> (
              {WORKSPACE_META.recordCount.toLocaleString()} rows, profiled {WORKSPACE_META.lastUpdated}).
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedFinding(null)}
                className="rounded-lg border border-[#E5EAF0] px-3.5 py-1.5 text-xs font-medium text-[#172B45] hover:bg-[#F5F7FA]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const q = selectedFinding.suggestedQuestion;
                  setSelectedFinding(null);
                  onAskAi(q);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2568B2] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#1E5696]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#4FC6DF]" aria-hidden="true" />
                Ask AI about this finding
              </button>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
