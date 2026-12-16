import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  RotateCcw,
  Sparkles,
  Star,
  XCircle,
} from 'lucide-react';
import { GRADE_EXAM_WORKSHEETS } from '../data/gradeWorksheets';
import { recordStudentPortalActivity } from '../services/studentCodeService';
import {
  addKidStars,
  playCelebrationFanfare,
  playGentleTryAgain,
  playHappyDing,
  triggerCelebrationBurst,
} from '../utils/kidFeedback';
import { SpeakButton } from './SpeakButton';

interface StudentExamWorksheetViewProps {
  lastCompletedActivityKey?: string;
  canSwitchToOtherActivity?: boolean;
  onOpenTopicWorksheets?: () => void;
  onOpenPractice?: () => void;
}

const WORKSHEET_MAX_STARS = 25;
const EXAM_WORKSHEET_ACTIVITY_KEY = 'exam-worksheet:grade1';

export function StudentExamWorksheetView({
  lastCompletedActivityKey,
  canSwitchToOtherActivity = false,
  onOpenTopicWorksheets,
  onOpenPractice,
}: StudentExamWorksheetViewProps) {
  const worksheet = GRADE_EXAM_WORKSHEETS.grade1;

  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean>>({});
  const [mcAnswers, setMcAnswers] = useState<Record<string, number>>({});
  const [gapAnswers, setGapAnswers] = useState<Record<string, string>>({});
  const [selectedBankWord, setSelectedBankWord] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [awardedLocalStars, setAwardedLocalStars] = useState(0);
  const [awardedFirestoreStars, setAwardedFirestoreStars] = useState(0);

  const activeCooldownKey = canSwitchToOtherActivity ? lastCompletedActivityKey : undefined;
  const isCooldownBlocked = Boolean(activeCooldownKey && activeCooldownKey === EXAM_WORKSHEET_ACTIVITY_KEY);

  const usedBankWords = useMemo(() => {
    return new Set(Object.values(gapAnswers).filter(Boolean));
  }, [gapAnswers]);

  const section1Score = useMemo(
    () => worksheet.trueFalse.filter((q) => tfAnswers[q.id] === q.answer).length,
    [worksheet.trueFalse, tfAnswers],
  );

  const section2Score = useMemo(
    () => worksheet.multipleChoice.filter((q) => mcAnswers[q.id] === q.correctIndex).length,
    [worksheet.multipleChoice, mcAnswers],
  );

  const section3Score = useMemo(
    () =>
      worksheet.fillInGaps.filter(
        (q) => gapAnswers[q.id]?.trim().toLowerCase() === q.answer.toLowerCase(),
      ).length,
    [worksheet.fillInGaps, gapAnswers],
  );

  const totalCorrect = section1Score + section2Score + section3Score;
  const answeredCount =
    Object.keys(tfAnswers).length + Object.keys(mcAnswers).length + Object.keys(gapAnswers).length;
  const percentage = Math.round((totalCorrect / worksheet.totalMarks) * 100);
  const earnedStarsTarget = Math.round((totalCorrect / worksheet.totalMarks) * WORKSHEET_MAX_STARS);

  const handleAssignGapWord = (gapId: string) => {
    if (checked) return;
    if (selectedBankWord) {
      setGapAnswers((prev) => ({ ...prev, [gapId]: selectedBankWord }));
      setSelectedBankWord(null);
      return;
    }
    if (gapAnswers[gapId]) {
      setGapAnswers((prev) => {
        const next = { ...prev };
        delete next[gapId];
        return next;
      });
    }
  };

  const handleClearWorksheet = () => {
    setTfAnswers({});
    setMcAnswers({});
    setGapAnswers({});
    setSelectedBankWord(null);
    setChecked(false);
    setAwardedLocalStars(0);
    setAwardedFirestoreStars(0);
  };

  const handleCheckAnswers = () => {
    if (!checked) {
      const localDelta = Math.max(0, earnedStarsTarget - awardedLocalStars);
      const firestoreDelta = Math.max(0, earnedStarsTarget - awardedFirestoreStars);

      if (earnedStarsTarget > 0) {
        if (localDelta > 0) {
          addKidStars(localDelta);
          setAwardedLocalStars((prev) => prev + localDelta);
        }
        if (totalCorrect >= 16) {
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
        summary: `Completed Grade 1 Term Worksheet (${totalCorrect}/${worksheet.totalMarks})`,
        gradeLevel: 'grade1',
        starsDelta: Math.min(100, firestoreDelta),
        completedActivityKey: EXAM_WORKSHEET_ACTIVITY_KEY,
      });
    }
    setChecked(true);
  };

  if (isCooldownBlocked && !checked) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-8 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
          <Clock className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-base font-bold text-slate-900">Try Another Activity First!</h3>
          <p className="mx-auto max-w-md text-xs leading-relaxed text-slate-700">
            You just completed the <strong>Grade 1 Term Revision Worksheet (20 Marks)</strong>. Complete a topic
            worksheet or a practice game first before doing this worksheet again!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          {onOpenTopicWorksheets && (
            <button
              type="button"
              onClick={onOpenTopicWorksheets}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-4 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100/70 whitespace-nowrap shrink-0"
            >
              <span>Open Topic Worksheets</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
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
        </div>
      </div>
    );
  }

  return (
    <article className="worksheet-sheet print-worksheet-sheet rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-8">
      {/* Header */}
      <header className="border-b border-slate-200 pb-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wide text-[#0369A1]">
              Majd International School · Grade 1 ICT &amp; STEM
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 text-balance">
              {worksheet.defaultTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">{worksheet.subtitle}</p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 font-mono-tabular text-xs font-bold text-[#0369A1]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{worksheet.totalMarks} Marks · Up to {WORKSHEET_MAX_STARS} Stars</span>
            </span>
            <SpeakButton
              compact
              speechId="g1-student-exam-ws-guide"
              label="Read Guide"
              text={`Grade 1 ICT and STEM Revision Worksheet. 20 marks total. Section 1 has 6 True or False questions. Section 2 has 7 Multiple Choice questions. Section 3 has 7 Fill in the Gaps questions using the word bank. Earn up to 25 stars when you check your answers!`}
            />
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs text-sky-950">
          <span>
            Answer all <strong>{worksheet.totalMarks} questions</strong> below, then click{' '}
            <strong>Check My Answers</strong> to see your score and earn stars!
          </span>
          <span className="font-mono-tabular font-semibold text-[#0369A1]">
            Answered: {answeredCount} / {worksheet.totalMarks}
          </span>
        </div>
      </header>

      {/* Section 1: True or False */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">Section 1: True or False</h2>
            <p className="text-xs text-slate-600">Tap True or False for each sentence.</p>
          </div>
          <div className="flex items-center gap-2">
            <SpeakButton
              compact
              speechId="g1-student-exam-s1"
              label="Read Section 1"
              stopLabel="Stop Reading"
              className="no-print"
              text={worksheet.trueFalse
                .map((q, idx) => `Number ${idx + 1}: ${q.statement}. True or False?`)
                .join(' ')}
            />
            <span className="font-mono-tabular text-xs font-bold text-slate-700">
              {checked ? `${section1Score} / ${worksheet.section1Marks}` : `${worksheet.section1Marks} marks`}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {worksheet.trueFalse.map((q, idx) => {
            const picked = tfAnswers[q.id];
            const isCorrect = picked === q.answer;
            return (
              <div
                key={q.id}
                className="print-break-inside-avoid rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 text-sm font-medium text-slate-900">
                    <span className="font-mono-tabular font-bold text-[#1E3A6D] shrink-0">{idx + 1}.</span>
                    <span>{q.statement}</span>
                  </div>
                  <div className="no-print flex items-center gap-2 shrink-0">
                    {checked && picked !== undefined && (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          isCorrect ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                        <span>{isCorrect ? 'Correct' : 'Check'}</span>
                      </span>
                    )}
                    <SpeakButton
                      compact
                      speechId={`g1-student-exam-${q.id}`}
                      label="Listen"
                      text={`Question ${idx + 1}: ${q.statement}`}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pl-6">
                  {([true, false] as const).map((boolVal) => {
                    const label = boolVal ? 'True' : 'False';
                    const isPicked = picked === boolVal;
                    const isAnswer = q.answer === boolVal;
                    const highlightCorrect = checked && isAnswer;
                    const highlightWrong = checked && isPicked && !isAnswer;

                    return (
                      <button
                        key={label}
                        type="button"
                        disabled={checked}
                        onClick={() => setTfAnswers((prev) => ({ ...prev, [q.id]: boolVal }))}
                        className={`min-h-[38px] rounded-lg border px-5 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                          highlightCorrect
                            ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                            : highlightWrong
                              ? 'border-red-300 bg-red-50 text-red-900'
                              : isPicked
                                ? 'border-[#1E3A6D] bg-[#1E3A6D] text-white'
                                : 'border-slate-300 bg-white text-slate-700 hover:border-[#0284C7] hover:bg-sky-50'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                {checked && (
                  <div className="pl-6 text-xs leading-relaxed text-amber-900">
                    <strong>Answer ({q.answer ? 'True' : 'False'}):</strong> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Multiple Choice */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">Section 2: Multiple Choice</h2>
            <p className="text-xs text-slate-600">Tap the correct answer.</p>
          </div>
          <div className="flex items-center gap-2">
            <SpeakButton
              compact
              speechId="g1-student-exam-s2"
              label="Read Section 2"
              stopLabel="Stop Reading"
              className="no-print"
              text={worksheet.multipleChoice
                .map(
                  (q, idx) =>
                    `Number ${idx + 7}: ${q.prompt}. Choices: ${q.options.join(', ')}.`,
                )
                .join(' ')}
            />
            <span className="font-mono-tabular text-xs font-bold text-slate-700">
              {checked ? `${section2Score} / ${worksheet.section2Marks}` : `${worksheet.section2Marks} marks`}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {worksheet.multipleChoice.map((q, idx) => {
            const qNum = idx + 7;
            const picked = mcAnswers[q.id];
            const isCorrect = picked === q.correctIndex;
            return (
              <div
                key={q.id}
                className="print-break-inside-avoid rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 text-sm font-medium text-slate-900">
                    <span className="font-mono-tabular font-bold text-[#1E3A6D] shrink-0">{qNum}.</span>
                    <span>{q.prompt}</span>
                  </div>
                  <div className="no-print flex items-center gap-2 shrink-0">
                    {checked && picked !== undefined && (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          isCorrect ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                        <span>{isCorrect ? 'Correct' : 'Check'}</span>
                      </span>
                    )}
                    <SpeakButton
                      compact
                      speechId={`g1-student-exam-${q.id}`}
                      label="Listen"
                      text={`Question ${qNum}: ${q.prompt}. Choices: ${q.options.join(', ')}.`}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pl-6">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    const isAnswer = q.correctIndex === optIdx;
                    const highlightCorrect = checked && isAnswer;
                    const highlightWrong = checked && isPicked && !isAnswer;

                    return (
                      <button
                        key={`${q.id}-opt-${optIdx}`}
                        type="button"
                        disabled={checked}
                        onClick={() => setMcAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`min-h-[38px] rounded-lg border px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                          highlightCorrect
                            ? 'border-emerald-400 bg-emerald-50 font-bold text-emerald-900'
                            : highlightWrong
                              ? 'border-red-300 bg-red-50 text-red-900'
                              : isPicked
                                ? 'border-[#1E3A6D] bg-[#1E3A6D] font-semibold text-white'
                                : 'border-slate-300 bg-white text-slate-700 hover:border-[#0284C7] hover:bg-sky-50'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {checked && (
                  <div className="pl-6 text-xs leading-relaxed text-amber-900">
                    <strong>Answer ({q.options[q.correctIndex]}):</strong> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Fill in the Gaps */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">Section 3: Fill in the Gaps</h2>
            <p className="text-xs text-slate-600">
              Tap a word from the word bank, then tap the blank line where it belongs. One word is not needed!
            </p>
          </div>
          <div className="flex items-center gap-2">
            <SpeakButton
              compact
              speechId="g1-student-exam-s3"
              label="Read Word Bank"
              stopLabel="Stop Reading"
              className="no-print"
              text={`Word bank: ${worksheet.wordBank.join(', ')}. One word is not needed.`}
            />
            <span className="font-mono-tabular text-xs font-bold text-slate-700">
              {checked ? `${section3Score} / ${worksheet.section3Marks}` : `${worksheet.section3Marks} marks`}
            </span>
          </div>
        </div>

        {/* Interactive Word Bank */}
        <div className="print-break-inside-avoid rounded-xl border border-sky-200 bg-sky-50/60 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-900">Word Bank</span>
            {!checked && (
              <span className="no-print text-[11px] font-medium text-[#0369A1]">
                {selectedBankWord
                  ? `Now tap a blank line below to place "${selectedBankWord}"`
                  : 'Step 1: Tap a word here · Step 2: Tap a blank line below'}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {worksheet.wordBank.map((word) => {
              const isSelected = selectedBankWord === word;
              const isUsed = usedBankWords.has(word);
              const isUnusedWord = word === worksheet.unusedWord;
              return (
                <button
                  key={`student-wb-${word}`}
                  type="button"
                  disabled={checked}
                  onClick={() => setSelectedBankWord(isSelected ? null : word)}
                  className={`rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                    checked && isUnusedWord
                      ? 'border-slate-300 bg-slate-100 text-slate-500 line-through'
                      : isSelected
                        ? 'border-[#1E3A6D] bg-[#1E3A6D] text-white'
                        : isUsed
                          ? 'border-sky-300 bg-white text-sky-900/70'
                          : 'border-slate-300 bg-white text-slate-900 hover:border-[#0284C7] hover:bg-sky-100/50'
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          {worksheet.fillInGaps.map((q, idx) => {
            const qNum = idx + 14;
            const userWord = gapAnswers[q.id];
            const isCorrect = userWord?.trim().toLowerCase() === q.answer.toLowerCase();

            return (
              <div
                key={q.id}
                className="print-break-inside-avoid rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2 text-sm text-slate-900 leading-relaxed">
                    <span className="font-mono-tabular font-bold text-[#1E3A6D] shrink-0">{qNum}.</span>
                    <span>{q.beforeBlank}</span>
                    <button
                      type="button"
                      disabled={checked}
                      onClick={() => handleAssignGapWord(q.id)}
                      title={
                        checked
                          ? undefined
                          : userWord
                            ? 'Tap to clear or replace word'
                            : 'Tap to place selected word'
                      }
                      className={`inline-flex min-h-[34px] min-w-[136px] items-center justify-center rounded-lg border-b-2 px-3 py-1 text-xs sm:text-sm font-bold transition-colors ${
                        checked
                          ? isCorrect
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                            : 'border-red-400 bg-red-50 text-red-900'
                          : userWord
                            ? 'border-[#0284C7] bg-sky-50 text-[#0369A1] hover:bg-sky-100'
                            : selectedBankWord
                              ? 'border-dashed border-[#1E3A6D] bg-white text-[#1E3A6D] hover:bg-sky-50'
                              : 'border-slate-400 bg-white text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      {userWord || '________________'}
                    </button>
                    <span>{q.afterBlank}</span>
                  </div>

                  <div className="no-print flex items-center gap-2 shrink-0">
                    {checked && (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          isCorrect ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                        <span>{isCorrect ? 'Correct' : 'Check'}</span>
                      </span>
                    )}
                    <SpeakButton
                      compact
                      speechId={`g1-student-exam-${q.id}`}
                      label="Listen"
                      text={`Question ${qNum}: ${q.beforeBlank} blank ${q.afterBlank}`}
                    />
                  </div>
                </div>

                {checked && (
                  <div className="pl-6 text-xs leading-relaxed text-amber-900">
                    <strong>Answer ({q.answer}):</strong> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Grading Footer */}
      <footer className="no-print flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
        <div className="flex items-center gap-3 text-sm text-slate-700">
          <FileText className="h-4 w-4 text-[#0284C7] shrink-0" />
          {checked ? (
            <span className="inline-flex flex-wrap items-center gap-2">
              <strong className="text-emerald-800">
                {totalCorrect >= 16 ? 'Superstar Work!' : totalCorrect >= 10 ? 'Great Effort!' : 'Keep Practising!'}
              </strong>
              <span>
                Score:{' '}
                <strong className="font-mono-tabular text-slate-900">
                  {totalCorrect} / {worksheet.totalMarks}
                </strong>{' '}
                (<span className="font-mono-tabular font-semibold text-[#059669]">{percentage}%</span>)
              </span>
              {earnedStarsTarget > 0 && (
                <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  <span>+{earnedStarsTarget} Stars Earned</span>
                </span>
              )}
            </span>
          ) : (
            <span>
              Complete all 3 sections, then tap <strong>Check My Answers</strong> to earn up to {WORKSHEET_MAX_STARS}{' '}
              stars!
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={isCooldownBlocked}
            onClick={handleClearWorksheet}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Clear Answers</span>
          </button>
          <button
            type="button"
            onClick={handleCheckAnswers}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#059669] px-5 py-2 text-xs font-semibold text-white hover:bg-[#047857] whitespace-nowrap shrink-0"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Check My Answers</span>
          </button>
        </div>

        {checked && (
          <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-950">
              <Clock className="h-3.5 w-3.5 text-amber-700 shrink-0" />
              <span>Great job! Try a Topic Worksheet or Practice Game next before repeating this worksheet.</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onOpenTopicWorksheets && (
                <button
                  type="button"
                  onClick={onOpenTopicWorksheets}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-amber-300 bg-white px-3 py-1 text-xs font-semibold text-amber-950 hover:bg-amber-100/70 whitespace-nowrap shrink-0"
                >
                  <span>Topic Worksheets</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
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
  );
}
