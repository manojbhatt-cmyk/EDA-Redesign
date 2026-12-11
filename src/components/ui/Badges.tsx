import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Info,
  Lock,
  PauseCircle,
  Tag,
  Hash,
  Calendar,
  BarChart2,
  MoreHorizontal,
} from 'lucide-react';
import type { AlertStatus, SemanticType, Severity } from '../../types/workspace';

export const SeverityBadge: React.FC<{ severity: Severity }> = ({ severity }) => {
  const config = {
    serious: {
      label: 'Needs attention',
      icon: AlertCircle,
      cls: 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]',
    },
    moderate: {
      label: 'Needs review',
      icon: AlertTriangle,
      cls: 'bg-[#FFFAEB] text-[#B54708] border-[#FEDF89]',
    },
    minor: {
      label: 'Informational',
      icon: Info,
      cls: 'bg-[#F2F4F7] text-[#344054] border-[#E4E7EC]',
    },
  }[severity];

  const Icon = config.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4 ${config.cls}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
};

export const SemanticTypeBadge: React.FC<{ type: SemanticType }> = ({ type }) => {
  const config: Record<SemanticType, { icon: React.ComponentType<{ className?: string }>; cls: string }> = {
    Category: { icon: Tag, cls: 'bg-[#EBF3FB] text-[#2568B2] border-[#CFE1F6]' },
    ID: { icon: Hash, cls: 'bg-[#F2F4F7] text-[#344054] border-[#E4E7EC]' },
    Date: { icon: Calendar, cls: 'bg-[#EBF9FC] text-[#0E7490] border-[#BCEAF4]' },
    Quantity: { icon: BarChart2, cls: 'bg-[#ECFDF3] text-[#027A48] border-[#ABEFC6]' },
    Other: { icon: MoreHorizontal, cls: 'bg-[#F9FAFB] text-[#667085] border-[#E5EAF0]' },
  };

  const { icon: Icon, cls } = config[type];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${cls}`}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{type}</span>
    </span>
  );
};

export const AlertStatusBadge: React.FC<{ status: AlertStatus }> = ({ status }) => {
  const config = {
    active: {
      label: 'Active',
      icon: CheckCircle2,
      cls: 'bg-[#ECFDF3] text-[#027A48] border-[#ABEFC6]',
    },
    triggered: {
      label: 'Triggered',
      icon: BellRing,
      cls: 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]',
    },
    paused: {
      label: 'Paused',
      icon: PauseCircle,
      cls: 'bg-[#F2F4F7] text-[#475467] border-[#E4E7EC]',
    },
    needs_attention: {
      label: 'Needs attention',
      icon: AlertTriangle,
      cls: 'bg-[#FFFAEB] text-[#B54708] border-[#FEDF89]',
    },
  }[status];

  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium ${config.cls}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
};

export const ColumnStatusBadge: React.FC<{ status: 'healthy' | 'warning' | 'critical' | 'protected' }> = ({
  status,
}) => {
  const config = {
    healthy: {
      label: 'Healthy',
      icon: CheckCircle2,
      cls: 'bg-[#ECFDF3] text-[#027A48] border-[#ABEFC6]',
    },
    warning: {
      label: 'Check',
      icon: AlertTriangle,
      cls: 'bg-[#FFFAEB] text-[#B54708] border-[#FEDF89]',
    },
    critical: {
      label: 'Sparse / Empty',
      icon: AlertCircle,
      cls: 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]',
    },
    protected: {
      label: 'Protected',
      icon: Lock,
      cls: 'bg-[#F2F4F7] text-[#475467] border-[#E4E7EC]',
    },
  }[status];

  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${config.cls}`}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
};
