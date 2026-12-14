import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Play,
  Printer,
  RefreshCw,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { getGradeConfig } from '../data/grades';
import { subscribeStudentActivityLogs } from '../services/firestoreService';
import { normalizeStudentCode } from '../services/studentCodeService';
import {
  AssessmentPhase,
  GradeLevel,
  MasteryStatus,
  PortalActivityLogItem,
  PortalActivityType,
  StrandId,
  StudentRecord,
} from '../types/assessment';
import { computeStrandBreakdowns, getMasteryLabel, getStudentGradeLevel } from '../utils/analytics';
import { StudentAnalyticsGraphs } from './AnalyticsGraphs';
import { SpeakButton } from './SpeakButton';

interface WeaknessAnalyticsViewProps {
  gradeLevel: GradeLevel;
  onChangeGradeLevel: (grade: GradeLevel) => void;
  students: StudentRecord[];
  activeStudentId: string;
  onSelectStudent: (studentId: string) => void;
  onLaunchTest?: (phase: AssessmentPhase) => void;
  onOpenRevisionStrand?: (strandId: StrandId) => void;
  isKioskMode?: boolean;
  supervisorMode?: boolean;
  onNextStudent?: () => void;
  autoPrintNonce?: number;
  onDeleteStudent?: (studentId: string) => Promise<void>;
  onAssignStudentCode?: (studentId: string, requestedCode?: string) => Promise<string>;
  teacherUid?: string;
  isAdmin?: boolean;
}

const ACTIVITY_TYPE_LABELS: Record<PortalActivityType, string> = {
  visit: 'Portal Visit',
  game: 'Practice Game',
  flashcard: 'Flashcards',
  worksheet: 'Worksheet',
  notes: 'Revision Notes',
};

function StatusIndicator({ status }: { status: MasteryStatus }) {
  if (status === 'mastered') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>{getMasteryLabel(status)}</span>
      </span>
    );
  }
  if (status === 'developing') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        <span>{getMasteryLabel(status)}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
      <span>{getMasteryLabel(status)}</span>
    </span>
  );
}

