import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  GripVertical,
  Play,
} from 'lucide-react';
import {
  BIVARIATE_FIELDS,
  getBivariateAnalysis,
  SUGGESTED_PAIRS,
  type BivariateField,
} from '../data/statisticalAnalysisData';
import { Tooltip } from '../components/ui/Tooltip';
import { ModalDialog } from '../components/ui/ModalDialog';

interface BivariateTabProps {
  initialPair?: { x: string; y: string } | null;
  onClearInitialPair?: () => void;
  onShowToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

const FIELD_TYPE_BADGE: Record<BivariateField['type'], string> = {
  Number: 'bg-[#ECFDF3] text-[#027A48] border-[#ABEFC6]',
  Category: 'bg-[#EBF3FB] text-[#2568B2] border-[#CFE1F6]',
  Date: 'bg-[#EBF9FC] text-[#0E7490] border-[#BCEAF4]',
};

export const BivariateTab: React.FC<BivariateTabProps> = ({
  initialPair,
  onClearInitialPair,
  onShowToast,
}) => {
  const [xCol, setXCol] = useState(initialPair?.x ?? 'Rate_Typ_Grp_Cd');
  const [yCol, setYCol] = useState(initialPair?.y ?? 'Total_Res_Rate');
  const [splitBy, setSplitBy] = useState<string>('');
  const [filterPeriod, setFilterPeriod] = useState('Last 12 months');
  const [activeTargetSlot, setActiveTargetSlot] = useState<'x' | 'y'>('x');

  // Adjust panel state
  const [compareBy, setCompareBy] = useState('Auto');
  const [showGroupDiff, setShowGroupDiff] = useState(true);
  const [minGap, setMinGap] = useState('500');
  const [minGroupSize, setMinGroupSize] = useState('30');
  const [confidence, setConfidence] = useState('95%');
  const [evidenceOpen, setEvidenceOpen] = useState(false);

  useEffect(() => {
    if (initialPair) {
      setXCol(initialPair.x);
      setYCol(initialPair.y);
      onClearInitialPair?.();
    }
  }, [initialPair, onClearInitialPair]);

  const analysis = useMemo(() => getBivariateAnalysis(xCol, yCol), [xCol, yCol]);

  const handleSwap = () => {
    setXCol(yCol);
    setYCol(xCol);
  };

  const handleDropOnSlot = (slot: 'x' | 'y', e: React.DragEvent) => {
    e.preventDefault();
    const fieldName = e.dataTransfer.getData('text/plain');
    if (!fieldName) return;
    if (slot === 'x') setXCol(fieldName);
    else setYCol(fieldName);
  };

  const maxBox = useMemo(() => {
    if (!analysis.boxGroups) return 100000;
    return Math.max(...analysis.boxGroups.map((g) => g.max), 1);
  }, [analysis.boxGroups]);

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start">
      {/* LEFT SIDEBAR: Field Selector (2 cols) */}
      <aside
        aria-label="Bivariate field selector"
        className="rounded-xl border border-[#E5EAF0] bg-white p-3.5 xl:col-span-2"
      >
        <div className="mb-3">
          <h2 className="text-[13px] font-semibold text-[#172B45]">Fields</h2>
          <p className="text-[11px] text-[#667085]">Drag onto a slot or click to assign</p>
        </div>

        <div className="mb-2.5 flex gap-1 rounded-lg bg-[#F5F7FA] p-1 text-[11px]">
          <button
            type="button"
            onClick={() => setActiveTargetSlot('x')}
            className={`flex-1 rounded px-2 py-1 font-medium ${
              activeTargetSlot === 'x' ? 'bg-white text-[#2568B2] shadow-sm' : 'text-[#667085]'
            }`}
          >
            Set Compare
          </button>
          <button
            type="button"
            onClick={() => setActiveTargetSlot('y')}
            className={`flex-1 rounded px-2 py-1 font-medium ${
              activeTargetSlot === 'y' ? 'bg-white text-[#2568B2] shadow-sm' : 'text-[#667085]'
            }`}
          >
            Set Against
          </button>
        </div>

        {(['Number', 'Category', 'Date'] as const).map((groupType) => {
          const groupFields = BIVARIATE_FIELDS.filter((f) => f.type === groupType);
          return (
            <div key={groupType} className="mb-3 last:mb-0">
              <div className="mb-1 px-1 text-[10px] font-semibold uppercase tracking-wider text-[#98A2B3]">
                {groupType === 'Number' ? 'Numbers' : groupType === 'Category' ? 'Categories' : 'Dates'}
              </div>
              <div className="space-y-1">
                {groupFields.map((field) => {
                  const isUsed = field.name === xCol || field.name === yCol;
                  return (
                    <button
                      key={field.name}
                      type="button"
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', field.name)}
                      onClick={() => {
                        if (activeTargetSlot === 'x') setXCol(field.name);
                        else setYCol(field.name);
                      }}
                      className={`flex w-full items-center justify-between gap-1.5 rounded-lg border px-2 py-1.5 text-left text-[12px] transition-colors ${
                        isUsed
                          ? 'border-[#2568B2]/40 bg-[#EBF3FB]/60 text-[#2568B2]'
                          : 'border-[#E5EAF0] bg-white text-[#172B45] hover:bg-[#F5F7FA]'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        <GripVertical className="h-3 w-3 shrink-0 text-[#98A2B3]" aria-hidden="true" />
                        <span className="truncate font-mono text-[11px] font-medium">
                          {field.name}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 rounded border px-1 py-0.5 text-[9px] font-semibold leading-none ${FIELD_TYPE_BADGE[field.type]}`}
                      >
                        {field.type[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </aside>

      {/* CENTER: Comparison Toolbar + Results + Visualization (7 cols) */}
      <div className="min-w-0 space-y-4 xl:col-span-7">
        {/* C. Comparison Toolbar */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-4">
          <div className="flex flex-wrap items-end gap-2.5">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDropOnSlot('x', e)}
              className="min-w-[155px] flex-1"
            >
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#667085]">
                Compare
                <select
                  value={xCol}
                  onChange={(e) => setXCol(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-2.5 py-1.5 font-mono text-[12px] font-semibold text-[#172B45]"
                >
                  {BIVARIATE_FIELDS.map((f) => (
                    <option key={f.name} value={f.name}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <button
              type="button"
              onClick={handleSwap}
              title="Swap variables"
              aria-label="Swap Compare and Against variables"
              className="mb-0.5 rounded-lg border border-[#E5EAF0] bg-white p-2 text-[#667085] hover:bg-[#F5F7FA] hover:text-[#2568B2]"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDropOnSlot('y', e)}
              className="min-w-[155px] flex-1"
            >
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#667085]">
                Against
                <select
                  value={yCol}
                  onChange={(e) => setYCol(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-2.5 py-1.5 font-mono text-[12px] font-semibold text-[#172B45]"
                >
                  {BIVARIATE_FIELDS.map((f) => (
                    <option key={f.name} value={f.name}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="min-w-[120px]">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#667085]">
                Split by
              </span>
              <select
                value={splitBy}
                onChange={(e) => setSplitBy(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-2.5 py-1.5 text-[12px] font-medium text-[#172B45]"
              >
                <option value="">+ Add a field</option>
                <option value="Chain_NM">Chain_NM</option>
                <option value="Channel_Cd">Channel_Cd</option>
              </select>
            </label>

            <label className="min-w-[125px]">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#667085]">
                Filter
              </span>
              <select
                value={filterPeriod}
                onChange={(e) => setFilterPeriod(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-2.5 py-1.5 text-[12px] font-medium text-[#172B45]"
              >
                <option value="Last 12 months">Last 12 months</option>
                <option value="Jul 2025 – Dec 2025">Jul 2025 – Dec 2025</option>
                <option value="Jan 2026 – Apr 2026">Jan 2026 – Apr 2026</option>
              </select>
            </label>

            <button
              type="button"
              onClick={() => onShowToast(`Analyzed ${xCol} × ${yCol} (${filterPeriod}).`, 'success')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2568B2] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#1E5696]"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Analyse pair</span>
            </button>
          </div>

          {/* Suggested Comparisons */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#F2F4F7] pt-3">
            <span className="text-[11px] font-medium text-[#667085]">Suggested:</span>
            {SUGGESTED_PAIRS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setXCol(p.x);
                  setYCol(p.y);
                }}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                  xCol === p.x && yCol === p.y
                    ? 'border-[#2568B2] bg-[#EBF3FB] text-[#2568B2]'
                    : 'border-[#E5EAF0] bg-[#F5F7FA] text-[#172B45] hover:border-[#2568B2]/40'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </section>

        {/* D. Analysis Result Card */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#EBF3FB] px-2.5 py-0.5 text-[11px] font-semibold text-[#2568B2]">
                {analysis.pairType}
              </span>
              <span className="inline-flex items-center gap-1 text-[12px] text-[#667085]">
                Method: <strong className="text-[#172B45]">{analysis.method}</strong>
                <Tooltip text={analysis.methodTooltip} label="Explain statistical method" />
              </span>
            </div>
            {splitBy && (
              <span className="rounded bg-[#EBF9FC] px-2 py-0.5 text-[11px] font-medium text-[#0E7490]">
                Split by {splitBy}
              </span>
            )}
          </div>

          <p className="mt-2.5 text-[15px] font-semibold leading-snug text-[#172B45]">
            {analysis.finding}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-3 py-2">
              <div className="text-[11px] text-[#667085]">Strength</div>
              <div className="mt-0.5 text-[15px] font-bold text-[#2568B2]">{analysis.strength}</div>
            </div>
            <div className="rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-3 py-2">
              <div className="text-[11px] text-[#667085]">{analysis.measureLabel}</div>
              <div className="mt-0.5 text-[15px] font-bold text-[#172B45] tabular-nums">
                {analysis.measureValue}
              </div>
            </div>
            <div className="rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-3 py-2">
              <div className="text-[11px] text-[#667085]">Could it be chance?</div>
              <div className="mt-0.5 text-[14px] font-semibold text-[#027A48]">
                {analysis.pValueLabel}
              </div>
            </div>
            <div className="rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-3 py-2">
              <div className="text-[11px] text-[#667085]">Rows used</div>
              <div className="mt-0.5 text-[15px] font-bold text-[#172B45] tabular-nums">
                {analysis.rowsUsed}
              </div>
            </div>
          </div>
        </section>

        {/* E. Adaptive Main Visualization */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-5">
          <h3 className="mb-3 text-[15px] font-semibold text-[#172B45]">
            {xCol} × {yCol} Distribution
          </h3>

          {/* Category × Number -> Box Plot */}
          {analysis.boxGroups && (
            <div className="space-y-3">
              {analysis.boxGroups.map((g) => (
                <div key={g.group} className="space-y-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-semibold text-[#172B45]">
                      {g.group}{' '}
                      <span className="font-normal text-[#98A2B3]">({g.count} rows)</span>
                    </span>
                    <span className="font-medium text-[#2568B2] tabular-nums">
                      Median: ₹{g.median.toLocaleString()}
                    </span>
                  </div>
                  <div className="relative flex h-7 items-center rounded-md bg-[#F5F7FA] px-3">
                    <div className="relative h-0.5 w-full bg-[#CBD5E1]">
                      <div
                        className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-[#667085]"
                        style={{
                          left: `${(g.min / maxBox) * 100}%`,
                          width: `${((g.max - g.min) / maxBox) * 100}%`,
                        }}
                      />
                      <div
                        className="absolute top-1/2 h-4 -translate-y-1/2 rounded border border-[#2568B2] bg-[#EBF3FB]"
                        style={{
                          left: `${(g.q1 / maxBox) * 100}%`,
                          width: `${Math.max(6, ((g.q3 - g.q1) / maxBox) * 100)}%`,
                        }}
                      />
                      <div
                        className="absolute top-1/2 h-5 w-0.5 -translate-y-1/2 bg-[#2568B2]"
                        style={{ left: `${(g.median / maxBox) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Number × Number -> Scatter Plot */}
          {analysis.scatterPoints && (
            <div className="rounded-lg border border-[#E5EAF0] bg-[#F5F7FA]/50 p-3">
              <svg viewBox="0 0 500 180" className="h-[180px] w-full" role="img" aria-label="Scatter plot">
                <line x1="40" y1="150" x2="480" y2="150" stroke="#CBD5E1" />
                <line x1="40" y1="15" x2="40" y2="150" stroke="#CBD5E1" />
                {analysis.scatterPoints.map((pt, idx) => {
                  const maxX = Math.max(...analysis.scatterPoints!.map((p) => p.x), 1);
                  const maxY = Math.max(...analysis.scatterPoints!.map((p) => p.y), 1);
                  const cx = 50 + (pt.x / maxX) * 410;
                  const cy = 140 - (pt.y / maxY) * 115;
                  return (
                    <circle
                      key={idx}
                      cx={cx}
                      cy={cy}
                      r="5"
                      fill="#2568B2"
                      fillOpacity="0.8"
                    />
                  );
                })}
              </svg>
            </div>
          )}

          {/* Category × Category -> Stacked Bar Comparison */}
          {analysis.stackedGroups && (
            <div className="space-y-3">
              {analysis.stackedGroups.map((sg) => (
                <div key={sg.group} className="space-y-1 text-[12px]">
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#172B45]">{sg.group}</span>
                    <span className="text-[#667085] tabular-nums">
                      {sg.primaryLabel}: {sg.primaryPct}% · {sg.secondaryLabel}: {sg.secondaryPct}%
                    </span>
                  </div>
                  <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#F2F4F7]">
                    <div className="bg-[#2568B2]" style={{ width: `${sg.primaryPct}%` }} />
                    <div className="bg-[#F79009]" style={{ width: `${sg.secondaryPct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Date × Number -> Time-based Comparison */}
          {analysis.timePoints && (
            <div className="space-y-2">
              {analysis.timePoints.map((tp) => {
                const maxVal = Math.max(...analysis.timePoints!.map((t) => t.value), 1);
                return (
                  <div key={tp.label} className="flex items-center gap-3 text-[12px]">
                    <span className="w-16 text-[#667085]">{tp.label}</span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#F2F4F7]">
                      <div
                        className="h-full rounded-full bg-[#4FC6DF]"
                        style={{ width: `${(tp.value / maxVal) * 100}%` }}
                      />
                    </div>
                    <span className="w-16 text-right font-semibold text-[#172B45] tabular-nums">
                      ₹{tp.value.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* G. Supporting Insights & Actions */}
          {showGroupDiff && (
            <div className="mt-4 rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-3.5 text-[12px]">
              <div className="font-semibold text-[#172B45]">Which groups differ from which?</div>
              <p className="mt-0.5 text-[#667085]">{analysis.groupDiffSummary}</p>
              <p className="mt-1 text-[11px] text-[#98A2B3]">{analysis.notes}</p>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5EAF0] pt-3 text-[12px]">
            <span className="text-[#98A2B3]">
              Settings: {compareBy} · Confidence {confidence} · Min group {minGroupSize}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setEvidenceOpen(true)}
                className="rounded-lg border border-[#E5EAF0] px-3 py-1 font-medium text-[#172B45] hover:bg-[#F5F7FA]"
              >
                View evidence
              </button>
              <button
                type="button"
                onClick={() =>
                  onShowToast(`Sent ${xCol} × ${yCol} finding to Root Cause Analysis.`, 'info')
                }
                className="rounded-lg border border-[#E5EAF0] px-3 py-1 font-medium text-[#172B45] hover:bg-[#F5F7FA]"
              >
                Send to RCA
              </button>
              <button
                type="button"
                onClick={() =>
                  onShowToast(`Hypothesis test queued for ${xCol} × ${yCol} (${confidence}).`, 'info')
                }
                className="inline-flex items-center gap-1 rounded-lg bg-[#EBF3FB] px-3 py-1 font-medium text-[#2568B2] hover:bg-[#2568B2] hover:text-white"
              >
                <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Test a hypothesis</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* RIGHT SIDEBAR: How this was worked out + Adjust (3 cols) */}
      <aside
        aria-label="Methodology and configuration"
        className="space-y-4 rounded-xl border border-[#E5EAF0] bg-white p-4 xl:col-span-3"
      >
        <div>
          <h2 className="text-[14px] font-semibold text-[#172B45]">How this was worked out</h2>
          <ol className="mt-3 space-y-2.5 text-[12px]">
            {[
              { title: 'Read the pair', detail: analysis.pairType },
              { title: 'Picked the method', detail: analysis.method },
              { title: 'Checked the data fits', detail: 'Blanks dropped, groups large enough' },
              { title: 'Ran it on all rows', detail: `${analysis.rowsUsed} rows · 2.4s` },
            ].map((s) => (
              <li key={s.title} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#12B76A]" aria-hidden="true" />
                <div>
                  <div className="font-medium text-[#172B45]">{s.title}</div>
                  <div className="text-[11px] text-[#667085]">{s.detail}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="border-t border-[#E5EAF0] pt-4">
          <h3 className="text-[13px] font-semibold text-[#172B45]">Adjust</h3>
          <div className="mt-2.5 space-y-2.5 text-[12px]">
            <label className="flex items-center justify-between gap-2">
              <span className="text-[#667085]">Compare by</span>
              <select
                value={compareBy}
                onChange={(e) => setCompareBy(e.target.value)}
                className="rounded border border-[#E5EAF0] bg-[#F5F7FA] px-2 py-1 text-[12px] font-medium text-[#172B45]"
              >
                <option value="Auto">Auto</option>
                <option value="Median">Median</option>
                <option value="Mean">Mean</option>
              </select>
            </label>

            <label className="flex items-center justify-between gap-2">
              <span className="text-[#667085]">Show which groups differ</span>
              <input
                type="checkbox"
                checked={showGroupDiff}
                onChange={(e) => setShowGroupDiff(e.target.checked)}
              />
            </label>

            <label className="flex items-center justify-between gap-2">
              <span className="text-[#667085]">Smallest gap that matters</span>
              <input
                type="number"
                value={minGap}
                onChange={(e) => setMinGap(e.target.value)}
                className="w-20 rounded border border-[#E5EAF0] bg-[#F5F7FA] px-2 py-1 text-right text-[12px] text-[#172B45]"
              />
            </label>

            <label className="flex items-center justify-between gap-2">
              <span className="text-[#667085]">Smallest group kept</span>
              <input
                type="number"
                value={minGroupSize}
                onChange={(e) => setMinGroupSize(e.target.value)}
                className="w-20 rounded border border-[#E5EAF0] bg-[#F5F7FA] px-2 py-1 text-right text-[12px] text-[#172B45]"
              />
            </label>

            <label className="flex items-center justify-between gap-2">
              <span className="text-[#667085]">Confidence</span>
              <select
                value={confidence}
                onChange={(e) => setConfidence(e.target.value)}
                className="rounded border border-[#E5EAF0] bg-[#F5F7FA] px-2 py-1 text-[12px] font-medium text-[#172B45]"
              >
                <option value="90%">90%</option>
                <option value="95%">95%</option>
                <option value="99%">99%</option>
              </select>
            </label>
          </div>
        </div>

        <div className="border-t border-[#E5EAF0] pt-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#98A2B3]">
            Next pair to look at
          </div>
          <button
            type="button"
            onClick={() => {
              setXCol(analysis.nextPair.x);
              setYCol(analysis.nextPair.y);
            }}
            className="mt-1.5 flex w-full items-center justify-between rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-3 py-2 text-left text-[12px] font-medium text-[#2568B2] hover:border-[#2568B2]"
          >
            <span className="truncate">{analysis.nextPair.label}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </aside>

      {/* Evidence Modal */}
      <ModalDialog
        open={evidenceOpen}
        onClose={() => setEvidenceOpen(false)}
        title={`Evidence: ${xCol} × ${yCol}`}
        description={analysis.method}
      >
        <div className="space-y-3 text-[13px] text-[#172B45]">
          <p>{analysis.finding}</p>
          <p className="text-[#667085]">{analysis.groupDiffSummary}</p>
          <div className="rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-3 text-[12px] text-[#667085]">
            {analysis.measureLabel}: <strong className="text-[#172B45]">{analysis.measureValue}</strong> ·
            Rows analyzed: <strong className="text-[#172B45]">{analysis.rowsUsed}</strong> · Confidence:{' '}
            <strong className="text-[#172B45]">{confidence}</strong>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
};
