import React, { useMemo, useState } from 'react';
import { DATASET_COLUMNS } from '../../data/hotelWorkspaceData';
import type { SemanticType } from '../../types/workspace';

interface VariableCompositionChartProps {
  onSelectType?: (type: SemanticType) => void;
}

const TYPE_COLORS: Record<SemanticType, string> = {
  Category: '#2568B2',
  Quantity: '#4FC6DF',
  Date: '#0E7490',
  ID: '#667085',
  Other: '#98A2B3',
};

const TYPE_LABELS: Record<SemanticType, string> = {
  Category: 'Categorical',
  Quantity: 'Numerical',
  Date: 'Date / Time',
  ID: 'Identifier',
  Other: 'Others',
};

export const VariableCompositionChart: React.FC<VariableCompositionChartProps> = ({
  onSelectType,
}) => {
  const [hoveredType, setHoveredType] = useState<SemanticType | null>(null);

  const items = useMemo(() => {
    const counts: Record<SemanticType, number> = {
      Category: 0,
      Quantity: 0,
      Date: 0,
      ID: 0,
      Other: 0,
    };
    DATASET_COLUMNS.forEach((col) => {
      counts[col.semanticType] = (counts[col.semanticType] ?? 0) + 1;
    });
    const total = DATASET_COLUMNS.length || 1;
    return (Object.keys(counts) as SemanticType[])
      .map((type) => ({
        type,
        label: TYPE_LABELS[type],
        count: counts[type],
        sharePct: Number(((counts[type] / total) * 100).toFixed(1)),
        color: TYPE_COLORS[type],
      }))
      .sort((a, b) => b.count - a.count);
  }, []);

  const totalVars = DATASET_COLUMNS.length;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  // Build SVG stroke-dasharray segments
  let cumulativePct = 0;
  const segments = items.map((item) => {
    const pct = item.count / (totalVars || 1);
    const dash = pct * circumference;
    const offset = -cumulativePct * circumference;
    cumulativePct += pct;
    return { ...item, dash, offset };
  });

  const hoveredItem = items.find((i) => i.type === hoveredType) ?? null;

  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="text-[16px] font-semibold text-[#172B45]">Variable Composition</h3>
        {hoveredItem && (
          <span className="rounded-md bg-[#EBF3FB] px-2.5 py-0.5 text-[12px] font-medium text-[#2568B2]">
            {hoveredItem.label}: {hoveredItem.count} ({hoveredItem.sharePct}%)
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-6 sm:flex-row">
        {/* Donut SVG */}
        <div className="relative flex h-[156px] w-[156px] shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 144 144"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label="Variable composition donut chart"
          >
            <circle
              cx="72"
              cy="72"
              r={radius}
              fill="none"
              stroke="#F2F4F7"
              strokeWidth="18"
            />
            {segments.map((seg) => {
              const isHovered = hoveredType === seg.type;
              const isDimmed = hoveredType !== null && !isHovered;
              return (
                <circle
                  key={seg.type}
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isHovered ? 21 : 18}
                  strokeDasharray={`${seg.dash} ${circumference}`}
                  strokeDashoffset={seg.offset}
                  opacity={isDimmed ? 0.35 : 1}
                  className="cursor-pointer transition-all duration-150"
                  onMouseEnter={() => setHoveredType(seg.type)}
                  onMouseLeave={() => setHoveredType(null)}
                  onClick={() => onSelectType?.(seg.type)}
                />
              );
            })}
          </svg>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[24px] font-bold leading-none text-[#172B45] tabular-nums">
              {hoveredItem ? hoveredItem.count : totalVars}
            </span>
            <span className="mt-1 text-[11px] font-medium text-[#667085]">
              {hoveredItem ? hoveredItem.label : 'Variables'}
            </span>
          </div>
        </div>

        {/* Breakdown Table */}
        <div className="w-full flex-1">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[#E5EAF0] text-[11px] font-semibold uppercase tracking-wider text-[#98A2B3]">
                <th scope="col" className="pb-2 text-left">Variable Type</th>
                <th scope="col" className="pb-2 text-right">Count</th>
                <th scope="col" className="pb-2 text-right">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F4F7]">
              {items.map((item) => {
                const isHovered = hoveredType === item.type;
                return (
                  <tr
                    key={item.type}
                    onMouseEnter={() => setHoveredType(item.type)}
                    onMouseLeave={() => setHoveredType(null)}
                    onClick={() => onSelectType?.(item.type)}
                    className={`cursor-pointer transition-colors ${
                      isHovered ? 'bg-[#EBF3FB]/60' : 'hover:bg-[#F5F7FA]'
                    }`}
                  >
                    <td className="py-2 pr-2">
                      <span className="inline-flex items-center gap-2 font-medium text-[#172B45]">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        {item.label}
                      </span>
                    </td>
                    <td className="py-2 text-right font-semibold text-[#172B45] tabular-nums">
                      {item.count}
                    </td>
                    <td className="py-2 pl-2 text-right text-[#667085] tabular-nums">
                      {item.sharePct}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
