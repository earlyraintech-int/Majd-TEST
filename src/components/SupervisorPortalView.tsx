import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Eye, KeyRound, LogOut, RefreshCw } from 'lucide-react';
import { getGradeConfig } from '../data/grades';
import { normalizeStudentCode } from '../services/studentCodeService';
import {
  SupervisorSession,
  clearSavedSupervisorSession,
  getSavedSupervisorSession,
  recordSupervisorUsageEvent,
  verifyAndLoadSupervisorPortal,
} from '../services/supervisorService';
import { GradeLevel, StrandId, StudentRecord, SupervisorActivityType } from '../types/assessment';
import { getStudentGradeLevel } from '../utils/analytics';
import { ClassOverviewView } from './ClassOverviewView';
import { RevisionGuideView } from './RevisionGuideView';
import { StudentUsageAnalyticsView } from './StudentUsageAnalyticsView';
import { WeaknessAnalyticsView } from './WeaknessAnalyticsView';

type SupervisorTab = 'usage' | 'class' | 'analytics' | 'revision';

interface SupervisorPortalViewProps {
  onNavigateParentHome: () => void;
}

function formatSyncTimestamp(iso?: string): string {
  if (!iso) return 'Latest snapshot';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return 'Latest snapshot';
  return parsed.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function SupervisorPortalView({ onNavigateParentHome }: SupervisorPortalViewProps) {

  const [session, setSession] = useState<SupervisorSession | null>(null);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [initializing, setInitializing] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState<SupervisorTab>('usage');
  const [activeGrade, setActiveGrade] = useState<GradeLevel>('grade1');
  const [activeStudentId, setActiveStudentId] = useState('');
  const [revisionFilter, setRevisionFilter] = useState<StrandId | 'all' | 'weak_only'>('all');

  const trackedVisitSessionRef = useRef('');
  const trackedViewKeyRef = useRef('');

  const trackSupervisorAction = useCallback(
    (code: string, activityType: SupervisorActivityType, summary: string, gradeLevel: GradeLevel | '' = '') => {
      void recordSupervisorUsageEvent({
        code,
        activityType,
        summary,
        gradeLevel,
      });
    },
    [],
  );

  const loadWithCode = useCallback(
    async (rawCode: string, isInitialRestore = false) => {
      const bundle = await verifyAndLoadSupervisorPortal(rawCode);
      setSession(bundle.session);
      setStudents(bundle.students);
      setActiveStudentId((prev) => {
        if (prev && bundle.students.some((s) => s.id === prev)) return prev;
        const firstInGrade = bundle.students.find((s) => getStudentGradeLevel(s) === 'grade1');
        return firstInGrade?.id ?? bundle.students[0]?.id ?? '';
      });
      if (!isInitialRestore) {
        setError('');
      }
      if (trackedVisitSessionRef.current !== bundle.session.code) {
        trackedVisitSessionRef.current = bundle.session.code;
        trackedViewKeyRef.current = `usage:all`;
        trackSupervisorAction(
          bundle.session.code,
          'visit',
          'Entered Supervisor Portal (Usage Analytics)',
          '',
        );
      }
    },
    [trackSupervisorAction],
  );

  useEffect(() => {
    let active = true;
    const saved = getSavedSupervisorSession();
    if (!saved) {
      setInitializing(false);
      return;
    }

    setCodeInput(saved.code);
    void (async () => {
      try {
        await loadWithCode(saved.code, true);
      } catch (err) {
        if (!active) return;
        clearSavedSupervisorSession();
        setSession(null);
        setStudents([]);
        setError(
          err instanceof Error
            ? err.message
            : 'Saved supervisor code is no longer active. Please enter a valid code.',
        );
      } finally {
        if (active) {
          setInitializing(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [loadWithCode]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, [activeTab]);

  const handleSubmitCode = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      trackedVisitSessionRef.current = '';
      await loadWithCode(codeInput);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify supervisor code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefresh = async () => {
    if (!session || refreshing) return;
    setRefreshing(true);
    setError('');
    try {
      await loadWithCode(session.code);
      trackSupervisorAction(
        session.code,
        'refresh',
        'Refreshed Supervisor Portal snapshot',
        activeTab === 'usage' ? '' : activeGrade,
      );
    } catch (err) {
      clearSavedSupervisorSession();
      setSession(null);
      setStudents([]);
      setError(err instanceof Error ? err.message : 'Supervisor access code is no longer active.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleExitSupervisorCode = () => {
    clearSavedSupervisorSession();
    trackedVisitSessionRef.current = '';
    trackedViewKeyRef.current = '';
    setSession(null);
    setStudents([]);
    setCodeInput('');
    setError('');
  };

  const handleSelectTab = (nextTab: SupervisorTab) => {
    setActiveTab(nextTab);
    if (!session) return;
    const gradeScope: GradeLevel | '' = nextTab === 'usage' ? '' : activeGrade;
    const viewKey = `${nextTab}:${gradeScope || 'all'}`;
    if (trackedViewKeyRef.current === viewKey) return;
    trackedViewKeyRef.current = viewKey;

    const gradeLabel = gradeScope ? getGradeConfig(gradeScope).label : 'All Grades';
    const labelByTab: Record<SupervisorTab, string> = {
      usage: 'Viewed School Usage Analytics',
      class: `Viewed Class Overview (${gradeLabel})`,
      analytics: `Viewed Weakness Analytics (${gradeLabel})`,
      revision: `Viewed Revision Guide (${gradeLabel})`,
    };
    trackSupervisorAction(session.code, nextTab, labelByTab[nextTab], gradeScope);
  };

  const handleChangeGrade = (nextGrade: GradeLevel) => {
    setActiveGrade(nextGrade);
    setRevisionFilter('all');
    const nextList = students.filter((s) => getStudentGradeLevel(s) === nextGrade);
    setActiveStudentId(nextList[0]?.id ?? '');

    if (!session || activeTab === 'usage') return;
    const viewKey = `${activeTab}:${nextGrade}`;
    if (trackedViewKeyRef.current === viewKey) return;
    trackedViewKeyRef.current = viewKey;

    const gradeLabel = getGradeConfig(nextGrade).label;
    const labelByTab: Record<Exclude<SupervisorTab, 'usage'>, string> = {
      class: `Viewed Class Overview (${gradeLabel})`,
      analytics: `Viewed Weakness Analytics (${gradeLabel})`,
      revision: `Viewed Revision Guide (${gradeLabel})`,
    };
    trackSupervisorAction(session.code, activeTab, labelByTab[activeTab], nextGrade);
  };

  const gradeStudents = students.filter((s) => getStudentGradeLevel(s) === activeGrade);
  const activeStudent = gradeStudents.find((s) => s.id === activeStudentId) ?? gradeStudents[0];
  const activeGradeConfig = getGradeConfig(activeGrade);

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6">
        <div className="text-sm font-medium text-slate-600">Loading Supervisor Portal...</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
        <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
            <button
              type="button"
              onClick={onNavigateParentHome}
              className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
            >
              <img
                src="/assets/aistudio/Screenshot_2026-10-31_110225_7db56bb8.png"
                alt="Majd International School"
                referrerPolicy="no-referrer"
                className="h-8 w-auto object-contain"
              />
              <span className="font-display text-base font-bold tracking-tight text-[#1E3A6D]">
                Majd International School
              </span>
            </button>

            <button
              type="button"
              onClick={onNavigateParentHome}
              className="text-xs font-semibold text-slate-600 hover:text-[#1E3A6D] whitespace-nowrap shrink-0"
            >
              Back to Parent &amp; Learner Portal
            </button>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-4 py-12">
          <form
            onSubmit={handleSubmitCode}
            className="w-full rounded-2xl border border-slate-200 bg-white p-8 space-y-5 shadow-xs"
          >
            <div className="space-y-2 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-[#059669]">
                <Eye className="h-6 w-6" />
              </div>
              <div className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Majd International School
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">Supervisor Portal</h1>
              <p className="text-xs leading-relaxed text-slate-600">
                Enter your Supervisor Access Code to view school-wide Usage Analytics, Class Overview, Revision Guide,
                and Weakness Analytics.
              </p>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-left text-xs font-medium text-red-800">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="supervisor-access-code" className="block text-xs font-semibold text-slate-700">
                Supervisor Access Code
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="supervisor-access-code"
                  type="text"
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(normalizeStudentCode(e.target.value));
                    if (error) setError('');
                  }}
                  placeholder="e.g. SUP-MAJD"
                  maxLength={16}
                  autoComplete="off"
                  autoFocus
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pr-3.5 pl-10 font-mono-tabular text-sm font-bold tracking-widest uppercase text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:normal-case placeholder:text-slate-400 focus:border-[#059669] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || codeInput.trim().length < 3}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#047857] disabled:opacity-50"
            >
              <span>{submitting ? 'Verifying Code...' : 'Enter Supervisor Portal'}</span>
            </button>
          </form>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => handleSelectTab('usage')}
              className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
            >
              <img
                src="/assets/aistudio/Screenshot_2026-10-31_110225_7db56bb8.png"
                alt="Majd International School"
                referrerPolicy="no-referrer"
                className="h-8 w-auto object-contain"
              />
              <span className="font-display text-base font-bold tracking-tight text-[#1E3A6D]">
                Majd International School
              </span>
            </button>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 whitespace-nowrap">
              <Eye className="h-3 w-3" />
              <span>Supervisor View</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={refreshing}
              onClick={handleRefresh}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Refreshing...' : 'Refresh Data'}</span>
            </button>

            <button
              type="button"
              onClick={handleExitSupervisorCode}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Exit Portal</span>
            </button>
          </div>
        </div>

        <div className="border-t border-slate-100 bg-slate-50/70">
          <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-1.5 px-4 py-2 text-xs sm:text-sm font-medium sm:px-6">
            <button
              type="button"
              onClick={() => handleSelectTab('usage')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'usage'
                  ? 'border-[#059669] text-[#047857] font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Usage Analytics
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('class')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'class'
                  ? 'border-[#059669] text-[#047857] font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Class Overview
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('analytics')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'analytics'
                  ? 'border-[#059669] text-[#047857] font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Weakness Analytics
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('revision')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'revision'
                  ? 'border-[#059669] text-[#047857] font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Revision Guide
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 print:max-w-none print:p-0">
        {activeTab === 'usage' && (
          <StudentUsageAnalyticsView students={students} supervisorMode />
        )}

        {activeTab === 'class' && (
          <ClassOverviewView
            gradeLevel={activeGrade}
            onChangeGradeLevel={handleChangeGrade}
            students={gradeStudents}
            onInspectStudent={(studentId) => {
              setActiveStudentId(studentId);
              setActiveTab('analytics');
              if (session) {
                const target = gradeStudents.find((s) => s.id === studentId);
                trackedViewKeyRef.current = `analytics:${activeGrade}:${studentId}`;
                trackSupervisorAction(
                  session.code,
                  'analytics',
                  target
                    ? `Inspected ${target.name} (${activeGradeConfig.label})`
                    : `Viewed Weakness Analytics (${activeGradeConfig.label})`,
                  activeGrade,
                );
              }
            }}
            supervisorMode
          />
        )}

        {activeTab === 'analytics' && (
          <WeaknessAnalyticsView
            gradeLevel={activeGrade}
            onChangeGradeLevel={handleChangeGrade}
            students={gradeStudents}
            activeStudentId={activeStudent?.id ?? ''}
            onSelectStudent={(studentId) => {
              setActiveStudentId(studentId);
              if (session) {
                const target = gradeStudents.find((s) => s.id === studentId);
                const key = `analytics:${activeGrade}:${studentId}`;
                if (trackedViewKeyRef.current !== key && target) {
                  trackedViewKeyRef.current = key;
                  trackSupervisorAction(
                    session.code,
                    'analytics',
                    `Inspected ${target.name} (${activeGradeConfig.label})`,
                    activeGrade,
                  );
                }
              }
            }}
            supervisorMode
          />
        )}

        {activeTab === 'revision' && (
          <RevisionGuideView
            gradeLevel={activeGrade}
            onChangeGradeLevel={handleChangeGrade}
            selectedStrandFilter={revisionFilter}
            onChangeStrandFilter={setRevisionFilter}
            checkedChecklistIds={[]}
            onToggleChecklistItem={() => {}}
            supervisorMode
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs text-slate-500 sm:px-6">
          <span>
            Majd International School · {activeGradeConfig.label} ICT &amp; STEM · Supervisor Oversight ({session.supervisorName})
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <span>
              Synced: <strong className="text-slate-700">{formatSyncTimestamp(session.lastSyncedAt)}</strong> (
              {students.length} students)
            </span>
            <button
              type="button"
              onClick={onNavigateParentHome}
              className="font-medium text-slate-600 hover:text-[#1E3A6D]"
            >
              Parent &amp; Learner Portal
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
