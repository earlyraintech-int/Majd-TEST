import { FormEvent, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Award, CheckCircle2, KeyRound, Lock, ShieldCheck, Sparkles, Star, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import { getGradeConfig } from '../data/grades';
import { isStemLabSupportedGrade } from '../data/stemLabTasks';
import {
  LinkedStudentSession,
  POST_REVISION_PASS_BONUS_POINTS,
  POST_REVISION_PASS_PERCENT,
  clearLinkedStudentCode,
  computePortalLocksForGrade,
  fetchPortalSpotlight,
  getLinkedStudentCode,
  isPostRevisionPassed,
  normalizeStudentCode,
  refreshLinkedStudentSession,
  subscribeActiveStudentCode,
  subscribePortalSpotlightUpdated,
  trackNotesViewOncePerGrade,
  trackSessionPortalVisitIfLinked,
  verifyAndLinkStudentCode,
} from '../services/studentCodeService';
import {
  STEM_MILESTONE_BADGES,
  getKidSoundEnabled,
  getKidStars,
  getUnlockedBadges,
  setKidSoundEnabled,
  subscribeKidFeedback,
} from '../utils/kidFeedback';
import { GradeLevel, PortalSpotlightData, StrandId } from '../types/assessment';
import { CelebrationConfetti } from './CelebrationConfetti';
import { GroupedTopicWorksheets } from './GroupedTopicWorksheets';
import { InteractivePracticeDeck } from './InteractivePracticeDeck';
import { PortalSpotlightModal } from './PortalSpotlightModal';
import { RevisionGuideView, RevisionTab } from './RevisionGuideView';
import { StemBadgesShelf } from './StemBadgesShelf';
import { StudentExamWorksheetView } from './StudentExamWorksheetView';
import { StudentPortalPostTestGate } from './StudentPortalPostTestGate';

export type ParentPage = 'worksheets' | 'practice' | 'notes';

interface ParentPortalViewProps {
  selectedGrade: GradeLevel | null;
  onSelectGrade: (grade: GradeLevel | null) => void;
  activePage: ParentPage;
  onChangePage: (page: ParentPage) => void;
}

const ALL_GRADES: GradeLevel[] = ['grade1', 'grade2', 'grade3', 'grade4', 'grade5', 'grade6'];

function loadParentChecklist(gradeLevel: GradeLevel): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(`majd_parent_checklist_${gradeLevel}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function ParentPortalView({
  selectedGrade,
  onSelectGrade,
  activePage,
  onChangePage,
}: ParentPortalViewProps) {
  const [selectedStrandFilter, setSelectedStrandFilter] = useState<StrandId | 'all' | 'weak_only'>('all');
  const [priorityFocusEnabled, setPriorityFocusEnabled] = useState(true);
  const [grade1WorksheetMode, setGrade1WorksheetMode] = useState<'exam' | 'topics'>('exam');
  const [checkedByGrade, setCheckedByGrade] = useState<Record<string, string[]>>({});
  const [revisionTabRequest, setRevisionTabRequest] = useState<{ tab: RevisionTab; nonce: number }>({
    tab: 'notes',
    nonce: 0,
  });
  const [stars, setStars] = useState<number>(getKidStars);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(getKidSoundEnabled);
  const [showGradeBadges, setShowGradeBadges] = useState(false);

  // Student tracking code state (persisted per machine in localStorage)
  const [linkedStudent, setLinkedStudent] = useState<LinkedStudentSession | null>(getLinkedStudentCode);
  const [pendingEntryGrade, setPendingEntryGrade] = useState<GradeLevel | null>(null);
  const [codeInput, setCodeInput] = useState('');
  const [linkingCode, setLinkingCode] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [editingCode, setEditingCode] = useState(false);
  const [holdPostGateForCelebration, setHoldPostGateForCelebration] = useState(false);

  // One-minute spotlight popup state shown when visiting the learner portal
  const [showSpotlightModal, setShowSpotlightModal] = useState(true);
  const [loadingSpotlight, setLoadingSpotlight] = useState(true);
  const [spotlightData, setSpotlightData] = useState<PortalSpotlightData | null>(null);

  const loadSpotlight = async () => {
    setLoadingSpotlight(true);
    try {
      const data = await fetchPortalSpotlight();
      setSpotlightData(data);
    } finally {
      setLoadingSpotlight(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const initSpotlight = async () => {
      await refreshLinkedStudentSession();
      await trackSessionPortalVisitIfLinked();
      if (!cancelled) {
        await loadSpotlight();
      }
    };
    void initSpotlight();
    const unsubCode = subscribeActiveStudentCode(() => {
      setLinkedStudent(getLinkedStudentCode());
    });
    const unsubSpotlight = subscribePortalSpotlightUpdated((freshSpotlight) => {
      setSpotlightData((prev) => {
        if (!prev) return freshSpotlight;
        // Preserve any unsynced live local student boost if fetchPortalSpotlight already included it
        const prevLeaders = prev.leaders ?? [];
        const freshLeaders = freshSpotlight.leaders ?? [];
        if (freshLeaders.length > 0 || prevLeaders.length === 0) {
          return freshSpotlight;
        }
        return prev;
      });
      setLoadingSpotlight(false);
    });
    return () => {
      cancelled = true;
      unsubCode();
      unsubSpotlight();
    };
  }, []);

  useEffect(() => {
    return subscribeKidFeedback(() => {
      setStars(getKidStars());
      setSoundEnabledState(getKidSoundEnabled());
    });
  }, []);

  useEffect(() => {
    setSelectedStrandFilter('all');
    setPriorityFocusEnabled(true);
    setGrade1WorksheetMode('exam');
  }, [selectedGrade, linkedStudent?.code]);

  useEffect(() => {
    if (!pendingEntryGrade) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPendingEntryGrade(null);
        setCodeError('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingEntryGrade]);

  const gradeLevel = selectedGrade ?? 'grade1';
  const gradeConfig = getGradeConfig(gradeLevel);
  const { strands, units, vocabulary, questions } = gradeConfig;

  useEffect(() => {
    if (selectedGrade && linkedStudent && !linkedStudent.isTeacherPreview) {
      void refreshLinkedStudentSession();
    }
  }, [selectedGrade, linkedStudent?.code, linkedStudent?.isTeacherPreview]);

  const portalLocks = useMemo(
    () =>
      computePortalLocksForGrade(
        linkedStudent,
        strands.map((s) => s.id),
        isStemLabSupportedGrade(gradeLevel),
      ),
    [linkedStudent, strands, gradeLevel],
  );

  const unlockedPracticeCount = useMemo(() => {
    const baseModes = ['flashcards', 'match', 'sorter', 'challenge', 'beatclock', 'scramble'];
    if (isStemLabSupportedGrade(gradeLevel)) baseModes.push('stemlab');
    const disabledSet = new Set<string>(portalLocks.disabledActivities);
    return baseModes.filter((m) => !disabledSet.has(m)).length;
  }, [gradeLevel, portalLocks.disabledActivities]);

  const unlockedWorksheetCount = useMemo(() => {
    if (portalLocks.allWorksheetsFlag) return 0;
    const disabledSet = new Set<string>(portalLocks.disabledWorksheetStrands);
    return strands.filter((s) => !disabledSet.has(s.id)).length + (gradeLevel === 'grade1' ? 1 : 0);
  }, [strands, portalLocks.allWorksheetsFlag, portalLocks.disabledWorksheetStrands, gradeLevel]);

  const canSwitchToOtherActivity = Boolean(
    linkedStudent && !linkedStudent.isTeacherPreview && unlockedPracticeCount + unlockedWorksheetCount > 1,
  );
  const activeLastCompletedActivityKey =
    linkedStudent && !linkedStudent.isTeacherPreview ? linkedStudent.lastCompletedActivityKey : undefined;

  useEffect(() => {
    if (!selectedGrade) return;
    const isCurrentLocked =
      (activePage === 'practice' && portalLocks.practiceLocked) ||
      (activePage === 'notes' && portalLocks.notesLocked) ||
      (activePage === 'worksheets' && portalLocks.worksheetsLocked);
    if (!isCurrentLocked) return;
    if (!portalLocks.practiceLocked) {
      onChangePage('practice');
    } else if (!portalLocks.notesLocked) {
      onChangePage('notes');
    } else if (!portalLocks.worksheetsLocked) {
      onChangePage('worksheets');
    }
  }, [
    selectedGrade,
    activePage,
    portalLocks.practiceLocked,
    portalLocks.notesLocked,
    portalLocks.worksheetsLocked,
    onChangePage,
  ]);

  const isStudentGradeLocked = Boolean(linkedStudent && !linkedStudent.isTeacherPreview);

  const requiresPostRevisionGate = Boolean(
    linkedStudent && !linkedStudent.isTeacherPreview && !isPostRevisionPassed(linkedStudent),
  );
  const showPostRevisionGate = Boolean(
    linkedStudent &&
      !linkedStudent.isTeacherPreview &&
      (requiresPostRevisionGate || holdPostGateForCelebration),
  );

  useEffect(() => {
    if (
      selectedGrade &&
      linkedStudent &&
      isStudentGradeLocked &&
      selectedGrade !== linkedStudent.gradeLevel
    ) {
      onSelectGrade(linkedStudent.gradeLevel);
    }
  }, [selectedGrade, linkedStudent, isStudentGradeLocked, onSelectGrade]);

  useEffect(() => {
    if (selectedGrade && activePage === 'notes' && linkedStudent && !portalLocks.notesLocked && !requiresPostRevisionGate) {
      trackNotesViewOncePerGrade(gradeLevel, gradeConfig.label);
    }
  }, [selectedGrade, activePage, gradeLevel, gradeConfig.label, linkedStudent, portalLocks.notesLocked, requiresPostRevisionGate]);

  const handleSelectGradeCard = (grade: GradeLevel) => {
    if (linkedStudent) {
      if (!linkedStudent.isTeacherPreview) {
        if (grade !== linkedStudent.gradeLevel) return;
        onSelectGrade(linkedStudent.gradeLevel);
        return;
      }
      onSelectGrade(grade);
      return;
    }
    setPendingEntryGrade(grade);
    setCodeInput('');
    setCodeError('');
  };

  const handleLinkStudentCode = async (e: FormEvent) => {
    e.preventDefault();
    if (linkingCode) return;
    setCodeError('');
    setLinkingCode(true);
    try {
      const session = await verifyAndLinkStudentCode(codeInput);
      const targetGrade = pendingEntryGrade ?? selectedGrade ?? 'grade1';
      setCodeInput('');
      setEditingCode(false);
      setPendingEntryGrade(null);
      setHoldPostGateForCelebration(false);
      if (session.isTeacherPreview) {
        onSelectGrade(targetGrade);
      } else {
        void loadSpotlight();
        onSelectGrade(session.gradeLevel);
      }
    } catch (err) {
      setCodeError(err instanceof Error ? err.message : 'Unable to verify entry code.');
    } finally {
      setLinkingCode(false);
    }
  };

  const checkedChecklistIds = useMemo(() => {
    if (checkedByGrade[gradeLevel]) return checkedByGrade[gradeLevel];
    return loadParentChecklist(gradeLevel);
  }, [checkedByGrade, gradeLevel]);

  const handleToggleChecklistItem = (id: string) => {
    const next = checkedChecklistIds.includes(id)
      ? checkedChecklistIds.filter((item) => item !== id)
      : [...checkedChecklistIds, id];
    setCheckedByGrade((prev) => ({ ...prev, [gradeLevel]: next }));
    try {
      window.localStorage.setItem(`majd_parent_checklist_${gradeLevel}`, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors cleanly
    }
  };

  const linkedWeakStrandIds: StrandId[] = useMemo(() => {
    if (!linkedStudent || linkedStudent.isTeacherPreview || linkedStudent.gradeLevel !== gradeLevel) {
      return [];
    }
    const validIds = new Set(strands.map((s) => s.id));
    return (linkedStudent.weakStrandIds ?? []).filter((id) => validIds.has(id));
  }, [linkedStudent, gradeLevel, strands]);

  const weakStrandSet = useMemo(() => new Set<StrandId>(linkedWeakStrandIds), [linkedWeakStrandIds]);

  const effectivePracticeFilter: StrandId | 'all' | 'weak_only' = useMemo(() => {
    if (selectedStrandFilter === 'weak_only') {
      return linkedWeakStrandIds.length > 0 ? 'weak_only' : 'all';
    }
    if (selectedStrandFilter === 'all') {
      return priorityFocusEnabled && linkedWeakStrandIds.length > 0 ? 'weak_only' : 'all';
    }
    return strands.some((s) => s.id === selectedStrandFilter) ? selectedStrandFilter : 'all';
  }, [selectedStrandFilter, priorityFocusEnabled, linkedWeakStrandIds.length, strands]);

  // SCREEN 1: COLOURFUL SOLID-PALETTE GRADE PICKER (NO GRADIENTS)
  const GRADE_THEMES: Record<
    GradeLevel,
    {
      num: string;
      cardBg: string;
      badgeBg: string;
      titleText: string;
      metaText: string;
      ctaText: string;
    }
  > = {
    grade1: {
      num: '1',
      cardBg: 'border-sky-200 bg-sky-50 hover:border-sky-400 hover:bg-sky-100/70',
      badgeBg: 'bg-[#0284C7] text-white',
      titleText: 'text-sky-950',
      metaText: 'text-sky-800',
      ctaText: 'text-[#0369A1]',
    },
    grade2: {
      num: '2',
      cardBg: 'border-emerald-200 bg-emerald-50 hover:border-emerald-400 hover:bg-emerald-100/70',
      badgeBg: 'bg-[#059669] text-white',
      titleText: 'text-emerald-950',
      metaText: 'text-emerald-800',
      ctaText: 'text-[#047857]',
    },
    grade3: {
      num: '3',
      cardBg: 'border-amber-200 bg-amber-50 hover:border-amber-400 hover:bg-amber-100/70',
      badgeBg: 'bg-[#D97706] text-white',
      titleText: 'text-amber-950',
      metaText: 'text-amber-800',
      ctaText: 'text-[#B45309]',
    },
    grade4: {
      num: '4',
      cardBg: 'border-rose-200 bg-rose-50 hover:border-rose-400 hover:bg-rose-100/70',
      badgeBg: 'bg-[#E11D48] text-white',
      titleText: 'text-rose-950',
      metaText: 'text-rose-800',
      ctaText: 'text-[#BE123C]',
    },
    grade5: {
      num: '5',
      cardBg: 'border-teal-200 bg-teal-50 hover:border-teal-400 hover:bg-teal-100/70',
      badgeBg: 'bg-[#0D9488] text-white',
      titleText: 'text-teal-950',
      metaText: 'text-teal-800',
      ctaText: 'text-[#0F766E]',
    },
    grade6: {
      num: '6',
      cardBg: 'border-indigo-200 bg-indigo-50 hover:border-indigo-400 hover:bg-indigo-100/70',
      badgeBg: 'bg-[#4F46E5] text-white',
      titleText: 'text-indigo-950',
      metaText: 'text-indigo-800',
      ctaText: 'text-[#4338CA]',
    },
  };

  const unlockedBadgeCount = getUnlockedBadges(stars).length;

  if (!selectedGrade) {
    return (
      <section className="mx-auto max-w-5xl space-y-8 py-2">
        <CelebrationConfetti />
        {/* Crisp Solid-Colour Banner (Zero Gradients) */}
        <div className="overflow-hidden rounded-2xl bg-[#1E3A6D] text-white">
          <div className="grid h-2 grid-cols-6">
            <div className="bg-[#0284C7]" />
            <div className="bg-[#059669]" />
            <div className="bg-[#D97706]" />
            <div className="bg-[#E11D48]" />
            <div className="bg-[#0D9488]" />
            <div className="bg-[#4F46E5]" />
          </div>
          <div className="px-6 py-8 text-center sm:px-10 sm:py-10 space-y-3">
            <div className="text-xs font-semibold text-sky-200">
              Majd International School · Home Study &amp; Revision
            </div>
            <h1 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl text-balance">
              Pick Your Class &amp; Start Playing!
            </h1>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-200">
              {isStudentGradeLocked && linkedStudent
                ? `Open your ${getGradeConfig(linkedStudent.gradeLevel).label} class below for Practice Games, picture Revision Notes, and Worksheets.`
                : linkedStudent
                  ? 'Choose your grade below for colourful Practice Games, picture Revision Notes, and fun Worksheets.'
                  : 'Select your class below and enter your entry code from your teacher slip to get started.'}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-sky-100">
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#34D399]" />
                <span>Practice Games</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#FBBF24]" />
                <span>Revision Notes</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#38BDF8]" />
                <span>Topic Worksheets</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                <span className="font-mono-tabular">
                  {stars > 0 ? `${stars} Stars Earned` : 'Earn Stars as You Learn!'}
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setShowSpotlightModal(true);
                  void loadSpotlight();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/25 whitespace-nowrap shrink-0"
              >
                <Trophy className="h-3.5 w-3.5 text-amber-300" />
                <span>Student Stars</span>
              </button>
            </div>
          </div>
        </div>

        <PortalSpotlightModal
          isOpen={showSpotlightModal}
          loading={loadingSpotlight}
          data={spotlightData}
          currentStudentId={linkedStudent?.isTeacherPreview ? undefined : linkedStudent?.studentId}
          onClose={() => setShowSpotlightModal(false)}
        />

        {/* Linked Returning Student or Teacher Preview Banner */}
        {linkedStudent && (
          <div className="space-y-3">
            {linkedStudent.isTeacherPreview ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-3.5">
                <div className="flex items-center gap-3 text-xs sm:text-sm text-indigo-950">
                  <ShieldCheck className="h-5 w-5 text-[#4F46E5] shrink-0" />
                  <div>
                    <span className="font-bold">Teacher Preview Mode ({linkedStudent.studentFirstName})</span>{' '}
                    <span className="text-indigo-800">
                      · Code <strong className="font-mono-tabular">{linkedStudent.code}</strong> · Open any grade below — excluded from leaderboard &amp; student stats
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCode((prev) => !prev);
                      setCodeInput('');
                      setCodeError('');
                    }}
                    className="rounded-lg border border-indigo-300 bg-white px-3 py-2 text-xs font-semibold text-indigo-900 hover:bg-indigo-100/60 whitespace-nowrap shrink-0"
                  >
                    Switch Code
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearLinkedStudentCode();
                      setEditingCode(false);
                      setCodeError('');
                    }}
                    title="Exit teacher preview mode"
                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Exit Check</span>
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-5 py-3.5 ${
                  requiresPostRevisionGate
                    ? 'border-amber-300 bg-amber-50'
                    : 'border-emerald-200 bg-emerald-50'
                }`}
              >
                <div
                  className={`flex items-center gap-3 text-xs sm:text-sm ${
                    requiresPostRevisionGate ? 'text-amber-950' : 'text-emerald-950'
                  }`}
                >
                  {requiresPostRevisionGate ? (
                    <Lock className="h-5 w-5 text-amber-700 shrink-0" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-[#059669] shrink-0" />
                  )}
                  <div>
                    <div>
                      <span className="font-bold">Welcome back, {linkedStudent.studentFirstName}!</span>{' '}
                      <span className={requiresPostRevisionGate ? 'text-amber-900' : 'text-emerald-800'}>
                        ({linkedStudent.classSection}) · Code{' '}
                        <strong className="font-mono-tabular">{linkedStudent.code}</strong>
                      </span>
                    </div>
                    {requiresPostRevisionGate ? (
                      <div className="mt-0.5 text-xs font-semibold text-amber-900">
                        {typeof linkedStudent.postPercentage === 'number'
                          ? `Last Post-Revision Score: ${linkedStudent.postPercentage}% — Score ${POST_REVISION_PASS_PERCENT}% or above to proceed and earn +${POST_REVISION_PASS_BONUS_POINTS} extra stars.`
                          : `Required: Take your ${getGradeConfig(linkedStudent.gradeLevel).label} Post-Revision Test and score ${POST_REVISION_PASS_PERCENT}% or above to continue (+${POST_REVISION_PASS_BONUS_POINTS} extra stars!).`}
                      </div>
                    ) : (
                      <div className="mt-0.5 text-xs font-medium text-emerald-800">
                        Post-Revision Test Passed ({linkedStudent.postPercentage}%) · Full portal unlocked
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectGrade(linkedStudent.gradeLevel)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 ${
                      requiresPostRevisionGate
                        ? 'bg-[#1E3A6D] hover:bg-[#162C54]'
                        : 'bg-[#059669] hover:bg-[#047857]'
                    }`}
                  >
                    <span>
                      {requiresPostRevisionGate
                        ? `Take Post-Revision Test (${POST_REVISION_PASS_PERCENT}%+)`
                        : `Open ${getGradeConfig(linkedStudent.gradeLevel).label}`}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCode((prev) => !prev);
                      setCodeInput('');
                      setCodeError('');
                    }}
                    className={`rounded-lg border bg-white px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 ${
                      requiresPostRevisionGate
                        ? 'border-amber-300 text-amber-950 hover:bg-amber-100/60'
                        : 'border-emerald-300 text-emerald-900 hover:bg-emerald-100/60'
                    }`}
                  >
                    Switch Student
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearLinkedStudentCode();
                      setHoldPostGateForCelebration(false);
                      setEditingCode(false);
                      setCodeError('');
                    }}
                    title="Unlink code on this machine"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>
            )}

            {editingCode && (
              <form
                onSubmit={handleLinkStudentCode}
                className="rounded-xl border border-sky-200 bg-white p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                    <KeyRound className="h-4 w-4 text-[#0284C7]" />
                    <span>Enter another student&apos;s code for this device:</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      autoFocus
                      value={codeInput}
                      onChange={(e) => {
                        setCodeInput(normalizeStudentCode(e.target.value));
                        if (codeError) setCodeError('');
                      }}
                      placeholder="Enter code (e.g. K7M)"
                      maxLength={16}
                      aria-label="Student entry code"
                      className="min-h-[38px] w-48 rounded-lg border border-slate-300 bg-white px-3 font-mono-tabular text-sm font-bold tracking-wider text-slate-900 uppercase placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:normal-case placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={linkingCode || !codeInput.trim()}
                      className="min-h-[38px] rounded-lg bg-[#0284C7] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0369A1] disabled:opacity-50 whitespace-nowrap shrink-0"
                    >
                      {linkingCode ? 'Checking...' : 'Switch & Enter'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCode(false);
                        setCodeError('');
                      }}
                      className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
                {codeError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
                    {codeError}
                  </div>
                )}
              </form>
            )}
          </div>
        )}

        {/* 6 Colour-Coded Solid Grade Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_GRADES.map((g) => {
            const cfg = getGradeConfig(g);
            const theme = GRADE_THEMES[g];
            const isOtherClassForStudent = isStudentGradeLocked && g !== linkedStudent?.gradeLevel;
            return (
              <button
                key={g}
                type="button"
                disabled={isOtherClassForStudent}
                title={
                  isOtherClassForStudent && linkedStudent
                    ? `Your account is enrolled in ${getGradeConfig(linkedStudent.gradeLevel).label}`
                    : undefined
                }
                onClick={() => handleSelectGradeCard(g)}
                className={`group flex flex-col justify-between rounded-xl border p-6 text-left transition-all duration-150 ${
                  isOtherClassForStudent
                    ? 'cursor-not-allowed border-slate-200 bg-slate-100/80 opacity-65'
                    : `hover:-translate-y-0.5 ${theme.cardBg}`
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div
                      className={`text-xs font-medium ${
                        isOtherClassForStudent ? 'text-slate-500' : theme.metaText
                      }`}
                    >
                      {cfg.subject} · <span className="font-mono-tabular">{cfg.units.length}</span> Units ·{' '}
                      <span className="font-mono-tabular">{cfg.strands.length}</span> Worksheets
                    </div>
                    <div
                      className={`text-2xl font-bold tracking-tight ${
                        isOtherClassForStudent ? 'text-slate-600' : theme.titleText
                      }`}
                    >
                      {cfg.label}
                    </div>
                  </div>
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-lg font-bold ${
                      isOtherClassForStudent ? 'bg-slate-300 text-slate-600' : theme.badgeBg
                    }`}
                  >
                    {isOtherClassForStudent ? <Lock className="h-5 w-5" /> : `G${theme.num}`}
                  </div>
                </div>

                <div
                  className={`mt-6 inline-flex items-center gap-1.5 text-xs font-semibold ${
                    isOtherClassForStudent ? 'text-slate-500' : theme.ctaText
                  }`}
                >
                  {isOtherClassForStudent && linkedStudent ? (
                    <>
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                      <span>Locked · Your class is {getGradeConfig(linkedStudent.gradeLevel).label}</span>
                    </>
                  ) : (
                    <>
                      <span>
                        {linkedStudent?.isTeacherPreview
                          ? `Preview ${cfg.label}`
                          : linkedStudent
                            ? `Start ${cfg.label}`
                            : `Select ${cfg.label} · Enter Code`}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Class Entry Requirement Modal (First Load on Unlinked Machine) */}
        {pendingEntryGrade && !linkedStudent && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="class-entry-code-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
          >
            <form
              onSubmit={handleLinkStudentCode}
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-lg font-bold ${GRADE_THEMES[pendingEntryGrade].badgeBg}`}
                  >
                    G{GRADE_THEMES[pendingEntryGrade].num}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-500">
                      {getGradeConfig(pendingEntryGrade).label} · {getGradeConfig(pendingEntryGrade).subject}
                    </div>
                    <h2 id="class-entry-code-title" className="text-lg font-bold text-slate-900">
                      Enter Your Entry Code
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPendingEntryGrade(null);
                    setCodeError('');
                  }}
                  aria-label="Close entry code prompt"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="text-xs leading-relaxed text-slate-600">
                Type the entry code from your teacher handout slip (or a Teacher Check Code) to unlock{' '}
                {getGradeConfig(pendingEntryGrade).label} on this device.
              </p>

              <div className="space-y-2">
                <label htmlFor="entry-student-code-input" className="block text-xs font-semibold text-slate-800">
                  Entry Code
                </label>
                <input
                  id="entry-student-code-input"
                  type="text"
                  autoFocus
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(normalizeStudentCode(e.target.value));
                    if (codeError) setCodeError('');
                  }}
                  placeholder="e.g. K7M or TCH7K2M"
                  maxLength={16}
                  className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-4 font-mono-tabular text-lg font-bold tracking-widest text-slate-900 uppercase placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:normal-case placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none"
                />
                {codeError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
                    {codeError}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setPendingEntryGrade(null);
                    setCodeError('');
                  }}
                  className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  Back to Classes
                </button>
                <button
                  type="submit"
                  disabled={linkingCode || !codeInput.trim()}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0284C7] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0369A1] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <KeyRound className="h-4 w-4" />
                  <span>{linkingCode ? 'Checking Code...' : `Enter ${getGradeConfig(pendingEntryGrade).label}`}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Collectible STEM Milestone Badges Shelf */}
        <StemBadgesShelf stars={stars} />
      </section>
    );
  }

  // SCREEN 2: SELECTED GRADE WITH 3 SEPARATE PAGES (WORKSHEETS | PRACTICE GAMES | REVISION NOTES)
  return (
    <section className="space-y-6">
      <CelebrationConfetti />
      <div className="no-print flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {gradeConfig.label} {gradeConfig.subject}
          </h1>
          <div className="text-xs text-slate-500">
            {units.length} Revision Units · {strands.length} Topic Worksheets · {vocabulary.length} Illustrated Terms
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 whitespace-nowrap">
            <Star className="h-4 w-4 fill-amber-400 text-amber-500 shrink-0" />
            <span className="font-mono-tabular">{stars}</span>
            <span>{stars === 1 ? 'Star' : 'Stars'}</span>
          </div>

          <button
            type="button"
            onClick={() => setShowGradeBadges((prev) => !prev)}
            aria-pressed={showGradeBadges}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              showGradeBadges
                ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Award className="h-3.5 w-3.5 text-amber-600" />
            <span>
              Badges ({unlockedBadgeCount}/{STEM_MILESTONE_BADGES.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setKidSoundEnabled(!soundEnabled)}
            aria-pressed={soundEnabled}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              soundEnabled
                ? 'border-sky-200 bg-sky-50 text-sky-900 hover:bg-sky-100'
                : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          {isStudentGradeLocked ? (
            <div
              title={`Locked to your assigned class (${gradeConfig.label})`}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-600 whitespace-nowrap shrink-0"
            >
              <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>{gradeConfig.label} Only</span>
            </div>
          ) : (
            <select
              aria-label="Switch class grade"
              disabled={showPostRevisionGate}
              title={showPostRevisionGate ? `Score ${POST_REVISION_PASS_PERCENT}%+ on your Post-Revision Test first` : undefined}
              value={gradeLevel}
              onChange={(e) => onSelectGrade(e.target.value as GradeLevel)}
              className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 focus:border-[#1E3A6D] focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
            >
              {ALL_GRADES.map((g) => (
                <option key={g} value={g}>
                  {getGradeConfig(g).label}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {showGradeBadges && !showPostRevisionGate && <StemBadgesShelf stars={stars} compact />}

      {showPostRevisionGate && linkedStudent ? (
        <StudentPortalPostTestGate
          session={linkedStudent}
          onTestStarted={() => setHoldPostGateForCelebration(true)}
          onTestPaused={() => setHoldPostGateForCelebration(false)}
          onPassedAndContinue={(updatedSession) => {
            setHoldPostGateForCelebration(false);
            setLinkedStudent(updatedSession);
            const locks = computePortalLocksForGrade(
              updatedSession,
              getGradeConfig(updatedSession.gradeLevel).strands.map((s) => s.id),
              isStemLabSupportedGrade(updatedSession.gradeLevel),
            );
            if (!locks.practiceLocked) {
              onChangePage('practice');
            } else if (!locks.notesLocked) {
              onChangePage('notes');
            } else {
              onChangePage('worksheets');
            }
          }}
          onSwitchStudent={() => {
            setHoldPostGateForCelebration(false);
            setEditingCode(true);
            setCodeInput('');
            setCodeError('');
          }}
          onBackToGrades={() => {
            setHoldPostGateForCelebration(false);
            onSelectGrade(null);
          }}
        />
      ) : (
        <>

      {/* PAGE 1: WORKSHEETS */}
      {activePage === 'worksheets' && (
        <div className="space-y-5">
          {gradeLevel === 'grade1' && !portalLocks.allWorksheetsFlag && (
            <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/70 p-3.5">
              <div className="text-xs text-sky-950">
                <strong className="font-bold">Grade 1 Worksheets:</strong> Choose the 20-mark Term Revision
                Worksheet or practice by topic pack.
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setGrade1WorksheetMode('exam')}
                  className={`min-h-[36px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    grade1WorksheetMode === 'exam'
                      ? 'border-[#0284C7] bg-[#0284C7] text-white'
                      : 'border-sky-200 bg-white text-sky-950 hover:bg-sky-100/70'
                  }`}
                >
                  Term Worksheet (20 Marks)
                </button>
                <button
                  type="button"
                  onClick={() => setGrade1WorksheetMode('topics')}
                  className={`min-h-[36px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    grade1WorksheetMode === 'topics'
                      ? 'border-[#1E3A6D] bg-[#1E3A6D] text-white'
                      : 'border-sky-200 bg-white text-slate-700 hover:bg-white/90'
                  }`}
                >
                  Topic Worksheets ({strands.length} Packs)
                </button>
              </div>
            </div>
          )}

          {gradeLevel === 'grade1' && !portalLocks.allWorksheetsFlag && grade1WorksheetMode === 'exam' ? (
            <StudentExamWorksheetView
              lastCompletedActivityKey={activeLastCompletedActivityKey}
              canSwitchToOtherActivity={canSwitchToOtherActivity}
              onOpenTopicWorksheets={() => setGrade1WorksheetMode('topics')}
              onOpenPractice={!portalLocks.practiceLocked ? () => onChangePage('practice') : undefined}
            />
          ) : (
            <GroupedTopicWorksheets
              gradeLevel={gradeLevel}
              selectedStrandId={selectedStrandFilter}
              weakStrandIds={linkedWeakStrandIds}
              disabledStrandIds={portalLocks.disabledWorksheetStrands}
              allWorksheetsDisabled={portalLocks.allWorksheetsFlag}
              notesDisabled={portalLocks.notesLocked}
              lastCompletedActivityKey={activeLastCompletedActivityKey}
              canSwitchToOtherActivity={canSwitchToOtherActivity}
              onOpenPractice={!portalLocks.practiceLocked ? () => onChangePage('practice') : undefined}
              onSelectStrand={(strandId) => setSelectedStrandFilter(strandId)}
              onOpenNotesForStrand={(strandId) => {
                setSelectedStrandFilter(strandId);
                setRevisionTabRequest((prev) => ({ tab: 'notes', nonce: prev.nonce + 1 }));
                onChangePage('notes');
              }}
            />
          )}
        </div>
      )}

      {/* PAGE 2: PRACTICE GAMES */}
      {activePage === 'practice' && (
        <InteractivePracticeDeck
          gradeLevel={gradeLevel}
          gradeLabel={gradeConfig.label}
          vocabulary={vocabulary}
          questions={questions}
          strands={strands}
          effectiveStrandFilter={effectivePracticeFilter}
          weakStrandSet={weakStrandSet}
          weakStrandIds={linkedWeakStrandIds}
          disabledActivities={portalLocks.disabledActivities}
          lastCompletedActivityKey={activeLastCompletedActivityKey}
          canSwitchToOtherActivity={canSwitchToOtherActivity}
          onOpenWorksheets={!portalLocks.worksheetsLocked ? () => onChangePage('worksheets') : undefined}
          hideHeader={true}
        />
      )}

      {/* PAGE 3: REVISION NOTES (Summary Notes, Vocabulary, Checklist) */}
      {activePage === 'notes' &&
        (portalLocks.notesLocked ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Revision Notes Locked by Teacher</h3>
            <p className="mx-auto max-w-md text-xs text-slate-600">
              Your teacher has locked Revision Notes for your account right now. Check Practice Games or Worksheets, or ask your teacher to unlock this section.
            </p>
          </div>
        ) : (
          <RevisionGuideView
            gradeLevel={gradeLevel}
            onChangeGradeLevel={(g) => {
              if (!isStudentGradeLocked) {
                onSelectGrade(g);
              }
            }}
            externalWeakStrandIds={linkedWeakStrandIds}
            selectedStrandFilter={
              selectedStrandFilter === 'all' && priorityFocusEnabled && linkedWeakStrandIds.length > 0
                ? 'weak_only'
                : selectedStrandFilter
            }
            onChangeStrandFilter={(nextFilter) => {
              if (nextFilter === 'all') {
                setPriorityFocusEnabled(false);
              } else if (nextFilter === 'weak_only') {
                setPriorityFocusEnabled(true);
              }
              setSelectedStrandFilter(nextFilter);
            }}
            checkedChecklistIds={checkedChecklistIds}
            onToggleChecklistItem={handleToggleChecklistItem}
            isParentMode={true}
            externalTabRequest={revisionTabRequest}
          />
        ))}

      {linkedWeakStrandIds.length > 0 && linkedStudent && !linkedStudent.isTeacherPreview && (
        <div className="no-print rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-amber-950">
              <Sparkles className="h-4 w-4 text-[#D97706] shrink-0" />
              <span className="font-bold">
                Weak-Topic Focus ({linkedStudent.studentFirstName})
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPriorityFocusEnabled(true);
                  setSelectedStrandFilter('all');
                }}
                className={`min-h-[32px] rounded-lg border px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selectedStrandFilter === 'all' && priorityFocusEnabled
                    ? 'border-[#D97706] bg-[#D97706] text-white'
                    : 'border-amber-300 bg-white text-amber-900 hover:bg-amber-100/70'
                }`}
              >
                Priority Focus ({linkedWeakStrandIds.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setPriorityFocusEnabled(false);
                  setSelectedStrandFilter('all');
                }}
                className={`min-h-[32px] rounded-lg border px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selectedStrandFilter === 'all' && !priorityFocusEnabled
                    ? 'border-[#1E3A6D] bg-[#1E3A6D] text-white'
                    : 'border-amber-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                All Topics ({strands.length})
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {linkedWeakStrandIds.map((strandId, idx) => {
              const info = strands.find((s) => s.id === strandId);
              if (!info) return null;
              const isSelected = selectedStrandFilter === strandId;
              return (
                <button
                  key={`weak-focus-chip-${strandId}`}
                  type="button"
                  onClick={() => {
                    setPriorityFocusEnabled(true);
                    setSelectedStrandFilter(isSelected ? 'all' : strandId);
                    if (!isSelected && gradeLevel === 'grade1' && activePage === 'worksheets') {
                      setGrade1WorksheetMode('topics');
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'border-[#B45309] bg-[#B45309] text-white'
                      : 'border-amber-300 bg-white text-amber-950 hover:bg-amber-100/70'
                  }`}
                >
                  <span className="font-mono-tabular">#{idx + 1}</span>
                  <span>{info.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
        </>
      )}

      {/* Compact Student Entry Code / Signed-In Bar below Games & Worksheets */}
      {!linkedStudent || editingCode ? (
        <form
          onSubmit={handleLinkStudentCode}
          className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
        >
          <div className="flex items-center gap-2.5 text-xs text-slate-700">
            <KeyRound className="h-4 w-4 text-[#0284C7] shrink-0" />
            <span>
              <strong className="text-slate-900">Student Entry Code:</strong> Enter your entry code to save your home
              practice progress for your teacher.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={codeInput}
              onChange={(e) => {
                setCodeInput(normalizeStudentCode(e.target.value));
                if (codeError) setCodeError('');
              }}
              placeholder="Code (e.g. K7M)"
              maxLength={16}
              aria-label="Student entry code"
              className="min-h-[34px] w-40 rounded-lg border border-slate-300 bg-white px-3 font-mono-tabular text-xs font-bold tracking-wider text-slate-900 uppercase placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:normal-case placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none"
            />
            <button
              type="submit"
              disabled={linkingCode || !codeInput.trim()}
              className="min-h-[34px] rounded-lg bg-[#0284C7] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0369A1] disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {linkingCode ? 'Checking...' : 'Use Entry Code'}
            </button>
            {editingCode && (
              <button
                type="button"
                onClick={() => {
                  setEditingCode(false);
                  setCodeError('');
                }}
                className="min-h-[34px] rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
            )}
          </div>
          {codeError && <div className="w-full text-xs font-medium text-red-700">{codeError}</div>}
        </form>
      ) : linkedStudent.isTeacherPreview ? (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs text-indigo-950">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#4F46E5] shrink-0" />
            <span>
              <strong>Teacher Preview Mode</strong> ({linkedStudent.studentFirstName}) · Check Code{' '}
              <strong className="font-mono-tabular">{linkedStudent.code}</strong>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingCode(true);
                setCodeInput('');
                setCodeError('');
              }}
              className="rounded-md border border-indigo-300 bg-white px-2.5 py-1 font-semibold text-indigo-900 hover:bg-indigo-100/60 whitespace-nowrap shrink-0"
            >
              Change Code
            </button>
            <button
              type="button"
              onClick={() => {
                clearLinkedStudentCode();
                setEditingCode(false);
                setCodeError('');
                onSelectGrade(null);
              }}
              className="rounded-md border border-indigo-200 bg-white px-2.5 py-1 font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Exit Check
            </button>
          </div>
        </div>
      ) : (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-950">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
            <span>
              Signed in as <strong>{linkedStudent.studentFirstName}</strong> ({linkedStudent.classSection}) · Entry
              Code <strong className="font-mono-tabular">{linkedStudent.code}</strong>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {linkedStudent.gradeLevel !== gradeLevel && (
              <button
                type="button"
                onClick={() => onSelectGrade(linkedStudent.gradeLevel)}
                className="rounded-md bg-[#059669] px-2.5 py-1 font-semibold text-white hover:bg-[#047857] whitespace-nowrap shrink-0"
              >
                Go to {getGradeConfig(linkedStudent.gradeLevel).label}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setEditingCode(true);
                setCodeInput('');
                setCodeError('');
              }}
              className="rounded-md border border-emerald-300 bg-white px-2.5 py-1 font-semibold text-emerald-900 hover:bg-emerald-100/60 whitespace-nowrap shrink-0"
            >
              Change Code
            </button>
            <button
              type="button"
              onClick={() => {
                clearLinkedStudentCode();
                setHoldPostGateForCelebration(false);
                setEditingCode(false);
                setCodeError('');
                onSelectGrade(null);
              }}
              className="rounded-md border border-emerald-200 bg-white px-2.5 py-1 font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
