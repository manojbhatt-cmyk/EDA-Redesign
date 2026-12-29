import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Calendar,
  ChevronDown,
  ChevronRight,
  Filter,
  Hash,
  MessageSquare,
  Search,
  Sigma,
  Tag,
  X,
} from 'lucide-react';
import {
  BIVARIATE_FIELDS,
  SUGGESTED_PAIRS,
  UNIVARIATE_COLUMNS,
  getBivariateAnalysis,
} from '../data/statisticalAnalysisData';
import {
  DATA_TYPE_THEME,
  SidebarDistributionPreview,
  type PreviewKind,
} from '../components/charts/SidebarDistributionPreview';

interface BivariateTabProps {
  initialPair?: { x: string; y: string } | null;
  onClearInitialPair?: () => void;
  onAskInChat?: (question: string) => void;
  onShowToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

const FIELD_SHORT_META: Record<string, string> = {
  Total_Res_Rate: 'Middle ₹24,500',
  Lead_Time_Days: 'Middle 9.0d',
  Nights_Qty: 'Middle 2.0n',
  Room_Qty: 'Middle 1 rm',
  Chain_NM: '4 values',
  Rate_Typ_Grp_Cd: '8 values',
  Channel_Cd: '5 values',
  Res_Status_Cd: '4 values',
  Arrival_Dt: "Jul '25 to Apr '26",
};

const CHAIN_SCALE: Record<string, number> = {
  All: 1,
  Taj: 0.44,
  SeleQtions: 0.21,
  Vivanta: 0.2,
  Ginger: 0.15,
};

const STATUS_SCALE: Record<string, number> = {
  All: 1,
  Reserved: 0.64,
  Cancelled: 0.24,
  'Checked Out': 0.12,
};

const RATE_FILTER_SCALE: Record<string, number> = {
  All: 1,
  '₹0 (Complimentary)': 0.001,
  '₹1 – ₹15,000': 0.29,
  '₹15,001 – ₹35,000': 0.44,
  '> ₹35,000': 0.25,
  'Outliers (> ₹68K)': 0.019,
};

const LEAD_FILTER_SCALE: Record<string, number> = {
  All: 1,
  '0–3 days': 0.31,
  '4–7 days': 0.17,
  '8–30 days': 0.33,
  '31+ days': 0.19,
};

const NIGHTS_FILTER_SCALE: Record<string, number> = {
  All: 1,
  '1–2 nights': 0.64,
  '3–5 nights': 0.28,
  '6+ nights': 0.08,
};

const ROOM_FILTER_SCALE: Record<string, number> = {
  All: 1,
  '1 room': 0.88,
  '2 rooms': 0.09,
  '3+ rooms': 0.03,
};

const RATE_GRP_FILTER_SCALE: Record<string, number> = {
  All: 1,
  INT: 0.33,
  COR: 0.24,
  PAC: 0.16,
  PRO: 0.12,
  GOV: 0.08,
  OTH: 0.07,
};

const CHANNEL_FILTER_SCALE: Record<string, number> = {
  All: 1,
  WEB: 0.36,
  OTA: 0.28,
  GDS: 0.18,
  DIR: 0.11,
  CORP: 0.07,
};

const ALREADY_MAPPED_FILTER_COLS = new Set([
  'Chain_NM',
  'Res_Status_Cd',
  'Total_Res_Rate',
  'Lead_Time_Days',
  'Nights_Qty',
  'Room_Qty',
  'Rate_Typ_Grp_Cd',
  'Channel_Cd',
]);

interface HeatmapCell {
  xIdx: number;
  yIdx: number;
  rows: number;
  xLabel: string;
  yLabel: string;
}

function buildHeatmapGrid(
  xName: string,
  yName: string,
  scatterPoints: { x: number; y: number }[],
  totalRows: number
): {
  cells: HeatmapCell[];
  xTicks: string[];
  yTicks: string[];
  maxCellRows: number;
} {
  const cols = 10;
  const rows = 6;
  const xMin = Math.min(...scatterPoints.map((p) => p.x));
  const xMax = Math.max(...scatterPoints.map((p) => p.x));
  const yMin = Math.min(...scatterPoints.map((p) => p.y));
  const yMax = Math.max(...scatterPoints.map((p) => p.y));
  const xSpan = Math.max(1, xMax - xMin);
  const ySpan = Math.max(1, yMax - yMin);

  const counts = Array.from({ length: rows }, () => Array(cols).fill(0));

  scatterPoints.forEach((p, idx) => {
    const cx = Math.min(cols - 1, Math.max(0, Math.floor(((p.x - xMin) / xSpan) * (cols - 0.01))));
    const cy = Math.min(rows - 1, Math.max(0, Math.floor(((p.y - yMin) / ySpan) * (rows - 0.01))));
    const weight = Math.max(1200, Math.round((totalRows / scatterPoints.length) * (1.25 - idx * 0.05)));
    counts[cy][cx] += weight;
    if (cx + 1 < cols) counts[cy][cx + 1] += Math.round(weight * 0.35);
    if (cy + 1 < rows) counts[cy + 1][cx] += Math.round(weight * 0.25);
  });

  const formatVal = (val: number, name: string) => {
    if (name.toLowerCase().includes('rate')) {
      return `₹${Math.round(val / 1000)}K`;
    }
    return Math.round(val).toLocaleString();
  };

  const xTicks = Array.from({ length: 6 }, (_, i) =>
    formatVal(xMin + (xSpan * i) / 5, xName)
  );
  const yTicks = Array.from({ length: 5 }, (_, i) =>
    formatVal(yMin + (ySpan * i) / 4, yName)
  ).reverse();

  const cells: HeatmapCell[] = [];
  let maxCellRows = 1;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const val = counts[r][c];
      if (val > maxCellRows) maxCellRows = val;
      const xStart = formatVal(xMin + (xSpan * c) / cols, xName);
      const xEnd = formatVal(xMin + (xSpan * (c + 1)) / cols, xName);
      const yStart = formatVal(yMin + (ySpan * r) / rows, yName);
      const yEnd = formatVal(yMin + (ySpan * (r + 1)) / rows, yName);
      cells.push({
        xIdx: c,
        yIdx: r,
        rows: val,
        xLabel: `${xStart}–${xEnd}`,
        yLabel: `${yStart}–${yEnd}`,
      });
    }
  }

  return { cells, xTicks, yTicks, maxCellRows };
}

