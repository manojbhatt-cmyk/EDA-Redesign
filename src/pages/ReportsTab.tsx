import React, { useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Pause,
  Pencil,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { WORKSPACE_META } from '../data/hotelWorkspaceData';
import type { ScheduledReport } from '../types/workspace';
import { SideDrawer } from '../components/ui/SideDrawer';

interface ReportsTabProps {
  schedules: ScheduledReport[];
  onUpdateSchedules: React.Dispatch<React.SetStateAction<ScheduledReport[]>>;
  onShowToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
  embedded?: boolean;
}

const REPORT_SCOPES: ScheduledReport['content'][] = [
  'Full report',
  'Overview and findings',
  'Data quality summary',
  'Column details',
];

export const ReportsTab: React.FC<ReportsTabProps> = ({
  schedules,
  onUpdateSchedules,
  onShowToast,
  embedded = false,
}) => {
  const [exportScope, setExportScope] = useState<ScheduledReport['content']>('Full report');
  const [downloadingFormat, setDownloadingFormat] = useState<'PDF' | 'Excel' | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [step, setStep] = useState(1);

  const [name, setName] = useState('Weekly Hotel Reservation Summary');
  const [content, setContent] = useState<ScheduledReport['content']>('Full report');
  const [format, setFormat] = useState<'PDF' | 'Excel'>('PDF');
  const [frequency, setFrequency] = useState<ScheduledReport['frequency']>('Weekly');
  const [deliveryTime, setDeliveryTime] = useState('Mondays at 09:00');
  const [recipients, setRecipients] = useState('hello@transorg.com');

  const handleExport = (fmt: 'PDF' | 'Excel') => {
    setDownloadingFormat(fmt);
    setTimeout(() => {
      setDownloadingFormat(null);
      onShowToast(
        `Prepared ${fmt} export (${exportScope}) for ${WORKSPACE_META.fileName}.`,
        'success'
      );
    }, 650);
  };

  const openCreateSchedule = () => {
    setEditingId(null);
    setName('Weekly Hotel Reservation Summary');
    setContent('Full report');
    setFormat('PDF');
    setFrequency('Weekly');
    setDeliveryTime('Mondays at 09:00');
    setRecipients('hello@transorg.com');
    setStep(1);
    setDrawerOpen(true);
  };

  const openEditSchedule = (s: ScheduledReport) => {
    setEditingId(s.id);
    setName(s.name);
    setContent(s.content);
    setFormat(s.format);
    setFrequency(s.frequency);
    setDeliveryTime(s.nextDelivery);
    setRecipients(s.recipients);
    setStep(1);
    setDrawerOpen(true);
  };

  const handleSaveSchedule = () => {
    const item: ScheduledReport = {
      id: editingId ?? `sched-${Date.now()}`,
      name: name.trim() || 'Scheduled Report',
      content,
      format,
      frequency,
      nextDelivery: deliveryTime,
      recipients: recipients.trim() || 'hello@transorg.com',
      status: 'Active',
    };

    if (editingId) {
      onUpdateSchedules((prev) => prev.map((s) => (s.id === editingId ? item : s)));
      onShowToast(`Schedule "${item.name}" updated.`, 'success');
    } else {
      onUpdateSchedules((prev) => [item, ...prev]);
      onShowToast(`Scheduled report "${item.name}" created.`, 'success');
    }
    setDrawerOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* A. Section / Page Header */}
      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        {embedded ? (
          <h2 className="text-[18px] font-semibold tracking-tight text-[#172B45]">Reports</h2>
        ) : (
          <h1 className="text-[24px] font-semibold tracking-tight text-[#172B45]">Reports</h1>
        )}

        <button
          type="button"
          onClick={openCreateSchedule}
          className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#2568B2] px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#1E5696]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Schedule Report</span>
        </button>
      </section>

      {/* B & C. Instant Export Section */}
      <section className="rounded-xl border border-[#E5EAF0] bg-white p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <h2 className="text-[16px] font-semibold text-[#172B45]">Export Dataset Report</h2>
            <p className="max-w-2xl text-xs text-[#667085]">
              Download the current dataset analysis, including available findings, data-quality information and column details.
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-[#667085]">
              <span>
                Dataset: <strong className="text-[#172B45]">{WORKSPACE_META.fileName}</strong>
              </span>
              <span className="text-[#D0D7E2]">•</span>
              <span>
                Records: <strong className="text-[#172B45]">{WORKSPACE_META.recordCount.toLocaleString()}</strong>
              </span>
              <span className="text-[#D0D7E2]">•</span>
              <span>Last analyzed: {WORKSPACE_META.lastUpdatedFull}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Report contents"
              value={exportScope}
              onChange={(e) => setExportScope(e.target.value as ScheduledReport['content'])}
              className="rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-3 py-2 text-xs font-medium text-[#172B45]"
            >
              {REPORT_SCOPES.map((sc) => (
                <option key={sc} value={sc}>
                  {sc}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => handleExport('PDF')}
              disabled={downloadingFormat !== null}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2568B2] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E5696] disabled:opacity-60"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{downloadingFormat === 'PDF' ? 'Preparing PDF...' : 'Download PDF'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleExport('Excel')}
              disabled={downloadingFormat !== null}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3.5 py-2 text-xs font-medium text-[#172B45] transition-colors hover:bg-[#F5F7FA] disabled:opacity-60"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#027A48]" aria-hidden="true" />
              <span>{downloadingFormat === 'Excel' ? 'Preparing Excel...' : 'Download Excel'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* D & F. Scheduled Reports */}
      <section className="space-y-3">
        <div>
          <h2 className="text-[16px] font-semibold text-[#172B45]">Scheduled Reports</h2>
          <p className="text-xs text-[#667085]">
            Automatically generate reports at your preferred frequency.
          </p>
        </div>

        {schedules.length === 0 ? (
          <div className="rounded-xl border border-[#E5EAF0] bg-white px-6 py-10 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#EBF3FB] text-[#2568B2]">
              <CalendarClock className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-3 text-[15px] font-semibold text-[#172B45]">No scheduled reports yet.</h3>
            <p className="mt-1 text-xs text-[#667085]">
              Create a recurring report and let TIQ prepare and deliver your analysis automatically.
            </p>
            <button
              type="button"
              onClick={openCreateSchedule}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#2568B2] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E5696]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Create Schedule
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-[#E5EAF0] bg-white">
            <div className="tiq-table-wrapper">
              <table className="w-full min-w-[720px] border-collapse text-left text-[13px]">
                <thead className="border-b border-[#E5EAF0] bg-[#F5F7FA] text-xs text-[#667085]">
                  <tr>
                    <th scope="col" className="px-5 py-2.5 font-semibold">Report name</th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">Frequency</th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">Next delivery</th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">Recipient</th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">Format</th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">Status</th>
                    <th scope="col" className="px-5 py-2.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAF0]">
                  {schedules.map((s) => (
                    <tr key={s.id} className="hover:bg-[#F5F7FA]/50">
                      <td className="px-5 py-3.5 font-medium text-[#172B45]">
                        <div>{s.name}</div>
                        <div className="text-[11px] font-normal text-[#667085]">{s.content}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#667085]">{s.frequency}</td>
                      <td className="px-4 py-3.5 text-xs text-[#172B45]">{s.nextDelivery}</td>
                      <td className="px-4 py-3.5 text-xs text-[#667085]">{s.recipients}</td>
                      <td className="px-4 py-3.5 text-xs font-medium text-[#172B45]">{s.format}</td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                            s.status === 'Active'
                              ? 'border-[#ABEFC6] bg-[#ECFDF3] text-[#027A48]'
                              : 'border-[#E4E7EC] bg-[#F2F4F7] text-[#475467]'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          {s.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditSchedule(s)}
                            aria-label={`Edit ${s.name}`}
                            className="rounded p-1.5 text-[#667085] hover:bg-[#F5F7FA] hover:text-[#2568B2]"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const nextStatus = s.status === 'Active' ? 'Paused' : 'Active';
                              onUpdateSchedules((prev) =>
                                prev.map((item) =>
                                  item.id === s.id ? { ...item, status: nextStatus } : item
                                )
                              );
                              onShowToast(`Schedule "${s.name}" ${nextStatus.toLowerCase()}.`, 'info');
                            }}
                            aria-label={s.status === 'Active' ? 'Pause schedule' : 'Resume schedule'}
                            className="rounded p-1.5 text-[#667085] hover:bg-[#F5F7FA] hover:text-[#172B45]"
                          >
                            {s.status === 'Active' ? (
                              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Play className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateSchedules((prev) => prev.filter((item) => item.id !== s.id));
                              onShowToast(`Schedule "${s.name}" deleted.`, 'info');
                            }}
                            aria-label={`Delete ${s.name}`}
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
        )}
      </section>

      {/* Guided 8-Step Schedule Creation Drawer */}
      <SideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingId ? 'Edit Scheduled Report' : 'Create Scheduled Report'}
        subtitle={`Step ${step} of 8`}
      >
        <div className="space-y-5 text-xs">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <div
                key={s}
                className={`h-1 flex-1 rounded-full ${
                  s <= step ? 'bg-[#2568B2]' : 'bg-[#E5EAF0]'
                }`}
              />
            ))}
          </div>

          {step === 1 && (
            <div className="space-y-2">
              <h3 className="text-[14px] font-semibold text-[#172B45]">Step 1: Report name</h3>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-[#E5EAF0] px-3 py-2 text-[13px] text-[#172B45]"
              />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-2">
              <h3 className="text-[14px] font-semibold text-[#172B45]">Step 2: Select report content</h3>
              {REPORT_SCOPES.map((sc) => (
                <label
                  key={sc}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-lg border p-3 ${
                    content === sc
                      ? 'border-[#2568B2] bg-[#EBF3FB]/50'
                      : 'border-[#E5EAF0] hover:bg-[#F5F7FA]'
                  }`}
                >
                  <input
                    type="radio"
                    name="sched-content"
                    checked={content === sc}
                    onChange={() => setContent(sc)}
                  />
                  <span className="font-medium text-[#172B45]">{sc}</span>
                </label>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-2">
              <h3 className="text-[14px] font-semibold text-[#172B45]">Step 3: Choose format</h3>
              {(['PDF', 'Excel'] as const).map((fmt) => (
                <label
                  key={fmt}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-lg border p-3 ${
                    format === fmt
                      ? 'border-[#2568B2] bg-[#EBF3FB]/50'
                      : 'border-[#E5EAF0] hover:bg-[#F5F7FA]'
                  }`}
                >
                  <input
                    type="radio"
                    name="sched-fmt"
                    checked={format === fmt}
                    onChange={() => setFormat(fmt)}
                  />
                  <span className="font-medium text-[#172B45]">{fmt}</span>
                </label>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-2">
              <h3 className="text-[14px] font-semibold text-[#172B45]">Step 4: Select frequency</h3>
              {(['Daily', 'Weekly', 'Monthly'] as const).map((freq) => (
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
                    name="sched-freq"
                    checked={frequency === freq}
                    onChange={() => setFrequency(freq)}
                  />
                  <span className="font-medium text-[#172B45]">{freq}</span>
                </label>
              ))}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-2">
              <h3 className="text-[14px] font-semibold text-[#172B45]">Step 5: Delivery date &amp; time</h3>
              <input
                type="text"
                value={deliveryTime}
                onChange={(e) => setDeliveryTime(e.target.value)}
                className="w-full rounded-lg border border-[#E5EAF0] px-3 py-2 text-[13px] text-[#172B45]"
              />
            </div>
          )}

          {step === 6 && (
            <div className="space-y-2">
              <h3 className="text-[14px] font-semibold text-[#172B45]">Step 6: Add recipients</h3>
              <input
                type="text"
                value={recipients}
                onChange={(e) => setRecipients(e.target.value)}
                placeholder="email@company.com"
                className="w-full rounded-lg border border-[#E5EAF0] px-3 py-2 text-[13px] text-[#172B45]"
              />
            </div>
          )}

          {step >= 7 && (
            <div className="space-y-3">
              <h3 className="text-[14px] font-semibold text-[#172B45]">
                {step === 7 ? 'Step 7: Review schedule' : 'Step 8: Ready to create'}
              </h3>
              <dl className="divide-y divide-[#E5EAF0] rounded-lg border border-[#E5EAF0] bg-[#F5F7FA]">
                <div className="flex justify-between px-3.5 py-2">
                  <dt className="text-[#667085]">Name</dt>
                  <dd className="font-medium text-[#172B45]">{name}</dd>
                </div>
                <div className="flex justify-between px-3.5 py-2">
                  <dt className="text-[#667085]">Content</dt>
                  <dd className="font-medium text-[#172B45]">{content}</dd>
                </div>
                <div className="flex justify-between px-3.5 py-2">
                  <dt className="text-[#667085]">Format</dt>
                  <dd className="font-medium text-[#172B45]">{format}</dd>
                </div>
                <div className="flex justify-between px-3.5 py-2">
                  <dt className="text-[#667085]">Frequency</dt>
                  <dd className="font-medium text-[#172B45]">
                    {frequency} ({deliveryTime})
                  </dd>
                </div>
                <div className="flex justify-between px-3.5 py-2">
                  <dt className="text-[#667085]">Recipients</dt>
                  <dd className="font-medium text-[#172B45]">{recipients}</dd>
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

            {step < 8 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(8, s + 1))}
                className="rounded-lg bg-[#2568B2] px-4 py-1.5 font-medium text-white hover:bg-[#1E5696]"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSaveSchedule}
                className="rounded-lg bg-[#2568B2] px-4 py-1.5 font-medium text-white hover:bg-[#1E5696]"
              >
                {editingId ? 'Save Schedule' : 'Create Schedule'}
              </button>
            )}
          </div>
        </div>
      </SideDrawer>
    </div>
  );
};
