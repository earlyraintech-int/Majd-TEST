import { useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Eye,
  KeyRound,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Users,
} from 'lucide-react';
import { getGradeConfig } from '../data/grades';
import { normalizeStudentCode } from '../services/studentCodeService';
import { SupervisorActivityLogItem, SupervisorActivityType, SupervisorCodeRecord } from '../types/assessment';

interface SupervisorPortalCodeCardProps {
  supervisorCodeRecord: SupervisorCodeRecord | null;
  supervisorActivityLogs?: SupervisorActivityLogItem[];
  onSaveCode: (requestedCode?: string) => Promise<void>;
  onToggleActive?: (active: boolean) => Promise<void>;
  onSyncSnapshots?: () => Promise<void>;
  onOpenSupervisorPortal: () => void;
}

const ACTIVITY_BADGE_LABELS: Record<SupervisorActivityType, string> = {
  visit: 'Sign-In',
  usage: 'Usage Analytics',
  class: 'Class Overview',
  analytics: 'Weakness Analytics',
  revision: 'Revision Guide',
  refresh: 'Refresh',
};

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
  supervisorActivityLogs = [],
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
  const [showActivityLog, setShowActivityLog] = useState(false);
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

            {/* Supervisor Usage Stats Report */}
            {(() => {
              const totalViews =
                supervisorCodeRecord.usageViews +
                supervisorCodeRecord.classOverviewViews +
                supervisorCodeRecord.weaknessAnalyticsViews +
                supervisorCodeRecord.revisionGuideViews;

              return (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-[#059669]" />
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
                        Supervisor Usage Report
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span>
                          Last active:{' '}
                          <strong className="text-slate-800">
                            {supervisorCodeRecord.lastAccessedAt
                              ? formatSyncTime(supervisorCodeRecord.lastAccessedAt)
                              : 'No supervisor visits yet'}
                          </strong>
                        </span>
                      </span>
                      {supervisorActivityLogs.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowActivityLog((prev) => !prev)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                        >
                          <span>
                            {showActivityLog
                              ? 'Hide Activity Log'
                              : `Recent Activity (${supervisorActivityLogs.length})`}
                          </span>
                          {showActivityLog ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : (
                            <ChevronDown className="h-3 w-3" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                      <div className="text-[11px] font-medium text-slate-500">Sessions</div>
                      <div className="mt-0.5 font-mono-tabular text-lg font-bold text-[#1E3A6D]">
                        {supervisorCodeRecord.portalVisits}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                      <div className="text-[11px] font-medium text-slate-500">Total Section Views</div>
                      <div className="mt-0.5 font-mono-tabular text-lg font-bold text-slate-900">
                        {totalViews}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                      <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                        <BarChart3 className="h-3 w-3 text-[#059669]" />
                        <span>Usage</span>
                      </div>
                      <div className="mt-0.5 font-mono-tabular text-lg font-bold text-slate-900">
                        {supervisorCodeRecord.usageViews}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                      <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                        <Users className="h-3 w-3 text-[#1E3A6D]" />
                        <span>Class Overview</span>
                      </div>
                      <div className="mt-0.5 font-mono-tabular text-lg font-bold text-slate-900">
                        {supervisorCodeRecord.classOverviewViews}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                      <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                        <Activity className="h-3 w-3 text-[#D97706]" />
                        <span>Weakness</span>
                      </div>
                      <div className="mt-0.5 font-mono-tabular text-lg font-bold text-slate-900">
                        {supervisorCodeRecord.weaknessAnalyticsViews}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                      <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                        <BookOpen className="h-3 w-3 text-[#4F46E5]" />
                        <span>Revision Guide</span>
                      </div>
                      <div className="mt-0.5 font-mono-tabular text-lg font-bold text-slate-900">
                        {supervisorCodeRecord.revisionGuideViews}
                      </div>
                    </div>
                  </div>

                  {supervisorCodeRecord.lastActivityLabel && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
                      <span>
                        Latest action:{' '}
                        <strong className="text-slate-900">{supervisorCodeRecord.lastActivityLabel}</strong>
                      </span>
                      {supervisorCodeRecord.lastGradeViewed && (
                        <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                          {getGradeConfig(supervisorCodeRecord.lastGradeViewed).label}
                        </span>
                      )}
                    </div>
                  )}

                  {showActivityLog && supervisorActivityLogs.length > 0 && (
                    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                      <div className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-slate-600">
                        Recent Supervisor Activity
                      </div>
                      <ul className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                        {supervisorActivityLogs.map((log) => (
                          <li
                            key={log.id}
                            className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 whitespace-nowrap">
                                {ACTIVITY_BADGE_LABELS[log.activityType]}
                              </span>
                              <span className="truncate font-medium text-slate-800">{log.summary}</span>
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-slate-500 whitespace-nowrap shrink-0">
                              {log.gradeLevel && (
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-700">
                                  {getGradeConfig(log.gradeLevel).label}
                                </span>
                              )}
                              <span>{log.createdAtIso ? formatSyncTime(log.createdAtIso) : 'Just now'}</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })()}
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
