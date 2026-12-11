import React, { useState } from 'react';
import type { CategoryRateItem } from '../../types/workspace';

interface RateByCategoryChartProps {
  items: CategoryRateItem[];
  onSelectCategory?: (code: string) => void;
}

export const RateByCategoryChart: React.FC<RateByCategoryChartProps> = ({
  items,
  onSelectCategory,
}) => {
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const maxRate = Math.max(...items.map((item) => item.totalRate), 1);

  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-5">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[16px] font-semibold text-[#172B45]">Reservation Rate by Category</h3>
          <p className="mt-0.5 text-[13px] text-[#667085]">
            Total reservation rate by rate type group code (sorted descending)
          </p>
        </div>
        <span className="shrink-0 rounded-md bg-[#EBF3FB] px-2.5 py-1 text-[12px] font-medium text-[#2568B2]">
          Top: {items[0]?.code} ({items[0]?.sharePct}%)
        </span>
      </div>

      <div className="space-y-2.5">
        {items.map((item, idx) => {
          const isTop = idx === 0;
          const isHovered = hoveredCode === item.code;
          const widthPct = (item.totalRate / maxRate) * 100;
          const formattedM = `${(item.totalRate / 1_000_000).toFixed(1)}M`;

          return (
            <button
              key={item.code}
              type="button"
              onMouseEnter={() => setHoveredCode(item.code)}
              onMouseLeave={() => setHoveredCode(null)}
              onClick={() => onSelectCategory?.(item.code)}
              className="group block w-full rounded-lg px-2 py-1 text-left transition-colors hover:bg-[#F5F7FA]"
            >
              <div className="mb-1 flex items-center justify-between text-[13px]">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block w-10 font-semibold ${
                      isTop ? 'text-[#2568B2]' : 'text-[#172B45]'
                    }`}
                  >
                    {item.code}
                  </span>
                  <span className="text-[#667085]">{item.label}</span>
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="font-semibold text-[#172B45]">{formattedM}</span>
                  <span className="w-11 text-right text-[#667085]">({item.sharePct}%)</span>
                </div>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F2F4F7]">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    isTop
                      ? 'bg-[#2568B2]'
                      : isHovered
                        ? 'bg-[#2568B2]/80'
                        : 'bg-[#4FC6DF]'
                  }`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
