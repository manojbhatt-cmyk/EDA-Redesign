import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Search,
  X,
} from 'lucide-react';
import {
  DATA_QUALITY_ISSUES,
  DATASET_COLUMNS,
  WORKSPACE_META,
} from '../data/hotelWorkspaceData';
import type { DatasetColumn, SemanticType } from '../types/workspace';
import {
  ColumnStatusBadge,
  SemanticTypeBadge,
  SeverityBadge,
} from '../components/ui/Badges';
import { SideDrawer } from '../components/ui/SideDrawer';

interface DataTabProps {
  initialIssueId?: string | null;
  onClearInitialIssue?: () => void;
}

export const DataTab: React.FC<DataTabProps> = ({
  initialIssueId,
  onClearInitialIssue,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIssueId, setExpandedIssueId] = useState<string | null>(initialIssueId ?? null);
  const [activeIssueFilterId, setActiveIssueFilterId] = useState<string | null>(initialIssueId ?? null);
  const [semanticFilter, setSemanticFilter] = useState<string>('All');
  const [qualityFilter, setQualityFilter] = useState<string>('All');
  const [sortCompleteness, setSortCompleteness] = useState<'none' | 'asc' | 'desc'>('none');
  const [selectedColumn, setSelectedColumn] = useState<DatasetColumn | null>(null);

  useEffect(() => {
    if (initialIssueId) {
      setExpandedIssueId(initialIssueId);
      setActiveIssueFilterId(initialIssueId);
      onClearInitialIssue?.();
    }
  }, [initialIssueId, onClearInitialIssue]);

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

  const toggleSortCompleteness = () => {
    setSortCompleteness((prev) => (prev === 'none' ? 'asc' : prev === 'asc' ? 'desc' : 'none'));
  };

  return (
    <div className="space-y-6">
      {/* A. Page Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-[#172B45]">Data Explorer</h1>
          <p className="mt-1 text-[13px] text-[#667085]">
            Inspect your dataset, review quality issues and understand individual columns.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#667085]">
            <span>
              Total columns: <strong className="text-[#172B45]">{WORKSPACE_META.columnCount}</strong>
            </span>
            <span className="text-[#D0D7E2]">•</span>
            <span>
              Total records: <strong className="text-[#172B45]">{WORKSPACE_META.recordCountShort}</strong>
            </span>
            <span className="text-[#D0D7E2]">•</span>
            <span>
              Issues detected: <strong className="text-[#172B45]">21</strong>
            </span>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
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
      </section>

      {/* B. Data Quality Issues */}
      <section aria-labelledby="dq-issues-heading" className="rounded-xl border border-[#E5EAF0] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EAF0] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <h2 id="dq-issues-heading" className="text-[16px] font-semibold text-[#172B45]">
              Data Quality Issues
            </h2>
            <span className="rounded-full bg-[#F2F4F7] px-2 py-0.5 text-[11px] font-semibold text-[#475467]">
              21 total
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#B42318]">
              <span className="h-2 w-2 rounded-full bg-[#F04438]" />7 Serious
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#B54708]">
              <span className="h-2 w-2 rounded-full bg-[#F79009]" />8 Moderate
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#475467]">
              <span className="h-2 w-2 rounded-full bg-[#98A2B3]" />6 Minor
            </span>
          </div>
        </div>

        <div className="divide-y divide-[#E5EAF0]">
          {filteredIssues.map((issue) => {
            const isExpanded = expandedIssueId === issue.id;
            const isFilteringCols = activeIssueFilterId === issue.id;
            return (
              <div key={issue.id} className="px-5 py-3">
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
                    <span className="truncate text-[13px] font-semibold text-[#172B45]">
                      {issue.title}
                    </span>
                    <span className="hidden rounded bg-[#F2F4F7] px-1.5 py-0.5 text-[11px] font-medium text-[#667085] sm:inline-block">
                      {issue.affectedColumns.length} columns ({issue.count} checks)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveIssueFilterId(isFilteringCols ? null : issue.id);
                      setExpandedIssueId(issue.id);
                    }}
                    className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      isFilteringCols
                        ? 'bg-[#2568B2] text-white'
                        : 'text-[#2568B2] hover:bg-[#EBF3FB]'
                    }`}
                  >
                    {isFilteringCols ? 'Filtering columns' : 'View affected columns'}
                  </button>
                </div>

                {isExpanded && (
                  <div className="mt-3 grid grid-cols-1 gap-4 rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-4 text-xs md:grid-cols-2">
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
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {issue.affectedColumns.map((colName) => (
                            <button
                              key={colName}
                              type="button"
                              onClick={() => {
                                const found = DATASET_COLUMNS.find((c) => c.name === colName);
                                if (found) setSelectedColumn(found);
                              }}
                              className="rounded border border-[#D0D7E2] bg-white px-2 py-0.5 font-mono text-[11px] text-[#2568B2] hover:border-[#2568B2]"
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
      </section>

      {/* C. Column Explorer */}
      <section aria-labelledby="column-explorer-heading" className="rounded-xl border border-[#E5EAF0] bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-[#E5EAF0] px-5 py-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 id="column-explorer-heading" className="text-[16px] font-semibold text-[#172B45]">
              Column Explorer
            </h2>
            <span className="text-xs text-[#667085]">
              Showing {filteredColumns.length} of {DATASET_COLUMNS.length} columns
            </span>
            {activeIssue && (
              <button
                type="button"
                onClick={() => setActiveIssueFilterId(null)}
                className="inline-flex items-center gap-1 rounded-full bg-[#EBF3FB] px-2.5 py-0.5 text-[11px] font-medium text-[#2568B2]"
              >
                <span>Issue: {activeIssue.title}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by semantic type"
              value={semanticFilter}
              onChange={(e) => setSemanticFilter(e.target.value)}
              className="rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-2.5 py-1.5 text-xs font-medium text-[#172B45]"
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
              className="rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-2.5 py-1.5 text-xs font-medium text-[#172B45]"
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
                className="px-2 py-1 text-xs font-medium text-[#2568B2] hover:underline"
              >
                Show all columns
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
          <table className="w-full min-w-[820px] border-collapse text-left text-[13px]">
            <thead className="border-b border-[#E5EAF0] bg-[#F5F7FA] text-xs text-[#667085]">
              <tr>
                <th scope="col" className="px-5 py-2.5 font-semibold">Column name</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Business description</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Semantic type</th>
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
                    className="flex h-full w-full items-center gap-1 px-4 py-2.5 text-left font-semibold text-[#667085] hover:text-[#172B45]"
                  >
                    <span>Completeness</span>
                    <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Distinct values</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Distribution</th>
                <th scope="col" className="px-5 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF0]">
              {filteredColumns.map((col) => (
                <tr
                  key={col.name}
                  onClick={() => setSelectedColumn(col)}
                  className="cursor-pointer transition-colors hover:bg-[#EBF3FB]/40"
                >
                  <td className="px-5 py-3">
                    <div className="font-mono text-[12px] font-semibold text-[#2568B2]">{col.name}</div>
                    <div className="text-[11px] text-[#667085]">{col.businessName}</div>
                  </td>
                  <td className="max-w-[230px] px-4 py-3 text-xs text-[#667085]">
                    <span className="line-clamp-2">{col.description}</span>
                  </td>
                  <td className="px-4 py-3">
                    <SemanticTypeBadge type={col.semanticType} />
                  </td>
                  <td className="px-4 py-3 tabular-nums">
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
                      <span className="text-xs font-medium text-[#172B45]">{col.completeness}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-[#172B45] tabular-nums">
                    {col.distinctValues.toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex h-3 w-24 items-end gap-0.5" aria-hidden="true">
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
                  <td className="px-5 py-3">
                    <ColumnStatusBadge status={col.status} />
                  </td>
                </tr>
              ))}
              {filteredColumns.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-xs text-[#667085]">
                    No columns match your current search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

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
              <span className="rounded-md bg-[#F2F4F7] px-2 py-0.5 text-[11px] font-medium text-[#475467]">
                {selectedColumn.dataType}
              </span>
            </div>

            <p className="text-[#667085]">{selectedColumn.description}</p>

            <div className="grid grid-cols-3 gap-3 rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-3 text-center">
              <div>
                <div className="text-[11px] text-[#667085]">Completeness</div>
                <div className="mt-0.5 text-[15px] font-semibold text-[#172B45]">
                  {selectedColumn.completeness}%
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#667085]">Missing</div>
                <div className="mt-0.5 text-[15px] font-semibold text-[#172B45]">
                  {selectedColumn.missingCount.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#667085]">Distinct</div>
                <div className="mt-0.5 text-[15px] font-semibold text-[#172B45]">
                  {selectedColumn.distinctValues.toLocaleString()}
                </div>
              </div>
            </div>

            {selectedColumn.nullMeaning && (
              <div className="rounded-lg border border-[#BCEAF4] bg-[#EBF9FC] px-3 py-2 text-xs text-[#0E7490]">
                Note: {selectedColumn.nullMeaning}
              </div>
            )}

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
                Most Common Values
              </h3>
              <div className="mt-2 space-y-2">
                {selectedColumn.distribution.map((d) => (
                  <div key={d.label} className="space-y-1 text-xs">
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
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
                Sample Records
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedColumn.sampleValues.map((val, idx) => (
                  <span
                    key={`${val}-${idx}`}
                    className="rounded-md border border-[#E5EAF0] bg-[#F5F7FA] px-2 py-1 font-mono text-[11px] text-[#172B45]"
                  >
                    {val}
                  </span>
                ))}
              </div>
            </div>

            {selectedColumn.issueIds.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
                  Linked Quality Issues
                </h3>
                <div className="mt-2 space-y-2">
                  {DATA_QUALITY_ISSUES.filter((i) => selectedColumn.issueIds.includes(i.id)).map((issue) => (
                    <div
                      key={issue.id}
                      className="rounded-lg border border-[#E5EAF0] bg-white p-3 text-xs"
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
    </div>
  );
};
