import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  KeyRound,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { normalizeStudentCode } from '../services/studentCodeService';
import { TeacherPortalCodeRecord } from '../types/assessment';

interface TeacherPortalCodeCardProps {
  teacherCodeRecord: TeacherPortalCodeRecord | null;
  onSaveCode: (requestedCode?: string) => Promise<void>;
  onToggleActive?: (active: boolean) => Promise<void>;
  onOpenLearnerPortal: () => void;
  compact?: boolean;
}

export function TeacherPortalCodeCard({
  teacherCodeRecord,
  onSaveCode,
  onToggleActive,
  onOpenLearnerPortal,
  compact = false,
}: TeacherPortalCodeCardProps) {
  const [editing, setEditing] = useState(false);
  const [draftCode, setDraftCode] = useState('');
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const handleCopy = async () => {
    if (!teacherCodeRecord?.code) return;
    try {
      await navigator.clipboard.writeText(teacherCodeRecord.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Unable to copy automatically. Select and copy the code manually.');
    }
  };

  const handleGenerate = async (customCode?: string) => {
    setSaving(true);
    setError('');
    try {
      await onSaveCode(customCode);
      setEditing(false);
      setDraftCode('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save teacher check code.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async () => {
    if (!teacherCodeRecord || !onToggleActive) return;
    setToggling(true);
    setError('');
    try {
      await onToggleActive(!teacherCodeRecord.active);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update code status.');
    } finally {
      setToggling(false);
    }
  };

  if (compact) {
    return (
      <div className="no-print rounded-xl border border-indigo-200 bg-indigo-50/70 px-5 py-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-indigo-200 bg-white text-indigo-700">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-indigo-950">Teacher Check Code for Learner Portal</h2>
                <span className="rounded-md border border-indigo-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-indigo-800 whitespace-nowrap">
                  Excluded from Leaderboard
                </span>
              </div>
              <p className="mt-0.5 text-xs text-indigo-900/80">
                Preview Grades 1–6 games, STEM Lab, notes, and worksheets without counting toward student usage or leaderboard ranks.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {teacherCodeRecord ? (
              <>
                <span
                  className={`rounded-lg border px-3 py-1.5 font-mono-tabular text-sm font-bold tracking-widest ${
                    teacherCodeRecord.active
                      ? 'border-indigo-300 bg-white text-[#1E3A6D]'
                      : 'border-slate-300 bg-slate-100 text-slate-500 line-through'
                  }`}
                >
                  {teacherCodeRecord.code}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-900 hover:bg-indigo-100/60 whitespace-nowrap shrink-0"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={() => handleGenerate()}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#4F46E5] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4338CA] disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>{saving ? 'Generating...' : 'Generate Teacher Check Code'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenLearnerPortal}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#1E3A6D] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#162C54] whitespace-nowrap shrink-0"
            >
              <span>Open Learner Portal</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="no-print rounded-xl border border-indigo-200 bg-white p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-[#4F46E5]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900">Teacher Check Code (Learner Portal Preview)</h2>
              <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-800 whitespace-nowrap">
                Not Added to Leaderboard
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Enter this code on the Learner Portal to unlock and test any class (Grades 1–6). Visits, stars, and activities in Teacher Preview Mode are never saved to student logs or the Student Stars leaderboard.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenLearnerPortal}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1E3A6D] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162C54] whitespace-nowrap shrink-0"
        >
          <span>Open Learner Portal</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {teacherCodeRecord ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-indigo-200 bg-indigo-50/60 px-4 py-3.5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-lg border border-indigo-300 bg-white px-4 py-2 font-mono-tabular text-lg font-bold tracking-widest text-[#1E3A6D]">
                {teacherCodeRecord.code}
              </div>
              <div className="space-y-0.5 text-xs">
                <div className="font-semibold text-slate-900">
                  Status:{' '}
                  <span className={teacherCodeRecord.active ? 'text-emerald-700' : 'text-amber-700'}>
                    {teacherCodeRecord.active ? 'Active for All Grades (1–6)' : 'Paused'}
                  </span>
                </div>
                <div className="text-slate-600">
                  Preview label: <strong className="text-slate-800">{teacherCodeRecord.teacherName}</strong> · Leaderboard excluded
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-900 hover:bg-indigo-100/60 whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Code'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditing((prev) => !prev);
                  setDraftCode(teacherCodeRecord.code);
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
                  {teacherCodeRecord.active ? (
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
                Choose a custom Teacher Check Code (3–16 letters/numbers/hyphens, e.g. <span className="font-mono-tabular font-semibold">TCH-MAJD</span>):
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={draftCode}
                  onChange={(e) => {
                    setDraftCode(normalizeStudentCode(e.target.value));
                    if (error) setError('');
                  }}
                  placeholder="e.g. TCH-MAJD"
                  maxLength={16}
                  aria-label="Custom teacher check code"
                  className="min-h-[36px] w-44 rounded-lg border border-slate-300 bg-white px-3 font-mono-tabular text-xs font-bold tracking-wider uppercase text-slate-900 focus:border-[#4F46E5] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={saving || draftCode.trim().length < 3}
                  className="min-h-[36px] rounded-lg bg-[#4F46E5] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4338CA] disabled:opacity-50 whitespace-nowrap shrink-0"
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
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-dashed border-indigo-200 bg-indigo-50/40 px-5 py-4">
          <div className="text-xs text-slate-700">
            You haven&apos;t generated a Teacher Check Code yet. Create one to check the Learner Portal freely without touching student records or the leaderboard.
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleGenerate()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4338CA] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>{saving ? 'Generating Code...' : 'Generate Teacher Check Code'}</span>
          </button>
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
