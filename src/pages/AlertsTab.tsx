import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Pause,
  Pencil,
  Play,
  Plus,
  Trash2,
  Wrench,
} from 'lucide-react';
import { AVAILABLE_ALERT_METRICS } from '../data/hotelWorkspaceData';
import type { AlertRule } from '../types/workspace';
import { AlertStatusBadge } from '../components/ui/Badges';
import { SideDrawer } from '../components/ui/SideDrawer';

interface AlertsTabProps {
  alerts: AlertRule[];
  onUpdateAlerts: React.Dispatch<React.SetStateAction<AlertRule[]>>;
  onShowToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

const CONDITIONS: { value: AlertRule['condition']; label: string }[] = [
  { value: 'gt', label: 'Greater than' },
  { value: 'lt', label: 'Less than' },
  { value: 'eq', label: 'Equal to' },
  { value: 'pct_change', label: 'Changes by percentage (%)' },
];

export const AlertsTab: React.FC<AlertsTabProps> = ({
  alerts,
  onUpdateAlerts,
  onShowToast,
}) => {
  const [selectedAlert, setSelectedAlert] = useState<AlertRule | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingAlertId, setEditingAlertId] = useState<string | null>(null);
  const [step, setStep] = useState(1);

  // Form state for 6-step guided flow
  const [metricId, setMetricId] = useState(AVAILABLE_ALERT_METRICS[0].id);
  const [condition, setCondition] = useState<AlertRule['condition']>('gt');
  const [threshold, setThreshold] = useState('450000');
  const [frequency, setFrequency] = useState<AlertRule['frequency']>('Daily');
  const [destination, setDestination] = useState('hello@transorg.com');
  const [alertName, setAlertName] = useState('');

  const totalAlerts = alerts.length;
  const activeAlerts = alerts.filter((a) => a.status === 'active').length;
  const triggeredAlerts = alerts.filter((a) => a.status === 'triggered').length;
  const attentionAlerts = alerts.filter((a) => a.status === 'needs_attention').length;

  const openCreateFlow = () => {
    setEditingAlertId(null);
    setMetricId(AVAILABLE_ALERT_METRICS[0].id);
    setCondition('gt');
    setThreshold('450000');
    setFrequency('Daily');
    setDestination('hello@transorg.com');
    setAlertName('');
    setStep(1);
    setCreateOpen(true);
  };

  const openRecoveryOrEdit = (alert: AlertRule) => {
    setEditingAlertId(alert.id);
    const validMetric = AVAILABLE_ALERT_METRICS.find((m) => m.id === alert.metricId);
    setMetricId(validMetric ? validMetric.id : AVAILABLE_ALERT_METRICS[0].id);
    setCondition(alert.condition);
    setThreshold(String(alert.threshold));
    setFrequency(alert.frequency);
    setDestination(alert.destination);
    setAlertName(alert.name);
    setStep(1);
    setSelectedAlert(null);
    setCreateOpen(true);
  };

  const handleSaveAlert = () => {
    const metricObj =
      AVAILABLE_ALERT_METRICS.find((m) => m.id === metricId) ?? AVAILABLE_ALERT_METRICS[0];
    const condLabel = CONDITIONS.find((c) => c.value === condition)?.label ?? 'Greater than';
    const numThreshold = Number(threshold) || 0;
    const computedName =
      alertName.trim() || `${metricObj.label} ${condLabel.toLowerCase()} ${numThreshold}`;

    const newRule: AlertRule = {
      id: editingAlertId ?? `alert-${Date.now()}`,
      name: computedName,
      metricId: metricObj.id,
      metricLabel: metricObj.label,
      condition,
      conditionLabel: `${condLabel} ${numThreshold}`,
      threshold: numThreshold,
      currentValue: metricObj.currentValue,
      status: 'active',
      frequency,
      destination: destination.trim() || 'hello@transorg.com',
      lastTriggered: 'Never',
    };

    if (editingAlertId) {
      onUpdateAlerts((prev) => prev.map((a) => (a.id === editingAlertId ? newRule : a)));
      onShowToast(`Alert "${newRule.name}" updated and active.`, 'success');
    } else {
      onUpdateAlerts((prev) => [newRule, ...prev]);
      onShowToast(`Alert "${newRule.name}" created.`, 'success');
    }
    setCreateOpen(false);
  };

  const handleTogglePause = (alert: AlertRule) => {
    if (alert.status === 'needs_attention') return;
    const nextStatus = alert.status === 'paused' ? 'active' : 'paused';
    onUpdateAlerts((prev) =>
      prev.map((a) => (a.id === alert.id ? { ...a, status: nextStatus } : a))
    );
    if (selectedAlert?.id === alert.id) {
      setSelectedAlert({ ...alert, status: nextStatus });
    }
    onShowToast(
      `Alert "${alert.name}" ${nextStatus === 'paused' ? 'paused' : 'resumed'}.`,
      'info'
    );
  };