export const BivariateTab: React.FC<BivariateTabProps> = ({
  initialPair,
  onClearInitialPair,
  onAskInChat,
  onShowToast,
}) => {
  // Top shared filter bar state
  const [period, setPeriod] = useState<'all' | '12m' | 'h2_2025' | 'q1_2026'>('all');
  const [startDate, setStartDate] = useState('2025-07-01');
  const [endDate, setEndDate] = useState('2026-04-30');
  const [chainFilter, setChainFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  // Additional column filters (More Filters panel)
  const [rateFilter, setRateFilter] = useState('All');
  const [leadFilter, setLeadFilter] = useState('All');
  const [nightsFilter, setNightsFilter] = useState('All');
  const [roomFilter, setRoomFilter] = useState('All');
  const [rateGrpFilter, setRateGrpFilter] = useState('All');
  const [channelFilter, setChannelFilter] = useState('All');
  const [anotherCol, setAnotherCol] = useState('');
  const [anotherColVal, setAnotherColVal] = useState('All');

  // Column search & pair state
  const [searchQuery, setSearchQuery] = useState('');
  const [xCol, setXCol] = useState(initialPair?.x || 'Nights_Qty');
  const [yCol, setYCol] = useState(initialPair?.y || 'Total_Res_Rate');
  const [splitBy, setSplitBy] = useState('Nothing');

  // Suggested comparisons state
  const [hideSuggestions, setHideSuggestions] = useState(false);
  const [dismissedSuggestions, setDismissedSuggestions] = useState<string[]>([]);

  // Right sidebar state
  const [confidenceLevel, setConfidenceLevel] = useState<'90%' | '95%' | '99%'>('95%');
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  const [hoveredCell, setHoveredCell] = useState<HeatmapCell | null>(null);
  const [draggedField, setDraggedField] = useState<string | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<'x' | 'y' | null>(null);

  useEffect(() => {
    if (initialPair) {
      setXCol(initialPair.x);
      setYCol(initialPair.y);
      onClearInitialPair?.();
    }
  }, [initialPair, onClearInitialPair]);

  const handlePeriodChange = (val: 'all' | '12m' | 'h2_2025' | 'q1_2026') => {
    setPeriod(val);
    if (val === 'h2_2025') {
      setStartDate('2025-07-01');
      setEndDate('2025-12-31');
    } else if (val === 'q1_2026') {
      setStartDate('2026-01-01');
      setEndDate('2026-04-30');
    } else {
      setStartDate('2025-07-01');
      setEndDate('2026-04-30');
    }
  };

  const remainingColumns = useMemo(
    () => UNIVARIATE_COLUMNS.filter((c) => !ALREADY_MAPPED_FILTER_COLS.has(c.name)),
    []
  );

  const selectedAnotherColProfile = useMemo(
    () => remainingColumns.find((c) => c.name === anotherCol) ?? null,
    [remainingColumns, anotherCol]
  );

  const activeExtraFilterCount = useMemo(() => {
    let count = 0;
    if (rateFilter !== 'All') count += 1;
    if (leadFilter !== 'All') count += 1;
    if (nightsFilter !== 'All') count += 1;
    if (roomFilter !== 'All') count += 1;
    if (rateGrpFilter !== 'All') count += 1;
    if (channelFilter !== 'All') count += 1;
    if (anotherCol && anotherColVal !== 'All') count += 1;
    return count;
  }, [rateFilter, leadFilter, nightsFilter, roomFilter, rateGrpFilter, channelFilter, anotherCol, anotherColVal]);

  const hasAnyFilter =
    period !== 'all' ||
    chainFilter !== 'All' ||
    statusFilter !== 'All' ||
    activeExtraFilterCount > 0;

  const resetAllFilters = () => {
    handlePeriodChange('all');
    setChainFilter('All');
    setStatusFilter('All');
    setRateFilter('All');
    setLeadFilter('All');
    setNightsFilter('All');
    setRoomFilter('All');
    setRateGrpFilter('All');
    setChannelFilter('All');
    setAnotherCol('');
    setAnotherColVal('All');
  };

  const filteredRowCount = useMemo(() => {
    const base = 471720;
    const periodScale = period === 'h2_2025' ? 0.61 : period === 'q1_2026' ? 0.39 : 1;
    const anotherScale =
      selectedAnotherColProfile && anotherColVal !== 'All'
        ? (() => {
            const bin = selectedAnotherColProfile.bins.find((b) => b.label === anotherColVal);
            return bin ? Math.max(0.01, bin.count / base) : 1;
          })()
        : 1;
    const scale =
      periodScale *
      (CHAIN_SCALE[chainFilter] ?? 1) *
      (STATUS_SCALE[statusFilter] ?? 1) *
      (RATE_FILTER_SCALE[rateFilter] ?? 1) *
      (LEAD_FILTER_SCALE[leadFilter] ?? 1) *
      (NIGHTS_FILTER_SCALE[nightsFilter] ?? 1) *
      (ROOM_FILTER_SCALE[roomFilter] ?? 1) *
      (RATE_GRP_FILTER_SCALE[rateGrpFilter] ?? 1) *
      (CHANNEL_FILTER_SCALE[channelFilter] ?? 1) *
      anotherScale;
    return Math.max(120, Math.round(base * scale));
  }, [
    period,
    chainFilter,
    statusFilter,
    rateFilter,
    leadFilter,
    nightsFilter,
    roomFilter,
    rateGrpFilter,
    channelFilter,
    selectedAnotherColProfile,
    anotherColVal,
  ]);

  const groupedFields = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matches = BIVARIATE_FIELDS.filter(
      (f) => !q || f.name.toLowerCase().includes(q) || f.type.toLowerCase().includes(q)
    );
    return {
      Numbers: matches.filter((f) => f.type === 'Number'),
      Categories: matches.filter((f) => f.type === 'Category'),
      Dates: matches.filter((f) => f.type === 'Date'),
    };
  }, [searchQuery]);

  const allSuggestions = useMemo(() => {
    const base = [
      { x: 'Nights_Qty', y: 'Total_Res_Rate', label: 'Nights_Qty and Total_Res_Rate' },
      ...SUGGESTED_PAIRS.filter((s) => !(s.x === 'Nights_Qty' && s.y === 'Total_Res_Rate')),
    ].slice(0, 4);
    return base.filter((s) => !dismissedSuggestions.includes(`${s.x}__${s.y}`));
  }, [dismissedSuggestions]);

  const result = useMemo(() => getBivariateAnalysis(xCol, yCol), [xCol, yCol]);

  const heatmap = useMemo(() => {
    if (result.pairType !== 'Number × Number' || !result.scatterPoints) return null;
    const numericRows = Math.round(filteredRowCount * 0.708);
    return buildHeatmapGrid(xCol, yCol, result.scatterPoints, numericRows);
  }, [result, xCol, yCol, filteredRowCount]);

  const handleSwap = () => {
    const prevX = xCol;
    setXCol(yCol);
    setYCol(prevX);
  };

  const handleFieldClick = (fieldName: string) => {
    if (fieldName === xCol) return;
    setXCol(fieldName);
    onShowToast(`Comparing ${fieldName} against ${yCol}`, 'info');
  };

  const fieldIcon = (type: 'Number' | 'Category' | 'Date') => {
    const colorCls = DATA_TYPE_THEME[type as PreviewKind].iconColor;
    if (type === 'Number') return <Hash className={`w-3.5 h-3.5 shrink-0 ${colorCls}`} />;
    if (type === 'Category') return <Tag className={`w-3.5 h-3.5 shrink-0 ${colorCls}`} />;
    return <Calendar className={`w-3.5 h-3.5 shrink-0 ${colorCls}`} />;
  };

  const splitOptions = ['Nothing', 'Chain_NM', 'Rate_Typ_Grp_Cd', 'Channel_Cd', 'Res_Status_Cd'];

  const displayedRowsCompared = useMemo(() => {
    if (!hasAnyFilter) {
      return result.rowsUsed;
    }
    return Math.round(filteredRowCount * 0.708).toLocaleString();
  }, [result.rowsUsed, hasAnyFilter, filteredRowCount]);

  const strengthColor =
    result.strength === 'Strong'
      ? 'text-[#059669]'
      : result.strength === 'Moderate'
        ? 'text-[#2568B2]'
        : 'text-[#667085]';

  return (
    <div className="space-y-3">
      {/* Shared Top Filter Bar + Expandable More Filters Panel */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl px-4 py-2.5 shadow-[0_1px_2px_rgba(23,50,77,0.04)]">
        {/* Row 1: Primary Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-[12px]">
            <div className="flex items-center gap-1.5">
              <span className="text-[#687789]">Period</span>
              <select
                aria-label="Period"
                value={period}
                onChange={(e) => handlePeriodChange(e.target.value as 'all' | '12m' | 'h2_2025' | 'q1_2026')}
                className="h-7 border border-[#E2E8F0] rounded-md px-2 text-[12px] font-medium text-[#203247] bg-white focus:outline-none focus:border-[#2568B2]"
              >
                <option value="all">All dates</option>
                <option value="12m">Last 12 months</option>
                <option value="h2_2025">Jul–Dec 2025</option>
                <option value="q1_2026">Jan–Apr 2026</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <input
                type="date"
                aria-label="Start date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-7 border border-[#E2E8F0] rounded-md px-2 text-[12px] text-[#203247] bg-white focus:outline-none focus:border-[#2568B2]"
              />
              <span className="text-[#98A2B3]">to</span>
              <input
                type="date"
                aria-label="End date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-7 border border-[#E2E8F0] rounded-md px-2 text-[12px] text-[#203247] bg-white focus:outline-none focus:border-[#2568B2]"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[#687789]">Chain</span>
              <select
                aria-label="Chain"
                value={chainFilter}
                onChange={(e) => setChainFilter(e.target.value)}
                className="h-7 border border-[#E2E8F0] rounded-md px-2 text-[12px] font-medium text-[#203247] bg-white focus:outline-none focus:border-[#2568B2]"
              >
                <option value="All">All</option>
                <option value="Taj">Taj</option>
                <option value="SeleQtions">SeleQtions</option>
                <option value="Vivanta">Vivanta</option>
                <option value="Ginger">Ginger</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[#687789]">Status</span>
              <select
                aria-label="Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-7 border border-[#E2E8F0] rounded-md px-2 text-[12px] font-medium text-[#203247] bg-white focus:outline-none focus:border-[#2568B2]"
              >
                <option value="All">All</option>
                <option value="Reserved">Reserved</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Checked Out">Checked Out</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowMoreFilters((v) => !v)}
              aria-expanded={showMoreFilters}
              className="inline-flex h-7 items-center gap-1 text-[12px] font-medium text-[#2568B2] hover:text-[#1E5696] px-2 rounded-md hover:bg-[#EAF3FC] transition-colors"
            >
              <Filter className="w-3 h-3" />
              <span>{showMoreFilters ? 'Fewer filters' : 'More filters'}</span>
              {activeExtraFilterCount > 0 && (
                <span className="rounded-full bg-[#2568B2] px-1.5 py-0.2 text-[10px] font-semibold text-white">
                  {activeExtraFilterCount}
                </span>
              )}
              <ChevronDown
                className={`w-3 h-3 transition-transform ${showMoreFilters ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          <div className="text-[12px] text-[#687789] font-medium tabular-nums">
            <span className="text-[#203247] font-semibold">{filteredRowCount.toLocaleString()}</span> rows
          </div>
        </div>

        {/* Expanded Row 2 & Row 3: Additional Dataset Column Filters */}
        {showMoreFilters && (
          <div className="mt-2.5 pt-2.5 border-t border-[#E2E8F0] space-y-2.5 text-[12px]">
            {/* Row 2: Key Numerical & Categorical Column Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5">
                <span className="text-[#687789]">Total_Res_Rate</span>
                <select
                  aria-label="Filter by Total_Res_Rate"
                  value={rateFilter}
                  onChange={(e) => setRateFilter(e.target.value)}
                  className="h-7 border border-[#E2E8F0] rounded-md px-2 text-[12px] font-medium text-[#203247] bg-white focus:outline-none focus:border-[#2568B2]"
                >
                  {Object.keys(RATE_FILTER_SCALE).map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-1.5">
                <span className="text-[#687789]">Lead_Time_Days</span>
                <select
                  aria-label="Filter by Lead_Time_Days"
                  value={leadFilter}
                  onChange={(e) => setLeadFilter(e.target.value)}
                  className="h-7 border border-[#E2E8F0] rounded-md px-2 text-[12px] font-medium text-[#203247] bg-white focus:outline-none focus:border-[#2568B2]"
                >
                  {Object.keys(LEAD_FILTER_SCALE).map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-1.5">
                <span className="text-[#687789]">Nights_Qty</span>
                <select
                  aria-label="Filter by Nights_Qty"
                  value={nightsFilter}
                  onChange={(e) => setNightsFilter(e.target.value)}
                  className="h-7 border border-[#E2E8F0] rounded-md px-2 text-[12px] font-medium text-[#203247] bg-white focus:outline-none focus:border-[#2568B2]"
                >
                  {Object.keys(NIGHTS_FILTER_SCALE).map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-1.5">
                <span className="text-[#687789]">Room_Qty</span>
                <select
                  aria-label="Filter by Room_Qty"
                  value={roomFilter}
                  onChange={(e) => setRoomFilter(e.target.value)}
                  className="h-7 border border-[#E2E8F0] rounded-md px-2 text-[12px] font-medium text-[#203247] bg-white focus:outline-none focus:border-[#2568B2]"
                >
                  {Object.keys(ROOM_FILTER_SCALE).map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-1.5">
                <span className="text-[#687789]">Rate_Typ_Grp_Cd</span>
                <select
                  aria-label="Filter by Rate_Typ_Grp_Cd"
                  value={rateGrpFilter}
                  onChange={(e) => setRateGrpFilter(e.target.value)}
                  className="h-7 border border-[#E2E8F0] rounded-md px-2 text-[12px] font-medium text-[#203247] bg-white focus:outline-none focus:border-[#2568B2]"
                >
                  {Object.keys(RATE_GRP_FILTER_SCALE).map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-1.5">
                <span className="text-[#687789]">Channel_Cd</span>
                <select
                  aria-label="Filter by Channel_Cd"
                  value={channelFilter}
                  onChange={(e) => setChannelFilter(e.target.value)}
                  className="h-7 border border-[#E2E8F0] rounded-md px-2 text-[12px] font-medium text-[#203247] bg-white focus:outline-none focus:border-[#2568B2]"
                >
                  {Object.keys(CHANNEL_FILTER_SCALE).map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </label>
            </div>

            {/* Row 3: Dynamic Another Column + Reset */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-1.5">
                  <span className="text-[#687789]">Another column</span>
                  <select
                    aria-label="Another column"
                    value={anotherCol}
                    onChange={(e) => {
                      setAnotherCol(e.target.value);
                      setAnotherColVal('All');
                    }}
                    className="h-7 border border-[#E2E8F0] rounded-md px-2 text-[12px] font-medium text-[#203247] bg-white focus:outline-none focus:border-[#2568B2]"
                  >
                    <option value="">Select column…</option>
                    {remainingColumns.map((col) => (
                      <option key={col.name} value={col.name}>
                        {col.name}
                      </option>
                    ))}
                  </select>
                </label>

                {selectedAnotherColProfile && (
                  selectedAnotherColProfile.bins.length > 0 ? (
                    <select
                      aria-label={`Value for ${selectedAnotherColProfile.name}`}
                      value={anotherColVal}
                      onChange={(e) => setAnotherColVal(e.target.value)}
                      className="h-7 border border-[#E2E8F0] rounded-md px-2 text-[12px] font-medium text-[#203247] bg-[#F3F8FD] focus:outline-none focus:border-[#2568B2]"
                    >
                      <option value="All">All values</option>
                      {selectedAnotherColProfile.bins.map((b) => (
                        <option key={b.label} value={b.label}>
                          {b.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="text-[11px] text-[#687789] italic">
                      No discrete filter values available
                    </span>
                  )
                )}
              </div>

              {hasAnyFilter && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-[12px] font-medium text-[#2568B2] hover:underline"
                >
                  Reset all filters
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Main 3-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Sidebar: Column Selector */}
        <aside className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-xl shadow-[0_1px_2px_rgba(23,50,77,0.04)] overflow-hidden">
          <div className="p-2.5 border-b border-[#E5EAF0]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#98A2B3] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search columns"
                className="w-full pl-8 pr-2.5 py-1.5 text-[12px] border border-[#E5EAF0] rounded-md bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#2568B2] text-[#172B45] placeholder:text-[#98A2B3]"
              />
            </div>
          </div>

          <div className="max-h-[600px] overflow-y-auto p-2 space-y-3">
            {(['Numbers', 'Categories', 'Dates'] as const).map((group) => {
              const items = groupedFields[group];
              if (items.length === 0) return null;
              const groupKind: PreviewKind =
                group === 'Numbers' ? 'Number' : group === 'Categories' ? 'Category' : 'Date';
              const groupTheme = DATA_TYPE_THEME[groupKind];
              return (
                <div key={group}>
                  <p className="px-2 mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#667085]">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: groupTheme.accent }}
                      aria-hidden="true"
                    />
                    <span>{group}</span>
                  </p>
                  <div className="space-y-1">
                    {items.map((field) => {
                      const isCompare = xCol === field.name;
                      const isAgainst = yCol === field.name;
                      const isSelected = isCompare || isAgainst;
                      const isDragging = draggedField === field.name;
                      const theme = DATA_TYPE_THEME[field.type as PreviewKind];
                      return (
                        <button
                          key={field.name}
                          type="button"
                          draggable
                          onDragStart={(e) => {
                            setDraggedField(field.name);
                            e.dataTransfer.setData('text/plain', field.name);
                            e.dataTransfer.effectAllowed = 'copy';
                          }}
                          onDragEnd={() => {
                            setDraggedField(null);
                            setDragOverSlot(null);
                          }}
                          onClick={() => handleFieldClick(field.name)}
                          className={`w-full text-left px-2 py-1.5 rounded-lg border transition-colors flex items-center justify-between gap-1.5 cursor-grab active:cursor-grabbing ${
                            isDragging
                              ? 'opacity-60 border-dashed border-[#2568B2] bg-[#EFF6FF]'
                              : isSelected
                                ? `${theme.softBg} ${theme.border} text-[#172B45] shadow-[0_1px_2px_rgba(16,24,40,0.04)]`
                                : 'border-transparent hover:border-[#E5EAF0] hover:bg-[#F8FAFC] text-[#172B45]'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${theme.softBg}`}
                              aria-hidden="true"
                            >
                              {fieldIcon(field.type)}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block font-mono text-[11.5px] font-semibold text-[#203247] truncate">
                                {field.name}
                              </span>
                              <span className="block text-[10.5px] text-[#687789] truncate">
                                {FIELD_SHORT_META[field.name] ?? field.type}
                              </span>
                            </span>
                          </span>
                          <SidebarDistributionPreview
                            columnName={field.name}
                            kind={field.type as PreviewKind}
                            isSelected={isSelected}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Center Main Area */}
        <section className="lg:col-span-7 space-y-3">
          {/* Suggested comparisons strip */}
          {!hideSuggestions && allSuggestions.length > 0 ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-[#667085]">
                  Suggested comparisons
                </span>
                <button
                  type="button"
                  onClick={() => setHideSuggestions(true)}
                  className="text-[11px] font-medium text-[#667085] hover:text-[#172B45]"
                >
                  Hide all
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {allSuggestions.map((pair) => {
                  const isActive =
                    (xCol === pair.x && yCol === pair.y) ||
                    (xCol === pair.y && yCol === pair.x);
                  const key = `${pair.x}__${pair.y}`;
                  return (
                    <div
                      key={key}
                      className={`relative group rounded-lg border px-3 py-2 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white border-[#2568B2] shadow-[0_1px_2px_rgba(37,104,178,0.12)]'
                          : 'bg-white border-[#E5EAF0] hover:border-[#C7D4E5]'
                      }`}
                      onClick={() => {
                        setXCol(pair.x);
                        setYCol(pair.y);
                      }}
                    >
                      <button
                        type="button"
                        aria-label={`Dismiss ${pair.y} and ${pair.x}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setDismissedSuggestions((prev) => [...prev, key]);
                        }}
                        className="absolute top-1.5 right-1.5 text-[#98A2B3] hover:text-[#172B45] p-0.5 rounded"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      <p className="text-[12px] font-semibold text-[#172B45] pr-4 truncate">
                        {pair.y}
                      </p>
                      <p className="text-[11px] text-[#667085] truncate">
                        and {pair.x}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setHideSuggestions(false);
                  setDismissedSuggestions([]);
                }}
                className="text-[11px] font-medium text-[#2568B2] hover:underline"
              >
                Show suggested comparisons
              </button>
            </div>
          )}

          {/* Pair Selector Bar (supports drag-and-drop from sidebar) */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverSlot('x');
              }}
              onDragLeave={() => setDragOverSlot(null)}
              onDrop={(e) => {
                e.preventDefault();
                const dropped = e.dataTransfer.getData('text/plain');
                if (dropped && BIVARIATE_FIELDS.some((f) => f.name === dropped)) {
                  setXCol(dropped);
                  onShowToast(`Set Compare to ${dropped}`, 'info');
                }
                setDragOverSlot(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] transition-colors ${
                dragOverSlot === 'x'
                  ? 'border-dashed border-[#2568B2] bg-[#EFF6FF]'
                  : 'border-[#E5EAF0] bg-white'
              }`}
            >
              {fieldIcon(BIVARIATE_FIELDS.find((f) => f.name === xCol)?.type ?? 'Number')}
              <span className="text-[#667085]">Compare</span>
              <select
                aria-label="Compare column"
                value={xCol}
                onChange={(e) => setXCol(e.target.value)}
                className="font-semibold text-[#172B45] bg-transparent focus:outline-none cursor-pointer"
              >
                {BIVARIATE_FIELDS.map((f) => (
                  <option key={f.name} value={f.name}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleSwap}
              title="Swap Compare and Against"
              aria-label="Swap Compare and Against"
              className="p-1.5 rounded-lg border border-[#E5EAF0] bg-white text-[#667085] hover:text-[#2568B2] hover:border-[#2568B2] transition-colors"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
            </button>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverSlot('y');
              }}
              onDragLeave={() => setDragOverSlot(null)}
              onDrop={(e) => {
                e.preventDefault();
                const dropped = e.dataTransfer.getData('text/plain');
                if (dropped && BIVARIATE_FIELDS.some((f) => f.name === dropped)) {
                  setYCol(dropped);
                  onShowToast(`Set Against to ${dropped}`, 'info');
                }
                setDragOverSlot(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] transition-colors ${
                dragOverSlot === 'y'
                  ? 'border-dashed border-[#2568B2] bg-[#EFF6FF]'
                  : 'border-[#E5EAF0] bg-white'
              }`}
            >
              {fieldIcon(BIVARIATE_FIELDS.find((f) => f.name === yCol)?.type ?? 'Number')}
              <span className="text-[#667085]">Against</span>
              <select
                aria-label="Against column"
                value={yCol}
                onChange={(e) => setYCol(e.target.value)}
                className="font-semibold text-[#172B45] bg-transparent focus:outline-none cursor-pointer"
              >
                {BIVARIATE_FIELDS.map((f) => (
                  <option key={f.name} value={f.name}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="inline-flex items-center gap-1.5 bg-white border border-[#E5EAF0] rounded-lg px-2.5 py-1.5 text-[12px]">
              <span className="text-[#667085]">Split by</span>
              <select
                aria-label="Split by"
                value={splitBy}
                onChange={(e) => setSplitBy(e.target.value)}
                className="font-semibold text-[#172B45] bg-transparent focus:outline-none cursor-pointer"
              >
                {splitOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Result + Visualization Card */}
          <div className="bg-white border border-[#E2E8F0] border-t-2 border-t-[#2568B2] rounded-xl p-5 shadow-[0_1px_2px_rgba(23,50,77,0.04)] space-y-4">
            {/* Plain-English headline & sub-line */}
            <div>
              <p className="text-[14px] font-medium text-[#172B45] leading-snug">
                {result.finding}
              </p>
              <p className="text-[12px] text-[#667085] mt-1">
                {result.groupDiffSummary}
                {splitBy !== 'Nothing' && ` · Split by ${splitBy}`}
              </p>
            </div>

            {/* 4 Inline Stats */}
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 pt-1 pb-2 border-b border-[#E5EAF0]">
              <div>
                <p className="text-[11px] text-[#667085]">Link</p>
                <p className={`text-[13px] font-semibold ${strengthColor}`}>{result.strength}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#667085]">Strength</p>
                <p className="text-[13px] font-semibold text-[#172B45] tabular-nums">
                  {result.measureValue}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#667085]">Could it be chance?</p>
                <p className="text-[13px] font-semibold text-[#172B45]">
                  {result.pValueLabel}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#667085]">Rows compared</p>
                <p className="text-[13px] font-semibold text-[#172B45] tabular-nums">
                  {displayedRowsCompared}
                </p>
              </div>
            </div>

            {/* Chart Title */}
            <div>
              <h3 className="text-[13px] font-semibold text-[#172B45]">
                {yCol} against {xCol}
              </h3>
            </div>

            {/* Visualization 1: Number x Number (2D Binned Density Heatmap matching Screenshot 3) */}
            {result.pairType === 'Number × Number' && heatmap && (
              <div className="space-y-3">
                {/* Rows color legend bar */}
                <div className="flex flex-col items-start gap-1 pl-12">
                  <span className="text-[11px] font-semibold text-[#172B45]">Rows</span>
                  <div className="w-40 h-2.5 rounded-sm bg-gradient-to-r from-[#EFF6FF] via-[#60A5FA] to-[#2568B2] border border-[#E5EAF0]" />
                  <div className="w-40 flex items-center justify-between text-[10px] text-[#667085] tabular-nums">
                    <span>{Math.round(heatmap.maxCellRows * 0.2).toLocaleString()}</span>
                    <span>{heatmap.maxCellRows.toLocaleString()}</span>
                  </div>
                </div>

                {/* Heatmap grid */}
                <div className="relative pl-12 pr-2">
                  <div className="text-[11px] text-[#667085] mb-1.5">{yCol}</div>
                  <div className="flex gap-2">
                    {/* Y-axis ticks */}
                    <div className="flex flex-col justify-between text-[10px] text-[#667085] tabular-nums py-1 -ml-12 w-10 text-right">
                      {heatmap.yTicks.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>

                    {/* Grid cells (6 rows x 10 cols, rendered top-to-bottom) */}
                    <div className="flex-1 border-b border-l border-[#E5EAF0] bg-[#FAFCFF]">
                      <div className="grid grid-cols-10 gap-px bg-[#F1F5F9]">
                        {[5, 4, 3, 2, 1, 0].map((rIdx) =>
                          Array.from({ length: 10 }, (_, cIdx) => {
                            const cell = heatmap.cells.find(
                              (item) => item.yIdx === rIdx && item.xIdx === cIdx
                            );
                            const ratio = cell ? cell.rows / heatmap.maxCellRows : 0;
                            const bg =
                              ratio === 0
                                ? '#FFFFFF'
                                : ratio < 0.2
                                  ? '#EFF6FF'
                                  : ratio < 0.45
                                    ? '#BFDBFE'
                                    : ratio < 0.75
                                      ? '#60A5FA'
                                      : '#2568B2';
                            return (
                              <div
                                key={`${rIdx}-${cIdx}`}
                                onMouseEnter={() => cell && setHoveredCell(cell)}
                                onMouseLeave={() => setHoveredCell(null)}
                                className="h-9 transition-opacity hover:opacity-85 cursor-crosshair"
                                style={{ backgroundColor: bg }}
                                title={
                                  cell && cell.rows > 0
                                    ? `${xCol}: ${cell.xLabel} | ${yCol}: ${cell.yLabel} — ${cell.rows.toLocaleString()} rows`
                                    : '0 rows'
                                }
                              />
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>

                  {/* X-axis ticks */}
                  <div className="flex justify-between text-[10px] text-[#667085] tabular-nums pt-1.5">
                    {heatmap.xTicks.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  <div className="text-[11px] text-[#667085] mt-1">{xCol}</div>

                  {hoveredCell && hoveredCell.rows > 0 && (
                    <div className="mt-2 inline-flex items-center gap-2 text-[11px] bg-[#F8FAFC] border border-[#E5EAF0] rounded px-2.5 py-1 text-[#172B45]">
                      <span className="font-medium">{xCol}:</span> {hoveredCell.xLabel}
                      <span className="text-[#98A2B3]">·</span>
                      <span className="font-medium">{yCol}:</span> {hoveredCell.yLabel}
                      <span className="text-[#98A2B3]">·</span>
                      <span className="font-semibold text-[#2568B2]">
                        {hoveredCell.rows.toLocaleString()} rows
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Visualization 2: Category x Number (Box-and-Whisker Comparison) */}
            {result.pairType === 'Category × Number' && result.boxGroups && (
              <div className="space-y-3 pt-1">
                {result.boxGroups.map((g) => {
                  const maxScale = Math.max(...result.boxGroups!.map((b) => b.max));
                  const leftPct = (g.min / maxScale) * 100;
                  const widthPct = ((g.max - g.min) / maxScale) * 100;
                  const q1Pct = (g.q1 / maxScale) * 100;
                  const q3Width = ((g.q3 - g.q1) / maxScale) * 100;
                  const medPct = (g.median / maxScale) * 100;
                  return (
                    <div key={g.group} className="grid grid-cols-12 items-center gap-3 text-[12px]">
                      <div className="col-span-3 truncate font-medium text-[#172B45]">
                        {g.group}
                        <span className="block text-[10px] text-[#98A2B3] font-normal">
                          {g.count} rows
                        </span>
                      </div>
                      <div className="col-span-7 relative h-7 flex items-center">
                        <div className="w-full h-px bg-[#E5EAF0]" />
                        <div
                          className="absolute h-0.5 bg-[#667085]"
                          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                        />
                        <div
                          className="absolute h-4 bg-[#93C5FD]/60 border border-[#2568B2] rounded-sm"
                          style={{ left: `${q1Pct}%`, width: `${Math.max(2, q3Width)}%` }}
                        />
                        <div
                          className="absolute h-5 w-0.5 bg-[#172B45]"
                          style={{ left: `${medPct}%` }}
                        />
                      </div>
                      <div className="col-span-2 text-right font-semibold text-[#172B45] tabular-nums">
                        ₹{g.median.toLocaleString()}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Visualization 3: Category x Category (100% Stacked Bars) */}
            {result.pairType === 'Category × Category' && result.stackedGroups && (
              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-4 text-[11px] text-[#667085]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#2568B2]" />
                    {result.stackedGroups[0]?.primaryLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#4FC6DF]" />
                    {result.stackedGroups[0]?.secondaryLabel}
                  </span>
                </div>
                {result.stackedGroups.map((g) => (
                  <div key={g.group} className="space-y-1">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-medium text-[#172B45]">{g.group}</span>
                      <span className="text-[#667085] tabular-nums">
                        {g.primaryPct}% / {g.secondaryPct}%
                      </span>
                    </div>
                    <div className="w-full h-3 rounded-full overflow-hidden flex bg-[#F1F5F9]">
                      <div
                        className="bg-[#2568B2] h-full"
                        style={{ width: `${g.primaryPct}%` }}
                      />
                      <div
                        className="bg-[#4FC6DF] h-full"
                        style={{ width: `${g.secondaryPct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Visualization 4: Date x Number (Time-series line chart) */}
            {result.pairType === 'Date × Number' && result.timePoints && (
              <div className="pt-2">
                <div className="h-44 flex items-end gap-2 border-b border-l border-[#E5EAF0] px-3 pb-2">
                  {result.timePoints.map((pt) => {
                    const maxV = Math.max(...result.timePoints!.map((p) => p.value));
                    const minV = Math.min(...result.timePoints!.map((p) => p.value)) * 0.9;
                    const pct = ((pt.value - minV) / Math.max(1, maxV - minV)) * 100;
                    return (
                      <div key={pt.label} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                        <span className="text-[10px] text-[#667085] tabular-nums">
                          ₹{Math.round(pt.value / 1000)}K
                        </span>
                        <div
                          className="w-full max-w-[28px] bg-[#2568B2]/85 hover:bg-[#2568B2] rounded-t transition-colors"
                          style={{ height: `${Math.max(18, pct)}%` }}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between px-3 pt-1.5 text-[10px] text-[#667085]">
                  {result.timePoints.map((pt) => (
                    <span key={pt.label}>{pt.label}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right Sidebar: Adjust this analysis + Worth noting */}
        <aside className="lg:col-span-3 space-y-3">
          {/* Card 1: Adjust this analysis */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-[0_1px_2px_rgba(23,50,77,0.04)] space-y-3">
            <h3 className="text-[13px] font-semibold text-[#172B45]">
              Adjust this analysis
            </h3>
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-[#98A2B3] uppercase tracking-wider">
                Calculation
              </p>
              <p className="text-[12px] font-medium text-[#172B45]">
                Confidence level
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {(['90%', '95%', '99%'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setConfidenceLevel(lvl);
                      onShowToast(`Confidence level set to ${lvl}`, 'info');
                    }}
                    className={`py-1.5 rounded-md text-[12px] font-medium border transition-colors ${
                      confidenceLevel === lvl
                        ? 'bg-[#EFF6FF] border-[#2568B2] text-[#2568B2]'
                        : 'bg-white border-[#E5EAF0] text-[#667085] hover:text-[#172B45]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[#667085] leading-relaxed">
                How sure a difference must be before it counts as one.
              </p>
            </div>
          </div>

          {/* Card 2: Worth noting */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-[0_1px_2px_rgba(23,50,77,0.04)] space-y-3">
            <h3 className="text-[13px] font-semibold text-[#172B45]">
              Worth noting
            </h3>
            <p className="text-[12px] text-[#667085] leading-relaxed">
              Correlation measures association in these rows, not cause: a third column could move both{' '}
              <span className="text-[#172B45] font-medium">{xCol}</span> and{' '}
              <span className="text-[#172B45] font-medium">{yCol}</span>, or one could be calculated from the other.
            </p>

            <div className="space-y-1.5 pt-1 border-t border-[#E5EAF0]">
              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion((v) => (v === 'worked' ? null : 'worked'))}
                  className="w-full flex items-center gap-1.5 py-1 text-[12px] font-medium text-[#172B45] hover:text-[#2568B2]"
                >
                  <ChevronRight
                    className={`w-3.5 h-3.5 text-[#667085] transition-transform ${
                      openAccordion === 'worked' ? 'rotate-90' : ''
                    }`}
                  />
                  How this was worked out
                </button>
                {openAccordion === 'worked' && (
                  <p className="pl-5 pb-1 text-[11px] text-[#667085] leading-relaxed">
                    {result.method}: {result.methodTooltip}
                  </p>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion((v) => (v === 'math' ? null : 'math'))}
                  className="w-full flex items-center gap-1.5 py-1 text-[12px] font-medium text-[#172B45] hover:text-[#2568B2]"
                >
                  <Sigma className="w-3.5 h-3.5 text-[#667085]" />
                  See the math
                </button>
                {openAccordion === 'math' && (
                  <div className="pl-5 pb-1 text-[11px] text-[#667085] space-y-0.5">
                    <p>
                      {result.measureLabel} = <strong className="text-[#172B45]">{result.measureValue}</strong> ({confidenceLevel} CI)
                    </p>
                    <p>{result.notes}</p>
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion((v) => (v === 'mean' ? null : 'mean'))}
                  className="w-full flex items-center gap-1.5 py-1 text-[12px] font-medium text-[#172B45] hover:text-[#2568B2]"
                >
                  <ChevronRight
                    className={`w-3.5 h-3.5 text-[#667085] transition-transform ${
                      openAccordion === 'mean' ? 'rotate-90' : ''
                    }`}
                  />
                  What the numbers mean
                </button>
                {openAccordion === 'mean' && (
                  <p className="pl-5 pb-1 text-[11px] text-[#667085] leading-relaxed">
                    Strength ({result.measureValue}) indicates a {result.strength.toLowerCase()} relationship across {displayedRowsCompared} rows; chance likelihood is {result.pValueLabel.toLowerCase()}.
                  </p>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-[#E5EAF0]">
              <button
                type="button"
                onClick={() =>
                  onAskInChat?.(
                    `Explain the relationship between ${xCol} and ${yCol} (${result.measureLabel} = ${result.measureValue}) in the IHCL dataset.`
                  )
                }
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#2568B2] hover:text-[#1D5494]"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Ask in chat
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
