import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  FileText,
  Info,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  DATASET_COLUMNS,
  SOURCE_HISTORY,
  TIME_COLUMNS,
  WORKSPACE_META,
} from '../data/hotelWorkspaceData';
import type { SemanticType, SupportingDocument } from '../types/workspace';
import { SemanticTypeBadge } from '../components/ui/Badges';
import { ModalDialog } from '../components/ui/ModalDialog';
import { Tooltip } from '../components/ui/Tooltip';

interface SourceTabProps {
  workspaceName: string;
  onRenameWorkspace: (name: string) => void;
  onShowToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

const SEMANTIC_TYPES: { value: SemanticType; hint: string }[] = [
  { value: 'Category', hint: 'Text labels or codes used to group and compare records' },
  { value: 'ID', hint: 'Unique identifiers for hotels, bookings, or guests' },
  { value: 'Date', hint: 'Calendar dates used for timelines and trends' },
  { value: 'Quantity', hint: 'Numeric counts, durations, or monetary amounts' },
  { value: 'Other', hint: 'Supporting attributes not used as primary metrics' },
];

export const SourceTab: React.FC<SourceTabProps> = ({
  workspaceName,
  onRenameWorkspace,
  onShowToast,
}) => {
  const [renameModalOpen, setRenameModalOpen] = useState(false);
  const [draftName, setDraftName] = useState(workspaceName);

  const [selectedTimeCol, setSelectedTimeCol] = useState(TIME_COLUMNS[0].name);
  const [pendingTimeCol, setPendingTimeCol] = useState<string | null>(null);

  const [colTypes, setColTypes] = useState<Record<string, SemanticType>>(() => {
    const map: Record<string, SemanticType> = {};
    DATASET_COLUMNS.forEach((c) => {
      map[c.name] = c.semanticType;
    });
    return map;
  });
  const [showAllCols, setShowAllCols] = useState(false);

  const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [lastUploadInfo, setLastUploadInfo] = useState('9 Dec 2026, 19:54 · IHCL_REDUCED.csv');

  const [documents, setDocuments] = useState<SupportingDocument[]>([]);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [historyEntries, setHistoryEntries] = useState(SOURCE_HISTORY);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const activeTimeObj = TIME_COLUMNS.find((t) => t.name === selectedTimeCol) ?? TIME_COLUMNS[0];
  const readableColumns = DATASET_COLUMNS.filter((c) => !c.protected);
  const visibleColumns = showAllCols ? readableColumns : readableColumns.slice(0, 10);

  const handleConfirmTimeChange = () => {
    if (!pendingTimeCol) return;
    const next = TIME_COLUMNS.find((t) => t.name === pendingTimeCol);
    setSelectedTimeCol(pendingTimeCol);
    setPendingTimeCol(null);
    setHistoryEntries((prev) => [
      {
        id: `hist-${Date.now()}`,
        timestamp: 'Just now',
        action: `Time column updated to ${next?.name ?? pendingTimeCol}`,
        user: 'Devansh (Owner)',
        status: 'Updated',
      },
      ...prev,
    ]);
    onShowToast(`Time column updated to ${next?.label}. Trend charts recalculated.`, 'success');
  };

  const handleSimulatedUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadState('uploading');
    setTimeout(() => {
      setUploadState('done');
      setLastUploadInfo(`Just now · ${file.name} (appended)`);
      setHistoryEntries((prev) => [
        {
          id: `hist-${Date.now()}`,
          timestamp: 'Just now',
          action: `Appended rows from ${file.name}`,
          user: 'Devansh (Owner)',
          status: 'Completed',
        },
        ...prev,
      ]);
      onShowToast(`Added new rows from ${file.name}.`, 'success');
    }, 650);
  };

