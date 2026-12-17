import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Columns3,
  Info,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Table2,
  X,
} from 'lucide-react';
import {
  DATA_QUALITY_ISSUES,
  DATASET_COLUMNS,
  INITIAL_CUSTOM_MEASURES,
  SAMPLE_ROWS,
  WORKSPACE_META,
  WORKSPACE_METRICS,
  type CustomMeasureItem,
  type SampleReservationRow,
  type WorkspaceMetricItem,
} from '../data/hotelWorkspaceData';
import type { DatasetColumn, SemanticType } from '../types/workspace';
import {
  ColumnStatusBadge,
  SemanticTypeBadge,
  SeverityBadge,
} from '../components/ui/Badges';
import { SideDrawer } from '../components/ui/SideDrawer';
import { ModalDialog } from '../components/ui/ModalDialog';

type DataSubView = 'columns' | 'sample_rows' | 'metrics';

interface DataTabProps {
  initialIssueId?: string | null;
  onClearInitialIssue?: () => void;
  initialSemanticFilter?: SemanticType | null;
  onClearInitialSemanticFilter?: () => void;
}

const SAMPLE_COLUMNS: {
  key: keyof SampleReservationRow;
  typeHint: string;
  isEmpty?: boolean;
}[] = [
  { key: 'Chain_NM', typeHint: 'Category · 5 values' },
  { key: 'Hotel_Long_Nm', typeHint: 'Category · 184 values' },
  { key: 'HOTEL_CITY', typeHint: 'Sparse · Missing in sample', isEmpty: true },
  { key: 'Hotel_ID', typeHint: 'ID · 184 values' },
  { key: 'Arrival_Dt', typeHint: 'Date · 274 values' },
  { key: 'Depart_Dt', typeHint: 'Date · 281 values' },
  { key: 'Nights_Qty', typeHint: 'Quantity · 48 values' },
  { key: 'Room_Qty', typeHint: 'Quantity · 16 values' },
  { key: 'Rate_Typ_Cd', typeHint: 'Category · 112 values' },
  { key: 'Total_Res_Rate', typeHint: 'Quantity · 48.2K values' },
  { key: 'Res_Status_Cd', typeHint: 'Category · 4 values' },
];

