import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { useEffect, useMemo, useState } from 'react';
import { Lock, LockOpen, LogIn, LogOut } from 'lucide-react';
import { AssessmentView } from './components/AssessmentView';
import { ClassOverviewView } from './components/ClassOverviewView';
import { ParentPage, ParentPortalView } from './components/ParentPortalView';
import { RevisionGuideView } from './components/RevisionGuideView';
import { BrowserVoiceBar } from './components/SpeakButton';
import { StudentInviteNotesView } from './components/StudentInviteNotesView';
import { StudentStarsView } from './components/StudentStarsView';
import { StudentUsageAnalyticsView } from './components/StudentUsageAnalyticsView';
import { SupervisorPortalView } from './components/SupervisorPortalView';
import { TeacherExamWorksheetView } from './components/TeacherExamWorksheetView';
import { WeaknessAnalyticsView } from './components/WeaknessAnalyticsView';
import { SpeechProvider, useSpeech } from './context/SpeechContext';
import { getGradeConfig } from './data/grades';
import { isStemLabSupportedGrade } from './data/stemLabTasks';
import { auth, googleProvider } from './firebase';
import {
  BulkStarUpdateEntry,
  assignStudentCodeInFirestore,
  backfillMissingStudentCodesInFirestore,
  bulkUpdateStudentStarsInFirestore,
  createOrUpdateTeacherPortalCode,
  createStudentInFirestore,
  deleteStudentFromFirestore,
  isUserAdmin,
  saveAttemptToFirestore,
  seedSampleCohortToFirestore,
  subscribeStudentsFromFirestore,
  subscribeTeacherPortalCode,
  syncWeakStrandIdsToCodesInFirestore,
  toggleTeacherPortalCodeActive,
  updateChecklistInFirestore,
  updateStudentAccessControlsInFirestore,
  updateStudentStarsInFirestore,
} from './services/firestoreService';
import {
  LinkedStudentSession,
  POST_REVISION_PASS_BONUS_POINTS,
  POST_REVISION_PASS_PERCENT,
  computePortalLocksForGrade,
  getLinkedStudentCode,
  isPostRevisionPassed,
  subscribeActiveStudentCode,
} from './services/studentCodeService';
import {
  createOrUpdateSupervisorCode,
  subscribeSupervisorActivityLogs,
  subscribeSupervisorPortalCode,
  syncSupervisorGradeSnapshots,
  toggleSupervisorCodeActive,
} from './services/supervisorService';
import {
  AssessmentAttempt,
  AssessmentPhase,
  GradeLevel,
  PortalControlActivityId,
  StrandId,
  StudentRecord,
  SupervisorActivityLogItem,
  SupervisorCodeRecord,
  TeacherPortalCodeRecord,
} from './types/assessment';
import { getStudentGradeLevel } from './utils/analytics';

type ActiveRoute = 'assessment' | 'analytics' | 'revision' | 'class' | 'stars' | 'usage' | 'invite_notes' | 'worksheet';

function isTeacherRouteFromLocation(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return path === '/teacher' || path.startsWith('/teacher/') || hash === '#/teacher' || hash.startsWith('#/teacher/');
}

function isSupervisorRouteFromLocation(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return (
    path === '/supervisor' ||
    path.startsWith('/supervisor/') ||
    hash === '#/supervisor' ||
    hash.startsWith('#/supervisor/')
  );
}

