import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Lock,
  RotateCcw,
  Star,
  XCircle,
} from 'lucide-react';
import { getGradeConfig } from '../data/grades';
import { GradeLevel, StrandId } from '../types/assessment';
import {
  addKidStars,
  playCelebrationFanfare,
  playGentleTryAgain,
  playHappyDing,
  triggerCelebrationBurst,
} from '../utils/kidFeedback';
import { recordStudentPortalActivity } from '../services/studentCodeService';
import { FlashcardIllustration } from './FlashcardIllustration';
import { PromptWithKeywordEmphasis } from './PromptWithKeywordEmphasis';
import { QuestionVisualCard } from './QuestionVisualCard';
import { SpeakButton } from './SpeakButton';

interface GroupedTopicWorksheetsProps {
  gradeLevel: GradeLevel;
  selectedStrandId?: StrandId | 'all' | 'weak_only';
  weakStrandIds?: StrandId[];
  onSelectStrand?: (strandId: StrandId) => void;
  onOpenNotesForStrand?: (strandId: StrandId) => void;
  disabledStrandIds?: StrandId[];
  allWorksheetsDisabled?: boolean;
  notesDisabled?: boolean;
  lastCompletedActivityKey?: string;
  canSwitchToOtherActivity?: boolean;
  onOpenPractice?: () => void;
}

