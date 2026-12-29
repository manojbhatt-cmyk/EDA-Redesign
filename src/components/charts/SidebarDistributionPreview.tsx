import React from 'react';
import { UNIVARIATE_COLUMNS } from '../../data/statisticalAnalysisData';

export type PreviewKind = 'Number' | 'Category' | 'Boolean' | 'Date' | 'ID' | 'Other';

export const DATA_TYPE_THEME: Record<
  PreviewKind,
  {
    iconColor: string;
    softBg: string;
    border: string;
    accent: string;
    badgeCls: string;
  }
> = {
  Number: {
    iconColor: 'text-[#2568B2]',
    softBg: 'bg-[#EFF6FF]',
    border: 'border-[#BFDBFE]',
    accent: '#2568B2',
    badgeCls: 'bg-[#EFF6FF] text-[#2568B2] border-[#BFDBFE]',
  },
  Category: {
    iconColor: 'text-[#7C3AED]',
    softBg: 'bg-[#F5F3FF]',
    border: 'border-[#DDD6FE]',
    accent: '#7C3AED',
    badgeCls: 'bg-[#F5F3FF] text-[#7C3AED] border-[#DDD6FE]',
  },
  Boolean: {
    iconColor: 'text-[#059669]',
    softBg: 'bg-[#ECFDF5]',
    border: 'border-[#A7F3D0]',
    accent: '#059669',
    badgeCls: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
  },
  Date: {
    iconColor: 'text-[#0D9488]',
    softBg: 'bg-[#F0FDFA]',
    border: 'border-[#99F6E4]',
    accent: '#0D9488',
    badgeCls: 'bg-[#F0FDFA] text-[#0D9488] border-[#99F6E4]',
  },
  ID: {
    iconColor: 'text-[#475467]',
    softBg: 'bg-[#F2F4F7]',
    border: 'border-[#D0D5DD]',
    accent: '#475467',
    badgeCls: 'bg-[#F2F4F7] text-[#344054] border-[#E4E7EC]',
  },
  Other: {
    iconColor: 'text-[#0E7490]',
    softBg: 'bg-[#ECFEFF]',
    border: 'border-[#A5F3FC]',
    accent: '#0E7490',
    badgeCls: 'bg-[#ECFEFF] text-[#0E7490] border-[#A5F3FC]',
  },
};

interface SidebarDistributionPreviewProps {
  columnName: string;
  kind: PreviewKind;
  isSelected?: boolean;
}

export const SidebarDistributionPreview: React.FC<SidebarDistributionPreviewProps> = ({
  columnName,
  kind,
}) => {
  const profile = UNIVARIATE_COLUMNS.find((c) => c.name === columnName);
  const bins = profile?.bins ?? [];

  if (bins.length === 0) {
    return (
      <div
        aria-hidden="true"
        className="w-12 h-5 rounded bg-[#F2F4F7] border border-[#E5EAF0] shrink-0"
      />
    );
  }

  // 1. Numerical: miniature histogram with blue/cyan bars and amber outlier accents
  if (kind === 'Number') {
    const sampleBins = bins.slice(0, 8);
    const maxCount = Math.max(...sampleBins.map((b) => b.count), 1);

    return (
      <div
        aria-hidden="true"
        className="w-14 h-6 flex items-end gap-[1.5px] shrink-0 pt-0.5"
        title="Distribution shape"
      >
        {sampleBins.map((b, idx) => {
          const hPct = Math.max(12, Math.round((b.count / maxCount) * 100));
          const barColor = b.isOutlier
            ? 'bg-[#F59E0B]'
            : idx % 2 === 0
              ? 'bg-[#2568B2]'
              : 'bg-[#4FC6DF]';
          return (
            <span
              key={b.label}
              className={`flex-1 rounded-t-[1px] ${barColor}`}
              style={{ height: `${hPct}%` }}
            />
          );
        })}
      </div>
    );
  }

  // 2. Boolean (Yes/No): 2-segment horizontal proportion bar
  if (kind === 'Boolean') {
    const yesPct = Math.min(95, Math.max(5, Math.round((bins[0]?.count / (bins.reduce((s, b) => s + b.count, 0) || 1)) * 100)));
    return (
      <div
        aria-hidden="true"
        className="w-14 h-2.5 rounded-full overflow-hidden flex bg-[#F2F4F7] shrink-0 border border-[#E5EAF0]"
      >
        <span className="bg-[#10B981] h-full" style={{ width: `${yesPct}%` }} />
        <span className="bg-[#F59E0B] h-full flex-1" />
      </div>
    );
  }

  // 3. Date: compact teal-toned timeline density bar
  if (kind === 'Date') {
    const sampleBins = bins.slice(0, 8);
    const maxCount = Math.max(...sampleBins.map((b) => b.count), 1);
    return (
      <div
        aria-hidden="true"
        className="w-14 h-5 flex flex-col justify-end gap-0.5 shrink-0"
      >
        <div className="flex-1 flex items-end gap-[1.5px]">
          {sampleBins.map((b) => {
            const hPct = Math.max(16, Math.round((b.count / maxCount) * 100));
            return (
              <span
                key={b.label}
                className="flex-1 rounded-t-[1px] bg-[#0D9488]"
                style={{ height: `${hPct}%`, opacity: 0.45 + (hPct / 100) * 0.55 }}
              />
            );
          })}
        </div>
        <div className="h-[2px] w-full rounded-full bg-[#99F6E4]" />
      </div>
    );
  }

  // 4. Categorical / ID / Other: compact horizontal distribution bars (purple for categories, slate/cyan for ID/Other)
  const topBins = bins.slice(0, 3);
  const maxCat = Math.max(...topBins.map((b) => b.count), 1);
  const barColors =
    kind === 'Category'
      ? ['bg-[#7C3AED]', 'bg-[#A78BFA]', 'bg-[#C4B5FD]']
      : kind === 'ID'
        ? ['bg-[#475467]', 'bg-[#94A3B8]', 'bg-[#CBD5E1]']
        : ['bg-[#0E7490]', 'bg-[#4FC6DF]', 'bg-[#A5F3FC]'];

  return (
    <div
      aria-hidden="true"
      className="w-14 h-5 flex flex-col justify-center gap-[2.5px] shrink-0"
    >
      {topBins.map((b, idx) => {
        const wPct = Math.max(14, Math.round((b.count / maxCat) * 100));
        return (
          <div key={b.label} className="w-full h-[3.5px] rounded-full bg-[#F1F5F9] overflow-hidden">
            <div
              className={`h-full rounded-full ${barColors[idx] ?? barColors[2]}`}
              style={{ width: `${wPct}%` }}
            />
          </div>
        );
      })}
    </div>
  );
};