export function WeaknessAnalyticsView({
  gradeLevel,
  onChangeGradeLevel,
  students,
  activeStudentId,
  onSelectStudent,
  onLaunchTest,
  onOpenRevisionStrand,
  isKioskMode = false,
  supervisorMode = false,
  onNextStudent,
  autoPrintNonce = 0,
  onDeleteStudent,
  onAssignStudentCode,
  teacherUid = '',
  isAdmin = false,
}: WeaknessAnalyticsViewProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [activityLogs, setActivityLogs] = useState<PortalActivityLogItem[]>([]);
  const [editingCode, setEditingCode] = useState(false);
  const [codeDraft, setCodeDraft] = useState('');
  const [savingCode, setSavingCode] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const lastAutoPrintNonceRef = useRef(0);

  useEffect(() => {
    setConfirmingDelete(false);
    setDeleteError('');
    setEditingCode(false);
    setCodeError('');
    setCopiedCode(false);
  }, [activeStudentId, gradeLevel]);

  useEffect(() => {
    if (autoPrintNonce <= 0 || autoPrintNonce === lastAutoPrintNonceRef.current) return;
    lastAutoPrintNonceRef.current = autoPrintNonce;
    const timer = window.setTimeout(() => {
      window.print();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [autoPrintNonce]);

  const gradeConfig = getGradeConfig(gradeLevel);
  const student = students.find((s) => s.id === activeStudentId) ?? students[0];

  useEffect(() => {
    if (isKioskMode || !student?.studentCode || !teacherUid) {
      setActivityLogs([]);
      return undefined;
    }
    return subscribeStudentActivityLogs(student.studentCode, isAdmin, teacherUid, setActivityLogs);
  }, [isKioskMode, student?.studentCode, isAdmin, teacherUid]);

  if (!student) {
    return (
      <section className="space-y-6">
        {!isKioskMode && (
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-slate-900">{gradeConfig.label} Weakness Analytics</h1>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(['grade1', 'grade2', 'grade3', 'grade4', 'grade5', 'grade6'] as GradeLevel[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => onChangeGradeLevel(g)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold ${
                    gradeLevel === g ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {getGradeConfig(g).label}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <h2 className="text-xl font-bold text-slate-900">
            No {gradeConfig.label} Student Profiles {supervisorMode ? 'Synced' : 'Saved'} Yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            {supervisorMode
              ? `No ${gradeConfig.label} student records are available in the synced supervisor snapshot yet.`
              : `Have a ${gradeConfig.label} student type their name and take the Pre-Revision Diagnostic Test first to generate their weakness analytics report.`}
          </p>
          {!supervisorMode && onLaunchTest && (
            <button
              type="button"
              onClick={() => onLaunchTest('pre')}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1E3A6D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#162C54]"
            >
              <Play className="h-4 w-4" />
              <span>Start {gradeConfig.label} Pre-Revision Test</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  const studentGrade = getStudentGradeLevel(student);
  const studentGradeCfg = getGradeConfig(studentGrade);
  const hasAnyAttempt = Boolean(student.preAttempt || student.postAttempt);

  const breakdowns = computeStrandBreakdowns(student);
  const sortedByWeakness = [...breakdowns].sort((a, b) => a.latestPercentage - b.latestPercentage);
  const weakStrands = sortedByWeakness.filter((b) => b.latestPercentage < 80);
  const weakestStrand = sortedByWeakness[0];

  const prePct = student.preAttempt?.percentage ?? null;
  const postPct = student.postAttempt?.percentage ?? null;
  const gainDelta = prePct !== null && postPct !== null ? postPct - prePct : null;

  const reportDateLabel = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const formatAttemptDate = (iso?: string) => {
    if (!iso) return 'Pending';
    const d = new Date(iso);
    return Number.isNaN(d.getTime())
      ? 'Recorded'
      : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <section className="space-y-8 print:space-y-5">
      {/* Formal Printable School Report Header (Shown Only When Printing) */}
      <header className="print-only border-b-2 border-[#1E3A6D] pb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src="/assets/aistudio/Screenshot_2026-10-31_110225_7db56bb8.png"
              alt="Majd International School"
              className="h-11 w-auto shrink-0 object-contain"
            />
            <div className="min-w-0">
              <div className="text-xs font-bold uppercase tracking-wider text-[#1E3A6D]">
                Majd International School
              </div>
              <h1 className="text-xl font-bold text-slate-900">
                Individual Student ICT &amp; STEM Diagnostic Report
              </h1>
            </div>
          </div>
          <div className="shrink-0 whitespace-nowrap text-right text-xs text-slate-600">
            <div>
              Report Date: <strong className="text-slate-900">{reportDateLabel}</strong>
            </div>
            <div>
              Subject: <strong className="text-slate-900">{studentGradeCfg.label} {studentGradeCfg.subject}</strong>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
          <div>
            <span className="text-slate-500">Student: </span>
            <strong className="text-slate-900">{student.name}</strong>
          </div>
          <div>
            <span className="text-slate-500">Class: </span>
            <strong className="text-slate-900">{student.classSection}</strong>
          </div>
          <div>
            <span className="text-slate-500">Pre-Test Date: </span>
            <strong className="text-slate-900">{formatAttemptDate(student.preAttempt?.completedAt)}</strong>
          </div>
          <div>
            <span className="text-slate-500">Post-Test Date: </span>
            <strong className="text-slate-900">{formatAttemptDate(student.postAttempt?.completedAt)}</strong>
          </div>
        </div>
      </header>

      {/* Screen Header & Student Selector */}
      <div className="no-print flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-slate-500">
            {student.name} · {student.classSection} · Majd International School · {studentGradeCfg.label}{' '}
            {studentGradeCfg.subject}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Weakness Identification & Revision Progress
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isKioskMode && (
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(['grade1', 'grade2', 'grade3', 'grade4', 'grade5', 'grade6'] as GradeLevel[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => onChangeGradeLevel(g)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    gradeLevel === g ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {getGradeConfig(g).label}
                </button>
              ))}
            </div>
          )}

          {!isKioskMode && (
            <select
              aria-label="Select student for weakness report"
              value={student.id}
              onChange={(e) => onSelectStudent(e.target.value)}
              className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-[#1E3A6D] focus:outline-none"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.classSection})
                </option>
              ))}
            </select>
          )}

          {!isKioskMode && hasAnyAttempt && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Printer className="h-4 w-4 text-[#1E3A6D]" />
              <span>Print Student Report</span>
            </button>
          )}

          {!isKioskMode && !supervisorMode && onDeleteStudent && (
            <button
              type="button"
              onClick={() => {
                setConfirmingDelete(true);
                setDeleteError('');
              }}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-4 w-4" />
              <span>Remove Student</span>
            </button>
          )}

          {isKioskMode && onNextStudent ? (
            <button
              type="button"
              onClick={onNextStudent}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1E3A6D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#162C54] whitespace-nowrap shrink-0"
            >
              <UserPlus className="h-4 w-4" />
              <span>Done — Next Student</span>
            </button>
          ) : !supervisorMode && onLaunchTest ? (
            !student.preAttempt ? (
              <button
                type="button"
                onClick={() => onLaunchTest('pre')}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1E3A6D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#162C54] whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4" />
                <span>Take Pre-Revision Test</span>
              </button>
            ) : !student.postAttempt ? (
              <button
                type="button"
                onClick={() => onLaunchTest('post')}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#2E8B57] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#236E44] whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4" />
                <span>Take Post-Revision Test</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onLaunchTest('post')}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4" />
                <span>Retake Post-Revision</span>
              </button>
            )
          ) : null}
        </div>
      </div>

      {!isKioskMode && !supervisorMode && confirmingDelete && onDeleteStudent && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-3.5 text-xs text-red-950">
          <div>
            Remove <strong className="font-semibold">{student.name}</strong> ({student.classSection})? This permanently
            deletes their student profile and all saved pre/post test results.
            {deleteError && <div className="mt-1 font-medium text-red-700">{deleteError}</div>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => {
                setConfirmingDelete(false);
                setDeleteError('');
              }}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={async () => {
                setIsDeleting(true);
                setDeleteError('');
                try {
                  await onDeleteStudent(student.id);
                  setConfirmingDelete(false);
                } catch (err) {
                  setDeleteError(err instanceof Error ? err.message : 'Unable to remove student.');
                } finally {
                  setIsDeleting(false);
                }
              }}
              className="rounded-lg bg-red-600 px-3.5 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              {isDeleting ? 'Removing...' : 'Confirm Remove'}
            </button>
          </div>
        </div>
      )}

      {!isKioskMode && (
        <div className="print-break-inside-avoid rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0284C7] text-white">
                <KeyRound className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  {supervisorMode ? 'Home Portal Engagement Summary' : 'Home Portal Activity & Entry Code'}
                </h2>
                <p className="text-xs text-slate-600">
                  {supervisorMode
                    ? `Read-only summary of ${student.name}'s home revision visits, activities, and stars.`
                    : (
                      <>
                        {student.name} enters this entry code on <span className="font-mono-tabular">majdict.vercel.app</span>{' '}
                        to access class revision and log home practice without signing in.
                      </>
                    )}
                </p>
              </div>
            </div>

            {!supervisorMode && (
              <div className="no-print flex flex-wrap items-center gap-2">
              {editingCode && onAssignStudentCode ? (
                <>
                  <input
                    type="text"
                    value={codeDraft}
                    onChange={(e) => setCodeDraft(normalizeStudentCode(e.target.value))}
                    placeholder="e.g. K7M"
                    maxLength={16}
                    className="min-h-[34px] w-32 rounded-lg border border-slate-300 bg-white px-2.5 font-mono-tabular text-xs font-bold uppercase text-slate-900 focus:border-[#1E3A6D] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={savingCode}
                    onClick={async () => {
                      setSavingCode(true);
                      setCodeError('');
                      try {
                        await onAssignStudentCode(student.id, codeDraft);
                        setEditingCode(false);
                      } catch (err) {
                        setCodeError(err instanceof Error ? err.message : 'Unable to save student code.');
                      } finally {
                        setSavingCode(false);
                      }
                    }}
                    className="rounded-lg bg-[#1E3A6D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#162C54] disabled:opacity-50"
                  >
                    {savingCode ? 'Saving...' : 'Save Code'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCode(false);
                      setCodeError('');
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <div className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 font-mono-tabular text-sm font-bold tracking-widest text-[#1E3A6D]">
                    {student.studentCode ?? 'Not Assigned'}
                  </div>
                  {student.studentCode && (
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(student.studentCode ?? '');
                        setCopiedCode(true);
                        window.setTimeout(() => setCopiedCode(false), 1800);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                    </button>
                  )}
                  {onAssignStudentCode && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCode(true);
                          setCodeDraft(student.studentCode ?? '');
                          setCodeError('');
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                      >
                        {student.studentCode ? 'Edit Code' : 'Assign Code'}
                      </button>
                      <button
                        type="button"
                        disabled={savingCode}
                        onClick={async () => {
                          setSavingCode(true);
                          setCodeError('');
                          try {
                            await onAssignStudentCode(student.id);
                          } catch (err) {
                            setCodeError(err instanceof Error ? err.message : 'Unable to generate student code.');
                          } finally {
                            setSavingCode(false);
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>New Random</span>
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
            )}
          </div>

          {codeError && (
            <div className="no-print rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
              {codeError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
              <div className="text-[11px] font-medium text-slate-500">Portal Visits</div>
              <div className="mt-0.5 font-mono-tabular text-lg font-bold text-slate-900">
                {student.portalStats?.portalVisits ?? 0}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
              <div className="text-[11px] font-medium text-slate-500">Games Done</div>
              <div className="mt-0.5 font-mono-tabular text-lg font-bold text-slate-900">
                {student.portalStats?.gamesCompleted ?? 0}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
              <div className="text-[11px] font-medium text-slate-500">Flashcards</div>
              <div className="mt-0.5 font-mono-tabular text-lg font-bold text-slate-900">
                {student.portalStats?.flashcardsReviewed ?? 0}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
              <div className="text-[11px] font-medium text-slate-500">Worksheets</div>
              <div className="mt-0.5 font-mono-tabular text-lg font-bold text-slate-900">
                {student.portalStats?.worksheetsCompleted ?? 0}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
              <div className="text-[11px] font-medium text-slate-500">Notes Views</div>
              <div className="mt-0.5 font-mono-tabular text-lg font-bold text-slate-900">
                {student.portalStats?.notesViewed ?? 0}
              </div>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5">
              <div className="text-[11px] font-medium text-amber-800">Portal Stars</div>
              <div className="mt-0.5 font-mono-tabular text-lg font-bold text-amber-900">
                {student.portalStats?.starsEarned ?? 0}★
              </div>
            </div>
          </div>

          {activityLogs.length > 0 ? (
            <div className="space-y-2 pt-1">
              <div className="text-xs font-semibold text-slate-700">Recent Home Portal Activity</div>
              <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                {activityLogs.slice(0, 6).map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700 whitespace-nowrap shrink-0">
                        {ACTIVITY_TYPE_LABELS[log.activityType]}
                      </span>
                      <span className="truncate text-slate-800">{log.summary}</span>
                    </div>
                    <div className="flex items-center gap-3 font-mono-tabular text-[11px] text-slate-500 shrink-0">
                      {log.starsDelta > 0 && (
                        <span className="font-semibold text-amber-700">+{log.starsDelta}★</span>
                      )}
                      <span>
                        {log.createdAtIso
                          ? new Date(log.createdAtIso).toLocaleString('en-GB', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'Just now'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-500">
              No home portal activity recorded yet for {student.name}.
            </div>
          )}
        </div>
      )}

      {!hasAnyAttempt ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            No diagnostic tests recorded yet for {student.name}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            {supervisorMode
              ? `Diagnostic Pre-Revision and Post-Revision scores for ${student.name} will appear here once completed.`
              : `Start with the Pre-Revision Test (Form A) to measure baseline understanding across all ${studentGradeCfg.units.length} ICT & STEM units and automatically highlight areas needing revision.`}
          </p>
          {!supervisorMode && onLaunchTest && (
            <button
              type="button"
              onClick={() => onLaunchTest('pre')}
              className="no-print mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1E3A6D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#162C54]"
            >
              <Play className="h-4 w-4" />
              <span>Begin Pre-Revision Test</span>
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Summary Voice Bar for Student Report */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <div className="text-xs font-medium text-slate-600">
              Listening summary available for <strong className="text-slate-900">{student.name}</strong>’s scores and
              strand performance
            </div>
            <SpeakButton
              speechId={`report-summary-${student.id}`}
              label="Read Report Summary"
              stopLabel="Stop Reading"
              text={`Weakness report for ${student.name}, ${student.classSection}, ${studentGradeCfg.label}. Pre-revision score: ${prePct !== null ? `${prePct} percent` : 'not yet taken'}. Post-revision score: ${postPct !== null ? `${postPct} percent` : 'pending'}. ${gainDelta !== null ? `Learning gain: ${gainDelta >= 0 ? 'plus ' : ''}${gainDelta} percent. ` : ''}${weakStrands.length > 0 ? `Weak strands needing revision: ${weakStrands.map((w) => `${w.strand.title} at ${w.latestPercentage} percent`).join(', ')}.` : 'All curriculum strands are mastered at 80 percent or higher.'}`}
            />
          </div>

          {/* 4-Column KPI Strip */}
          <div className="print-break-inside-avoid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 print:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-medium text-slate-500">Pre-Revision Baseline</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono-tabular text-3xl font-bold text-slate-900">
                  {prePct !== null ? `${prePct}%` : '—'}
                </span>
                {student.preAttempt && (
                  <span className="font-mono-tabular text-xs text-slate-500">
                    {student.preAttempt.score}/{student.preAttempt.totalQuestions} correct
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-medium text-slate-500">Post-Revision Score</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono-tabular text-3xl font-bold text-slate-900">
                  {postPct !== null ? `${postPct}%` : 'Pending'}
                </span>
                {student.postAttempt && (
                  <span className="font-mono-tabular text-xs text-slate-500">
                    {student.postAttempt.score}/{student.postAttempt.totalQuestions} correct
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-medium text-slate-500">Revision Learning Gain</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span
                  className={`font-mono-tabular text-3xl font-bold ${
                    gainDelta === null
                      ? 'text-slate-400'
                      : gainDelta >= 0
                      ? 'text-emerald-700'
                      : 'text-red-700'
                  }`}
                >
                  {gainDelta === null ? '—' : `${gainDelta >= 0 ? '+' : ''}${gainDelta}%`}
                </span>
                <span className="text-xs text-slate-500">
                  {gainDelta === null ? 'Complete post-test' : 'Pre to Post change'}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-medium text-slate-500">Priority Focus Area</div>
              <div className="mt-2">
                <div className="truncate text-base font-bold text-slate-900">
                  {weakestStrand.latestPercentage < 80 ? weakestStrand.strand.shortTitle : 'All Strands Mastered'}
                </div>
                <div className="mt-0.5 font-mono-tabular text-xs text-slate-500">
                  {weakestStrand.latestPercentage < 80
                    ? `${weakestStrand.latestPercentage}% · Units ${weakestStrand.strand.units.join(', ')}`
                    : 'Ready for end-of-term exam'}
                </div>
              </div>
            </div>
          </div>

          {/* Visual Analytics Graphs */}
          <StudentAnalyticsGraphs breakdowns={breakdowns} />

          {/* Strand Mastery Comparison List */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Strand Mastery Breakdown</h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Target readiness threshold is 80%. Strands below 80% are flagged for targeted revision.
                </p>
              </div>
              <div className="flex items-center gap-5 text-xs text-slate-600">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-xs bg-slate-300" />
                  <span>Pre-Revision</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#1E3A6D]" />
                  <span>Post-Revision</span>
                </span>
              </div>
            </div>

            <div className="mt-5 divide-y divide-slate-200">
              {breakdowns.map((item) => (
                <div
                  key={item.strand.id}
                  className="print-break-inside-avoid grid grid-cols-1 items-center gap-4 py-4 md:grid-cols-12 print:grid-cols-12"
                >
                  <div className="md:col-span-4 print:col-span-4">
                    <div className="text-sm font-semibold text-slate-900">{item.strand.title}</div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      Units {item.strand.units.join(', ')}
                      {item.gainDelta !== null && (
                        <>
                          {' · '}
                          <span
                            className={`font-mono-tabular font-semibold ${
                              item.gainDelta >= 0 ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {item.gainDelta >= 0 ? `+${item.gainDelta}%` : `${item.gainDelta}%`} gain
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 md:col-span-5 print:col-span-5">
                    {item.prePercentage !== null && (
                      <div className="flex items-center gap-3">
                        <span className="w-9 text-[11px] font-medium text-slate-500">Pre</span>
                        <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-slate-400"
                            style={{ width: `${Math.max(item.prePercentage, 3)}%` }}
                          />
                        </div>
                        <span className="w-10 text-right font-mono-tabular text-xs font-medium text-slate-700">
                          {item.prePercentage}%
                        </span>
                      </div>
                    )}

                    {item.postPercentage !== null && (
                      <div className="flex items-center gap-3">
                        <span className="w-9 text-[11px] font-medium text-slate-700">Post</span>
                        <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#1E3A6D]"
                            style={{ width: `${Math.max(item.postPercentage, 3)}%` }}
                          />
                        </div>
                        <span className="w-10 text-right font-mono-tabular text-xs font-semibold text-slate-900">
                          {item.postPercentage}%
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 md:col-span-3 md:justify-end print:col-span-3 print:justify-end">
                    <StatusIndicator status={item.status} />
                    {!isKioskMode && !supervisorMode && onOpenRevisionStrand && item.latestPercentage < 80 && (
                      <button
                        type="button"
                        onClick={() => onOpenRevisionStrand(item.strand.id)}
                        className="no-print inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-[#1E3A6D] transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                      >
                        <span>Revise</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Printable Teacher Sign-Off Footer (Shown Only When Printing) */}
          <footer className="print-only print-break-inside-avoid rounded-xl border border-slate-300 p-5 space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-700">
                Teacher Remarks &amp; Home Revision Guidance
              </div>
              <div className="border-b border-slate-300 pt-5" />
              <div className="border-b border-slate-300 pt-5" />
            </div>
            <div className="max-w-xs pt-4 text-xs text-slate-700">
              <div className="border-b border-slate-400 pb-6" />
              <div className="mt-1.5 font-semibold">Teacher Signature &amp; Date</div>
            </div>
          </footer>
        </>
      )}
    </section>
  );
}
