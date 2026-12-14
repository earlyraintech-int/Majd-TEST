import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Eye,
  KeyRound,
  PauseCircle,
  PlayCircle,
  RefreshCw,
} from 'lucide-react';
import { normalizeStudentCode } from '../services/studentCodeService';
import { SupervisorCodeRecord } from '../types/assessment';

interface SupervisorPortalCodeCardProps {
  supervisorCodeRecord: SupervisorCodeRecord | null;
  onSaveCode: (requestedCode?: string) => Promise<void>;
  onToggleActive?: (active: boolean) => Promise<void>;
  onSyncSnapshots?: () => Promise<void>;
  onOpenSupervisorPortal: () => void;
}

function formatSyncTime(iso?: string): string {
  if (!iso) return 'Not synced yet';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Synced';
  return d.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function SupervisorPortalCodeCard({
  supervisorCodeRecord,
  onSaveCode,
  onToggleActive,
  onSyncSnapshots,
  onOpenSupervisorPortal,
}: SupervisorPortalCodeCardProps) {
  const [editing, setEditing] = useState(false);
  const [draftCode, setDraftCode] = useState('');
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  const handleCopyCode = async () => {
    if (!supervisorCodeRecord?.code) return;
    try {
      await navigator.clipboard.writeText(supervisorCodeRecord.code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setError('Unable to copy automatically. Select and copy the code manually.');
    }
  };

  const handleCopyLink = async () => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}/supervisor`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setError('Unable to copy link automatically.');
    }
  };

  const handleGenerate = async (customCode?: string) => {
    setSaving(true);
    setError('');
    setStatusMessage('');
    try {
      await onSaveCode(customCode);
      setEditing(false);
      setDraftCode('');
      setStatusMessage('Supervisor access code saved and school analytics snapshot synced.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save supervisor access code.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async () => {
    if (!supervisorCodeRecord || !onToggleActive) return;
    setToggling(true);
    setError('');
    setStatusMessage('');
    try {
      await onToggleActive(!supervisorCodeRecord.active);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update supervisor code status.');
    } finally {
      setToggling(false);
    }
  };

  const handleManualSync = async () => {
    if (!onSyncSnapshots) return;
    setSyncing(true);
    setError('');
    setStatusMessage('');
    try {
      await onSyncSnapshots();
      setStatusMessage('Synced latest Usage Analytics, Class Overview, and Weakness Analytics to the Supervisor Portal.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sync supervisor analytics snapshot.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="no-print rounded-xl border border-emerald-200 bg-white p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-[#059669]">
            <Eye className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900">Supervisor Portal Access Code</h2>
              <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 whitespace-nowrap">
                Read-Only Oversight
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Share this code with a school supervisor to view Usage Analytics (without individual student report links), Class Overview, Revision Guide, and Weakness Analytics in read-only mode.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedLink ? 'Link Copied!' : 'Copy /supervisor Link'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSupervisorPortal}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#059669] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#047857] whitespace-nowrap shrink-0"
          >
            <span>Open Supervisor Portal</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {supervisorCodeRecord ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/50 px-4 py-3.5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-lg border border-emerald-300 bg-white px-4 py-2 font-mono-tabular text-lg font-bold tracking-widest text-[#1E3A6D]">
                {supervisorCodeRecord.code}
              </div>
              <div className="space-y-0.5 text-xs">
                <div className="font-semibold text-slate-900">
                  Status:{' '}
                  <span className={supervisorCodeRecord.active ? 'text-emerald-700' : 'text-amber-700'}>
                    {supervisorCodeRecord.active ? 'Active (Read-Only Access)' : 'Paused'}
                  </span>
                </div>
                <div className="text-slate-600">
                  Synced <strong className="text-slate-800">{supervisorCodeRecord.totalStudentsSynced}</strong> students ·{' '}
                  {formatSyncTime(supervisorCodeRecord.lastSyncedAt)}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100/60 whitespace-nowrap shrink-0"
              >
                {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
              </button>

              {onSyncSnapshots && (
                <button
                  type="button"
                  disabled={syncing}
                  onClick={handleManualSync}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
                  <span>{syncing ? 'Syncing...' : 'Sync Data'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setEditing((prev) => !prev);
                  setDraftCode(supervisorCodeRecord.code);
                  setError('');
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <span>{editing ? 'Close Edit' : 'Customize Code'}</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => handleGenerate()}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${saving ? 'animate-spin' : ''}`} />
                <span>New Random Code</span>
              </button>

              {onToggleActive && (
                <button
                  type="button"
                  disabled={toggling}
                  onClick={handleToggleActive}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {supervisorCodeRecord.active ? (
                    <>
                      <PauseCircle className="h-3.5 w-3.5 text-amber-600" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <PlayCircle className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Enable</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {editing && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleGenerate(draftCode);
              }}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3"
            >
              <div className="text-xs font-medium text-slate-700">
                Choose a custom Supervisor Code (3–16 letters/numbers/hyphens, e.g.{' '}
                <span className="font-mono-tabular font-semibold">SUP-MAJD</span>):
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={draftCode}
                  onChange={(e) => {
                    setDraftCode(normalizeStudentCode(e.target.value));
                    if (error) setError('');
                  }}
                  placeholder="e.g. SUP-MAJD"
                  maxLength={16}
                  aria-label="Custom supervisor access code"
                  className="min-h-[36px] w-44 rounded-lg border border-slate-300 bg-white px-3 font-mono-tabular text-xs font-bold tracking-wider uppercase text-slate-900 focus:border-[#059669] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={saving || draftCode.trim().length < 3}
                  className="min-h-[36px] rounded-lg bg-[#059669] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#047857] disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {saving ? 'Saving...' : 'Save Code'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setError('');
                  }}
                  className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-dashed border-emerald-200 bg-emerald-50/40 px-5 py-4">
          <div className="text-xs text-slate-700">
            Generate a Supervisor Access Code so academic supervisors can review Usage Analytics, Class Overview, Revision Guide, and Weakness Analytics without signing in as administrator.
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleGenerate()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-[#047857] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>{saving ? 'Generating Code...' : 'Generate Supervisor Code'}</span>
          </button>
        </div>
      )}

      {statusMessage && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {statusMessage}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}
    </div>
  );
}