export const DataTab: React.FC<DataTabProps> = ({
  initialIssueId,
  onClearInitialIssue,
  initialSemanticFilter,
  onClearInitialSemanticFilter,
}) => {
  const [subView, setSubView] = useState<DataSubView>('columns');
  const [searchQuery, setSearchQuery] = useState('');
  const [issuesOpen, setIssuesOpen] = useState(Boolean(initialIssueId));
  const [expandedIssueId, setExpandedIssueId] = useState<string | null>(initialIssueId ?? null);
  const [activeIssueFilterId, setActiveIssueFilterId] = useState<string | null>(initialIssueId ?? null);
  const [semanticFilter, setSemanticFilter] = useState<string>('All');
  const [qualityFilter, setQualityFilter] = useState<string>('All');
  const [sortCompleteness, setSortCompleteness] = useState<'none' | 'asc' | 'desc'>('none');
  const [selectedColumn, setSelectedColumn] = useState<DatasetColumn | null>(null);
  const [isRescanning, setIsRescanning] = useState(false);

  // Metrics state
  const [metrics, setMetrics] = useState<WorkspaceMetricItem[]>(WORKSPACE_METRICS);
  const [customMeasures, setCustomMeasures] = useState<CustomMeasureItem[]>(INITIAL_CUSTOM_MEASURES);
  const [measureFilter, setMeasureFilter] = useState<'All' | 'Verified' | 'Draft'>('All');
  const [measureSearch, setMeasureSearch] = useState('');
  const [addMeasureOpen, setAddMeasureOpen] = useState(false);
  const [newMeasureName, setNewMeasureName] = useState('');
  const [newMeasureFormula, setNewMeasureFormula] = useState('avg(Nights_Qty)');

  useEffect(() => {
    if (initialIssueId) {
      setSubView('columns');
      setIssuesOpen(true);
      setExpandedIssueId(initialIssueId);
      setActiveIssueFilterId(initialIssueId);
      onClearInitialIssue?.();
    }
  }, [initialIssueId, onClearInitialIssue]);

  useEffect(() => {
    if (initialSemanticFilter) {
      setSubView('columns');
      setSemanticFilter(initialSemanticFilter);
      onClearInitialSemanticFilter?.();
    }
  }, [initialSemanticFilter, onClearInitialSemanticFilter]);

  const activeIssue = useMemo(
    () => DATA_QUALITY_ISSUES.find((i) => i.id === activeIssueFilterId) ?? null,
    [activeIssueFilterId]
  );

  const filteredIssues = useMemo(() => {
    if (!searchQuery.trim()) return DATA_QUALITY_ISSUES;
    const q = searchQuery.toLowerCase();
    return DATA_QUALITY_ISSUES.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.whatIsIt.toLowerCase().includes(q) ||
        i.affectedColumns.some((c) => c.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const filteredColumns = useMemo(() => {
    let cols = [...DATASET_COLUMNS];

    if (activeIssue) {
      cols = cols.filter((c) => activeIssue.affectedColumns.includes(c.name));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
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
      if (qualityFilter === 'Has Issues') {
        cols = cols.filter((c) => c.issueIds.length > 0);
      } else if (qualityFilter === 'Healthy') {
        cols = cols.filter((c) => c.status === 'healthy');
      } else if (qualityFilter === 'Protected') {
        cols = cols.filter((c) => c.protected);
      }
    }

    if (sortCompleteness === 'asc') {
      cols.sort((a, b) => a.completeness - b.completeness);
    } else if (sortCompleteness === 'desc') {
      cols.sort((a, b) => b.completeness - a.completeness);
    }

    return cols;
  }, [activeIssue, searchQuery, semanticFilter, qualityFilter, sortCompleteness]);

  const filteredMeasures = useMemo(() => {
    return customMeasures.filter((m) => {
      if (measureFilter !== 'All' && m.status !== measureFilter) return false;
      if (
        measureSearch.trim() &&
        !m.name.toLowerCase().includes(measureSearch.toLowerCase()) &&
        !m.formula.toLowerCase().includes(measureSearch.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [customMeasures, measureFilter, measureSearch]);

  const toggleSortCompleteness = () => {
    setSortCompleteness((prev) => (prev === 'none' ? 'asc' : prev === 'asc' ? 'desc' : 'none'));
  };

  const handleRescan = () => {
    setIsRescanning(true);
    setTimeout(() => setIsRescanning(false), 500);
  };

  const handleTogglePin = (id: string) => {
    setMetrics((prev) =>
      prev.map((m) => (m.id === id ? { ...m, pinned: !m.pinned } : m))
    );
  };

  const handleAddMeasure = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMeasureName.trim() || !newMeasureFormula.trim()) return;
    setCustomMeasures((prev) => [
      ...prev,
      {
        id: `cm-${Date.now()}`,
        name: newMeasureName.trim(),
        formula: newMeasureFormula.trim(),
        status: 'Draft',
        value: 'Calculated',
        lastRun: 'Just now',
      },
    ]);
    setNewMeasureName('');
    setNewMeasureFormula('avg(Nights_Qty)');
    setAddMeasureOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* A. Page Header */}
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight text-[#172B45]">Data Quality</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2.5 text-[13px]">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3 py-1 text-[#667085]">
              <span>Rows:</span>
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
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#FEDF89] bg-[#FFFAEB] px-3 py-1 text-[#B54708]">
              <span>Quality checks flagged:</span>
              <strong className="font-semibold tabular-nums">21</strong>
            </span>
          </div>
        </div>

        {/* Search + Rescan */}
        <div className="flex flex-wrap items-center gap-2.5">
          {subView === 'columns' && (
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search columns or issues..."
                aria-label="Search columns or issues"
                className="w-full rounded-lg border border-[#E5EAF0] bg-white py-2 pl-9 pr-3 text-[13px] text-[#172B45] placeholder:text-[#98A2B3] focus:border-[#2568B2]"
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleRescan}
            disabled={isRescanning}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3.5 py-2 text-[13px] font-medium text-[#172B45] transition-colors hover:bg-[#F5F7FA] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 text-[#667085] ${isRescanning ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isRescanning ? 'Scanning...' : 'Rescan columns'}</span>
          </button>
        </div>
      </section>

      {/* Segmented Pill Switcher (replaces nested underline tabs to lower cognitive load) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Data view switcher"
          className="inline-flex rounded-xl border border-[#E5EAF0] bg-[#EEF2F6] p-1"
        >
          <button
            type="button"
            onClick={() => setSubView('columns')}
            aria-pressed={subView === 'columns'}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-medium transition-all ${
              subView === 'columns'
                ? 'bg-white text-[#2568B2] shadow-sm'
                : 'text-[#667085] hover:text-[#172B45]'
            }`}
          >
            <Columns3 className="h-4 w-4" aria-hidden="true" />
            <span>Columns</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold leading-none ${
                subView === 'columns' ? 'bg-[#EBF3FB] text-[#2568B2]' : 'bg-white/70 text-[#667085]'
              }`}
            >
              32
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubView('sample_rows')}
            aria-pressed={subView === 'sample_rows'}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-medium transition-all ${
              subView === 'sample_rows'
                ? 'bg-white text-[#2568B2] shadow-sm'
                : 'text-[#667085] hover:text-[#172B45]'
            }`}
          >
            <Table2 className="h-4 w-4" aria-hidden="true" />
            <span>Sample rows</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold leading-none ${
                subView === 'sample_rows'
                  ? 'bg-[#EBF3FB] text-[#2568B2]'
                  : 'bg-white/70 text-[#667085]'
              }`}
            >
              50
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubView('metrics')}
            aria-pressed={subView === 'metrics'}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-medium transition-all ${
              subView === 'metrics'
                ? 'bg-white text-[#2568B2] shadow-sm'
                : 'text-[#667085] hover:text-[#172B45]'
            }`}
          >
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            <span>Metrics</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold leading-none ${
                subView === 'metrics' ? 'bg-[#EBF3FB] text-[#2568B2]' : 'bg-white/70 text-[#667085]'
              }`}
            >
              {metrics.length + customMeasures.length}
            </span>
          </button>
        </div>

        <span className="text-[13px] text-[#667085]">
          {subView === 'columns' && 'Click any column row to inspect distributions and sample values.'}
          {subView === 'sample_rows' && '2 protected columns hidden (CUSTOMER_HASH_MAPPED, Confirm_No).'}
          {subView === 'metrics' && 'Pin key metrics to keep them front and center in your workspace.'}
        </span>
      </div>

      {/* VIEW 1: COLUMNS */}
      {subView === 'columns' && (
        <div className="space-y-5">
          {/* Collapsible Data Quality Issues */}
          <section aria-labelledby="dq-issues-heading" className="rounded-xl border border-[#E5EAF0] bg-white">
            <button
              type="button"
              onClick={() => setIssuesOpen((v) => !v)}
              aria-expanded={issuesOpen}
              className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-[#F5F7FA]/50"
            >
              <div className="flex items-center gap-2.5">
                {issuesOpen ? (
                  <ChevronDown className="h-4 w-4 text-[#667085]" aria-hidden="true" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-[#667085]" aria-hidden="true" />
                )}
                <h2 id="dq-issues-heading" className="text-[16px] font-semibold text-[#172B45]">
                  Data Quality Issues
                </h2>
                <span className="rounded-full bg-[#FFFAEB] px-2.5 py-0.5 text-[12px] font-semibold text-[#B54708]">
                  21 detected
                </span>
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
              </div>
            </button>

            {issuesOpen && (
              <div className="divide-y divide-[#E5EAF0] border-t border-[#E5EAF0]">
                {filteredIssues.map((issue) => {
                  const isExpanded = expandedIssueId === issue.id;
                  const isFilteringCols = activeIssueFilterId === issue.id;
                  return (
                    <div key={issue.id} className="px-5 py-3.5">
                      <div className="flex items-center justify-between gap-3">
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
                          <span className="truncate text-[14px] font-semibold text-[#172B45]">
                            {issue.title}
                          </span>
                          <span className="hidden rounded bg-[#F2F4F7] px-2 py-0.5 text-[12px] font-medium text-[#667085] sm:inline-block">
                            {issue.affectedColumns.length} columns
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setActiveIssueFilterId(isFilteringCols ? null : issue.id);
                            setExpandedIssueId(issue.id);
                          }}
                          className={`shrink-0 rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors ${
                            isFilteringCols
                              ? 'bg-[#2568B2] text-white'
                              : 'text-[#2568B2] hover:bg-[#EBF3FB]'
                          }`}
                        >
                          {isFilteringCols ? 'Filtering columns' : 'View affected columns'}
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="mt-3 grid grid-cols-1 gap-4 rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-4 text-[13px] md:grid-cols-2">
                          <div className="space-y-2">
                            <div>
                              <span className="font-semibold text-[#172B45]">What is the issue?</span>
                              <p className="mt-0.5 text-[#667085]">{issue.whatIsIt}</p>
                            </div>
                            <div>
                              <span className="font-semibold text-[#172B45]">Why does it matter?</span>
                              <p className="mt-0.5 text-[#667085]">{issue.whyItMatters}</p>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div>
                              <span className="font-semibold text-[#172B45]">Affected columns</span>
                              <div className="mt-1.5 flex flex-wrap gap-1.5">
                                {issue.affectedColumns.map((colName) => (
                                  <button
                                    key={colName}
                                    type="button"
                                    onClick={() => {
                                      const found = DATASET_COLUMNS.find((c) => c.name === colName);
                                      if (found) setSelectedColumn(found);
                                    }}
                                    className="rounded border border-[#D0D7E2] bg-white px-2.5 py-0.5 font-mono text-[12px] text-[#2568B2] hover:border-[#2568B2]"
                                  >
                                    {colName}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div>
                              <span className="font-semibold text-[#172B45]">Example values: </span>
                              <span className="text-[#667085]">{issue.exampleValues.join(' · ')}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-[#172B45]">Recommended action: </span>
                              <span className="text-[#667085]">{issue.recommendedAction}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Column Explorer */}
          <section aria-labelledby="column-explorer-heading" className="rounded-xl border border-[#E5EAF0] bg-white">
            <div className="flex flex-col justify-between gap-3 border-b border-[#E5EAF0] px-5 py-4 lg:flex-row lg:items-center">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 id="column-explorer-heading" className="text-[16px] font-semibold text-[#172B45]">
                  Column Explorer
                </h2>
                <span className="text-[13px] text-[#667085]">
                  Showing {filteredColumns.length} of {DATASET_COLUMNS.length}
                </span>
                {activeIssue && (
                  <button
                    type="button"
                    onClick={() => setActiveIssueFilterId(null)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#EBF3FB] px-3 py-1 text-[12px] font-medium text-[#2568B2]"
                  >
                    <span>Issue: {activeIssue.title}</span>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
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
                  aria-label="Filter by data quality"
                  value={qualityFilter}
                  onChange={(e) => setQualityFilter(e.target.value)}
                  className="rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-3 py-1.5 text-[13px] font-medium text-[#172B45]"
                >
                  <option value="All">All quality states</option>
                  <option value="Has Issues">Has issues</option>
                  <option value="Healthy">Healthy</option>
                  <option value="Protected">Protected</option>
                </select>

                {(semanticFilter !== 'All' || qualityFilter !== 'All' || activeIssueFilterId || searchQuery) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSemanticFilter('All');
                      setQualityFilter('All');
                      setActiveIssueFilterId(null);
                      setSearchQuery('');
                    }}
                    className="px-2 py-1 text-[13px] font-medium text-[#2568B2] hover:underline"
                  >
                    Show all
                  </button>
                )}
              </div>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby="column-explorer-heading"
              className="tiq-table-wrapper"
            >
              <table className="w-full min-w-[840px] border-collapse text-left text-[13px]">
                <thead className="border-b border-[#E5EAF0] bg-[#F5F7FA] text-[12px] text-[#667085]">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">Column name</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Business description</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Semantic type</th>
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
                        onClick={toggleSortCompleteness}
                        aria-description="Sortable"
                        className="flex h-full w-full items-center gap-1 px-4 py-3 text-left font-semibold text-[#667085] hover:text-[#172B45]"
                      >
                        <span>Completeness</span>
                        <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">Distinct values</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Distribution</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAF0]">
                  {filteredColumns.map((col) => (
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
                          <span className="text-[13px] font-medium text-[#172B45]">{col.completeness}%</span>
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
                  {filteredColumns.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-5 py-8 text-center text-[13px] text-[#667085]">
                        No columns match your current search or filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* VIEW 2: SAMPLE ROWS */}
      {subView === 'sample_rows' && (
        <section aria-labelledby="sample-rows-heading" className="rounded-xl border border-[#E5EAF0] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5EAF0] px-5 py-3.5">
            <div>
              <h2 id="sample-rows-heading" className="text-[16px] font-semibold text-[#172B45]">
                Sample Reservation Records
              </h2>
              <p className="text-[13px] text-[#667085]">
                Previewing representative rows from {WORKSPACE_META.fileName}. Click any column header to inspect its profile.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#F5F7FA] px-2.5 py-1 text-[12px] text-[#667085]">
              <Info className="h-3.5 w-3.5 text-[#2568B2]" aria-hidden="true" />
              Showing first 50 rows (previewing {SAMPLE_ROWS.length})
            </span>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="sample-rows-heading"
            className="tiq-table-wrapper"
          >
            <table className="w-full min-w-[1080px] border-collapse text-left text-[13px]">
              <thead className="border-b border-[#E5EAF0] bg-[#F5F7FA]">
                <tr>
                  {SAMPLE_COLUMNS.map((sc) => (
                    <th key={sc.key} scope="col" className="px-4 py-3 align-top">
                      <button
                        type="button"
                        onClick={() => {
                          const found = DATASET_COLUMNS.find((c) => c.name === sc.key);
                          if (found) setSelectedColumn(found);
                        }}
                        className="text-left group"
                      >
                        <div className="font-mono text-[12px] font-semibold text-[#172B45] group-hover:text-[#2568B2]">
                          {sc.key}
                        </div>
                        <div
                          className={`mt-0.5 text-[11px] font-normal ${
                            sc.isEmpty ? 'text-[#B54708]' : 'text-[#667085]'
                          }`}
                        >
                          {sc.typeHint}
                        </div>
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF0]">
                {SAMPLE_ROWS.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#F5F7FA]/60">
                    {SAMPLE_COLUMNS.map((sc) => {
                      const val = row[sc.key];
                      const isNull = val === null || val === undefined;
                      return (
                        <td key={sc.key} className="whitespace-nowrap px-4 py-3 text-[13px] text-[#172B45]">
                          {isNull ? (
                            <span className="italic text-[#98A2B3]">NULL</span>
                          ) : typeof val === 'number' ? (
                            <span className="tabular-nums">{val.toLocaleString()}</span>
                          ) : (
                            <span>{val}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* VIEW 3: METRICS */}
      {subView === 'metrics' && (
        <div className="space-y-6">
          {/* System Workspace Metrics */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[17px] font-semibold text-[#172B45]">Workspace Metrics</h2>
                <p className="text-[13px] text-[#667085]">
                  Core KPIs automatically computed from your hotel reservations dataset.
                </p>
              </div>
              <span className="text-[12px] text-[#667085]">
                {metrics.filter((m) => m.pinned).length} pinned to Overview
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {metrics.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[14px] font-semibold text-[#172B45]">{m.name}</h3>
                      <p className="mt-1 text-[13px] text-[#667085]">{m.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTogglePin(m.id)}
                      aria-label={m.pinned ? `Unpin ${m.name}` : `Pin ${m.name}`}
                      title={m.pinned ? 'Pinned to Overview' : 'Pin to Overview'}
                      className={`rounded-lg p-1.5 transition-colors ${
                        m.pinned
                          ? 'bg-[#EBF3FB] text-[#2568B2]'
                          : 'text-[#98A2B3] hover:bg-[#F5F7FA] hover:text-[#172B45]'
                      }`}
                    >
                      <Pin className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-4 border-t border-[#F2F4F7] pt-3 text-[22px] font-bold text-[#172B45] tabular-nums">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Custom Measures Added by User */}
          <section className="rounded-xl border border-[#E5EAF0] bg-white">
            <div className="flex flex-col justify-between gap-3 border-b border-[#E5EAF0] px-5 py-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-[16px] font-semibold text-[#172B45]">Added by you</h2>
                <p className="text-[13px] text-[#667085]">
                  Saved formulas calculated directly from your dataset.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCustomMeasures((prev) =>
                      prev.map((m) => ({ ...m, lastRun: 'Just now' }))
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3 py-1.5 text-[13px] font-medium text-[#172B45] hover:bg-[#F5F7FA]"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-[#667085]" aria-hidden="true" />
                  <span>Recalculate all</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAddMeasureOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2568B2] px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-[#1E5696]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add a measure</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EAF0] bg-[#F5F7FA]/60 px-5 py-2.5">
              <div className="flex items-center gap-1.5">
                {(['All', 'Verified', 'Draft'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setMeasureFilter(tab)}
                    className={`rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors ${
                      measureFilter === tab
                        ? 'bg-white text-[#2568B2] shadow-sm'
                        : 'text-[#667085] hover:text-[#172B45]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-60">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#98A2B3]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={measureSearch}
                  onChange={(e) => setMeasureSearch(e.target.value)}
                  placeholder="Search by name or formula..."
                  className="w-full rounded-md border border-[#E5EAF0] bg-white py-1.5 pl-8 pr-3 text-[12px] text-[#172B45]"
                />
              </div>
            </div>

            <div className="divide-y divide-[#E5EAF0]">
              {filteredMeasures.map((cm) => (
                <div
                  key={cm.id}
                  className="flex flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-semibold text-[#172B45]">{cm.name}</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium ${
                          cm.status === 'Verified'
                            ? 'bg-[#ECFDF3] text-[#027A48]'
                            : 'bg-[#F2F4F7] text-[#475467]'
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        {cm.status}
                      </span>
                    </div>
                    <div className="font-mono text-[12px] text-[#667085]">{cm.formula}</div>
                  </div>
                  <div className="flex items-center gap-6 text-right">
                    <div>
                      <div className="text-[11px] text-[#667085]">Value (all dates)</div>
                      <div className="text-[15px] font-bold text-[#172B45] tabular-nums">
                        {cm.value}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#667085]">Last run</div>
                      <div className="text-[13px] text-[#172B45]">{cm.lastRun}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Column Detail Drawer */}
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
                Most Common Values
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

            {selectedColumn.issueIds.length > 0 && (
              <div>
                <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#667085]">
                  Linked Quality Issues
                </h3>
                <div className="mt-2 space-y-2">
                  {DATA_QUALITY_ISSUES.filter((i) => selectedColumn.issueIds.includes(i.id)).map((issue) => (
                    <div
                      key={issue.id}
                      className="rounded-lg border border-[#E5EAF0] bg-white p-3 text-[13px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#172B45]">{issue.title}</span>
                        <SeverityBadge severity={issue.severity} />
                      </div>
                      <p className="mt-1 text-[#667085]">{issue.whatIsIt}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </SideDrawer>

      {/* Add Custom Measure Modal */}
      <ModalDialog
        open={addMeasureOpen}
        onClose={() => setAddMeasureOpen(false)}
        title="Add a custom measure"
        description="Define a reusable formula calculated from your dataset columns."
      >
        <form onSubmit={handleAddMeasure} className="space-y-4 text-[13px]">
          <div>
            <label htmlFor="measure-name" className="block font-medium text-[#172B45]">
              Measure name
            </label>
            <input
              id="measure-name"
              type="text"
              required
              value={newMeasureName}
              onChange={(e) => setNewMeasureName(e.target.value)}
              placeholder="e.g., avg_stay_nights"
              className="mt-1.5 w-full rounded-lg border border-[#E5EAF0] px-3 py-2 text-[#172B45]"
            />
          </div>
          <div>
            <label htmlFor="measure-formula" className="block font-medium text-[#172B45]">
              Formula
            </label>
            <input
              id="measure-formula"
              type="text"
              required
              value={newMeasureFormula}
              onChange={(e) => setNewMeasureFormula(e.target.value)}
              placeholder="e.g., avg(Nights_Qty)"
              className="mt-1.5 w-full rounded-lg border border-[#E5EAF0] px-3 py-2 font-mono text-[#172B45]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddMeasureOpen(false)}
              className="rounded-lg border border-[#E5EAF0] px-3.5 py-1.5 font-medium text-[#172B45] hover:bg-[#F5F7FA]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#2568B2] px-4 py-1.5 font-medium text-white hover:bg-[#1E5696]"
            >
              Save measure
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
