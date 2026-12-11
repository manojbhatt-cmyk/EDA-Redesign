import React, { useState } from 'react';
import type { TrendPoint } from '../../types/workspace';

interface ReservationTrendsChartProps {
  data: TrendPoint[];
  granularity: string;
}

export const ReservationTrendsChart: React.FC<ReservationTrendsChartProps> = ({ data, granularity }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [showRateOverlay, setShowRateOverlay] = useState(false);

  const width = 620;
  const height = 240;
  const padL = 48;
  const padR = 16;
  const padT = 16;
  const padB = 34;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxRes = Math.max(...data.map((d) => d.reservations), 100);
  const maxRate = Math.max(...data.map((d) => d.totalRateM), 10);
  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  const getX = (i: number) => padL + (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const getYRes = (val: number) => padT + innerH - (val / maxRes) * innerH;
  const getYRate = (val: number) => padT + innerH - (val / maxRate) * innerH;

  const linePath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getYRes(d.reservations).toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${getX(data.length - 1).toFixed(1)} ${(padT + innerH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;

  const ratePath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getYRate(d.totalRateM).toFixed(1)}`)
    .join(' ');

  const hovered = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="flex h-full flex-col rounded-xl border border-[#E5EAF0] bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-[16px] font-semibold text-[#172B45]">Reservation Trends</h3>
          <p className="mt-0.5 text-[13px] text-[#667085]">
            Number of reservations by arrival date ({granularity.toLowerCase()})
          </p>
        </div>

        <div className="flex items-center gap-3 text-[13px]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#172B45]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2568B2]" />
            Reservations
          </span>
          <button
            type="button"
            onClick={() => setShowRateOverlay((v) => !v)}
            aria-pressed={showRateOverlay}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12px] font-medium transition-colors ${
              showRateOverlay
                ? 'border-[#4FC6DF] bg-[#EBF9FC] text-[#0E7490]'
                : 'border-[#E5EAF0] bg-white text-[#667085] hover:text-[#172B45]'
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[#4FC6DF]" />
            Total Rate (M)
          </button>
        </div>
      </div>

      <div className="relative flex flex-1 items-center">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-full min-h-[260px] w-full overflow-visible"
          role="img"
          aria-label="Reservation trends over time chart"
        >
          <defs>
            <linearGradient id="tiqAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2568B2" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#2568B2" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines */}
          {yTicks.map((t) => {
            const y = padT + innerH - t * innerH;
            const labelVal = Math.round(maxRes * t);
            return (
              <g key={t}>
                <line
                  x1={padL}
                  x2={width - padR}
                  y1={y}
                  y2={y}
                  stroke="#E5EAF0"
                  strokeDasharray={t === 0 ? undefined : '3 3'}
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#667085] text-[12px]"
                >
                  {labelVal >= 1000 ? `${(labelVal / 1000).toFixed(1)}K` : labelVal}
                </text>
              </g>
            );
          })}

          {/* Area & Line */}
          <path d={areaPath} fill="url(#tiqAreaGrad)" />
          <path
            d={linePath}
            fill="none"
            stroke="#2568B2"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Optional Rate Overlay */}
          {showRateOverlay && (
            <path
              d={ratePath}
              fill="none"
              stroke="#4FC6DF"
              strokeWidth="1.75"
              strokeDasharray="4 3"
              strokeLinecap="round"
            />
          )}

          {/* X-axis Labels */}
          {data.map((d, i) => {
            const step = Math.max(1, Math.floor(data.length / 5));
            if (i % step !== 0 && i !== data.length - 1) return null;
            return (
              <text
                key={d.label}
                x={getX(i)}
                y={height - 10}
                textAnchor="middle"
                className="fill-[#667085] text-[12px]"
              >
                {d.label.replace(', 202', " '2")}
              </text>
            );
          })}

          {/* Hover Crosshair & Targets */}
          {hoveredIdx !== null && (
            <line
              x1={getX(hoveredIdx)}
              x2={getX(hoveredIdx)}
              y1={padT}
              y2={padT + innerH}
              stroke="#2568B2"
              strokeOpacity="0.35"
              strokeDasharray="3 3"
            />
          )}

          {data.map((d, i) => {
            const cx = getX(i);
            const cy = getYRes(d.reservations);
            const isHovered = hoveredIdx === i;
            return (
              <g key={d.label}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 4.5 : 2.5}
                  fill={isHovered ? '#2568B2' : '#FFFFFF'}
                  stroke="#2568B2"
                  strokeWidth="2"
                />
                <rect
                  x={cx - innerW / Math.max(data.length * 2, 1)}
                  y={padT}
                  width={innerW / Math.max(data.length, 1)}
                  height={innerH}
                  fill="transparent"
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-crosshair"
                />
              </g>
            );
          })}
        </svg>

        {/* Tooltip */}
        {hovered && hoveredIdx !== null && (
          <div
            className="pointer-events-none absolute top-2 z-10 rounded-lg border border-[#E5EAF0] bg-[#172B45] px-3 py-2 text-[11px] text-white shadow-md"
            style={{
              left: `${Math.min(72, Math.max(8, (hoveredIdx / Math.max(data.length - 1, 1)) * 75))}%`,
            }}
          >
            <div className="font-semibold text-[#4FC6DF]">{hovered.label}</div>
            <div className="mt-0.5">
              Reservations: <span className="font-semibold">{hovered.reservations.toLocaleString()}</span>
            </div>
            {showRateOverlay && (
              <div>
                Total Rate: <span className="font-semibold">{hovered.totalRateM.toFixed(1)}M</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
