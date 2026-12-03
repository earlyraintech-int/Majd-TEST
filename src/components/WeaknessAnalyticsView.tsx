import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ListChecks,
  Play,
  Printer,
  Trash2,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { getGradeConfig, getQuestionsByGradeAndPhase } from '../data/grades';
import { AssessmentPhase, GradeLevel, MasteryStatus, StrandId, StudentRecord } from '../types/assessment';
import { computeStrandBreakdowns, getMasteryLabel, getStudentGradeLevel } from '../utils/analytics';
import { StudentAnalyticsGraphs } from './AnalyticsGraphs';
import { SpeakButton } from './SpeakButton';

interface WeaknessAnalyticsViewProps {
  gradeLevel: GradeLevel;
  onChangeGradeLevel: (grade: GradeLevel) => void;
  students: StudentRecord[];
  activeStudentId: string;
  onSelectStudent: (studentId: string) => void;
  onLaunchTest: (phase: AssessmentPhase) => void;
  onOpenRevisionStrand: (strandId: StrandId) => void;
  isKioskMode?: boolean;
  onNextStudent?: () => void;
  autoPrintNonce?: number;
  onDeleteStudent?: (studentId: string) => Promise<void>;
}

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
  onNextStudent,
  autoPrintNonce = 0,
  onDeleteStudent,
}: WeaknessAnalyticsViewProps) {
  const [reviewMode, setReviewMode] = useState<'weaknesses' | 'full_test'>('weaknesses');
  const [inspectedPhase, setInspectedPhase] = useState<AssessmentPhase>('pre');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const lastAutoPrintNonceRef = useRef(0);

  useEffect(() => {
    setConfirmingDelete(false);
    setDeleteError('');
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
            No {gradeConfig.label} Student Profiles Saved Yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Have a {gradeConfig.label} student type their name and take the Pre-Revision Diagnostic Test first to
            generate their weakness analytics report.
          </p>
          <button
            type="button"
            onClick={() => onLaunchTest('pre')}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1E3A6D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#162C54]"
          >
            <Play className="h-4 w-4" />
            <span>Start {gradeConfig.label} Pre-Revision Test</span>
          </button>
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

  const activeAttempt =
    inspectedPhase === 'post' && student.postAttempt
      ? student.postAttempt
      : inspectedPhase === 'pre' && student.preAttempt
      ? student.preAttempt
      : student.postAttempt ?? student.preAttempt;

  const activePhaseQuestions = activeAttempt ? getQuestionsByGradeAndPhase(studentGrade, activeAttempt.phase) : [];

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
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/Screenshot_2026-10-31_110225_7db56bb8.png"
              alt="Majd International School"
              className="h-11 w-auto object-contain"
            />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#1E3A6D]">
                Majd International School
              </div>
              <h1 className="text-xl font-bold text-slate-900">
                Individual Student ICT &amp; STEM Diagnostic Report
              </h1>
            </div>
          </div>
          <div className="text-right text-xs text-slate-600">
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

          {!isKioskMode && onDeleteStudent && (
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
          ) : !student.preAttempt ? (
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
          )}
        </div>
      </div>

      {!isKioskMode && confirmingDelete && onDeleteStudent && (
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

      {!hasAnyAttempt ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            No diagnostic tests recorded yet for {student.name}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Start with the Pre-Revision Test (Form A) to measure baseline understanding across all{' '}
            {studentGradeCfg.units.length} ICT & STEM units and automatically highlight areas needing revision.
          </p>
          <button
            type="button"
            onClick={() => onLaunchTest('pre')}
            className="no-print mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1E3A6D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#162C54]"
          >
            <Play className="h-4 w-4" />
            <span>Begin Pre-Revision Test</span>
          </button>
        </div>
      ) : (
        <>
          {/* Summary Voice Bar for Student Report */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <div className="text-xs font-medium text-slate-600">
              Listening summary available for <strong className="text-slate-900">{student.name}</strong>’s scores,
              strands, and missed questions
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
                    {!isKioskMode && item.latestPercentage < 80 && (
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

          {/* Toggle between Identified Weaknesses vs Full 18-Question Submitted Test Inspection */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {reviewMode === 'weaknesses'
                    ? 'Identified Weaknesses & Missed Questions'
                    : 'Submitted Test Answer Sheet'}
                </h2>
                <p className="text-xs text-slate-600">
                  {reviewMode === 'weaknesses'
                    ? weakStrands.length > 0
                      ? `Ordered from lowest score to highest so ${student.name} focuses on the biggest gaps first.`
                      : `${student.name} achieved 80% or higher in every curriculum strand.`
                    : `Inspect every question and response recorded for ${student.name}.`}
                </p>
              </div>

              <div className="no-print flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setReviewMode('weaknesses')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    reviewMode === 'weaknesses' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Weaknesses Only
                </button>
                <button
                  type="button"
                  onClick={() => setReviewMode('full_test')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    reviewMode === 'full_test' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <ListChecks className="h-3.5 w-3.5" />
                  <span>Full Test Answers (18 Qs)</span>
                </button>
              </div>
            </div>

            {reviewMode === 'full_test' && activeAttempt ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                  <div className="text-sm font-semibold text-slate-900">
                    {activeAttempt.phase === 'pre' ? 'Pre-Revision Test (Form A)' : 'Post-Revision Test (Form B)'}{' '}
                    · <span className="font-mono-tabular">{activeAttempt.score}/{activeAttempt.totalQuestions}</span> (
                    <span className="font-mono-tabular">{activeAttempt.percentage}%</span>)
                  </div>

                  {student.preAttempt && student.postAttempt && (
                    <div className="no-print flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setInspectedPhase('pre')}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                          activeAttempt.phase === 'pre'
                            ? 'bg-[#1E3A6D] text-white'
                            : 'border border-slate-200 text-slate-700'
                        }`}
                      >
                        View Pre-Test
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectedPhase('post')}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                          activeAttempt.phase === 'post'
                            ? 'bg-[#1E3A6D] text-white'
                            : 'border border-slate-200 text-slate-700'
                        }`}
                      >
                        View Post-Test
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-4 divide-y divide-slate-200">
                  {activePhaseQuestions.map((q, idx) => {
                    const ans = activeAttempt.answers.find((a) => a.questionId === q.id);
                    const isCorrect = ans?.isCorrect ?? false;
                    const selectedIdx = ans?.selectedIndex ?? -1;

                    return (
                      <div key={q.id} className="py-4 first:pt-1 last:pb-0 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-medium text-slate-500">
                            Q{idx + 1} · {q.unitLabel}
                          </span>
                          <div className="flex items-center gap-3">
                            {isCorrect ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>Correct</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                                <XCircle className="h-3.5 w-3.5" />
                                <span>Incorrect</span>
                              </span>
                            )}
                            <SpeakButton
                              compact
                              speechId={`full-ans-${student.id}-${q.id}`}
                              label="Listen"
                              className="no-print"
                              text={`Question ${idx + 1}: ${q.prompt}. Student answered: ${selectedIdx >= 0 ? q.options[selectedIdx] : 'No answer selected'}. Correct answer: ${q.options[q.correctIndex]}.`}
                            />
                          </div>
                        </div>
                        <div className="text-sm font-semibold text-slate-900">{q.prompt}</div>
                        <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                          <div
                            className={`rounded-lg border px-3 py-2 ${
                              isCorrect
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                                : 'border-red-200 bg-red-50 text-red-900'
                            }`}
                          >
                            <span className="font-semibold">Student answered: </span>
                            {selectedIdx >= 0 ? q.options[selectedIdx] : 'No answer selected'}
                          </div>
                          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-800">
                            <span className="font-semibold">Correct answer: </span>
                            {q.options[q.correctIndex]}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : weakStrands.length === 0 ? (
              <div className="print-break-inside-avoid rounded-xl border border-emerald-200 bg-emerald-50 p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-700 shrink-0" />
                  <div>
                    <h3 className="text-base font-semibold text-emerald-950">Exam Readiness Confirmed</h3>
                    <p className="mt-1 text-sm text-emerald-900">
                      All {breakdowns.length} ICT &amp; STEM strands are at or above the 80% mastery threshold.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {weakStrands.map((weak) => (
                  <div key={weak.strand.id} className="rounded-xl border border-slate-200 bg-white p-6">
                    <div className="print-break-inside-avoid flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <StatusIndicator status={weak.status} />
                          <span className="text-xs text-slate-500">
                            Units {weak.strand.units.join(', ')} · Latest score{' '}
                            <strong className="font-mono-tabular text-slate-900">{weak.latestPercentage}%</strong>
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-base font-semibold text-slate-900">{weak.strand.title}</h3>
                        <p className="mt-0.5 text-xs text-slate-600">{weak.strand.description}</p>
                      </div>

                      <div className="no-print flex flex-wrap items-center gap-2">
                        <SpeakButton
                          compact
                          speechId={`weak-strand-${student.id}-${weak.strand.id}`}
                          label="Listen"
                          text={`${weak.strand.title}, Units ${weak.strand.units.join(', ')}. Latest score: ${weak.latestPercentage} percent. ${weak.strand.description}. ${weak.missedQuestions.length} missed ${weak.missedQuestions.length === 1 ? 'question' : 'questions'}.`}
                        />
                        {!isKioskMode && (
                          <button
                            type="button"
                            onClick={() => onOpenRevisionStrand(weak.strand.id)}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A6D] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162C54] whitespace-nowrap shrink-0"
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            <span>Study Units {weak.strand.units.join(', ')}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {weak.missedQuestions.length > 0 ? (
                      <div className="mt-4 divide-y divide-slate-200">
                        {weak.missedQuestions.map(({ question, selectedIndex }) => (
                          <div key={question.id} className="print-break-inside-avoid py-4 first:pt-1 last:pb-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="text-xs font-medium text-slate-500">
                                {question.unitLabel} · Skill: {question.skillTested}
                              </div>
                              <SpeakButton
                                compact
                                speechId={`missed-q-${student.id}-${question.id}`}
                                label="Listen"
                                className="no-print"
                                text={`${question.unitLabel}. ${question.prompt}. Student answered: ${selectedIndex >= 0 ? question.options[selectedIndex] : 'No answer selected'}. Correct answer: ${question.options[question.correctIndex]}. Summary Note Review: ${question.explanation}`}
                              />
                            </div>
                            <div className="mt-1 text-sm font-semibold text-slate-900">{question.prompt}</div>

                            <div className="mt-2.5 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-900">
                                <span className="font-semibold">Student answered: </span>
                                {selectedIndex >= 0 ? question.options[selectedIndex] : 'No answer selected'}
                              </div>
                              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-900">
                                <span className="font-semibold">Correct answer: </span>
                                {question.options[question.correctIndex]}
                              </div>
                            </div>

                            <p className="mt-2 text-xs leading-relaxed text-slate-600">
                              <strong className="text-slate-800">Summary Note Review: </strong>
                              {question.explanation}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 text-xs text-slate-600">
                        Review Units {weak.strand.units.join(', ')} in the Revision Guide before taking the
                        Post-Revision assessment.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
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