function AppShell() {
  const { stop: stopSpeech } = useSpeech();
  const [isTeacherRoute, setIsTeacherRoute] = useState<boolean>(isTeacherRouteFromLocation);
  const [isSupervisorRoute, setIsSupervisorRoute] = useState<boolean>(isSupervisorRouteFromLocation);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');

  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [checklistByStudent, setChecklistByStudent] = useState<Record<string, string[]>>({});
  const [loadingData, setLoadingData] = useState(false);
  const [firestoreError, setFirestoreError] = useState<Error | null>(null);
  const [seedingSample, setSeedingSample] = useState(false);
  const [teacherPortalCode, setTeacherPortalCode] = useState<TeacherPortalCodeRecord | null>(null);
  const [supervisorPortalCode, setSupervisorPortalCode] = useState<SupervisorCodeRecord | null>(null);
  const [supervisorActivityLogs, setSupervisorActivityLogs] = useState<SupervisorActivityLogItem[]>([]);

  const [activeGrade, setActiveGrade] = useState<GradeLevel>('grade1');
  const [activeStudentId, setActiveStudentId] = useState<string>('');
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>('assessment');
  const [parentSelectedGrade, setParentSelectedGrade] = useState<GradeLevel | null>(null);
  const [parentPage, setParentPage] = useState<ParentPage>('practice');
  const [linkedPortalSession, setLinkedPortalSession] = useState<LinkedStudentSession | null>(getLinkedStudentCode);
  const [assessmentPhase, setAssessmentPhase] = useState<AssessmentPhase>('pre');
  const [revisionFilter, setRevisionFilter] = useState<StrandId | 'all' | 'weak_only'>('all');
  const [analyticsPrintNonce, setAnalyticsPrintNonce] = useState(0);

  // Student Test Station (Classroom Kiosk) State
  const [isKioskMode, setIsKioskMode] = useState(false);
  const [teacherPin, setTeacherPin] = useState('');
  const [showPinSetup, setShowPinSetup] = useState(false);
  const [pinDraft, setPinDraft] = useState('');
  const [showUnlockPrompt, setShowUnlockPrompt] = useState(false);
  const [unlockInput, setUnlockInput] = useState('');
  const [unlockError, setUnlockError] = useState('');

  useEffect(() => {
    setLinkedPortalSession(getLinkedStudentCode());
    return subscribeActiveStudentCode(() => {
      setLinkedPortalSession(getLinkedStudentCode());
    });
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser && !isUserAdmin(currentUser.email, currentUser.emailVerified)) {
        void signOut(auth);
        setUser(null);
        setStudents([]);
        setChecklistByStudent({});
        setActiveStudentId('');
        setTeacherPortalCode(null);
        setSupervisorPortalCode(null);
        setIsKioskMode(false);
        setTeacherPin('');
        setAuthError('Access denied. Only the authorized administrator account may sign in.');
        setAuthReady(true);
        return;
      }

      if (currentUser) {
        setAuthError('');
      }
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        setStudents([]);
        setChecklistByStudent({});
        setActiveStudentId('');
        setTeacherPortalCode(null);
        setSupervisorPortalCode(null);
        setSupervisorActivityLogs([]);
        setIsKioskMode(false);
        setTeacherPin('');
      }
    });
    return unsubscribe;
  }, []);

  const adminMode = isUserAdmin(user?.email, user?.emailVerified);

  useEffect(() => {
    if (!authReady || !user || !adminMode) return;

    setLoadingData(true);
    const unsubscribe = subscribeStudentsFromFirestore(
      user.uid,
      adminMode,
      ({ students: nextStudents, checklistByStudent: nextChecklists }) => {
        setStudents(nextStudents);
        setChecklistByStudent(nextChecklists);
        setActiveStudentId((prev) => {
          if (prev && nextStudents.some((s) => s.id === prev)) return prev;
          return nextStudents[0]?.id ?? '';
        });
        setLoadingData(false);
      },
      (err) => {
        setLoadingData(false);
        setFirestoreError(err);
      },
    );

    return unsubscribe;
  }, [authReady, user, adminMode]);

  useEffect(() => {
    if (!authReady || !user || !adminMode) return;
    return subscribeTeacherPortalCode(user.uid, (record) => {
      setTeacherPortalCode(record);
    });
  }, [authReady, user, adminMode]);

  useEffect(() => {
    if (!authReady || !user || !adminMode) return;
    return subscribeSupervisorPortalCode(user.uid, (record) => {
      setSupervisorPortalCode(record);
    });
  }, [authReady, user, adminMode]);

  useEffect(() => {
    if (!authReady || !user || !adminMode || !supervisorPortalCode?.code) {
      setSupervisorActivityLogs([]);
      return;
    }
    return subscribeSupervisorActivityLogs(supervisorPortalCode.code, (logs) => {
      setSupervisorActivityLogs(logs);
    });
  }, [authReady, user, adminMode, supervisorPortalCode?.code]);

  useEffect(() => {
    if (!authReady || !user || !adminMode || !supervisorPortalCode?.active || loadingData) return;
    void syncSupervisorGradeSnapshots({
      uid: user.uid,
      code: supervisorPortalCode.code,
      students,
      checklistByStudent,
    }).catch(() => {
      // Non-fatal background sync
    });
  }, [
    authReady,
    user,
    adminMode,
    supervisorPortalCode?.code,
    supervisorPortalCode?.active,
    loadingData,
    students,
    checklistByStudent,
  ]);

  useEffect(() => {
    const syncRoute = () => {
      setIsTeacherRoute(isTeacherRouteFromLocation());
      setIsSupervisorRoute(isSupervisorRouteFromLocation());
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    stopSpeech();
  }, [activeRoute, activeGrade, parentSelectedGrade, parentPage, isTeacherRoute, isSupervisorRoute, isKioskMode, user, stopSpeech]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [parentSelectedGrade, parentPage, activeRoute, isTeacherRoute, isSupervisorRoute]);

  useEffect(() => {
    if (activeRoute !== 'analytics') {
      setAnalyticsPrintNonce(0);
    }
  }, [activeRoute]);

  if (firestoreError) {
    throw firestoreError;
  }

  const handleSignIn = async () => {
    setAuthError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (!isUserAdmin(result.user.email, result.user.emailVerified)) {
        await signOut(auth);
        setAuthError('Access denied. Only the authorized administrator account may sign in.');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in with Google.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const navigateToParentHome = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
      setIsTeacherRoute(false);
      setIsSupervisorRoute(false);
    }
    setParentSelectedGrade(null);
  };

  const navigateToSupervisorPortal = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/supervisor');
      setIsTeacherRoute(false);
      setIsSupervisorRoute(true);
    }
  };

  const activeGradeConfig = getGradeConfig(activeGrade);
  const gradeStudents = students.filter((s) => getStudentGradeLevel(s) === activeGrade);
  const activeStudent = gradeStudents.find((s) => s.id === activeStudentId) ?? gradeStudents[0];
  const checkedChecklistIds = activeStudent ? checklistByStudent[activeStudent.id] ?? [] : [];

  const handleChangeGrade = (nextGrade: GradeLevel) => {
    setActiveGrade(nextGrade);
    setRevisionFilter('all');
    setAnalyticsPrintNonce(0);
    const nextList = students.filter((s) => getStudentGradeLevel(s) === nextGrade);
    setActiveStudentId(nextList[0]?.id ?? '');
  };

  const handleCreateStudent = async (
    name: string,
    gradeLevel: GradeLevel,
    classSection: string,
  ): Promise<StudentRecord> => {
    if (!user || !adminMode) {
      throw new Error('Only the authorized administrator account may modify student records.');
    }
    const created = await createStudentInFirestore(user.uid, name, gradeLevel, classSection);
    if (gradeLevel !== activeGrade) {
      setActiveGrade(gradeLevel);
    }
    setActiveStudentId(created.id);
    return created;
  };

  const handleCompleteAttempt = async (attempt: AssessmentAttempt) => {
    if (!user || !adminMode) return;
    const targetGrade = attempt.gradeLevel ?? activeGrade;
    const targetStudent = students.find((s) => s.id === attempt.studentId) ?? {
      id: attempt.studentId,
      name: attempt.studentName,
      gradeLevel: targetGrade,
      classSection: attempt.classSection,
    };
    await saveAttemptToFirestore(user.uid, targetStudent, attempt);
    setActiveStudentId(attempt.studentId);
    setActiveRoute('analytics');
  };

  const handleLaunchTest = (phase: AssessmentPhase) => {
    setAssessmentPhase(phase);
    setActiveRoute('assessment');
  };

  const handleOpenRevisionStrand = (strandId: StrandId) => {
    setRevisionFilter(strandId);
    setActiveRoute('revision');
  };

  const handleToggleChecklistItem = async (id: string) => {
    if (!activeStudent || !user || !adminMode) return;
    const current = checklistByStudent[activeStudent.id] ?? [];
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    await updateChecklistInFirestore(activeStudent.id, next);
  };

  const handleDeleteStudent = async (studentId: string) => {
    if (!user || !adminMode || isKioskMode) return;
    await deleteStudentFromFirestore(user.uid, adminMode, studentId);
    setAnalyticsPrintNonce(0);
    if (activeStudentId === studentId) {
      const remaining = gradeStudents.filter((s) => s.id !== studentId);
      setActiveStudentId(remaining[0]?.id ?? '');
    }
  };

  const handleAssignStudentCode = async (studentId: string, requestedCode?: string): Promise<string> => {
    if (!user || !adminMode) {
      throw new Error('Only the authorized administrator account may manage student codes.');
    }
    const target = students.find((s) => s.id === studentId);
    if (!target) {
      throw new Error('Student record not found.');
    }
    const existingCodes = new Set(
      students.map((s) => s.studentCode).filter((c): c is string => Boolean(c)),
    );
    return assignStudentCodeInFirestore({
      uid: user.uid,
      isAdmin: adminMode,
      student: target,
      requestedCode,
      existingCodes,
    });
  };

  const handleGenerateMissingCodes = async (): Promise<number> => {
    if (!user || !adminMode) return 0;
    return backfillMissingStudentCodesInFirestore(user.uid, adminMode, gradeStudents);
  };

  const handleSyncWeakTopics = async (): Promise<number> => {
    if (!user || !adminMode) return 0;
    return syncWeakStrandIdsToCodesInFirestore(gradeStudents);
  };

  const handleUpdateStudentStars = async (studentId: string, starsEarned: number): Promise<number> => {
    if (!user || !adminMode) {
      throw new Error('Only the authorized administrator account may update student stars.');
    }
    const target = students.find((s) => s.id === studentId);
    if (!target) {
      throw new Error('Student record not found.');
    }
    const existingCodes = new Set(
      students.map((s) => s.studentCode).filter((c): c is string => Boolean(c)),
    );
    return updateStudentStarsInFirestore({
      uid: user.uid,
      isAdmin: adminMode,
      student: target,
      starsEarned,
      existingCodes,
    });
  };

  const handleBulkUpdateStudentStars = async (entries: BulkStarUpdateEntry[]): Promise<number> => {
    if (!user || !adminMode) {
      throw new Error('Only the authorized administrator account may update student stars.');
    }
    const existingCodes = new Set(
      students.map((s) => s.studentCode).filter((c): c is string => Boolean(c)),
    );
    return bulkUpdateStudentStarsInFirestore({
      uid: user.uid,
      isAdmin: adminMode,
      gradeLevel: activeGrade,
      entries,
      existingCodes,
    });
  };

  const handleUpdateStudentAccessControls = async (params: {
    students: StudentRecord[];
    disabledActivities: PortalControlActivityId[];
    disabledWorksheetStrands: StrandId[];
    gradeStrandIds: StrandId[];
  }): Promise<number> => {
    if (!user || !adminMode) {
      throw new Error('Only the authorized administrator account may update student access controls.');
    }
    const existingCodes = new Set(
      students.map((s) => s.studentCode).filter((c): c is string => Boolean(c)),
    );
    return updateStudentAccessControlsInFirestore({
      uid: user.uid,
      isAdmin: adminMode,
      students: params.students,
      disabledActivities: params.disabledActivities,
      disabledWorksheetStrands: params.disabledWorksheetStrands,
      gradeStrandIds: params.gradeStrandIds,
      existingCodes,
    });
  };

  const handleSaveTeacherPortalCode = async (requestedCode?: string): Promise<void> => {
    if (!user || !adminMode) {
      throw new Error('Only the authorized administrator account may configure teacher preview codes.');
    }
    const existingStudentCodes = new Set(
      students.map((s) => s.studentCode).filter((c): c is string => Boolean(c)),
    );
    const saved = await createOrUpdateTeacherPortalCode({
      uid: user.uid,
      teacherName: user.displayName?.trim() || 'Majd Teacher',
      requestedCode,
      currentCode: teacherPortalCode?.code,
      existingStudentCodes,
    });
    setTeacherPortalCode(saved);
  };

  const handleToggleTeacherPortalCodeActive = async (active: boolean): Promise<void> => {
    if (!user || !adminMode || !teacherPortalCode) return;
    await toggleTeacherPortalCodeActive(teacherPortalCode.code, active);
  };

  const handleSaveSupervisorCode = async (requestedCode?: string): Promise<void> => {
    if (!user || !adminMode) {
      throw new Error('Only the authorized administrator account may configure supervisor access codes.');
    }
    const existingForbiddenCodes = new Set(
      students.map((s) => s.studentCode).filter((c): c is string => Boolean(c)),
    );
    if (teacherPortalCode?.code) {
      existingForbiddenCodes.add(teacherPortalCode.code);
    }
    const saved = await createOrUpdateSupervisorCode({
      uid: user.uid,
      supervisorName: 'School Supervisor',
      requestedCode,
      currentCode: supervisorPortalCode?.code,
      existingForbiddenCodes,
      students,
      checklistByStudent,
    });
    setSupervisorPortalCode(saved);
  };

  const handleToggleSupervisorCodeActive = async (active: boolean): Promise<void> => {
    if (!user || !adminMode || !supervisorPortalCode) return;
    await toggleSupervisorCodeActive(supervisorPortalCode.code, active);
  };

  const handleSyncSupervisorSnapshots = async (): Promise<void> => {
    if (!user || !adminMode || !supervisorPortalCode) {
      throw new Error('Please generate a supervisor access code first.');
    }
    await syncSupervisorGradeSnapshots({
      uid: user.uid,
      code: supervisorPortalCode.code,
      students,
      checklistByStudent,
      force: true,
    });
  };

  const handleSeedSampleCohort = async () => {
    if (!user || !adminMode || seedingSample) return;
    setSeedingSample(true);
    try {
      await seedSampleCohortToFirestore(user.uid, activeGrade);
    } finally {
      setSeedingSample(false);
    }
  };

  const handleActivateKiosk = () => {
    setTeacherPin(pinDraft.trim());
    setPinDraft('');
    setShowPinSetup(false);
    setIsKioskMode(true);
    setActiveRoute('assessment');
  };

  const handleRequestTeacherUnlock = () => {
    if (!teacherPin) {
      setIsKioskMode(false);
      setShowUnlockPrompt(false);
      return;
    }
    setUnlockInput('');
    setUnlockError('');
    setShowUnlockPrompt(true);
  };

  const handleVerifyTeacherPin = () => {
    if (unlockInput.trim() === teacherPin) {
      setIsKioskMode(false);
      setShowUnlockPrompt(false);
      setUnlockInput('');
      setUnlockError('');
    } else {
      setUnlockError('Incorrect teacher PIN. Please try again.');
    }
  };

  const parentLocks = useMemo(() => {
    const grade = parentSelectedGrade ?? 'grade1';
    const strandIds = getGradeConfig(grade).strands.map((s) => s.id);
    return computePortalLocksForGrade(linkedPortalSession, strandIds, isStemLabSupportedGrade(grade));
  }, [linkedPortalSession, parentSelectedGrade]);

  const isStudentPostTestGated = Boolean(
    linkedPortalSession &&
      !linkedPortalSession.isTeacherPreview &&
      !isPostRevisionPassed(linkedPortalSession),
  );

  if (isSupervisorRoute && !isKioskMode) {
    return <SupervisorPortalView onNavigateParentHome={navigateToParentHome} />;
  }

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6">
        <div className="text-sm font-medium text-slate-600">Loading Majd International School Portal...</div>
      </div>
    );
  }

  if (!isTeacherRoute && !isKioskMode) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
        {/* Clean Top Bar for Parents & Home Learners */}
        <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
            {/* Brand Wordmark */}
            <button
              type="button"
              onClick={() => setParentSelectedGrade(null)}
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

            <div className="text-xs font-medium text-slate-500 whitespace-nowrap">
              Home Revision
            </div>
          </div>

          {/* Navigation Row directly below Majd International School */}
          {parentSelectedGrade !== null && (
            <div className="border-t border-slate-100 bg-slate-50/70">
              <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-1.5 px-4 py-2 text-xs sm:text-sm font-medium sm:px-6">
                <button
                  type="button"
                  onClick={() => setParentSelectedGrade(null)}
                  className="border-b-2 border-transparent py-1 text-slate-600 transition-colors hover:text-[#1E3A6D] whitespace-nowrap shrink-0"
                >
                  All Grades
                </button>
                <button
                  type="button"
                  disabled={isStudentPostTestGated || parentLocks.practiceLocked}
                  title={
                    isStudentPostTestGated
                      ? `Score ${POST_REVISION_PASS_PERCENT}%+ on Post-Revision Test to unlock`
                      : parentLocks.practiceLocked
                      ? 'Locked by teacher'
                      : undefined
                  }
                  onClick={() => setParentPage('practice')}
                  className={`inline-flex items-center gap-1.5 border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                    isStudentPostTestGated || parentLocks.practiceLocked
                      ? 'cursor-not-allowed border-transparent text-slate-400'
                      : parentPage === 'practice'
                        ? 'border-[#059669] text-[#047857] font-semibold'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {(isStudentPostTestGated || parentLocks.practiceLocked) && <Lock className="h-3.5 w-3.5 shrink-0" />}
                  <span>Practice Games</span>
                </button>
                <button
                  type="button"
                  disabled={isStudentPostTestGated || parentLocks.notesLocked}
                  title={
                    isStudentPostTestGated
                      ? `Score ${POST_REVISION_PASS_PERCENT}%+ on Post-Revision Test to unlock`
                      : parentLocks.notesLocked
                      ? 'Locked by teacher'
                      : undefined
                  }
                  onClick={() => setParentPage('notes')}
                  className={`inline-flex items-center gap-1.5 border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                    isStudentPostTestGated || parentLocks.notesLocked
                      ? 'cursor-not-allowed border-transparent text-slate-400'
                      : parentPage === 'notes'
                        ? 'border-[#4F46E5] text-[#4338CA] font-semibold'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {(isStudentPostTestGated || parentLocks.notesLocked) && <Lock className="h-3.5 w-3.5 shrink-0" />}
                  <span>Revision Notes</span>
                </button>
                <button
                  type="button"
                  disabled={isStudentPostTestGated || parentLocks.worksheetsLocked}
                  title={
                    isStudentPostTestGated
                      ? `Score ${POST_REVISION_PASS_PERCENT}%+ on Post-Revision Test to unlock`
                      : parentLocks.worksheetsLocked
                      ? 'Locked by teacher'
                      : undefined
                  }
                  onClick={() => setParentPage('worksheets')}
                  className={`inline-flex items-center gap-1.5 border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                    isStudentPostTestGated || parentLocks.worksheetsLocked
                      ? 'cursor-not-allowed border-transparent text-slate-400'
                      : parentPage === 'worksheets'
                        ? 'border-[#0284C7] text-[#0369A1] font-semibold'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {(isStudentPostTestGated || parentLocks.worksheetsLocked) && <Lock className="h-3.5 w-3.5 shrink-0" />}
                  <span>Worksheets</span>
                </button>
                {isStudentPostTestGated && (
                  <span className="ml-auto text-xs font-semibold text-amber-800 whitespace-nowrap">
                    Post-Revision Test ({POST_REVISION_PASS_PERCENT}%+) required to proceed · +
                    {POST_REVISION_PASS_BONUS_POINTS} extra stars
                  </span>
                )}
              </nav>
            </div>
          )}
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
          <ParentPortalView
            selectedGrade={parentSelectedGrade}
            onSelectGrade={(grade) => {
              const currentSession = getLinkedStudentCode();
              const resolvedGrade =
                grade && currentSession && !currentSession.isTeacherPreview
                  ? currentSession.gradeLevel
                  : grade;
              const enteringFromPicker = parentSelectedGrade === null && resolvedGrade !== null;
              setParentSelectedGrade(resolvedGrade);
              if (enteringFromPicker && resolvedGrade) {
                const locks = computePortalLocksForGrade(
                  currentSession ?? linkedPortalSession,
                  getGradeConfig(resolvedGrade).strands.map((s) => s.id),
                  isStemLabSupportedGrade(resolvedGrade),
                );
                if (!locks.practiceLocked) {
                  setParentPage('practice');
                } else if (!locks.notesLocked) {
                  setParentPage('notes');
                } else {
                  setParentPage('worksheets');
                }
              }
            }}
            activePage={parentPage}
            onChangePage={setParentPage}
          />

          <BrowserVoiceBar className="mt-6" />
        </main>

        <footer className="no-print border-t border-slate-200 bg-white px-4 py-4 text-xs text-slate-500">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 sm:px-2">
            <span>Majd International School · ICT &amp; STEM Parent Revision Portal</span>
            <button
              type="button"
              onClick={navigateToSupervisorPortal}
              className="font-semibold text-slate-600 hover:text-[#1E3A6D]"
            >
              Supervisor Portal
            </button>
          </div>
        </footer>
      </div>
    );
  }

  if (!user || !adminMode) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
        <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
            <button
              type="button"
              onClick={navigateToParentHome}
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
              onClick={navigateToParentHome}
              className="text-xs font-semibold text-slate-600 hover:text-[#1E3A6D] whitespace-nowrap shrink-0"
            >
              Back to Parent &amp; Learner Portal
            </button>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-4 py-12">
          <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-5">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-500">Majd International School</div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">Administrator Sign In</h1>
              <p className="text-xs leading-relaxed text-slate-600">
                Restricted access. Sign in with the authorized administrator Google account to manage class rosters,
                assessments, and progress analytics.
              </p>
            </div>

            {authError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-left text-xs text-red-800">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={handleSignIn}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1E3A6D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#162C54]"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In with Google</span>
            </button>
          </div>
        </main>
      </div>
    );
  }

  const headerCtaPhase: AssessmentPhase = activeStudent?.preAttempt && !activeStudent?.postAttempt ? 'post' : 'pre';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Clean 2-Row Teacher Header (Never Overflows Viewport) */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveRoute('assessment')}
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

          {/* Zone 2: Student Station Label (Kiosk Mode Only) */}
          {isKioskMode && (
            <div className="hidden md:block text-xs font-medium text-slate-500 whitespace-nowrap">
              Student Test Station · {activeGradeConfig.label} ICT & STEM
            </div>
          )}

          {/* Zone 3: Primary Action */}
          <div className="shrink-0">
            {isKioskMode ? (
              <button
                type="button"
                onClick={handleRequestTeacherUnlock}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <LockOpen className="h-3.5 w-3.5" />
                <span>Teacher Access</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleLaunchTest(headerCtaPhase)}
                className="rounded-lg bg-[#1E3A6D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162C54] whitespace-nowrap shrink-0"
              >
                {headerCtaPhase === 'post' ? 'Take Post-Test' : 'Start Pre-Test'}
              </button>
            )}
          </div>
        </div>

        {/* Navigation Row directly below Brand Bar */}
        {!isKioskMode && (
          <div className="border-t border-slate-100 bg-slate-50/70">
            <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-1.5 px-4 py-2 text-xs sm:text-sm font-medium sm:px-6">
              <button
                type="button"
                onClick={() => setActiveRoute('assessment')}
                className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  activeRoute === 'assessment'
                    ? 'border-[#1E3A6D] text-[#1E3A6D] font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                Assessment
              </button>
              <button
                type="button"
                onClick={() => setActiveRoute('analytics')}
                className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  activeRoute === 'analytics'
                    ? 'border-[#1E3A6D] text-[#1E3A6D] font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                Weakness Analytics
              </button>
              <button
                type="button"
                onClick={() => setActiveRoute('revision')}
                className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  activeRoute === 'revision'
                    ? 'border-[#1E3A6D] text-[#1E3A6D] font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                Revision Guide
              </button>
              <button
                type="button"
                onClick={() => setActiveRoute('class')}
                className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  activeRoute === 'class'
                    ? 'border-[#1E3A6D] text-[#1E3A6D] font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                Class Overview
              </button>
              <button
                type="button"
                onClick={() => setActiveRoute('stars')}
                className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  activeRoute === 'stars'
                    ? 'border-[#1E3A6D] text-[#1E3A6D] font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                Student Stars
              </button>
              <button
                type="button"
                onClick={() => setActiveRoute('usage')}
                className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  activeRoute === 'usage'
                    ? 'border-[#1E3A6D] text-[#1E3A6D] font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                Usage Analytics
              </button>
              <button
                type="button"
                onClick={() => setActiveRoute('invite_notes')}
                className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  activeRoute === 'invite_notes'
                    ? 'border-[#1E3A6D] text-[#1E3A6D] font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                Student Notes
              </button>
              <button
                type="button"
                onClick={() => setActiveRoute('worksheet')}
                className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  activeRoute === 'worksheet'
                    ? 'border-[#1E3A6D] text-[#1E3A6D] font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                Worksheets
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 print:max-w-none print:p-0">
        <BrowserVoiceBar />

        {/* Optional Student Test Station Setup Prompt */}
        {showPinSetup && !isKioskMode && (
          <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Start Student Test Station Mode</h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Students will only see the name entry screen and their own test. Optionally set a PIN to lock Teacher
                  Access.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="password"
                  value={pinDraft}
                  onChange={(e) => setPinDraft(e.target.value)}
                  placeholder="Optional PIN (e.g. 1234)"
                  maxLength={8}
                  className="min-h-[38px] w-44 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-[#1E3A6D] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleActivateKiosk}
                  className="rounded-lg bg-[#1E3A6D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#162C54] whitespace-nowrap shrink-0"
                >
                  Activate Station
                </button>
                <button
                  type="button"
                  onClick={() => setShowPinSetup(false)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Teacher Unlock PIN Prompt */}
        {showUnlockPrompt && isKioskMode && (
          <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Enter Teacher PIN</h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Unlock Teacher Access to inspect all saved student tests, Weakness Analytics, and Class Overview.
                </p>
                {unlockError && <p className="mt-1 text-xs font-medium text-red-700">{unlockError}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="password"
                  value={unlockInput}
                  onChange={(e) => setUnlockInput(e.target.value)}
                  placeholder="Teacher PIN"
                  className="min-h-[38px] w-40 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-[#1E3A6D] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleVerifyTeacherPin}
                  className="rounded-lg bg-[#1E3A6D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#162C54] whitespace-nowrap shrink-0"
                >
                  Unlock
                </button>
                <button
                  type="button"
                  onClick={() => setShowUnlockPrompt(false)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {loadingData && students.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
            Syncing {activeGradeConfig.label} records from Firestore...
          </div>
        ) : (
          <>
            {!isKioskMode &&
              adminMode &&
              activeRoute !== 'invite_notes' &&
              activeRoute !== 'stars' &&
              activeRoute !== 'usage' &&
              activeRoute !== 'worksheet' &&
              gradeStudents.length === 0 &&
              activeGradeConfig.sampleStudents.length > 0 && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4">
                <div className="text-xs text-slate-600">
                  <strong className="text-slate-900">{activeGradeConfig.label} Database Ready:</strong> Have students
                  type their name below to start and save tests, or load the {activeGradeConfig.sampleStudents.length}{' '}
                  sample {activeGradeConfig.label} records.
                </div>
                <button
                  type="button"
                  disabled={seedingSample}
                  onClick={handleSeedSampleCohort}
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {seedingSample ? 'Loading Sample Class...' : `Load Sample ${activeGradeConfig.label} Class`}
                </button>
              </div>
            )}

            {activeRoute === 'assessment' && (
              <AssessmentView
                gradeLevel={activeGrade}
                onChangeGradeLevel={handleChangeGrade}
                students={gradeStudents}
                activeStudentId={activeStudent?.id ?? ''}
                onSelectStudent={setActiveStudentId}
                onCreateStudent={handleCreateStudent}
                onDeleteStudent={!isKioskMode ? handleDeleteStudent : undefined}
                onCompleteAttempt={handleCompleteAttempt}
                initialPhase={assessmentPhase}
                isKioskMode={isKioskMode}
                onEnterKioskMode={() => setShowPinSetup(true)}
                teacherCodeRecord={teacherPortalCode}
                onSaveTeacherCode={handleSaveTeacherPortalCode}
                onOpenLearnerPortal={navigateToParentHome}
              />
            )}

            {activeRoute === 'analytics' && (
              <WeaknessAnalyticsView
                gradeLevel={activeGrade}
                onChangeGradeLevel={handleChangeGrade}
                students={gradeStudents}
                activeStudentId={activeStudent?.id ?? ''}
                onSelectStudent={setActiveStudentId}
                onLaunchTest={handleLaunchTest}
                onOpenRevisionStrand={handleOpenRevisionStrand}
                onDeleteStudent={!isKioskMode ? handleDeleteStudent : undefined}
                onAssignStudentCode={!isKioskMode ? handleAssignStudentCode : undefined}
                teacherUid={user.uid}
                isAdmin={adminMode}
                isKioskMode={isKioskMode}
                onNextStudent={() => setActiveRoute('assessment')}
                autoPrintNonce={analyticsPrintNonce}
              />
            )}

            {!isKioskMode && activeRoute === 'revision' && (
              <RevisionGuideView
                gradeLevel={activeGrade}
                onChangeGradeLevel={handleChangeGrade}
                activeStudent={activeStudent}
                selectedStrandFilter={revisionFilter}
                onChangeStrandFilter={setRevisionFilter}
                checkedChecklistIds={checkedChecklistIds}
                onToggleChecklistItem={handleToggleChecklistItem}
                onStartPostTest={() => handleLaunchTest('post')}
              />
            )}

            {!isKioskMode && activeRoute === 'class' && (
              <ClassOverviewView
                gradeLevel={activeGrade}
                onChangeGradeLevel={handleChangeGrade}
                students={gradeStudents}
                onInspectStudent={(studentId) => {
                  setActiveStudentId(studentId);
                  setActiveRoute('analytics');
                }}
                onPrintStudent={(studentId) => {
                  setActiveStudentId(studentId);
                  setActiveRoute('analytics');
                  setAnalyticsPrintNonce((n) => n + 1);
                }}
                onDeleteStudent={handleDeleteStudent}
                onAssignStudentCode={handleAssignStudentCode}
                onGenerateMissingCodes={handleGenerateMissingCodes}
                onSyncWeakTopics={handleSyncWeakTopics}
                onUpdateStudentStars={handleUpdateStudentStars}
                onBulkUpdateStars={handleBulkUpdateStudentStars}
                onUpdateStudentAccessControls={handleUpdateStudentAccessControls}
                teacherCodeRecord={teacherPortalCode}
                onSaveTeacherCode={handleSaveTeacherPortalCode}
                onToggleTeacherCodeActive={handleToggleTeacherPortalCodeActive}
                onOpenLearnerPortal={navigateToParentHome}
                supervisorCodeRecord={supervisorPortalCode}
                supervisorActivityLogs={supervisorActivityLogs}
                onSaveSupervisorCode={handleSaveSupervisorCode}
                onToggleSupervisorCodeActive={handleToggleSupervisorCodeActive}
                onSyncSupervisorSnapshots={handleSyncSupervisorSnapshots}
                onOpenSupervisorPortal={navigateToSupervisorPortal}
              />
            )}

            {!isKioskMode && activeRoute === 'stars' && (
              <StudentStarsView
                students={students}
                onUpdateStudentStars={handleUpdateStudentStars}
                onInspectStudent={(studentId, studentGrade) => {
                  setActiveGrade(studentGrade);
                  setActiveStudentId(studentId);
                  setActiveRoute('analytics');
                }}
              />
            )}

            {!isKioskMode && activeRoute === 'usage' && (
              <StudentUsageAnalyticsView
                students={students}
                supervisorCodeRecord={supervisorPortalCode}
                supervisorActivityLogs={supervisorActivityLogs}
                onInspectStudent={(studentId, studentGrade) => {
                  setActiveGrade(studentGrade);
                  setActiveStudentId(studentId);
                  setActiveRoute('analytics');
                }}
              />
            )}

            {!isKioskMode && activeRoute === 'invite_notes' && (
              <StudentInviteNotesView
                gradeLevel={activeGrade}
                onChangeGradeLevel={handleChangeGrade}
                students={gradeStudents}
              />
            )}

            {!isKioskMode && activeRoute === 'worksheet' && (
              <TeacherExamWorksheetView
                gradeLevel={activeGrade}
                onChangeGradeLevel={handleChangeGrade}
              />
            )}
          </>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs text-slate-500 sm:px-6">
          <span>
            Majd International School · {activeGradeConfig.label} ICT & STEM · Teacher session:{' '}
            <strong className="text-slate-700">{user.displayName?.trim() || 'Teacher'}</strong>
          </span>
          {!isKioskMode && (
            <div className="flex items-center gap-4">
              {adminMode && activeGradeConfig.sampleStudents.length > 0 && (
                <button
                  type="button"
                  disabled={seedingSample}
                  onClick={handleSeedSampleCohort}
                  className="text-slate-500 underline-offset-2 hover:text-slate-800 hover:underline disabled:opacity-50"
                >
                  {seedingSample ? 'Syncing Sample Class...' : `Seed Sample ${activeGradeConfig.label} Class`}
                </button>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-slate-900"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <SpeechProvider>
      <AppShell />
    </SpeechProvider>
  );
}