  const handleRemoveAlert = (id: string) => {
    onUpdateAlerts((prev) => prev.filter((a) => a.id !== id));
    if (selectedAlert?.id === id) setSelectedAlert(null);
    onShowToast('Alert removed.', 'info');
  };

  const selectedMetricObj =
    AVAILABLE_ALERT_METRICS.find((m) => m.id === metricId) ?? AVAILABLE_ALERT_METRICS[0];

  return (
    <div className="space-y-6">
      {/* A. Page Header */}
      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-[#172B45]">
            Alerts &amp; Monitoring
          </h1>
          <p className="mt-1 text-[13px] text-[#667085]">
            Track important metrics and receive notifications when business conditions change.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateFlow}
          className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#2568B2] px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#1E5696]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create Alert</span>
        </button>
      </section>

      {/* B. Alert Summary */}
      <section aria-label="Alert summary" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Total alerts', value: totalAlerts, tone: 'text-[#172B45]' },
          { label: 'Active', value: activeAlerts, tone: 'text-[#027A48]' },
          { label: 'Triggered', value: triggeredAlerts, tone: 'text-[#B42318]' },
          { label: 'Needs attention', value: attentionAlerts, tone: 'text-[#B54708]' },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-[#E5EAF0] bg-white px-4 py-3">
            <div className="text-xs text-[#667085]">{item.label}</div>
            <div className={`mt-1 text-[22px] font-bold tabular-nums ${item.tone}`}>
              {item.value}
            </div>
          </div>
        ))}
      </section>

