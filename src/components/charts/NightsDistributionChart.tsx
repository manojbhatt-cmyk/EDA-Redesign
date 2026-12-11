import React, { useState } from 'react';

interface NightsBucket {
  label: string;
  pct: number;
  bookings: number;
  avgRate: string;
}

const NIGHTS_BUCKETS: NightsBucket[] = [
  { label: '1–2 nights', pct: 64, bookings: 301901, avgRate: '28,420' },
  { label: '3–5 nights', pct: 28, bookings: 132082, avgRate: '47,850' },
  { label: '6+ nights', pct: 8, bookings: 37737, avgRate: '89,140' },
];

export const NightsDistributionChart: React.FC<{ scaleFactor?: number }> = ({
  scaleFactor = 1,
}) => {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-5">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[16px] font-semibold text-[#172B45]">
            Distribution of Nights Stayed
          </h3>
          <p className="mt-0.5 text-[13px] text-[#667085]">
            Share of reservations by stay length (<code className="font-mono text-[12px]">Nights_Qty</code>)
          </p>
        </div>
        <span className="shrink-0 rounded-md bg-[#EBF9FC] px-2.5 py-1 text-[12px] font-medium text-[#0E7490]">
          100% filled
        </span>
      </div>

      <div className="space-y-4">
        {NIGHTS_BUCKETS.map((b, idx) => {
          const scaledBookings = Math.max(1, Math.round(b.bookings * scaleFactor));
          const isHovered = hovered === b.label;
          return (
            <div
              key={b.label}
              onMouseEnter={() => setHovered(b.label)}
              onMouseLeave={() => setHovered(null)}
              className="rounded-lg px-2 py-1.5 transition-colors hover:bg-[#F5F7FA]"
            >
              <div className="mb-1.5 flex items-center justify-between text-[13px]">
                <span className="font-medium text-[#172B45]">{b.label}</span>
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="text-[#667085]">
                    {scaledBookings.toLocaleString()} bookings
                  </span>
                  <span className="w-10 text-right font-semibold text-[#172B45]">
                    {b.pct}%
                  </span>
                </div>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#F2F4F7]">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    idx === 0
                      ? 'bg-[#2568B2]'
                      : isHovered
                        ? 'bg-[#2568B2]/80'
                        : 'bg-[#4FC6DF]'
                  }`}
                  style={{ width: `${b.pct}%` }}
                />
              </div>
              {isHovered && (
                <div className="mt-1 text-[12px] text-[#667085]">
                  Average reservation rate: <strong className="text-[#172B45]">{b.avgRate}</strong>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#F2F4F7] pt-3 text-[12px] text-[#667085]">
        <span>Total nights stayed: <strong className="text-[#172B45]">913,372</strong></span>
        <span>48 distinct stay lengths</span>
      </div>
    </div>
  );
};
