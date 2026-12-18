import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Filter,
  GitBranch,
  Info,
  Layers,
  Network,
  Plus,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  CLUSTERS_DATA,
  CORRELATION_MATRIX,
  CORRELATION_VARS,
  DRIVERS_BY_TARGET,
  PCA_COMPONENTS,
} from '../data/statisticalAnalysisData';

interface MultivariateTabProps {
  onOpenInBivariate: (xCol: string, yCol: string) => void;
  onShowToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

type MultiSubView = 'correlations' | 'drivers' | 'clusters' | 'dimensionality';

const VAR_TO_COL: Record<string, string> = {
  Rate: 'Total_Res_Rate',
  Nights: 'Nights_Qty',
  Lead: 'Lead_Time_Days',
  Room: 'Room_Qty',
  Channel: 'Channel_Cd',
  RateGrp: 'Rate_Typ_Grp_Cd',
};

export const MultivariateTab: React.FC<MultivariateTabProps> = ({
  onOpenInBivariate,
  onShowToast,
}) => {
  const [subView, setSubView] = useState<MultiSubView>('correlations');
  const [target, setTarget] = useState<'Is_Cancelled' | 'Total_Res_Rate'>('Is_Cancelled');
  const [period, setPeriod] = useState('Last 12 months');
  const [filterApplied, setFilterApplied] = useState(false);

  // Correlations state
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number }>({
    row: 5,
    col: 0,
  });
  const [splitCol, setSplitCol] = useState('');

  // Clusters state
  const [selectedClusterId, setSelectedClusterId] = useState(CLUSTERS_DATA[0].id);

  // PCA state
  const [selectedPc, setSelectedPc] = useState(PCA_COMPONENTS[0].pc);

  const cellValue = CORRELATION_MATRIX[selectedCell.row][selectedCell.col];
  const rowVar = CORRELATION_VARS[selectedCell.row];
  const colVar = CORRELATION_VARS[selectedCell.col];

  const driverData = DRIVERS_BY_TARGET[target];
  const activeCluster = useMemo(
    () => CLUSTERS_DATA.find((c) => c.id === selectedClusterId) ?? CLUSTERS_DATA[0],
    [selectedClusterId]
  );

  const getCellStyle = (val: number, isDiag: boolean) => {
    if (isDiag) return 'bg-[#F2F4F7] text-[#98A2B3]';
    if (val >= 0.6) return 'bg-[#2568B2] text-white';
    if (val >= 0.3) return 'bg-[#2568B2]/25 text-[#172B45]';
    if (val > 0) return 'bg-[#EBF3FB] text-[#172B45]';
    if (val <= -0.2) return 'bg-[#FEF3F2] text-[#B42318]';
    return 'bg-[#F9FAFB] text-[#667085]';
  };