      {/* C. Alert List or Empty State */}
      {alerts.length === 0 ? (
        <section className="rounded-xl border border-[#E5EAF0] bg-white px-6 py-10 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#EBF3FB] text-[#2568B2]">
            <Bell className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-3 text-[15px] font-semibold text-[#172B45]">
            Nothing is being monitored yet.
          </h2>
          <p className="mt-1 text-xs text-[#667085]">
            Create an alert to stay informed when important metrics change.
          </p>
          <button
            type="button"
            onClick={openCreateFlow}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#2568B2] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E5696]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Create your first alert
          </button>
        </section>
      ) : (
        <section className="space-y-3">
          {/* Error Recovery Banner for Needs Attention Alerts */}
          {alerts
            .filter((a) => a.status === 'needs_attention')
            .map((broken) => (
              <div
                key={`banner-${broken.id}`}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#FEDF89] bg-[#FFFAEB] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B54708]" aria-hidden="true" />
                  <div className="text-xs">
                    <div className="font-semibold text-[#172B45]">
                      {broken.name} — Metric unavailable
                    </div>
                    <p className="mt-0.5 text-[#B54708]">{broken.errorReason}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openRecoveryOrEdit(broken)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2568B2] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1E5696]"
                  >
                    <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                    Select another metric
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveAlert(broken.id)}
                    className="rounded-lg border border-[#E5EAF0] bg-white px-3 py-1.5 text-xs font-medium text-[#B42318] hover:bg-[#FEF3F2]"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}

          {/* Alerts Table */}
          <div className="rounded-xl border border-[#E5EAF0] bg-white">
            <div className="tiq-table-wrapper">
              <table className="w-full min-w-[760px] border-collapse text-left text-[13px]">
                <thead className="border-b border-[#E5EAF0] bg-[#F5F7FA] text-xs text-[#667085]">
                  <tr>
                    <th scope="col" className="px-5 py-2.5 font-semibold">Alert name</th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">Metric</th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">Condition</th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">Current value</th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">Threshold</th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">Status</th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">Last triggered</th>
                    <th scope="col" className="px-5 py-2.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAF0]">
                  {alerts.map((alert) => (
                    <tr
                      key={alert.id}
                      onClick={() => setSelectedAlert(alert)}
                      className="cursor-pointer transition-colors hover:bg-[#F5F7FA]/60"
                    >
                      <td className="px-5 py-3.5 font-medium text-[#172B45]">
                        <div>{alert.name}</div>
                        <div className="text-[11px] font-normal text-[#667085]">
                          {alert.destination} · {alert.frequency}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#172B45]">{alert.metricLabel}</td>
                      <td className="px-4 py-3.5 text-xs text-[#667085]">{alert.conditionLabel}</td>
                      <td className="px-4 py-3.5 text-xs font-medium text-[#172B45] tabular-nums">
                        {alert.currentValue !== null ? alert.currentValue.toLocaleString() : '—'}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-[#172B45] tabular-nums">
                        {alert.threshold.toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5">
                        <AlertStatusBadge status={alert.status} />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#667085]">{alert.lastTriggered}</td>
                      <td
                        className="px-5 py-3.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openRecoveryOrEdit(alert)}
                            aria-label={`Edit ${alert.name}`}
                            className="rounded p-1.5 text-[#667085] hover:bg-[#F5F7FA] hover:text-[#2568B2]"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          {alert.status !== 'needs_attention' && (
                            <button
                              type="button"
                              onClick={() => handleTogglePause(alert)}
                              aria-label={alert.status === 'paused' ? 'Resume alert' : 'Pause alert'}
                              className="rounded p-1.5 text-[#667085] hover:bg-[#F5F7FA] hover:text-[#172B45]"
                            >
                              {alert.status === 'paused' ? (
                                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveAlert(alert.id)}
                            aria-label={`Remove ${alert.name}`}
                            className="rounded p-1.5 text-[#667085] hover:bg-[#FEF3F2] hover:text-[#B42318]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Alert Detail Drawer */}
      <SideDrawer
        open={Boolean(selectedAlert)}
        onClose={() => setSelectedAlert(null)}
        title={selectedAlert?.name ?? ''}
        subtitle="Alert configuration and monitoring status"
      >
        {selectedAlert && (
          <div className="space-y-4 text-xs">
            <AlertStatusBadge status={selectedAlert.status} />

            {selectedAlert.errorReason && (
              <div className="rounded-lg border border-[#FEDF89] bg-[#FFFAEB] p-3 text-[#B54708]">
                <div className="font-semibold">Action required</div>
                <p className="mt-1">{selectedAlert.errorReason}</p>
              </div>
            )}

            <dl className="divide-y divide-[#E5EAF0] rounded-lg border border-[#E5EAF0]">
              <div className="flex justify-between px-3.5 py-2.5">
                <dt className="text-[#667085]">Metric</dt>
                <dd className="font-medium text-[#172B45]">{selectedAlert.metricLabel}</dd>
              </div>
              <div className="flex justify-between px-3.5 py-2.5">
                <dt className="text-[#667085]">Condition</dt>
                <dd className="font-medium text-[#172B45]">{selectedAlert.conditionLabel}</dd>
              </div>
              <div className="flex justify-between px-3.5 py-2.5">
                <dt className="text-[#667085]">Current value</dt>
                <dd className="font-medium text-[#172B45]">
                  {selectedAlert.currentValue !== null
                    ? selectedAlert.currentValue.toLocaleString()
                    : 'Unavailable'}
                </dd>
              </div>
              <div className="flex justify-between px-3.5 py-2.5">
                <dt className="text-[#667085]">Notification</dt>
                <dd className="font-medium text-[#172B45]">
                  {selectedAlert.destination} ({selectedAlert.frequency})
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => openRecoveryOrEdit(selectedAlert)}
                className="rounded-lg bg-[#2568B2] px-3.5 py-2 font-medium text-white hover:bg-[#1E5696]"
              >
                {selectedAlert.status === 'needs_attention' ? 'Select another metric' : 'Edit alert'}
              </button>
              {selectedAlert.status !== 'needs_attention' && (
                <button
                  type="button"
                  onClick={() => handleTogglePause(selectedAlert)}
                  className="rounded-lg border border-[#E5EAF0] px-3.5 py-2 font-medium text-[#172B45] hover:bg-[#F5F7FA]"
                >
                  {selectedAlert.status === 'paused' ? 'Resume' : 'Pause'}
                </button>
              )}
              <button
                type="button"
                onClick={() => handleRemoveAlert(selectedAlert.id)}
                className="rounded-lg border border-[#FECDCA] px-3.5 py-2 font-medium text-[#B42318] hover:bg-[#FEF3F2]"
              >
                Remove
              </button>
            </div>
          </div>
        )}
      </SideDrawer>

      {/* 6-Step Guided Alert Creation Drawer */}
      <SideDrawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={editingAlertId ? 'Edit Alert Rule' : 'Create Alert'}
        subtitle={`Step ${step} of 6`}
      >
        <div className="space-y-5 text-xs">
          {/* Step Progress Bar */}
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5, 6].map((s) => (
              <div
                key={s}
                className={`h-1 flex-1 rounded-full ${
                  s <= step ? 'bg-[#2568B2]' : 'bg-[#E5EAF0]'
                }`}
              />
            ))}
          </div>

          {step === 1 && (
            <div className="space-y-3">
              <h3 className="text-[14px] font-semibold text-[#172B45]">Step 1: Select metric</h3>
              <p className="text-[#667085]">Choose which workspace KPI this alert will monitor.</p>
              <div className="space-y-2">
                {AVAILABLE_ALERT_METRICS.map((m) => (
                  <label
                    key={m.id}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 ${
                      metricId === m.id
                        ? 'border-[#2568B2] bg-[#EBF3FB]/50'
                        : 'border-[#E5EAF0] hover:bg-[#F5F7FA]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="alert-metric"
                        checked={metricId === m.id}
                        onChange={() => setMetricId(m.id)}
                      />
                      <span className="font-medium text-[#172B45]">{m.label}</span>
                    </div>
                    <span className="text-[#667085] tabular-nums">
                      {m.currentValue.toLocaleString()} {m.unit}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <h3 className="text-[14px] font-semibold text-[#172B45]">Step 2: Define condition</h3>
              <p className="text-[#667085]">Choose when the alert should trigger.</p>
              <div className="space-y-2">
                {CONDITIONS.map((c) => (
                  <label
                    key={c.value}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border p-3 ${
                      condition === c.value
                        ? 'border-[#2568B2] bg-[#EBF3FB]/50'
                        : 'border-[#E5EAF0] hover:bg-[#F5F7FA]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="alert-cond"
                      checked={condition === c.value}
                      onChange={() => setCondition(c.value)}
                    />
                    <span className="font-medium text-[#172B45]">{c.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <h3 className="text-[14px] font-semibold text-[#172B45]">Step 3: Configure threshold</h3>
              <p className="text-[#667085]">
                Current {selectedMetricObj.label}:{' '}
                <strong className="text-[#172B45]">
                  {selectedMetricObj.currentValue.toLocaleString()} {selectedMetricObj.unit}
                </strong>
              </p>
              <label className="block">
                <span className="font-medium text-[#172B45]">Threshold value</span>
                <input
                  type="number"
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E5EAF0] px-3 py-2 text-[13px] text-[#172B45]"
                />
              </label>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <h3 className="text-[14px] font-semibold text-[#172B45]">
                Step 4: Notification frequency
              </h3>
              <div className="space-y-2">
                {(['Once', 'Daily', 'Weekly'] as const).map((freq) => (
                  <label
                    key={freq}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border p-3 ${
                      frequency === freq
                        ? 'border-[#2568B2] bg-[#EBF3FB]/50'
                        : 'border-[#E5EAF0] hover:bg-[#F5F7FA]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="alert-freq"
                      checked={frequency === freq}
                      onChange={() => setFrequency(freq)}
                    />
                    <span className="font-medium text-[#172B45]">{freq}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-3">
              <h3 className="text-[14px] font-semibold text-[#172B45]">
                Step 5: Notification destination
              </h3>
              <label className="block">
                <span className="font-medium text-[#172B45]">Email recipient</span>
                <input
                  type="email"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E5EAF0] px-3 py-2 text-[13px] text-[#172B45]"
                />
              </label>
              <label className="block">
                <span className="font-medium text-[#172B45]">Alert name (optional)</span>
                <input
                  type="text"
                  value={alertName}
                  onChange={(e) => setAlertName(e.target.value)}
                  placeholder={`${selectedMetricObj.label} alert`}
                  className="mt-1.5 w-full rounded-lg border border-[#E5EAF0] px-3 py-2 text-[13px] text-[#172B45]"
                />
              </label>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-3">
              <h3 className="text-[14px] font-semibold text-[#172B45]">Step 6: Review and create</h3>
              <dl className="divide-y divide-[#E5EAF0] rounded-lg border border-[#E5EAF0] bg-[#F5F7FA]">
                <div className="flex justify-between px-3.5 py-2.5">
                  <dt className="text-[#667085]">Metric</dt>
                  <dd className="font-medium text-[#172B45]">{selectedMetricObj.label}</dd>
                </div>
                <div className="flex justify-between px-3.5 py-2.5">
                  <dt className="text-[#667085]">Condition</dt>
                  <dd className="font-medium text-[#172B45]">
                    {CONDITIONS.find((c) => c.value === condition)?.label} {threshold}
                  </dd>
                </div>
                <div className="flex justify-between px-3.5 py-2.5">
                  <dt className="text-[#667085]">Frequency</dt>
                  <dd className="font-medium text-[#172B45]">{frequency}</dd>
                </div>
                <div className="flex justify-between px-3.5 py-2.5">
                  <dt className="text-[#667085]">Destination</dt>
                  <dd className="font-medium text-[#172B45]">{destination}</dd>
                </div>
              </dl>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[#E5EAF0] pt-4">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="rounded-lg border border-[#E5EAF0] px-3.5 py-1.5 font-medium text-[#172B45] hover:bg-[#F5F7FA] disabled:opacity-40"
            >
              Back
            </button>

            {step < 6 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(6, s + 1))}
                className="rounded-lg bg-[#2568B2] px-4 py-1.5 font-medium text-white hover:bg-[#1E5696]"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSaveAlert}
                className="rounded-lg bg-[#2568B2] px-4 py-1.5 font-medium text-white hover:bg-[#1E5696]"
              >
                {editingAlertId ? 'Save Changes' : 'Create Alert'}
              </button>
            )}
          </div>
        </div>
      </SideDrawer>
    </div>
  );
};