export function GroupedTopicWorksheets({
  gradeLevel,
  selectedStrandId,
  weakStrandIds = [],
  onSelectStrand,
  onOpenNotesForStrand,
  disabledStrandIds = [],
  allWorksheetsDisabled = false,
  notesDisabled = false,
  lastCompletedActivityKey,
  canSwitchToOtherActivity = false,
  onOpenPractice,
}: GroupedTopicWorksheetsProps) {
  const gradeConfig = getGradeConfig(gradeLevel);
  const { strands, units, vocabulary, checklist, questions } = gradeConfig;
  const disabledStrandSet = useMemo(() => new Set<StrandId>(disabledStrandIds), [disabledStrandIds]);

  const weakRankMap = useMemo(() => {
    const map = new Map<StrandId, number>();
    weakStrandIds.forEach((id, idx) => {
      if (strands.some((s) => s.id === id) && !map.has(id)) {
        map.set(id, idx);
      }
    });
    return map;
  }, [weakStrandIds, strands]);

  const orderedStrands = useMemo(() => {
    if (weakRankMap.size === 0) return strands;
    return [...strands].sort((a, b) => {
      const rankA = weakRankMap.get(a.id);
      const rankB = weakRankMap.get(b.id);
      if (rankA !== undefined && rankB !== undefined) return rankA - rankB;
      if (rankA !== undefined) return -1;
      if (rankB !== undefined) return 1;
      return 0;
    });
  }, [strands, weakRankMap]);

  const enabledStrands = useMemo(
    () => (allWorksheetsDisabled ? [] : orderedStrands.filter((s) => !disabledStrandSet.has(s.id))),
    [orderedStrands, disabledStrandSet, allWorksheetsDisabled],
  );

  const activeCooldownKey = canSwitchToOtherActivity ? lastCompletedActivityKey : undefined;

  const initialStrand = useMemo(() => {
    if (
      selectedStrandId &&
      selectedStrandId !== 'all' &&
      selectedStrandId !== 'weak_only' &&
      strands.some((s) => s.id === selectedStrandId) &&
      !disabledStrandSet.has(selectedStrandId)
    ) {
      return selectedStrandId;
    }
    if (activeCooldownKey) {
      const nonCooldownStrand = enabledStrands.find(
        (s) => `worksheet:${gradeLevel}:${s.id}` !== activeCooldownKey,
      );
      if (nonCooldownStrand) return nonCooldownStrand.id;
    }
    return enabledStrands[0]?.id ?? orderedStrands[0]?.id ?? strands[0]?.id ?? '';
  }, [selectedStrandId, strands, orderedStrands, enabledStrands, disabledStrandSet, activeCooldownKey, gradeLevel]);

  const [activeStrandId, setActiveStrandId] = useState<StrandId | string>(initialStrand);
  const [selectedMatchTerm, setSelectedMatchTerm] = useState<string | null>(null);
  const [matchedVocabTerms, setMatchedVocabTerms] = useState<string[]>([]);
  const [inProgressMatchCompletedInMount, setInProgressMatchCompletedInMount] = useState(false);
  const [matchWrongPair, setMatchWrongPair] = useState<{ term: string; meaningTerm: string } | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [checkedQuiz, setCheckedQuiz] = useState(false);
  const [writtenNotes, setWrittenNotes] = useState('');
  const [selfChecks, setSelfChecks] = useState<Record<string, boolean>>({});
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [awardedLocalStars, setAwardedLocalStars] = useState(0);
  const [awardedFirestoreStars, setAwardedFirestoreStars] = useState(0);

  useEffect(() => {
    setActiveStrandId(initialStrand);
  }, [initialStrand]);

  useEffect(() => {
    if (
      enabledStrands.length > 0 &&
      disabledStrandSet.has(activeStrandId as StrandId) &&
      enabledStrands[0].id !== activeStrandId
    ) {
      setActiveStrandId(enabledStrands[0].id);
    }
  }, [enabledStrands, disabledStrandSet, activeStrandId]);

  useEffect(() => {
    setSelectedMatchTerm(null);
    setMatchedVocabTerms([]);
    setInProgressMatchCompletedInMount(false);
    setMatchWrongPair(null);
    setQuizAnswers({});
    setCheckedQuiz(false);
    setWrittenNotes('');
    setSelfChecks({});
    setShowAnswerKey(false);
    setAwardedLocalStars(0);
    setAwardedFirestoreStars(0);
  }, [gradeLevel, activeStrandId]);

  const activeStrand = strands.find((s) => s.id === activeStrandId) ?? strands[0];
  const currentWorksheetKey = activeStrand ? `worksheet:${gradeLevel}:${activeStrand.id}` : '';
  const isWorksheetCooldownBlocked = Boolean(
    activeCooldownKey && currentWorksheetKey && activeCooldownKey === currentWorksheetKey,
  );
  const otherEnabledStrands = useMemo(
    () =>
      enabledStrands.filter(
        (s) => s.id !== activeStrand?.id && `worksheet:${gradeLevel}:${s.id}` !== activeCooldownKey,
      ),
    [enabledStrands, activeStrand?.id, gradeLevel, activeCooldownKey],
  );

  const groupedUnits = useMemo(
    () => units.filter((u) => u.strandId === activeStrand?.id),
    [units, activeStrand],
  );

  const groupedVocab = useMemo(
    () => vocabulary.filter((v) => v.strandId === activeStrand?.id),
    [vocabulary, activeStrand],
  );

  // Deterministic rotated meanings order for Part A matching
  const shuffledVocabMeanings = useMemo(() => {
    if (groupedVocab.length <= 1) return groupedVocab;
    const shift = Math.max(1, Math.floor(groupedVocab.length / 2));
    return groupedVocab.map((_, i) => groupedVocab[(i + shift) % groupedVocab.length]);
  }, [groupedVocab]);

  const groupedQuestions = useMemo(
    () => questions.filter((q) => q.strandId === activeStrand?.id),
    [questions, activeStrand],
  );

  const groupedChecklist = useMemo(
    () => checklist.filter((c) => c.strandId === activeStrand?.id),
    [checklist, activeStrand],
  );

  const handleSelectStrandTab = (strandId: StrandId) => {
    setActiveStrandId(strandId);
    onSelectStrand?.(strandId);
  };

  const WORKSHEET_MAX_STARS = 25;

  const matchCorrectCount = matchedVocabTerms.length;

  const quizCorrectCount = groupedQuestions.filter(
    (q) => quizAnswers[q.id] === q.correctIndex,
  ).length;

  const totalAutoGradable = groupedVocab.length + groupedQuestions.length;
  const totalAutoCorrect = matchCorrectCount + quizCorrectCount;
  const distributedWorksheetStars =
    totalAutoGradable > 0 ? Math.round((totalAutoCorrect / totalAutoGradable) * WORKSHEET_MAX_STARS) : 0;

  const handleResetWorksheet = () => {
    setSelectedMatchTerm(null);
    setMatchedVocabTerms([]);
    setInProgressMatchCompletedInMount(false);
    setMatchWrongPair(null);
    setQuizAnswers({});
    setCheckedQuiz(false);
    setWrittenNotes('');
    setSelfChecks({});
    setAwardedLocalStars(0);
    setAwardedFirestoreStars(0);
  };

  const handlePickMatchMeaning = (meaningTerm: string) => {
    if (!selectedMatchTerm || matchedVocabTerms.includes(meaningTerm)) return;
    if (selectedMatchTerm === meaningTerm) {
      const nextCount = matchedVocabTerms.length + 1;
      const nextAutoCorrect = nextCount + quizCorrectCount;
      const nextTargetStars =
        totalAutoGradable > 0 ? Math.round((nextAutoCorrect / totalAutoGradable) * WORKSHEET_MAX_STARS) : 0;
      const localDelta = Math.max(0, nextTargetStars - awardedLocalStars);

      setMatchedVocabTerms((prev) => [...prev, selectedMatchTerm]);
      setSelectedMatchTerm(null);
      setMatchWrongPair(null);
      if (localDelta > 0) {
        addKidStars(localDelta);
        setAwardedLocalStars((prev) => prev + localDelta);
      }
      if (nextCount === groupedVocab.length) {
        const firestoreDelta = Math.max(0, nextTargetStars - awardedFirestoreStars);
        playCelebrationFanfare();
        setInProgressMatchCompletedInMount(true);
        setAwardedFirestoreStars((prev) => prev + firestoreDelta);
        void recordStudentPortalActivity({
          activityType: 'worksheet',
          summary: `Completed ${activeStrand?.shortTitle ?? gradeConfig.label} Vocab Match`,
          gradeLevel,
          starsDelta: Math.min(100, firestoreDelta),
          completedActivityKey: currentWorksheetKey || undefined,
        });
      } else {
        playHappyDing();
      }
    } else {
      playGentleTryAgain();
      setMatchWrongPair({ term: selectedMatchTerm, meaningTerm });
      window.setTimeout(() => {
        setMatchWrongPair(null);
      }, 650);
    }
  };

  if (!activeStrand) return null;

  const worksheetOverviewSpeech = `${gradeConfig.label} Worksheet for ${activeStrand.title}. Units covered: ${activeStrand.units.join(', ')}. ${activeStrand.description}. Part A has ${groupedQuestions.length} topic check questions. Part B has ${groupedVocab.length} vocabulary picture match items. Part C has home reflection and skills practice.`;

  return (
    <div className="space-y-6">
      {/* Grouped Topic Selector Strip (Hidden when printing) */}
      <div className="worksheet-picker no-print rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {gradeConfig.label} Grouped Topic Worksheets ({strands.length} Topic Packs)
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Every grouped topic combines its related units into one interactive worksheet with a Parent Answer Key.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SpeakButton
              compact
              speechId={`ws-overview-${gradeLevel}-${activeStrand.id}`}
              label="Read Worksheet Guide"
              text={worksheetOverviewSpeech}
            />
            <button
              type="button"
              onClick={() => setShowAnswerKey((prev) => !prev)}
              aria-pressed={showAnswerKey}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                showAnswerKey
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              {showAnswerKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{showAnswerKey ? 'Hide Parent Answer Key' : 'Show Parent Answer Key'}</span>
            </button>
          </div>
        </div>

        {/* Grouped Topic Tabs */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {orderedStrands.map((strand) => {
            const isLocked = allWorksheetsDisabled || disabledStrandSet.has(strand.id);
            const isActive = !isLocked && strand.id === activeStrand.id;
            const isDoneLast =
              !isLocked &&
              Boolean(activeCooldownKey && activeCooldownKey === `worksheet:${gradeLevel}:${strand.id}`);
            const priorityIdx = weakRankMap.get(strand.id);
            const isPriority = priorityIdx !== undefined;
            const topicQCount = questions.filter((q) => q.strandId === strand.id).length;
            const topicVCount = vocabulary.filter((v) => v.strandId === strand.id).length;
            return (
              <button
                key={strand.id}
                type="button"
                disabled={isLocked}
                title={
                  isLocked
                    ? 'Locked by teacher'
                    : isDoneLast
                      ? 'Completed last — complete another activity first before repeating'
                      : undefined
                }
                onClick={() => handleSelectStrandTab(strand.id)}
                className={`worksheet-topic-card flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                  isLocked
                    ? 'cursor-not-allowed border-slate-200 bg-slate-100/90 opacity-70'
                    : isActive
                      ? isDoneLast
                        ? 'border-amber-400 bg-amber-50'
                        : isPriority
                          ? 'border-[#D97706] bg-amber-50'
                          : 'border-[#0284C7] bg-sky-50'
                      : isDoneLast
                        ? 'border-amber-200 bg-amber-50/40 hover:border-amber-300'
                        : isPriority
                          ? 'border-amber-300 bg-amber-50/50 hover:border-[#D97706] hover:bg-amber-50'
                          : 'border-slate-200 bg-white hover:border-sky-300 hover:bg-sky-50/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span
                    className={`font-mono-tabular font-semibold ${
                      isLocked
                        ? 'text-slate-400'
                        : isPriority
                          ? 'text-[#B45309]'
                          : isActive
                            ? 'text-[#0369A1]'
                            : 'text-[#1E3A6D]'
                    }`}
                  >
                    {strand.code} · Units {strand.units.join(', ')}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono-tabular">
                    {isLocked ? (
                      <span className="inline-flex items-center gap-1 font-sans font-semibold text-slate-500">
                        <Lock className="h-3 w-3" />
                        <span>Locked</span>
                      </span>
                    ) : isDoneLast ? (
                      <span className="inline-flex items-center gap-1 font-sans font-semibold text-amber-800">
                        <Clock className="h-3 w-3" />
                        <span>Done Last</span>
                      </span>
                    ) : isPriority ? (
                      <span className="font-sans font-bold text-[#B45309]">Priority #{priorityIdx + 1}</span>
                    ) : (
                      `${topicVCount + topicQCount} items`
                    )}
                  </span>
                </div>
                <div className={`mt-1 text-sm font-semibold ${isLocked ? 'text-slate-500' : 'text-slate-900'}`}>
                  {strand.shortTitle}
                </div>
                <div className="mt-0.5 line-clamp-1 text-xs text-slate-500">{strand.title}</div>
              </button>
            );
          })}
        </div>
      </div>

      {allWorksheetsDisabled || enabledStrands.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Lock className="h-5 w-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Topic Worksheets Locked by Teacher</h3>
          <p className="mx-auto max-w-md text-xs text-slate-600">
            Your teacher has locked these worksheets for your account right now. Check Practice Games or Revision Notes, or ask your teacher to unlock a topic.
          </p>
        </div>
      ) : isWorksheetCooldownBlocked && !checkedQuiz && !inProgressMatchCompletedInMount ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
            <Clock className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-slate-900">Try Another Activity First!</h3>
            <p className="mx-auto max-w-md text-xs leading-relaxed text-slate-700">
              You just completed the <strong>{activeStrand.shortTitle}</strong> worksheet. Complete another topic
              worksheet or a practice game first before repeating this one!
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {otherEnabledStrands.slice(0, 3).map((s) => (
              <button
                key={`ws-cooldown-switch-${s.id}`}
                type="button"
                onClick={() => handleSelectStrandTab(s.id)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100/70 whitespace-nowrap shrink-0"
              >
                <span>Open {s.shortTitle}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ))}
            {onOpenPractice && (
              <button
                type="button"
                onClick={onOpenPractice}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#D97706] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#B45309] whitespace-nowrap shrink-0"
              >
                <span>Go to Practice Games</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
            {onOpenNotesForStrand && !notesDisabled && (
              <button
                type="button"
                onClick={() => onOpenNotesForStrand(activeStrand.id)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Read Revision Notes</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Printable & Interactive Worksheet Sheet */
        <article className="worksheet-sheet print-worksheet-sheet rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-8">
        {/* Worksheet Title Header */}
        <header className="border-b border-slate-200 pb-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-500">
                Majd International School · {gradeConfig.label} {gradeConfig.subject} · Topic Group {activeStrand.code}{' '}
                (Units {activeStrand.units.join(', ')})
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 text-balance">
                Worksheet: {activeStrand.title}
              </h1>
              <p className="max-w-2xl text-sm text-slate-600">{activeStrand.description}</p>
            </div>

            {onOpenNotesForStrand && !notesDisabled && (
              <button
                type="button"
                onClick={() => onOpenNotesForStrand(activeStrand.id)}
                className="no-print inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#1E3A6D]" />
                <span>Read Revision Notes First</span>
              </button>
            )}
          </div>
        </header>

        {/* Quick Topic Summary Strip */}
        {groupedUnits.length > 0 && (
          <section className="print-break-inside-avoid space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Topics Included in This Grouped Worksheet
              </h2>
              <SpeakButton
                compact
                speechId={`ws-summary-${gradeLevel}-${activeStrand.id}`}
                label="Listen to Quick Recap"
                text={groupedUnits
                  .map((u) => `Unit ${u.unitNumber}, ${u.title}: ${u.summary} Remember: ${u.examTip}`)
                  .join(' ')}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {groupedUnits.map((unit) => (
                <div
                  key={`${gradeLevel}-ws-unit-${unit.unitNumber}`}
                  className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 space-y-2"
                >
                  <div className="text-xs font-semibold text-[#0369A1]">
                    Unit {unit.unitNumber}
                    {unit.part ? ` · ${unit.part}` : ''}
                  </div>
                  <div className="text-sm font-bold text-slate-900">{unit.title}</div>
                  <p className="text-xs leading-relaxed text-slate-600">{unit.examTip}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* PART A: Grouped Topic Practice Questions */}
        {groupedQuestions.length > 0 && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Part A: Topic Check Questions ({groupedQuestions.length} Questions)
                </h2>
                <p className="text-xs text-slate-600">
                  Circle or select the best answer for each question covering {activeStrand.shortTitle}.
                </p>
              </div>
              <SpeakButton
                compact
                speechId={`ws-parta-all-${gradeLevel}-${activeStrand.id}`}
                label="Read Part A"
                stopLabel="Stop Reading"
                text={groupedQuestions
                  .map(
                    (q, idx) =>
                      `Question ${idx + 1}: ${q.prompt}. Options: ${q.options
                        .map((o, i) => `${String.fromCharCode(65 + i)}, ${o}`)
                        .join('. ')}`,
                  )
                  .join('. ')}
              />
            </div>

            <div className="space-y-5">
              {groupedQuestions.map((q, qIdx) => {
                const selected = quizAnswers[q.id];
                const isQuestionCorrect = selected === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className="worksheet-question-card print-break-inside-avoid rounded-xl border border-slate-200 bg-white p-5 space-y-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-medium text-slate-500">
                        Question {qIdx + 1} · {q.unitLabel} · {q.skillTested}
                      </div>
                      <div className="flex items-center gap-2">
                        {checkedQuiz && selected !== undefined && (
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold ${
                              isQuestionCorrect ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {isQuestionCorrect ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>Correct</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="h-3.5 w-3.5" />
                                <span>Review Needed</span>
                              </>
                            )}
                          </span>
                        )}
                        <SpeakButton
                          compact
                          speechId={`ws-q-${q.id}`}
                          label="Listen"
                          text={`Question ${qIdx + 1}: ${q.prompt}. Options: ${q.options
                            .map((o, i) => `${String.fromCharCode(65 + i)}, ${o}`)
                            .join('. ')}`}
                          className="no-print"
                        />
                      </div>
                    </div>

                    <div className="rounded-lg border border-sky-200/70 bg-sky-50/60 px-4 py-3 text-sm font-semibold text-slate-900">
                      <PromptWithKeywordEmphasis text={q.prompt} />
                    </div>

                    {q.visual && <QuestionVisualCard visual={q.visual} />}

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => {
                        const letter = String.fromCharCode(65 + optIdx);
                        const isPicked = selected === optIdx;
                        const isAnswer = optIdx === q.correctIndex;
                        const highlightAnswer = (checkedQuiz || showAnswerKey) && isAnswer;
                        const highlightWrong = checkedQuiz && isPicked && !isAnswer;
                        return (
                          <button
                            key={`${q.id}-ws-opt-${optIdx}`}
                            type="button"
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                            className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors ${
                              highlightAnswer
                                ? 'border-emerald-300 bg-emerald-50 font-semibold text-emerald-950'
                                : highlightWrong
                                  ? 'border-red-300 bg-red-50 text-red-900'
                                  : isPicked
                                    ? 'border-[#1E3A6D] bg-slate-50 font-semibold text-slate-950'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono-tabular text-[11px] font-bold ${
                                isPicked || highlightAnswer
                                  ? 'bg-[#1E3A6D] text-white'
                                  : 'border border-slate-200 bg-slate-50 text-slate-600'
                              }`}
                            >
                              {letter}
                            </span>
                            <span className="leading-relaxed">{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {(checkedQuiz || showAnswerKey) && (
                      <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950">
                        <strong className="text-amber-950">
                          Parent Answer Key ({String.fromCharCode(65 + q.correctIndex)}):{' '}
                        </strong>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* PART B: Pictorial Key Vocabulary Match (Interactive Term Match Style + Clean Print) */}
        {groupedVocab.length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Part B: Picture &amp; Key Vocabulary Match
                </h2>
                <p className="no-print text-xs text-slate-600">
                  Tap a picture term on the left, then tap its matching meaning on the right.
                </p>
                <p className="hidden print:block text-xs text-slate-600">
                  Write the matching letter (A–{String.fromCharCode(64 + shuffledVocabMeanings.length)}) in the box next to each picture term.
                </p>
              </div>
              <div className="no-print flex flex-wrap items-center gap-2">
                <span className="font-mono-tabular text-xs font-semibold text-slate-600">
                  Matched: <strong className="text-slate-900">{matchedVocabTerms.length}/{groupedVocab.length}</strong>
                </span>
                {matchedVocabTerms.length > 0 && (
                  <button
                    type="button"
                    disabled={isWorksheetCooldownBlocked}
                    onClick={() => {
                      setSelectedMatchTerm(null);
                      setMatchedVocabTerms([]);
                      setMatchWrongPair(null);
                    }}
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset Match</span>
                  </button>
                )}
                <SpeakButton
                  compact
                  speechId={`ws-partb-${gradeLevel}-${activeStrand.id}`}
                  label="Read Part B"
                  text={`Part B: Picture and Key Vocabulary Match. Terms: ${groupedVocab
                    .map((v, i) => `${i + 1}, ${v.term}`)
                    .join('. ')}. Meanings: ${shuffledVocabMeanings
                    .map((m, i) => `${String.fromCharCode(65 + i)}, ${m.meaning}`)
                    .join('. ')}`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Left column: Pictorial Terms */}
              <div className="space-y-2.5">
                <div className="no-print text-xs font-semibold text-slate-500">1. Choose a Pictorial Term</div>
                {groupedVocab.map((item, idx) => {
                  const correctIdx = shuffledVocabMeanings.findIndex((m) => m.term === item.term);
                  const expectedLetter = String.fromCharCode(65 + correctIdx);
                  const isMatched = matchedVocabTerms.includes(item.term);
                  const isSelected = selectedMatchTerm === item.term;
                  const isWrong = matchWrongPair?.term === item.term;
                  return (
                    <div key={`ws-term-${item.term}`} className="print-break-inside-avoid flex items-stretch gap-2">
                      <button
                        type="button"
                        disabled={isMatched}
                        onClick={() => setSelectedMatchTerm(isSelected ? null : item.term)}
                        className={`flex flex-1 min-h-[68px] items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-sm font-semibold transition-colors ${
                          isMatched
                            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                            : isWrong
                              ? 'border-red-300 bg-red-50 text-red-800'
                              : isSelected
                                ? 'border-[#1E3A6D] bg-[#1E3A6D] text-white'
                                : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`font-mono-tabular text-xs font-bold w-5 shrink-0 ${
                              isSelected ? 'text-white/80' : 'text-slate-400'
                            }`}
                          >
                            {idx + 1}.
                          </span>
                          <FlashcardIllustration term={item.term} size="thumb" />
                          <div className="min-w-0">
                            <div className="truncate">{item.term}</div>
                            {showAnswerKey && (
                              <div
                                className={`text-[11px] font-semibold ${
                                  isSelected ? 'text-emerald-200' : 'text-emerald-700'
                                }`}
                              >
                                Matches {expectedLetter}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {isMatched && <CheckCircle2 className="h-4 w-4 text-emerald-700" />}
                          <span
                            aria-hidden="true"
                            className="hidden print:inline-flex h-7 w-9 items-center justify-center rounded border border-slate-400 font-mono-tabular text-xs font-bold text-slate-800"
                          >
                            {showAnswerKey ? expectedLetter : ''}
                          </span>
                        </div>
                      </button>
                      <SpeakButton
                        compact
                        speechId={`ws-vocab-${item.term}`}
                        label="Listen"
                        text={item.term}
                        className="no-print self-center"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Right column: Definitions */}
              <div className="space-y-2.5">
                <div className="no-print text-xs font-semibold text-slate-500">2. Tap Its Meaning</div>
                {shuffledVocabMeanings.map((item, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  const isMatched = matchedVocabTerms.includes(item.term);
                  const isWrong = matchWrongPair?.meaningTerm === item.term;
                  return (
                    <div key={`ws-def-${item.term}`} className="print-break-inside-avoid flex items-stretch gap-2">
                      <button
                        type="button"
                        disabled={isMatched || !selectedMatchTerm}
                        onClick={() => handlePickMatchMeaning(item.term)}
                        className={`flex flex-1 min-h-[68px] items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-xs leading-relaxed transition-colors ${
                          isMatched
                            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                            : isWrong
                              ? 'border-red-300 bg-red-50 text-red-800'
                              : selectedMatchTerm
                                ? 'border-slate-300 bg-white text-slate-800 hover:border-[#1E3A6D] hover:bg-slate-50'
                                : 'border-slate-200 bg-slate-50/60 text-slate-600'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="font-mono-tabular font-bold text-[#1E3A6D] shrink-0">{letter}.</span>
                          <span>{item.meaning}</span>
                        </div>
                        {isMatched && <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />}
                      </button>
                      <SpeakButton
                        compact
                        speechId={`ws-def-${letter}-${item.term}`}
                        label="Listen"
                        text={`${letter}. ${item.meaning}`}
                        className="no-print self-center"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* PART C: Short Written Reflection & Parent Home Checklist */}
        <section className="print-break-inside-avoid space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Part C: Home Explain-It-Back & Skills Check
              </h2>
              <p className="text-xs text-slate-600">
                Ask your child to explain two main ideas from {activeStrand.shortTitle} in their own words, then tick
                each skill below.
              </p>
            </div>
            <SpeakButton
              compact
              speechId={`ws-partc-${gradeLevel}-${activeStrand.id}`}
              label="Read Part C"
              text={`Part C: Home Explain It Back and Skills Check. Ask your child to explain two main ideas from ${activeStrand.shortTitle}. Skills to tick: ${groupedChecklist
                .map((c) => c.text)
                .join('. ')}`}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="ws-written-notes" className="block text-xs font-semibold text-slate-700">
              In your own words, write two things you learned in Units {activeStrand.units.join(', ')}:
            </label>
            <textarea
              id="ws-written-notes"
              rows={3}
              value={writtenNotes}
              onChange={(e) => setWrittenNotes(e.target.value)}
              placeholder="Write or type your explanation here..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A6D] focus:outline-none"
            />
          </div>

          {groupedChecklist.length > 0 && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {groupedChecklist.map((item) => {
                const checked = Boolean(selfChecks[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setSelfChecks((prev) => ({
                        ...prev,
                        [item.id]: !prev[item.id],
                      }))
                    }
                    className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors ${
                      checked
                        ? 'border-emerald-300 bg-emerald-50/70 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] font-bold ${
                          checked
                            ? 'border-[#2E8B57] bg-[#2E8B57] text-white'
                            : 'border-slate-300 bg-white text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <span>{item.text}</span>
                    </span>
                    <span className="font-mono-tabular text-[11px] text-slate-500 shrink-0">
                      Unit {item.unitNumber}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Interactive Worksheet Grading Footer (Hidden when printing) */}
        <footer className="no-print flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
          <div className="flex items-center gap-3 text-sm text-slate-700">
            <FileText className="h-4 w-4 text-[#0284C7]" />
            {checkedQuiz ? (
              <span className="inline-flex flex-wrap items-center gap-1.5">
                <strong className="text-emerald-800">
                  {totalAutoCorrect === totalAutoGradable && totalAutoGradable > 0
                    ? 'Superstar Score!'
                    : totalAutoCorrect > 0
                      ? 'Great Effort!'
                      : 'Keep Going!'}
                </strong>
                <span>
                  Worksheet Check:{' '}
                  <strong className="font-mono-tabular text-slate-900">
                    {totalAutoCorrect} / {totalAutoGradable}
                  </strong>{' '}
                  (
                  <span className="font-mono-tabular font-semibold text-[#059669]">
                    {totalAutoGradable > 0 ? Math.round((totalAutoCorrect / totalAutoGradable) * 100) : 0}%
                  </span>
                  ) · Part A: {quizCorrectCount}/{groupedQuestions.length}, Part B: {matchCorrectCount}/
                  {groupedVocab.length}
                </span>
                {distributedWorksheetStars > 0 && (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                    <span>+{distributedWorksheetStars} / 25 Stars</span>
                  </span>
                )}
              </span>
            ) : (
              <span>Complete Part A &amp; Part B above, then check your answers to earn up to 25 stars!</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isWorksheetCooldownBlocked}
              onClick={handleResetWorksheet}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear Worksheet</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!checkedQuiz) {
                  const localDelta = Math.max(0, distributedWorksheetStars - awardedLocalStars);
                  const firestoreDelta = Math.max(0, distributedWorksheetStars - awardedFirestoreStars);
                  if (distributedWorksheetStars > 0) {
                    if (localDelta > 0) {
                      addKidStars(localDelta);
                      setAwardedLocalStars((prev) => prev + localDelta);
                    }
                    if (totalAutoCorrect === totalAutoGradable && totalAutoGradable > 0) {
                      playCelebrationFanfare();
                    } else {
                      playHappyDing();
                      triggerCelebrationBurst();
                    }
                  } else {
                    playGentleTryAgain();
                  }
                  setAwardedFirestoreStars((prev) => prev + firestoreDelta);
                  void recordStudentPortalActivity({
                    activityType: 'worksheet',
                    summary: `Checked ${activeStrand.shortTitle} Worksheet (${totalAutoCorrect}/${totalAutoGradable})`,
                    gradeLevel,
                    starsDelta: Math.min(100, firestoreDelta),
                    completedActivityKey: currentWorksheetKey || undefined,
                  });
                }
                setCheckedQuiz(true);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#059669] px-5 py-2 text-xs font-semibold text-white hover:bg-[#047857] whitespace-nowrap shrink-0"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Check Worksheet Answers</span>
            </button>
          </div>
          {checkedQuiz && isWorksheetCooldownBlocked && (
            <div className="w-full space-y-2 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-950">
                <Clock className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                <span>
                  Complete another topic worksheet or practice game before repeating {activeStrand.shortTitle}.
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {otherEnabledStrands.slice(0, 3).map((s) => (
                  <button
                    key={`ws-done-switch-${s.id}`}
                    type="button"
                    onClick={() => handleSelectStrandTab(s.id)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-amber-300 bg-white px-3 py-1 text-xs font-semibold text-amber-950 hover:bg-amber-100/70 whitespace-nowrap shrink-0"
                  >
                    <span>Open {s.shortTitle}</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                ))}
                {onOpenPractice && (
                  <button
                    type="button"
                    onClick={onOpenPractice}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#D97706] px-3 py-1 text-xs font-semibold text-white hover:bg-[#B45309] whitespace-nowrap shrink-0"
                  >
                    <span>Practice Games</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          )}
        </footer>
        </article>
      )}
    </div>
  );
}