  return (
    <div className="space-y-4">
      {/* A & B. Sub-navigation Segmented Control + Global Analysis Controls */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5EAF0] bg-white px-4 py-2.5">
        <div
          role="group"
          aria-label="Multivariate analysis modes"
          className="inline-flex flex-wrap rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-1 text-[12px]"
        >
          {[
            { id: 'correlations', label: 'Correlations', icon: Network },
            { id: 'drivers', label: 'Drivers of target', icon: TrendingUp },
            { id: 'clusters', label: 'Clusters', icon: Layers },
            { id: 'dimensionality', label: 'Dimensionality', icon: GitBranch },
          ].map((item) => {
            const Icon = item.icon;
            const active = subView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubView(item.id as MultiSubView)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition-colors ${
                  active
                    ? 'bg-white text-[#2568B2] shadow-sm'
                    : 'text-[#667085] hover:text-[#172B45]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-[12px]">
          <label className="inline-flex items-center gap-1.5">
            <span className="text-[#667085]">Target</span>
            <select
              value={target}
              onChange={(e) => setTarget(e.target.value as 'Is_Cancelled' | 'Total_Res_Rate')}
              className="rounded-md border border-[#E5EAF0] bg-[#F5F7FA] px-2.5 py-1 font-medium text-[#172B45]"
            >
              <option value="Is_Cancelled">Cancelled (yes/no)</option>
              <option value="Total_Res_Rate">Total_Res_Rate</option>
            </select>
          </label>

          <label className="inline-flex items-center gap-1.5">
            <span className="text-[#667085]">Period</span>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="rounded-md border border-[#E5EAF0] bg-[#F5F7FA] px-2.5 py-1 font-medium text-[#172B45]"
            >
              <option value="Last 12 months">Last 12 months</option>
              <option value="Jul 2025 – Dec 2025">Jul 2025 – Dec 2025</option>
              <option value="Jan 2026 – Apr 2026">Jan 2026 – Apr 2026</option>
            </select>
          </label>

          {filterApplied ? (
            <button
              type="button"
              onClick={() => setFilterApplied(false)}
              className="inline-flex items-center gap-1 rounded-full bg-[#EBF3FB] px-2.5 py-1 font-medium text-[#2568B2]"
            >
              <Filter className="h-3 w-3" aria-hidden="true" />
              <span>Taj Hotels</span>
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setFilterApplied(true)}
              className="inline-flex items-center gap-1 rounded-md border border-dashed border-[#D0D7E2] px-2.5 py-1 font-medium text-[#667085] hover:border-[#2568B2] hover:text-[#2568B2]"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              <span>Filter</span>
            </button>
          )}
        </div>
      </section>

      {/* C. CORRELATIONS VIEW */}
      {subView === 'correlations' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-stretch">
            {/* Left: Correlation Matrix Heatmap */}
            <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 xl:col-span-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-semibold text-[#172B45]">Correlation Matrix</h2>
                  <p className="text-[12px] text-[#667085]">
                    Click any cell to inspect the pair relationship ({period})
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-[#667085]">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded bg-[#FEF3F2] ring-1 ring-[#FECDCA]" />
                    Negative
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded bg-[#EBF3FB]" />
                    Weak +
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded bg-[#2568B2]" />
                    Strong +
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[460px] border-separate border-spacing-1 text-center text-[12px]">
                  <thead>
                    <tr>
                      <th className="p-1.5 text-left text-[11px] font-semibold text-[#98A2B3]" />
                      {CORRELATION_VARS.map((v) => (
                        <th key={v} className="p-1.5 text-[11px] font-semibold text-[#172B45]">
                          {v}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {CORRELATION_VARS.map((rVar, rIdx) => (
                      <tr key={rVar}>
                        <th className="p-1.5 text-left text-[11px] font-semibold text-[#172B45]">
                          {rVar}
                        </th>
                        {CORRELATION_MATRIX[rIdx].map((val, cIdx) => {
                          const isDiag = rIdx === cIdx;
                          const isSelected =
                            selectedCell.row === rIdx && selectedCell.col === cIdx;
                          return (
                            <td key={`${rIdx}-${cIdx}`} className="p-0">
                              <button
                                type="button"
                                disabled={isDiag}
                                onClick={() => setSelectedCell({ row: rIdx, col: cIdx })}
                                className={`w-full rounded-md py-2.5 font-semibold tabular-nums transition-all ${getCellStyle(
                                  val,
                                  isDiag
                                )} ${
                                  isSelected
                                    ? 'ring-2 ring-[#4FC6DF] ring-offset-1'
                                    : 'hover:opacity-90'
                                }`}
                              >
                                {val.toFixed(2)}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Right: Selected Relationship Visualization */}
            <section className="flex flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-5 xl:col-span-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[15px] font-semibold text-[#172B45]">
                    {rowVar} × {colVar} · {cellValue >= 0 ? `r / ε² = ${cellValue.toFixed(2)}` : `r = ${cellValue.toFixed(2)}`}
                  </h3>
                  <span className="rounded-md bg-[#EBF3FB] px-2 py-0.5 text-[11px] font-semibold text-[#2568B2]">
                    {Math.abs(cellValue) >= 0.5
                      ? 'Strong'
                      : Math.abs(cellValue) >= 0.2
                        ? 'Moderate'
                        : 'Weak'}
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-[#667085]">
                  {VAR_TO_COL[rowVar]} compared against {VAR_TO_COL[colVar]}
                  {splitCol ? ` (split by ${splitCol})` : ''}.
                </p>

                {/* Representative Relationship Bars */}
                <div className="mt-4 space-y-3 rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-4">
                  {[
                    { label: 'Top quartile / High tier', pct: Math.min(96, Math.round(Math.abs(cellValue) * 100) + 18) },
                    { label: 'Mid range', pct: Math.min(72, Math.round(Math.abs(cellValue) * 70) + 15) },
                    { label: 'Lower tier', pct: Math.max(18, Math.round(Math.abs(cellValue) * 40)) },
                  ].map((b) => (
                    <div key={b.label} className="space-y-1 text-[12px]">
                      <div className="flex justify-between">
                        <span className="font-medium text-[#172B45]">{b.label}</span>
                        <span className="font-semibold text-[#2568B2] tabular-nums">{b.pct}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-white">
                        <div
                          className="h-full rounded-full bg-[#2568B2]"
                          style={{ width: `${b.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5EAF0] pt-3 text-[12px]">
                <select
                  aria-label="Split by another column"
                  value={splitCol}
                  onChange={(e) => setSplitCol(e.target.value)}
                  className="rounded-md border border-[#E5EAF0] bg-[#F5F7FA] px-2.5 py-1 text-[12px] font-medium text-[#172B45]"
                >
                  <option value="">Split by another column...</option>
                  <option value="Chain_NM">Chain_NM</option>
                  <option value="Res_Status_Cd">Res_Status_Cd</option>
                </select>

                <button
                  type="button"
                  onClick={() =>
                    onOpenInBivariate(
                      VAR_TO_COL[rowVar] ?? 'Rate_Typ_Grp_Cd',
                      VAR_TO_COL[colVar] ?? 'Total_Res_Rate'
                    )
                  }
                  className="inline-flex items-center gap-1 font-medium text-[#2568B2] hover:underline"
                >
                  <span>Open as pair card</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </section>
          </div>

          {/* 3 Compact Key Findings Cards */}
          <section aria-label="Multivariate key findings" className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                badge: 'KEY FINDING',
                title: 'Rate group and nights stayed drive total rate.',
                body: 'Rate_Typ_Grp_Cd (0.78) and Nights_Qty (0.68) show the strongest positive links with Total_Res_Rate.',
              },
              {
                badge: 'OVERLAPPING COLUMNS',
                title: 'Rate_Typ_Grp_Cd and Sec_Src_Cd overlap.',
                body: 'Both encode booking source structure; avoid including both together in regression models.',
              },
              {
                badge: 'HOLDS WITHIN GROUPS?',
                title: 'INT/BAR rate premium holds across all 4 chains.',
                body: 'Taj Hotels, Vivanta, SeleQtions, and Ginger all show higher median rates for INT vs PRO.',
              },
            ].map((card) => (
              <div key={card.badge} className="rounded-xl border border-[#E5EAF0] bg-white p-4">
                <span className="inline-block rounded bg-[#EBF3FB] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#2568B2]">
                  {card.badge}
                </span>
                <h3 className="mt-2 text-[14px] font-semibold text-[#172B45]">{card.title}</h3>
                <p className="mt-1 text-[12px] leading-relaxed text-[#667085]">{card.body}</p>
              </div>
            ))}
          </section>
        </div>
      )}

      {/* D. DRIVERS OF TARGET VIEW */}
      {subView === 'drivers' && (
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5EAF0] pb-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[#172B45]">
                Drivers of {target === 'Is_Cancelled' ? 'Cancellation (Is_Cancelled)' : 'Total Reservation Rate'}
              </h2>
              <p className="mt-0.5 text-[12px] text-[#667085]">{driverData.modelSummary}</p>
            </div>
            <div className="flex items-center gap-2 text-[12px]">
              <span className="rounded-md bg-[#EBF3FB] px-2.5 py-1 font-semibold text-[#2568B2]">
                {driverData.metricLabel}
              </span>
              <span className="rounded-md bg-[#F5F7FA] px-2.5 py-1 text-[#667085]">
                Sample: {driverData.sampleSize}
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-3.5">
            {driverData.drivers.map((d) => (
              <div key={d.variable} className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-[#172B45]">{d.variable}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        d.direction === 'positive'
                          ? 'bg-[#EBF3FB] text-[#2568B2]'
                          : d.direction === 'negative'
                            ? 'bg-[#FEF3F2] text-[#B42318]'
                            : 'bg-[#F2F4F7] text-[#475467]'
                      }`}
                    >
                      {d.direction === 'positive'
                        ? 'Positive association'
                        : d.direction === 'negative'
                          ? 'Negative association'
                          : 'Group effect'}
                    </span>
                  </div>
                  <span className="font-bold text-[#172B45] tabular-nums">{d.importancePct}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F2F4F7]">
                  <div
                    className="h-full rounded-full bg-[#2568B2]"
                    style={{ width: `${d.importancePct}%` }}
                  />
                </div>
                <p className="text-[12px] text-[#667085]">{d.note}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-start gap-2 rounded-lg border border-[#BCEAF4] bg-[#EBF9FC] p-3 text-[12px] text-[#0E7490]">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              <strong>Association, not causation:</strong> Relative importance measures predictive
              association in historical records and does not prove a direct causal effect.
            </span>
          </div>
        </section>
      )}

      {/* E. CLUSTERS VIEW */}
      {subView === 'clusters' && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 xl:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-[16px] font-semibold text-[#172B45]">
                  Booking Segments (3 Clusters)
                </h2>
                <p className="text-[12px] text-[#667085]">
                  471,720 reservations grouped by stay length, lead time, and rate profile
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {CLUSTERS_DATA.map((c) => {
                const isSelected = c.id === activeCluster.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedClusterId(c.id)}
                    className={`block w-full rounded-xl border p-4 text-left transition-colors ${
                      isSelected
                        ? 'border-[#2568B2] bg-[#EBF3FB]/50'
                        : 'border-[#E5EAF0] bg-white hover:bg-[#F5F7FA]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-[14px] font-semibold text-[#172B45]">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: c.color }}
                        />
                        {c.name}
                      </span>
                      <span className="text-[13px] font-bold text-[#2568B2] tabular-nums">
                        {c.sharePct}% ({c.count})
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F2F4F7]">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${c.sharePct}%`, backgroundColor: c.color }}
                      />
                    </div>
                    <p className="mt-2 text-[12px] text-[#667085]">{c.summary}</p>
                  </button>
                );
              })}
            </div>
          </section>

          <aside className="rounded-xl border border-[#E5EAF0] bg-white p-5 xl:col-span-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#4FC6DF]" aria-hidden="true" />
              <h3 className="text-[15px] font-semibold text-[#172B45]">Cluster Characteristics</h3>
            </div>
            <div className="mt-3 text-[14px] font-semibold text-[#2568B2]">
              {activeCluster.name}
            </div>
            <p className="mt-1 text-[13px] text-[#667085]">{activeCluster.summary}</p>

            <dl className="mt-4 divide-y divide-[#F2F4F7] rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-4 text-[13px]">
              <div className="flex justify-between py-2.5">
                <dt className="text-[#667085]">Records assigned</dt>
                <dd className="font-semibold text-[#172B45] tabular-nums">{activeCluster.count}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#667085]">Average rate</dt>
                <dd className="font-semibold text-[#172B45] tabular-nums">{activeCluster.avgRate}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#667085]">Average stay</dt>
                <dd className="font-semibold text-[#172B45]">{activeCluster.avgNights}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#667085]">Cancellation rate</dt>
                <dd className="font-semibold text-[#172B45] tabular-nums">{activeCluster.cancelRate}</dd>
              </div>
            </dl>
          </aside>
        </div>
      )}

      {/* F. DIMENSIONALITY VIEW (PCA) */}
      {subView === 'dimensionality' && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 xl:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[16px] font-semibold text-[#172B45]">
                  PCA Explained Variance (Prototype)
                </h2>
                <p className="text-[12px] text-[#667085]">
                  Top 2 components retain 68% of standardized numerical variance
                </p>
              </div>
              <span className="rounded-md bg-[#EBF3FB] px-2.5 py-1 text-[12px] font-semibold text-[#2568B2]">
                PC1 + PC2: 68%
              </span>
            </div>

            <div className="space-y-3">
              {PCA_COMPONENTS.map((comp) => {
                const isSel = selectedPc === comp.pc;
                return (
                  <button
                    key={comp.pc}
                    type="button"
                    onClick={() => setSelectedPc(comp.pc)}
                    className={`block w-full rounded-lg border p-3 text-left transition-colors ${
                      isSel
                        ? 'border-[#2568B2] bg-[#EBF3FB]/50'
                        : 'border-[#E5EAF0] bg-white hover:bg-[#F5F7FA]'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between text-[13px]">
                      <span className="font-semibold text-[#172B45]">{comp.pc}</span>
                      <span className="font-bold text-[#2568B2] tabular-nums">
                        {comp.variancePct}% variance
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#F2F4F7]">
                      <div
                        className="h-full rounded-full bg-[#2568B2]"
                        style={{ width: `${comp.variancePct}%` }}
                      />
                    </div>
                    <div className="mt-1.5 text-[11px] text-[#667085]">
                      Loadings: {comp.topLoadings}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="flex flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-5 xl:col-span-5">
            <div>
              <h3 className="text-[15px] font-semibold text-[#172B45]">
                2D Projection (PC1 × PC2)
              </h3>
              <p className="mt-0.5 text-[12px] text-[#667085]">
                Prototype projection showing stay-value (PC1) vs booking-lead risk (PC2)
              </p>

              <div className="mt-4 rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] p-3">
                <svg viewBox="0 0 320 200" className="h-[190px] w-full" role="img" aria-label="2D PCA projection">
                  <line x1="20" y1="100" x2="300" y2="100" stroke="#CBD5E1" strokeDasharray="3 3" />
                  <line x1="160" y1="15" x2="160" y2="185" stroke="#CBD5E1" strokeDasharray="3 3" />
                  {[
                    { x: 95, y: 120, c: '#2568B2' },
                    { x: 110, y: 135, c: '#2568B2' },
                    { x: 125, y: 115, c: '#2568B2' },
                    { x: 205, y: 65, c: '#4FC6DF' },
                    { x: 220, y: 80, c: '#4FC6DF' },
                    { x: 190, y: 55, c: '#4FC6DF' },
                    { x: 245, y: 130, c: '#0E7490' },
                    { x: 260, y: 145, c: '#0E7490' },
                  ].map((pt, i) => (
                    <circle key={i} cx={pt.x} cy={pt.y} r="6" fill={pt.c} fillOpacity="0.82" />
                  ))}
                  <text x="270" y="94" className="fill-[#667085] text-[10px]">PC1 (42%)</text>
                  <text x="165" y="25" className="fill-[#667085] text-[10px]">PC2 (26%)</text>
                </svg>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onShowToast(
                  'Prototype preview: full PCA computation requires backend Python execution.',
                  'info'
                )
              }
              className="mt-4 w-full rounded-lg border border-[#E5EAF0] px-3 py-2 text-[12px] font-medium text-[#172B45] hover:bg-[#F5F7FA]"
            >
              Export loadings summary
            </button>
          </section>
        </div>
      )}
    </div>
  );
};