  const handleAddDocument = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toUpperCase() || 'DOC';
    setDocuments((prev) => [
      ...prev,
      {
        id: `doc-${Date.now()}`,
        name: file.name,
        fileType: ext,
        uploadDate: 'Just now',
        status: 'Indexed',
      },
    ]);
    onShowToast(`"${file.name}" added to Additional Knowledge.`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* A. Page Header */}
      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-[#172B45]">
            Data Source &amp; Configuration
          </h1>
          <p className="mt-1 text-[13px] text-[#667085]">
            Manage your dataset, define how TIQ interprets your data and control future updates.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#ECFDF3] px-3 py-1 text-xs font-medium text-[#027A48]">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Connected · {WORKSPACE_META.fileName}
        </span>
      </section>

      {/* B & C. Source Info + Time Configuration side-by-side on desktop */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* B. Source Information */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EBF3FB] text-[#2568B2]">
                <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-[#172B45]">{workspaceName}</h2>
                <p className="mt-0.5 text-xs text-[#667085]">
                  {WORKSPACE_META.sourceType} · {WORKSPACE_META.fileName}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setDraftName(workspaceName);
                setRenameModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] px-2.5 py-1.5 text-xs font-medium text-[#172B45] hover:bg-[#F5F7FA]"
            >
              <Pencil className="h-3.5 w-3.5 text-[#667085]" aria-hidden="true" />
              Rename
            </button>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#E5EAF0] pt-4 text-xs">
            <div>
              <dt className="text-[#667085]">Last data arrival</dt>
              <dd className="mt-0.5 font-medium text-[#172B45]">{WORKSPACE_META.lastUpdated}</dd>
            </div>
            <div>
              <dt className="text-[#667085]">Last updated</dt>
              <dd className="mt-0.5 font-medium text-[#172B45]">{WORKSPACE_META.lastUpdatedFull}</dd>
            </div>
          </dl>
        </section>

        {/* C. Time Column Configuration */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EBF9FC] text-[#0E7490]">
                <Calendar className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-[#172B45]">Time Configuration</h2>
                <p className="mt-0.5 text-xs text-[#667085]">
                  Choose which date column TIQ should use when analyzing trends over time.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2 border-t border-[#E5EAF0] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs">
              <div className="text-[#667085]">
                Selected time column:{' '}
                <strong className="font-semibold text-[#172B45]">{activeTimeObj.label}</strong> (
                <code className="font-mono text-[11px]">{activeTimeObj.name}</code>)
              </div>
              <div className="mt-0.5 text-[#98A2B3]">
                Your time-based charts and trends will use guest {activeTimeObj.label.toLowerCase()}s.
              </div>
            </div>

            <select
              aria-label="Select time column"
              value={selectedTimeCol}
              onChange={(e) => {
                if (e.target.value !== selectedTimeCol) {
                  setPendingTimeCol(e.target.value);
                }
              }}
              className="rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-3 py-1.5 text-xs font-medium text-[#172B45]"
            >
              {TIME_COLUMNS.map((tc) => (
                <option key={tc.name} value={tc.name}>
                  {tc.label} ({tc.name})
                </option>
              ))}
            </select>
          </div>
        </section>
      </div>

      {/* D. Column Interpretation */}
      <section aria-labelledby="col-interp-heading" className="rounded-xl border border-[#E5EAF0] bg-white">
        <div className="flex flex-col justify-between gap-2 border-b border-[#E5EAF0] px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h2 id="col-interp-heading" className="text-[16px] font-semibold text-[#172B45]">
                How TIQ understands your data
              </h2>
              <Tooltip
                text="These classifications help TIQ choose the right charts, aggregations, and AI answers without changing your source file."
                label="Explain column classifications"
              />
            </div>
            <p className="mt-0.5 text-xs text-[#667085]">
              Adjust column classifications if a field should be treated as a Category, ID, Date, Quantity, or Other.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-md bg-[#F5F7FA] px-2.5 py-1 text-[11px] text-[#667085]">
            <Info className="h-3.5 w-3.5 text-[#2568B2]" aria-hidden="true" />
            2 protected columns excluded ({WORKSPACE_META.protectedColumns.join(', ')})
          </span>
        </div>

        <div className="tiq-table-wrapper">
          <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
            <thead className="border-b border-[#E5EAF0] bg-[#F5F7FA] text-xs text-[#667085]">
              <tr>
                <th scope="col" className="px-5 py-2.5 font-semibold">Business meaning</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Column name</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Current classification</th>
                <th scope="col" className="px-5 py-2.5 text-right font-semibold">Change classification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF0]">
              {visibleColumns.map((col) => {
                const currentType = colTypes[col.name] ?? col.semanticType;
                return (
                  <tr key={col.name} className="hover:bg-[#F5F7FA]/50">
                    <td className="px-5 py-3 font-medium text-[#172B45]">{col.businessName}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#667085]">{col.name}</td>
                    <td className="px-4 py-3">
                      <SemanticTypeBadge type={currentType} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <select
                        aria-label={`Classification for ${col.name}`}
                        value={currentType}
                        onChange={(e) => {
                          const nextType = e.target.value as SemanticType;
                          setColTypes((prev) => ({ ...prev, [col.name]: nextType }));
                          onShowToast(
                            `Updated ${col.name} classification to ${nextType}.`,
                            'success'
                          );
                        }}
                        className="rounded-md border border-[#E5EAF0] bg-white px-2.5 py-1 text-xs font-medium text-[#172B45] hover:border-[#2568B2]"
                      >
                        {SEMANTIC_TYPES.map((st) => (
                          <option key={st.value} value={st.value} title={st.hint}>
                            {st.value}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[#E5EAF0] px-5 py-3 text-center">
          <button
            type="button"
            onClick={() => setShowAllCols((v) => !v)}
            className="text-xs font-medium text-[#2568B2] hover:underline"
          >
            {showAllCols ? 'Show fewer columns' : `Show all ${readableColumns.length} columns`}
          </button>
        </div>
      </section>

      {/* E & F. Data Update Management + Supporting Documents */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* E. Data Update Management */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-5">
          <h2 className="text-[15px] font-semibold text-[#172B45]">Keep your data up to date</h2>
          <p className="mt-0.5 text-xs text-[#667085]">
            Add new records to your existing dataset. Uploaded files append rows without replacing historical data.
          </p>

          <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#D0D7E2] bg-[#F5F7FA] px-4 py-6 text-center transition-colors hover:border-[#2568B2] hover:bg-[#EBF3FB]/30">
            <Upload className="h-5 w-5 text-[#2568B2]" aria-hidden="true" />
            <span className="mt-2 text-xs font-semibold text-[#172B45]">
              {uploadState === 'uploading' ? 'Uploading and appending rows...' : 'Add new rows (CSV)'}
            </span>
            <span className="mt-0.5 text-[11px] text-[#667085]">
              Supported format: .csv matching {WORKSPACE_META.columnCount} workspace columns
            </span>
            <input type="file" accept=".csv" onChange={handleSimulatedUpload} className="sr-only" />
          </label>

          <div className="mt-3 flex items-center justify-between text-[11px] text-[#667085]">
            <span>Last upload: {lastUploadInfo}</span>
            {uploadState === 'done' && (
              <span className="font-medium text-[#027A48]">Rows appended</span>
            )}
          </div>
        </section>

        {/* F. Supporting Documents */}
        <section className="flex flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[15px] font-semibold text-[#172B45]">Additional Knowledge</h2>
                <p className="mt-0.5 text-xs text-[#667085]">
                  Add documents that help TIQ understand your business and answer questions with additional context.
                </p>
              </div>
              <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-[#2568B2] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1E5696]">
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add document</span>
                <input
                  type="file"
                  accept=".pdf,.txt,.md,.docx"
                  onChange={handleAddDocument}
                  className="sr-only"
                />
              </label>
            </div>

            {documents.length === 0 ? (
              <div className="mt-5 rounded-lg border border-[#E5EAF0] bg-[#F5F7FA] px-4 py-5 text-center">
                <FileText className="mx-auto h-5 w-5 text-[#98A2B3]" aria-hidden="true" />
                <p className="mt-2 text-xs font-semibold text-[#172B45]">No additional documents yet.</p>
                <p className="mt-0.5 text-[11px] text-[#667085]">
                  Upload policies, business definitions or reference documents to give your AI assistant more context.
                </p>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-[#E5EAF0] rounded-lg border border-[#E5EAF0]">
                {documents.map((doc) => (
                  <li key={doc.id} className="flex items-center justify-between px-3 py-2.5 text-xs">
                    <div className="min-w-0">
                      <div className="truncate font-medium text-[#172B45]">{doc.name}</div>
                      <div className="text-[11px] text-[#667085]">
                        {doc.fileType} · {doc.uploadDate} · {doc.status}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDocuments((prev) => prev.filter((d) => d.id !== doc.id))}
                      aria-label={`Remove ${doc.name}`}
                      className="rounded p-1 text-[#667085] hover:bg-[#FEF3F2] hover:text-[#B42318]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* G. Source History */}
      <section className="rounded-xl border border-[#E5EAF0] bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-[#172B45]">Source History</h2>
          <button
            type="button"
            onClick={() => setHistoryModalOpen(true)}
            className="text-xs font-medium text-[#2568B2] hover:underline"
          >
            View full history
          </button>
        </div>
        <ul className="mt-3 divide-y divide-[#E5EAF0]">
          {historyEntries.slice(0, 3).map((entry) => (
            <li key={entry.id} className="flex flex-col justify-between gap-1 py-2.5 text-xs sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#98A2B3]" aria-hidden="true" />
                <span className="font-medium text-[#172B45]">{entry.action}</span>
              </div>
              <div className="flex items-center gap-3 text-[#667085]">
                <span>{entry.user}</span>
                <span>{entry.timestamp}</span>
                <span className="rounded bg-[#ECFDF3] px-1.5 py-0.5 text-[10px] font-medium text-[#027A48]">
                  {entry.status}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* H. Danger Zone */}
      <section className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2]/50 p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-[14px] font-semibold text-[#B42318]">Danger Zone</h2>
            <p className="mt-0.5 text-xs text-[#667085]">
              Deleting this workspace permanently removes its data, metrics, alerts and conversations.
            </p>
            <p className="mt-1 font-mono text-[11px] text-[#98A2B3]">
              Reference ID: {WORKSPACE_META.id}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDeleteConfirmText('');
              setDeleteModalOpen(true);
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#F04438] bg-white px-3.5 py-2 text-xs font-semibold text-[#B42318] transition-colors hover:bg-[#FEF3F2]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Delete Workspace
          </button>
        </div>
      </section>

      {/* Rename Modal */}
      <ModalDialog
        open={renameModalOpen}
        onClose={() => setRenameModalOpen(false)}
        title="Rename workspace"
        description="Update the display name for this workspace."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (draftName.trim()) {
              onRenameWorkspace(draftName.trim());
              setRenameModalOpen(false);
              onShowToast(`Workspace renamed to "${draftName.trim()}".`, 'success');
            }
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="ws-name-input" className="block text-xs font-medium text-[#172B45]">
              Workspace name
            </label>
            <input
              id="ws-name-input"
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              autoFocus
              className="mt-1.5 w-full rounded-lg border border-[#E5EAF0] px-3 py-2 text-[13px] text-[#172B45] focus:border-[#2568B2]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRenameModalOpen(false)}
              className="rounded-lg border border-[#E5EAF0] px-3.5 py-1.5 text-xs font-medium text-[#172B45] hover:bg-[#F5F7FA]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#2568B2] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#1E5696]"
            >
              Save name
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Time Column Confirmation Modal */}
      <ModalDialog
        open={Boolean(pendingTimeCol)}
        onClose={() => setPendingTimeCol(null)}
        title="Change time column?"
        description="This recalculates time-based charts and findings without altering your underlying CSV file."
      >
        <div className="space-y-4 text-xs text-[#667085]">
          <div className="flex items-start gap-2.5 rounded-lg border border-[#FEDF89] bg-[#FFFAEB] p-3 text-[#B54708]">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Switching from <strong>{selectedTimeCol}</strong> to{' '}
              <strong>{pendingTimeCol}</strong> will trigger a recalculation of Overview trends.
            </span>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPendingTimeCol(null)}
              className="rounded-lg border border-[#E5EAF0] px-3.5 py-1.5 text-xs font-medium text-[#172B45] hover:bg-[#F5F7FA]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmTimeChange}
              className="rounded-lg bg-[#2568B2] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#1E5696]"
            >
              Confirm &amp; recalculate
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* Full History Modal */}
      <ModalDialog
        open={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
        title="Source History"
        description="Complete log of dataset uploads and configuration updates."
      >
        <ul className="divide-y divide-[#E5EAF0]">
          {historyEntries.map((entry) => (
            <li key={entry.id} className="py-2.5 text-xs">
              <div className="font-medium text-[#172B45]">{entry.action}</div>
              <div className="mt-0.5 text-[#667085]">
                {entry.user} · {entry.timestamp} · {entry.status}
              </div>
            </li>
          ))}
        </ul>
      </ModalDialog>

      {/* Delete Workspace Confirmation Modal */}
      <ModalDialog
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete workspace permanently?"
        description="This action cannot be undone. All data, metrics, alerts, and conversations will be removed."
      >
        <div className="space-y-4">
          <div className="text-xs text-[#667085]">
            Type <strong className="text-[#172B45]">{workspaceName}</strong> to confirm deletion:
          </div>
          <input
            type="text"
            value={deleteConfirmText}
            onChange={(e) => setDeleteConfirmText(e.target.value)}
            placeholder={workspaceName}
            className="w-full rounded-lg border border-[#E5EAF0] px-3 py-2 text-[13px] text-[#172B45]"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              autoFocus
              className="rounded-lg border border-[#E5EAF0] px-3.5 py-1.5 text-xs font-medium text-[#172B45] hover:bg-[#F5F7FA]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleteConfirmText !== workspaceName}
              onClick={() => {
                setDeleteModalOpen(false);
                onShowToast('Deletion is disabled in Demo tier.', 'info');
              }}
              className="rounded-lg bg-[#F04438] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#D92D20] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Delete permanently
            </button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
};
