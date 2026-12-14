import React from 'react';
import type { AlertRule, ScheduledReport } from '../types/workspace';
import { AlertsTab } from './AlertsTab';
import { ReportsTab } from './ReportsTab';

interface AlertsReportsTabProps {
  alerts: AlertRule[];
  onUpdateAlerts: React.Dispatch<React.SetStateAction<AlertRule[]>>;
  schedules: ScheduledReport[];
  onUpdateSchedules: React.Dispatch<React.SetStateAction<ScheduledReport[]>>;
  onShowToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

export const AlertsReportsTab: React.FC<AlertsReportsTabProps> = ({
  alerts,
  onUpdateAlerts,
  schedules,
  onUpdateSchedules,
  onShowToast,
}) => {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-[26px] font-semibold tracking-tight text-[#172B45]">
          Alerts &amp; Reports
        </h1>
      </header>

      {/* Section A: Alerts */}
      <AlertsTab
        alerts={alerts}
        onUpdateAlerts={onUpdateAlerts}
        onShowToast={onShowToast}
        embedded
      />

      <hr className="border-[#E5EAF0]" />

      {/* Section B: Reports & Scheduled Reports */}
      <ReportsTab
        schedules={schedules}
        onUpdateSchedules={onUpdateSchedules}
        onShowToast={onShowToast}
        embedded
      />
    </div>
  );
};
