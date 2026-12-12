import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Star,
  Trophy,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useSpeech } from '../context/SpeechContext';
import { getGradeConfig, getQuestionsByGradeAndPhase } from '../data/grades';
import {
  LinkedStudentSession,
  POST_REVISION_PASS_BONUS_POINTS,
  POST_REVISION_PASS_PERCENT,
  submitStudentPortalPostRevisionTest,
} from '../services/studentCodeService';
import { AssessmentAttempt } from '../types/assessment';
import { playCelebrationFanfare, playGentleTryAgain } from '../utils/kidFeedback';
import { QuestionPromptCard } from './PromptWithKeywordEmphasis';
import { QuestionVisualCard } from './QuestionVisualCard';
import { SpeakButton } from './SpeakButton';

interface StudentPortalPostTestGateProps {
  session: LinkedStudentSession;
  onPassedAndContinue: (updatedSession: LinkedStudentSession) => void;
  onSwitchStudent: () => void;
  onBackToGrades: () => void;
  onTestStarted?: () => void;
  onTestPaused?: () => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function StudentPortalPostTestGate({
  session,
  onPassedAndContinue,
  onSwitchStudent,
  onBackToGrades,
  onTestStarted,
  onTestPaused,
}: StudentPortalPostTestGateProps) {
  const gradeConfig = getGradeConfig(session.gradeLevel);
  const questions = useMemo(
    () => getQuestionsByGradeAndPhase(session.gradeLevel, 'post'),
    [session.gradeLevel],
  );
  const requiredCorrectCount = Math.ceil((POST_REVISION_PASS_PERCENT / 100) * questions.length);

  const [stage, setStage] = useState<'intro' | 'running' | 'result'>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selections, setSelections] = useState<Record<string, number>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showUnansweredWarning, setShowUnansweredWarning] = useState(false);
  const [autoReadQuestions, setAutoReadQuestions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [lastResult, setLastResult] = useState<{
    attempt: AssessmentAttempt;
    passed: boolean;
    bonusPointsAwarded: number;
    updatedSession: LinkedStudentSession;
  } | null>(null);

  const { supported: speechSupported, speak, stop: stopSpeech } = useSpeech();

  useEffect(() => {
    setStage('intro');
    setCurrentIndex(0);
    setSelections({});
    setElapsedSeconds(0);
    setShowUnansweredWarning(false);
    setSubmitError('');
    setLastResult(null);
  }, [session.code, session.gradeLevel]);

  useEffect(() => {
    if (stage !== 'running') return undefined;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage]);

  const currentQuestion = questions[currentIndex];
  const answeredCount = questions.filter((q) => selections[q.id] !== undefined).length;

  const liveQuestionSpeechText =
    stage === 'running' && currentQuestion
      ? `Question ${currentIndex + 1} of ${questions.length}. ${currentQuestion.prompt}. Options: ${currentQuestion.options
          .map((opt, idx) => `${String.fromCharCode(65 + idx)}, ${opt}`)
          .join('. ')}`
      : '';

  useEffect(() => {
    if (!speechSupported || stage !== 'running' || !currentQuestion) return undefined;
    if (autoReadQuestions && liveQuestionSpeechText) {
      speak(liveQuestionSpeechText, `portal-post-q-${currentQuestion.id}`);
      return () => {
        stopSpeech();
      };
    }
    return undefined;
  }, [
    autoReadQuestions,
    stage,
    currentQuestion,
    liveQuestionSpeechText,
    speechSupported,
    speak,
    stopSpeech,
  ]);

  useEffect(() => {
    if (stage !== 'running') {
      stopSpeech();
    }
  }, [stage, stopSpeech]);

  const handleStartOrRetake = () => {
    setSelections({});
    setCurrentIndex(0);
    setElapsedSeconds(0);
    setShowUnansweredWarning(false);
    setSubmitError('');
    setLastResult(null);
    onTestStarted?.();
    setStage('running');
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    setSelections((prev) => ({ ...prev, [questionId]: optionIdx }));
    setShowUnansweredWarning(false);
    if (submitError) setSubmitError('');
  };

  const handleSubmit = async (forceSubmit = false) => {
    if (isSubmitting) return;
    if (!forceSubmit && answeredCount < questions.length) {
      setShowUnansweredWarning(true);
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');
    try {
      const result = await submitStudentPortalPostRevisionTest({
        session,
        selections,
        durationSeconds: Math.max(elapsedSeconds, 1),
      });
      setLastResult(result);
      setStage('result');
      if (result.passed) {
        playCelebrationFanfare();
      } else {
        playGentleTryAgain();
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to save your Post-Revision Test score. Please check your connection and try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const previousLowScore =
    typeof session.postPercentage === 'number' && session.postPercentage < POST_REVISION_PASS_PERCENT
      ? session.postPercentage
      : null;

  if (stage === 'running' && currentQuestion) {
    const strand = gradeConfig.strands.find((s) => s.id === currentQuestion.strandId);
    const selectedOption = selections[currentQuestion.id];
    const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);

    return (
      <section className="mx-auto max-w-4xl space-y-5">
        {/* Clear 80%+ Reminder Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 text-amber-700 shrink-0" />
            <span>
              <strong>Required to Proceed:</strong> Score <strong>{POST_REVISION_PASS_PERCENT}% or above</strong> (at
              least <strong>{requiredCorrectCount}/{questions.length}</strong>) on your {gradeConfig.label}{' '}
              Post-Revision Test to unlock the platform and earn{' '}
              <strong>+{POST_REVISION_PASS_BONUS_POINTS} extra stars</strong>!
            </span>
          </div>
          <span className="font-mono-tabular font-bold text-amber-900">
            {answeredCount}/{questions.length} Answered
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <div className="text-xs font-medium text-slate-500">
                {session.studentFirstName} ({session.classSection}) · {gradeConfig.label} Post-Revision Test (Form B)
              </div>
              <h2 className="mt-1 text-lg font-bold text-slate-900">
                Question {currentIndex + 1} of {questions.length}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono-tabular text-xs font-semibold text-slate-700">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                <span>{formatDuration(elapsedSeconds)}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onTestPaused?.();
                  setStage('intro');
                }}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                Pause / Intro
              </button>
            </div>
          </div>

          <svg
            viewBox="0 0 100 2"
            preserveAspectRatio="none"
            className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
            aria-label={`Question ${currentIndex + 1} of ${questions.length}`}
          >
            <rect x="0" y="0" width={progressPct} height="2" rx="1" fill="#1E3A6D" />
          </svg>

          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-medium text-slate-500">
                {strand?.title} · {currentQuestion.unitLabel}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <SpeakButton
                  compact
                  speechId={`portal-post-q-full-${currentQuestion.id}`}
                  label="Read Question & Options"
                  text={liveQuestionSpeechText}
                />
                {speechSupported && (
                  <button
                    type="button"
                    data-speech-ignore="true"
                    onClick={() => setAutoReadQuestions((prev) => !prev)}
                    aria-pressed={autoReadQuestions}
                    className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      autoReadQuestions
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {autoReadQuestions ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
                    <span>Auto-Read: {autoReadQuestions ? 'On' : 'Off'}</span>
                  </button>
                )}
              </div>
            </div>

            <QuestionPromptCard prompt={currentQuestion.prompt} tone="sky" />

            {currentQuestion.visual && <QuestionVisualCard visual={currentQuestion.visual} />}

            <div className="space-y-2.5 pt-1" role="radiogroup" aria-label="Answer options">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedOption === idx;
                const letter = String.fromCharCode(65 + idx);
                return (
                  <div key={`${currentQuestion.id}-opt-${idx}`} className="flex items-stretch gap-2">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectOption(currentQuestion.id, idx)}
                      className={`flex flex-1 items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A6D] ${
                        isSelected
                          ? 'border-[#1E3A6D] bg-sky-50/70 text-slate-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50/60'
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono-tabular text-xs font-bold ${
                          isSelected
                            ? 'bg-[#1E3A6D] text-white'
                            : 'border border-slate-200 bg-slate-50 text-slate-600'
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="text-sm font-medium leading-relaxed">{option}</span>
                    </button>
                    <SpeakButton
                      iconOnly
                      compact
                      speechId={`portal-post-q-opt-${currentQuestion.id}-${idx}`}
                      label={`Listen to option ${letter}`}
                      stopLabel={`Stop reading option ${letter}`}
                      text={`Option ${letter}. ${option}`}
                      className="self-center"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {showUnansweredWarning && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
              <span>
                You have answered <strong>{answeredCount}</strong> of <strong>{questions.length}</strong> questions.
                Unanswered questions count as incorrect.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const firstMissing = questions.findIndex((q) => selections[q.id] === undefined);
                    if (firstMissing >= 0) setCurrentIndex(firstMissing);
                    setShowUnansweredWarning(false);
                  }}
                  className="rounded-lg border border-amber-400 bg-white px-3 py-1.5 font-semibold text-amber-900 hover:bg-amber-100 whitespace-nowrap shrink-0"
                >
                  Jump to Unanswered
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void handleSubmit(true)}
                  className="rounded-lg bg-[#1E3A6D] px-3 py-1.5 font-semibold text-white hover:bg-[#162C54] disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Anyway'}
                </button>
              </div>
            </div>
          )}

          {submitError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
              {submitError}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {questions.map((q, idx) => {
                const answered = selections[q.id] !== undefined;
                const active = idx === currentIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Question ${idx + 1}${answered ? ' (answered)' : ''}`}
                    className={`h-7 w-7 rounded-md font-mono-tabular text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#1E3A6D] text-white'
                        : answered
                        ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A6D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#162C54] whitespace-nowrap shrink-0"
              >
                <span>Next</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleSubmit(false)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#059669] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#047857] disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{isSubmitting ? 'Checking & Saving Score...' : 'Submit Post-Revision Test'}</span>
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (stage === 'result' && lastResult) {
    const { attempt, passed, bonusPointsAwarded, updatedSession } = lastResult;

    if (passed) {
      return (
        <section className="mx-auto max-w-3xl space-y-6">
          <div className="overflow-hidden rounded-2xl border border-emerald-300 bg-white shadow-sm">
            <div className="bg-[#059669] px-6 py-7 text-center text-white space-y-2">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                <Trophy className="h-7 w-7 text-amber-300" />
              </div>
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
                80%+ Mastery Achieved · Portal Unlocked
              </div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Great Job, {session.studentFirstName}!
              </h2>
              <p className="mx-auto max-w-lg text-sm text-emerald-50">
                You scored <strong>{attempt.percentage}%</strong> ({attempt.score} out of {attempt.totalQuestions}) on
                your {gradeConfig.label} Post-Revision Test. This score has been saved as your official Post-Revision
                Test score
                {bonusPointsAwarded > 0
                  ? `, and you earned +${bonusPointsAwarded} extra stars!`
                  : '.'}
              </p>
            </div>

            <div className="p-6 space-y-5">
              {bonusPointsAwarded > 0 && (
                <div className="flex items-center justify-center gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-950">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-500 shrink-0" />
                  <span>+{bonusPointsAwarded} Extra Stars Added to Your Portal Total!</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
                  <div className="text-xs font-semibold text-emerald-800">Post-Revision Score</div>
                  <div className="mt-1 font-mono-tabular text-2xl font-bold text-emerald-950">
                    {attempt.percentage}%
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
                  <div className="text-xs font-semibold text-slate-600">Correct Answers</div>
                  <div className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
                    {attempt.score}/{attempt.totalQuestions}
                  </div>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-center">
                  <div className="text-xs font-semibold text-amber-800">
                    {bonusPointsAwarded > 0 ? 'Bonus Stars Reward' : 'Requirement'}
                  </div>
                  <div className="mt-1 text-base font-bold text-amber-950 inline-flex items-center justify-center gap-1.5">
                    {bonusPointsAwarded > 0 ? (
                      <>
                        <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                        <span>+{bonusPointsAwarded} Extra Stars</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="h-4 w-4 text-emerald-600" />
                        <span>{POST_REVISION_PASS_PERCENT}%+ Passed</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onPassedAndContinue(updatedSession)}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#059669] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#047857] whitespace-nowrap shrink-0"
                >
                  <span>Continue to {gradeConfig.label} Portal</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      );
    }

    // Scored < 80%: Explain clearly, highlight missed topics & explanations, require retake until >= 80%
    const strandStats = gradeConfig.strands.map((strand) => {
      const qs = questions.filter((q) => q.strandId === strand.id);
      const correct = qs.filter((q) => {
        const ans = attempt.answers.find((a) => a.questionId === q.id);
        return ans?.isCorrect;
      }).length;
      const pct = qs.length > 0 ? Math.round((correct / qs.length) * 100) : 0;
      return { strand, correct, total: qs.length, pct };
    });

    const missedItems = questions
      .map((q, idx) => {
        const ans = attempt.answers.find((a) => a.questionId === q.id);
        return { question: q, index: idx, answer: ans };
      })
      .filter((item) => !item.answer?.isCorrect);

    return (
      <section className="mx-auto max-w-4xl space-y-6">
        <div className="overflow-hidden rounded-2xl border border-rose-200 bg-white shadow-sm">
          <div className="bg-[#BE123C] px-6 py-6 text-white">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-rose-100">
                  <ShieldAlert className="h-4 w-4" />
                  <span>Score Below {POST_REVISION_PASS_PERCENT}% · Retake Required to Proceed</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight">
                  You Scored {attempt.percentage}% ({attempt.score}/{attempt.totalQuestions})
                </h2>
                <p className="max-w-2xl text-sm text-rose-50">
                  You need <strong>{POST_REVISION_PASS_PERCENT}% or above</strong> (at least{' '}
                  <strong>{requiredCorrectCount} out of {questions.length}</strong> correct) to unlock your games,
                  revision notes, and worksheets — and earn <strong>+{POST_REVISION_PASS_BONUS_POINTS} extra stars</strong>!
                  Review the missed topics below and retake the test until you reach {POST_REVISION_PASS_PERCENT}%+.
                </p>
              </div>
              <div className="rounded-xl bg-white/15 px-5 py-3 text-center">
                <div className="text-xs font-medium text-rose-100">Goal &amp; Bonus</div>
                <div className="font-mono-tabular text-2xl font-bold text-white">{POST_REVISION_PASS_PERCENT}%+</div>
                <div className="text-[11px] font-semibold text-amber-200">
                  +{POST_REVISION_PASS_BONUS_POINTS} Extra Stars
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-amber-950">
                <Sparkles className="h-4 w-4 text-amber-700 shrink-0" />
                <span>
                  You needed <strong>{Math.max(0, requiredCorrectCount - attempt.score)}</strong> more correct{' '}
                  {requiredCorrectCount - attempt.score === 1 ? 'answer' : 'answers'} to unlock the portal and earn{' '}
                  <strong>+{POST_REVISION_PASS_BONUS_POINTS} extra stars</strong>.
                </span>
              </div>
              <button
                type="button"
                onClick={handleStartOrRetake}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#1E3A6D] px-5 py-2 text-xs sm:text-sm font-bold text-white transition-colors hover:bg-[#162C54] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Retake Post-Revision Test ({POST_REVISION_PASS_PERCENT}%+ Required)</span>
              </button>
            </div>

            {/* Topic Breakdown */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900">Your Score by Topic</h3>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {strandStats.map(({ strand, correct, total, pct }) => (
                  <div
                    key={strand.id}
                    className={`rounded-xl border p-3.5 ${
                      pct >= POST_REVISION_PASS_PERCENT
                        ? 'border-emerald-200 bg-emerald-50/70'
                        : 'border-amber-200 bg-amber-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">{strand.shortTitle}</span>
                      <span
                        className={`font-mono-tabular text-xs font-bold ${
                          pct >= POST_REVISION_PASS_PERCENT ? 'text-emerald-800' : 'text-amber-900'
                        }`}
                      >
                        {correct}/{total} ({pct}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Study Hints for Missed Questions */}
            {missedItems.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Study Hints for Missed Questions ({missedItems.length})
                  </h3>
                  <span className="text-xs text-slate-500">Read these tips before retaking</span>
                </div>
                <div className="space-y-3">
                  {missedItems.map(({ question, index, answer }) => {
                    const selectedIdx = answer?.selectedIndex ?? -1;
                    const chosenText =
                      selectedIdx >= 0 && question.options[selectedIdx]
                        ? `${String.fromCharCode(65 + selectedIdx)}. ${question.options[selectedIdx]}`
                        : 'No answer selected';
                    return (
                      <div
                        key={`missed-${question.id}`}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-slate-700">
                            Question {index + 1} · {question.unitLabel}
                          </span>
                          <span>Skill: {question.skillTested}</span>
                        </div>
                        <p className="text-sm font-semibold text-slate-900">{question.prompt}</p>
                        <div className="text-xs text-rose-700">
                          Your answer: <strong>{chosenText}</strong>
                        </div>
                        <div className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-950">
                          <strong>Revision Tip:</strong> {question.explanation}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onBackToGrades}
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Back to Grades
                </button>
                <button
                  type="button"
                  onClick={onSwitchStudent}
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Switch Student Code
                </button>
              </div>
              <button
                type="button"
                onClick={handleStartOrRetake}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1E3A6D] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#162C54] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Retake Post-Revision Test</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Intro Gate Screen
  const introSpeechText = `Hello ${session.studentFirstName}. Before you can continue using the ${gradeConfig.label} platform, you must take the Post-Revision Test and score ${POST_REVISION_PASS_PERCENT} percent or above, which is at least ${requiredCorrectCount} out of ${questions.length} questions. ${
    previousLowScore !== null
      ? `Your previous Post-Revision score was ${previousLowScore} percent, so you must retake the test until you score ${POST_REVISION_PASS_PERCENT} percent or higher.`
      : ''
  } Scoring ${POST_REVISION_PASS_PERCENT} percent or above saves your official Post-Revision Test score and awards you ${POST_REVISION_PASS_BONUS_POINTS} extra stars!`;

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-[#1E3A6D] px-6 py-7 text-white space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200">
                <Lock className="h-3.5 w-3.5" />
                <span>Post-Revision Mastery Check Required</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400/20 px-3 py-1 text-xs font-bold text-emerald-200">
                <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                <span>+{POST_REVISION_PASS_BONUS_POINTS} Extra Stars for 80%+</span>
              </span>
            </div>
            <SpeakButton
              compact
              speechId={`portal-gate-intro-${session.code}`}
              label="Listen"
              text={introSpeechText}
            />
          </div>

          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Hello, {session.studentFirstName}! Take Your Post-Revision Test to Proceed
          </h2>
          <p className="text-sm leading-relaxed text-slate-200">
            Before opening Practice Games, Revision Notes, and Worksheets on your student portal, you must complete the{' '}
            <strong>{gradeConfig.label} Post-Revision Test</strong> and score{' '}
            <strong className="text-amber-300">{POST_REVISION_PASS_PERCENT}% or above</strong>. Score{' '}
            <strong className="text-emerald-300">{POST_REVISION_PASS_PERCENT}%+</strong> to unlock the platform and earn{' '}
            <strong className="text-amber-300">+{POST_REVISION_PASS_BONUS_POINTS} extra stars</strong>!
          </p>
        </div>

        <div className="p-6 space-y-5">
          {previousLowScore !== null && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3.5 text-xs sm:text-sm text-amber-950">
              <AlertTriangle className="mt-0.5 h-5 w-5 text-amber-700 shrink-0" />
              <div>
                <div className="font-bold">
                  Previous Score: {session.postScore ?? '—'}/{session.postTotal ?? questions.length} (
                  {previousLowScore}%) — Below {POST_REVISION_PASS_PERCENT}%
                </div>
                <p className="mt-0.5 text-amber-900">
                  Students with less than {POST_REVISION_PASS_PERCENT}% must retake the Post-Revision Test until they
                  score <strong>{POST_REVISION_PASS_PERCENT}% or above</strong>. Your passing score will be recorded as
                  your official Post-Revision Test score and will earn{' '}
                  <strong>+{POST_REVISION_PASS_BONUS_POINTS} extra stars</strong>.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-medium text-slate-500">Student &amp; Code</div>
              <div className="mt-1 text-sm font-bold text-slate-900">
                {session.studentFirstName} · <span className="font-mono-tabular">{session.code}</span>
              </div>
              <div className="text-xs text-slate-600">{session.classSection}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-medium text-slate-500">Assessment</div>
              <div className="mt-1 text-sm font-bold text-slate-900">{gradeConfig.label} Post-Revision</div>
              <div className="text-xs text-slate-600">{questions.length} Questions · Form B</div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="text-xs font-medium text-emerald-800">Goal &amp; Bonus Reward</div>
              <div className="mt-1 font-mono-tabular text-lg font-bold text-emerald-950">
                {POST_REVISION_PASS_PERCENT}%+ · +{POST_REVISION_PASS_BONUS_POINTS} Stars
              </div>
              <div className="text-xs text-emerald-800">
                At least {requiredCorrectCount} of {questions.length} correct
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950 flex items-start gap-2.5">
            <Star className="mt-0.5 h-4 w-4 fill-amber-400 text-amber-500 shrink-0" />
            <div>
              <strong>Extra Stars &amp; Unlock:</strong> Score <strong>{POST_REVISION_PASS_PERCENT}% or above</strong> to
              immediately unlock your full portal, save your official Post-Revision Test score, and receive{' '}
              <strong>+{POST_REVISION_PASS_BONUS_POINTS} extra stars</strong>! You can retake the test as many times
              as needed until you reach {POST_REVISION_PASS_PERCENT}%+.
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBackToGrades}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All Grades</span>
              </button>
              <button
                type="button"
                onClick={onSwitchStudent}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>Switch Student</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleStartOrRetake}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#059669] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#047857] whitespace-nowrap shrink-0"
            >
              <Play className="h-4 w-4" />
              <span>
                {previousLowScore !== null ? 'Retake Post-Revision Test Now' : 'Start Post-Revision Test'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
