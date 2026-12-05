import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Eye, Lock, Play, Trash2, Users, Volume2, VolumeX } from 'lucide-react';
import { useSpeech } from '../context/SpeechContext';
import { getGradeConfig, getQuestionsByGradeAndPhase } from '../data/grades';
import {
  AssessmentAttempt,
  AssessmentPhase,
  GradeLevel,
  StudentRecord,
  TeacherPortalCodeRecord,
} from '../types/assessment';
import { buildAttemptFromSelections } from '../utils/analytics';
import { PromptWithKeywordEmphasis, QuestionPromptCard } from './PromptWithKeywordEmphasis';
import { QuestionVisualCard } from './QuestionVisualCard';
import { SpeakButton } from './SpeakButton';
import { TeacherPortalCodeCard } from './TeacherPortalCodeCard';

interface AssessmentViewProps {
  gradeLevel: GradeLevel;
  onChangeGradeLevel: (grade: GradeLevel) => void;
  students: StudentRecord[];
  activeStudentId: string;
  onSelectStudent: (studentId: string) => void;
  onCreateStudent: (name: string, gradeLevel: GradeLevel, classSection: string) => Promise<StudentRecord>;
  onDeleteStudent?: (studentId: string) => Promise<void>;
  onCompleteAttempt: (attempt: AssessmentAttempt) => Promise<void> | void;
  initialPhase?: AssessmentPhase;
  isKioskMode?: boolean;
  onEnterKioskMode?: () => void;
  teacherCodeRecord?: TeacherPortalCodeRecord | null;
  onSaveTeacherCode?: (requestedCode?: string) => Promise<void>;
  onOpenLearnerPortal?: () => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function AssessmentView({
  gradeLevel,
  onChangeGradeLevel,
  students,
  activeStudentId,
  onSelectStudent,
  onCreateStudent,
  onDeleteStudent,
  onCompleteAttempt,
  initialPhase = 'pre',
  isKioskMode = false,
  onEnterKioskMode,
  teacherCodeRecord = null,
  onSaveTeacherCode,
  onOpenLearnerPortal,
}: AssessmentViewProps) {
  const gradeConfig = getGradeConfig(gradeLevel);
  const activeStudent = students.find((s) => s.id === activeStudentId) ?? students[0];

  const [phase, setPhase] = useState<AssessmentPhase>(initialPhase);
  const [entryMode, setEntryMode] = useState<'type_name' | 'roster'>('type_name');
  const [typedName, setTypedName] = useState('');
  const [typedSection, setTypedSection] = useState(gradeConfig.sections[0]);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmingDeleteRoster, setConfirmingDeleteRoster] = useState(false);
  const [isDeletingRoster, setIsDeletingRoster] = useState(false);
  const [showTeacherPreview, setShowTeacherPreview] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selections, setSelections] = useState<Record<string, number>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showUnansweredWarning, setShowUnansweredWarning] = useState(false);
  const [testingStudent, setTestingStudent] = useState<StudentRecord | null>(null);
  const [testingGradeLevel, setTestingGradeLevel] = useState<GradeLevel>(gradeLevel);
  const [autoReadQuestions, setAutoReadQuestions] = useState(false);

  const { supported: speechSupported, speak, stop: stopSpeech } = useSpeech();

  useEffect(() => {
    setPhase(initialPhase);
  }, [initialPhase]);

  useEffect(() => {
    setTypedSection(gradeConfig.sections[0]);
    setFormError('');
    setConfirmingDeleteRoster(false);
  }, [gradeLevel, gradeConfig.sections]);

  useEffect(() => {
    if (isKioskMode) {
      setEntryMode('type_name');
      setShowTeacherPreview(false);
    }
  }, [isKioskMode]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  const studentsInSelectedSection = useMemo(() => {
    return students
      .filter((s) => s.classSection === typedSection)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [students, typedSection]);

  const matchingSectionStudents = useMemo(() => {
    const clean = typedName.trim().toLowerCase();
    if (!clean) return studentsInSelectedSection;
    return studentsInSelectedSection.filter((s) => s.name.toLowerCase().includes(clean));
  }, [studentsInSelectedSection, typedName]);

  const matchedReturningStudent = useMemo(() => {
    const clean = typedName.trim().toLowerCase();
    if (clean.length < 2) return undefined;
    return students.find(
      (s) => s.name.trim().toLowerCase() === clean && s.classSection === typedSection,
    );
  }, [students, typedName, typedSection]);

  const activeRunGrade = isRunning ? testingGradeLevel : gradeLevel;
  const activeRunConfig = getGradeConfig(activeRunGrade);
  const questions = getQuestionsByGradeAndPhase(activeRunGrade, phase);
  const currentQuestion = questions[currentIndex];
  const answeredCount = questions.filter((q) => selections[q.id] !== undefined).length;

  const liveQuestionSpeechText =
    isRunning && currentQuestion
      ? `Question ${currentIndex + 1} of ${questions.length}. ${currentQuestion.prompt}. Options: ${currentQuestion.options
          .map((opt, idx) => `${String.fromCharCode(65 + idx)}, ${opt}`)
          .join('. ')}`
      : '';

  useEffect(() => {
    if (!speechSupported || !isRunning || !currentQuestion) return;
    if (autoReadQuestions && liveQuestionSpeechText) {
      speak(liveQuestionSpeechText, `live-q-${currentQuestion.id}`);
      return () => {
        stopSpeech();
      };
    }
    return undefined;
  }, [
    autoReadQuestions,
    isRunning,
    currentQuestion,
    liveQuestionSpeechText,
    speechSupported,
    speak,
    stopSpeech,
  ]);

  useEffect(() => {
    if (!isRunning) {
      stopSpeech();
    }
  }, [isRunning, stopSpeech]);

  const handleStartTest = async () => {
    setFormError('');
    let targetStudent: StudentRecord | undefined;

    if (entryMode === 'roster' && !isKioskMode && activeStudent) {
      targetStudent = activeStudent;
    } else {
      const trimmed = typedName.trim();
      if (trimmed.length < 2) {
        setFormError('Please type your full name (at least 2 characters) to start the test.');
        return;
      }

      if (matchedReturningStudent) {
        targetStudent = matchedReturningStudent;
        onSelectStudent(matchedReturningStudent.id);
      } else {
        setIsSubmitting(true);
        try {
          targetStudent = await onCreateStudent(trimmed, gradeLevel, typedSection);
        } catch (err) {
          setFormError(err instanceof Error ? err.message : 'Could not save student profile.');
          setIsSubmitting(false);
          return;
        }
        setIsSubmitting(false);
      }
    }

    if (!targetStudent) return;

    setTestingStudent(targetStudent);
    setTestingGradeLevel(gradeLevel);
    setSelections({});
    setCurrentIndex(0);
    setElapsedSeconds(0);
    setShowUnansweredWarning(false);
    setShowTeacherPreview(false);
    setIsRunning(true);
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    setSelections((prev) => ({ ...prev, [questionId]: optionIdx }));
    setShowUnansweredWarning(false);
  };

  const handleSubmit = async (forceSubmit = false) => {
    if (!testingStudent || isSubmitting) return;

    if (!forceSubmit && answeredCount < questions.length) {
      setShowUnansweredWarning(true);
      return;
    }

    const attempt = buildAttemptFromSelections({
      studentId: testingStudent.id,
      studentName: testingStudent.name,
      gradeLevel: testingGradeLevel,
      classSection: testingStudent.classSection,
      phase,
      selections,
      durationSeconds: Math.max(elapsedSeconds, 1),
    });

    setIsSubmitting(true);
    try {
      await onCompleteAttempt(attempt);
      setIsRunning(false);
      setTypedName('');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isRunning && currentQuestion && testingStudent) {
    const strand = activeRunConfig.strands.find((s) => s.id === currentQuestion.strandId);
    const selectedOption = selections[currentQuestion.id];
    const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);

    return (
      <section className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <div className="text-xs font-medium text-slate-500">
                {testingStudent.name} · {testingStudent.classSection} ·{' '}
                {phase === 'pre' ? 'Pre-Revision Diagnostic (Form A)' : 'Post-Revision Mastery Check (Form B)'}
              </div>
              <h2 className="mt-1 text-lg font-semibold text-slate-900">
                Question {currentIndex + 1} of {questions.length}
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 font-mono-tabular text-sm font-medium text-slate-700">
                <Clock className="h-4 w-4 text-slate-500" />
                <span>{formatDuration(elapsedSeconds)}</span>
              </div>
              <button
                type="button"
                onClick={() => setIsRunning(false)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                Cancel & Exit
              </button>
            </div>
          </div>

          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-[#1E3A6D] transition-transform duration-200 origin-left"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-medium text-slate-500">
                {strand?.title} · {currentQuestion.unitLabel}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <SpeakButton
                  compact
                  speechId={`live-q-full-${currentQuestion.id}`}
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
                      className={`flex flex-1 items-center gap-3.5 rounded-lg border px-4 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A6D] ${
                        isSelected
                          ? 'border-[#1E3A6D] bg-slate-50 text-slate-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50/60'
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono-tabular text-xs font-semibold ${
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
                      speechId={`live-q-opt-${currentQuestion.id}-${idx}`}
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
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <span>
                You have answered {answeredCount} of {questions.length} questions. Unanswered questions count as
                incorrect.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const firstMissing = questions.findIndex((q) => selections[q.id] === undefined);
                    if (firstMissing >= 0) setCurrentIndex(firstMissing);
                    setShowUnansweredWarning(false);
                  }}
                  className="rounded-md border border-amber-400 bg-white px-3 py-1.5 font-medium text-amber-900 hover:bg-amber-100 whitespace-nowrap shrink-0"
                >
                  Jump to Unanswered
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmit(true)}
                  className="rounded-md bg-[#1E3A6D] px-3 py-1.5 font-medium text-white hover:bg-[#162C54] whitespace-nowrap shrink-0"
                >
                  Submit Anyway
                </button>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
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
                    className={`h-7 w-7 rounded-md font-mono-tabular text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#1E3A6D] text-white'
                        : answered
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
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
                className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A6D] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#162C54] whitespace-nowrap shrink-0"
              >
                <span>Next</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSubmit(false)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2E8B57] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#236E44] disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{isSubmitting ? 'Saving Result...' : 'Submit & View Weakness Report'}</span>
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-8">
      {/* Hero Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/aistudio/Screenshot_2026-10-31_110225_7db56bb8.png"
                    alt="Majd International School Logo"
                    referrerPolicy="no-referrer"
                    className="h-11 w-auto object-contain"
                  />
                  <div className="text-xs font-medium text-slate-500">
                    Majd International School · {gradeConfig.label} · Subject: {gradeConfig.subject}
                  </div>
                </div>

                {/* Grade Level Selector */}
                <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                  {(['grade1', 'grade2', 'grade3', 'grade4', 'grade5', 'grade6'] as GradeLevel[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => onChangeGradeLevel(g)}
                      className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        gradeLevel === g ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {getGradeConfig(g).label}
                    </button>
                  ))}
                </div>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl text-balance">
                {gradeConfig.label} Pre-Revision & Post-Revision Portal
              </h1>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <p className="max-w-2xl flex-1 text-base leading-relaxed text-slate-600">
                  Type your full name and {gradeConfig.label} class section to begin. Every completed test is
                  automatically saved under your name in the school database so teachers can review results and pinpoint
                  weak topics.
                </p>
                <SpeakButton
                  compact
                  speechId={`entry-intro-${gradeLevel}`}
                  label="Listen"
                  text={`${gradeConfig.label} Pre-Revision and Post-Revision Portal. Type your full name and ${gradeConfig.label} class section to begin. Every completed test is automatically saved under your name in the school database so teachers can review results and pinpoint weak topics.`}
                />
              </div>
            </div>

            {/* Student Entry & Phase Controls */}
            <div className="space-y-5 border-t border-slate-200 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label htmlFor="student-name-input" className="text-sm font-semibold text-slate-900">
                  {entryMode === 'roster' && !isKioskMode ? 'Select Saved Student' : 'Type Student Name to Start'}
                </label>
                {!isKioskMode && students.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setEntryMode((prev) => (prev === 'type_name' ? 'roster' : 'type_name'));
                      setFormError('');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A6D] hover:underline whitespace-nowrap shrink-0"
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>{entryMode === 'type_name' ? 'Or Pick From Saved Roster' : 'Type Student Name Instead'}</span>
                  </button>
                )}
              </div>

              {entryMode === 'roster' && !isKioskMode && activeStudent ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <select
                      id="student-select"
                      value={activeStudent.id}
                      onChange={(e) => {
                        onSelectStudent(e.target.value);
                        setConfirmingDeleteRoster(false);
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#1E3A6D] focus:outline-none"
                    >
                      {students.map((stu) => (
                        <option key={stu.id} value={stu.id}>
                          {stu.name} ({stu.classSection})
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <span>
                          Pre:{' '}
                          <strong className="font-mono-tabular text-slate-900">
                            {activeStudent.preAttempt ? `${activeStudent.preAttempt.percentage}%` : 'Pending'}
                          </strong>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Post:{' '}
                          <strong className="font-mono-tabular text-slate-900">
                            {activeStudent.postAttempt ? `${activeStudent.postAttempt.percentage}%` : 'Pending'}
                          </strong>
                        </span>
                      </div>
                      {onDeleteStudent && (
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmingDeleteRoster(true);
                            setFormError('');
                          }}
                          title={`Remove ${activeStudent.name}`}
                          className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-50 whitespace-nowrap shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {confirmingDeleteRoster && onDeleteStudent && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-950">
                      <span>
                        Remove <strong className="font-semibold">{activeStudent.name}</strong> ({activeStudent.classSection}
                        ) and all saved test attempts?
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={isDeletingRoster}
                          onClick={() => setConfirmingDeleteRoster(false)}
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={isDeletingRoster}
                          onClick={async () => {
                            setIsDeletingRoster(true);
                            setFormError('');
                            try {
                              await onDeleteStudent(activeStudent.id);
                              setConfirmingDeleteRoster(false);
                            } catch (err) {
                              setFormError(err instanceof Error ? err.message : 'Unable to remove student.');
                            } finally {
                              setIsDeletingRoster(false);
                            }
                          }}
                          className="rounded-md bg-red-600 px-2.5 py-1 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          {isDeletingRoster ? 'Removing...' : 'Confirm Remove'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <input
                        id="student-name-input"
                        type="text"
                        value={typedName}
                        onChange={(e) => {
                          setTypedName(e.target.value);
                          setFormError('');
                        }}
                        placeholder={`Type student full name (${gradeConfig.label})`}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A6D] focus:outline-none"
                      />
                    </div>
                    <div>
                      <select
                        aria-label={`${gradeConfig.label} Class Section`}
                        value={typedSection}
                        onChange={(e) => setTypedSection(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A6D] focus:outline-none"
                      >
                        {gradeConfig.sections.map((sec) => (
                          <option key={sec} value={sec}>
                            {sec}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {studentsInSelectedSection.length > 0 && !matchedReturningStudent && (
                    <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                        <span>
                          Selectable names in <strong className="text-slate-900">{typedSection}</strong> (
                          <span className="font-mono-tabular">{matchingSectionStudents.length}</span>
                          {typedName.trim() ? ' matching' : ' saved'}):
                        </span>
                        <span className="text-[11px] text-slate-500">Click a name or keep typing a new student</span>
                      </div>
                      {matchingSectionStudents.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {matchingSectionStudents.map((stu) => (
                            <button
                              key={stu.id}
                              type="button"
                              onClick={() => {
                                setTypedName(stu.name);
                                onSelectStudent(stu.id);
                                setFormError('');
                              }}
                              className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-[#1E3A6D] hover:text-[#1E3A6D]"
                            >
                              <span>{stu.name}</span>
                              {!isKioskMode && (
                                <span className="font-mono-tabular text-[11px] text-slate-500">
                                  {stu.preAttempt ? `${stu.preAttempt.percentage}%` : 'No Pre'}
                                  {stu.postAttempt ? ` → ${stu.postAttempt.percentage}%` : ''}
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">
                          No saved student matches &ldquo;{typedName.trim()}&rdquo; in {typedSection}. Starting the test
                          will create a new record.
                        </p>
                      )}
                    </div>
                  )}

                  {matchedReturningStudent && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-900">
                      Returning student found: <strong>{matchedReturningStudent.name}</strong> (
                      {matchedReturningStudent.classSection}) · Pre:{' '}
                      <span className="font-mono-tabular font-semibold">
                        {matchedReturningStudent.preAttempt
                          ? `${matchedReturningStudent.preAttempt.percentage}%`
                          : 'Pending'}
                      </span>{' '}
                      · Post:{' '}
                      <span className="font-mono-tabular font-semibold">
                        {matchedReturningStudent.postAttempt
                          ? `${matchedReturningStudent.postAttempt.percentage}%`
                          : 'Pending'}
                      </span>
                      . Your new test will be saved to this record.
                    </div>
                  )}
                </div>
              )}

              {formError && <p className="text-xs font-medium text-red-700">{formError}</p>}

              {/* Phase Toggle */}
              <div className="space-y-2">
                <span className="block text-sm font-semibold text-slate-900">Choose Assessment Stage</span>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPhase('pre')}
                    className={`rounded-lg border p-3.5 text-left transition-colors ${
                      phase === 'pre'
                        ? 'border-[#1E3A6D] bg-slate-50'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900">Pre-Revision Test</span>
                      <span className="font-mono-tabular text-xs font-medium text-slate-500">Form A · 18 Qs</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Baseline check before revision to pinpoint weak {gradeConfig.label} ICT & STEM units.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPhase('post')}
                    className={`rounded-lg border p-3.5 text-left transition-colors ${
                      phase === 'post'
                        ? 'border-[#1E3A6D] bg-slate-50'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900">Post-Revision Test</span>
                      <span className="font-mono-tabular text-xs font-medium text-slate-500">Form B · 18 Qs</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Follow-up test after revision to measure learning gain and exam readiness.
                    </p>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleStartTest}
                  className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg bg-[#1E3A6D] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#162C54] disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4" />
                  <span>
                    {isSubmitting
                      ? 'Saving Student Record...'
                      : phase === 'pre'
                      ? 'Start Pre-Revision Test'
                      : 'Start Post-Revision Test'}
                  </span>
                </button>

                {!isKioskMode && onEnterKioskMode && (
                  <button
                    type="button"
                    onClick={onEnterKioskMode}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    <Lock className="h-3.5 w-3.5 text-slate-600" />
                    <span>Student Test Station Mode</span>
                  </button>
                )}

                {!isKioskMode && (
                  <button
                    type="button"
                    onClick={() => setShowTeacherPreview((prev) => !prev)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    <Eye className="h-3.5 w-3.5 text-slate-600" />
                    <span>{showTeacherPreview ? 'Hide Test Questions' : 'Teacher: Preview Test Questions'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Diagnostic Blueprint */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-5 lg:col-span-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900">
                  {gradeConfig.label} Coverage Blueprint
                </h2>
                <SpeakButton
                  compact
                  speechId={`blueprint-${gradeLevel}`}
                  label="Listen"
                  text={`${gradeConfig.label} Coverage Blueprint. Every assessment tests 3 questions per curriculum strand across all ${gradeConfig.units.length} ${gradeConfig.label} ICT and STEM units: ${gradeConfig.strands.map((s) => s.title).join(', ')}.`}
                />
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Every assessment tests 3 questions per curriculum strand across all {gradeConfig.units.length}{' '}
                {gradeConfig.label} ICT & STEM units.
              </p>

              <div className="mt-4 divide-y divide-slate-200 border-t border-b border-slate-200 bg-white rounded-lg">
                {gradeConfig.strands.map((strand) => (
                  <div key={strand.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-slate-800">{strand.title}</div>
                      <div className="text-[11px] text-slate-500">
                        Units {strand.units.join(', ')}
                      </div>
                    </div>
                    <span className="font-mono-tabular text-xs font-medium text-slate-600 shrink-0">3 Qs</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-2">
                <div className="font-mono-tabular text-xs font-semibold text-emerald-800">80–100%</div>
                <div className="text-[11px] text-emerald-700">Mastered</div>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-2">
                <div className="font-mono-tabular text-xs font-semibold text-amber-800">60–79%</div>
                <div className="text-[11px] text-amber-700">Developing</div>
              </div>
              <div className="rounded-lg border border-red-200 bg-red-50 px-2 py-2">
                <div className="font-mono-tabular text-xs font-semibold text-red-800">&lt; 60%</div>
                <div className="text-[11px] text-red-700">Needs Revision</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {!isKioskMode && onSaveTeacherCode && onOpenLearnerPortal && (
        <TeacherPortalCodeCard
          compact
          teacherCodeRecord={teacherCodeRecord}
          onSaveCode={onSaveTeacherCode}
          onOpenLearnerPortal={onOpenLearnerPortal}
        />
      )}

      {/* Teacher Test Preview Panel */}
      {!isKioskMode && showTeacherPreview && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                {gradeConfig.label} Teacher Test Preview ·{' '}
                {phase === 'pre' ? 'Pre-Revision Test (Form A)' : 'Post-Revision Test (Form B)'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Inspect all 18 questions, answer keys, and syllabus explanations for {gradeConfig.label}.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPhase('pre')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                  phase === 'pre' ? 'bg-[#1E3A6D] text-white' : 'border border-slate-200 text-slate-700'
                }`}
              >
                Form A (Pre)
              </button>
              <button
                type="button"
                onClick={() => setPhase('post')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                  phase === 'post' ? 'bg-[#1E3A6D] text-white' : 'border border-slate-200 text-slate-700'
                }`}
              >
                Form B (Post)
              </button>
            </div>
          </div>

          <div className="mt-4 divide-y divide-slate-200">
            {questions.map((q, idx) => (
              <div key={q.id} className="py-5 first:pt-2 last:pb-0 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    Q{idx + 1} · {q.unitLabel}
                  </span>
                  <div className="flex items-center gap-3">
                    <span>Skill: {q.skillTested}</span>
                    <SpeakButton
                      compact
                      speechId={`preview-q-${q.id}`}
                      label="Listen"
                      text={`Question ${idx + 1}: ${q.prompt}. Options: ${q.options
                        .map((o, i) => `${String.fromCharCode(65 + i)}, ${o}`)
                        .join('. ')}. Correct answer: ${q.options[q.correctIndex]}. Explanation: ${q.explanation}`}
                    />
                  </div>
                </div>
                <div className="rounded-lg border border-sky-200/70 bg-sky-50/60 px-3.5 py-2.5 text-sm font-semibold text-slate-900">
                  <PromptWithKeywordEmphasis text={q.prompt} />
                </div>
                {q.visual && <QuestionVisualCard visual={q.visual} />}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const isCorrect = optIdx === q.correctIndex;
                    return (
                      <div
                        key={`${q.id}-prev-${optIdx}`}
                        className={`rounded-lg border px-3 py-2 text-xs ${
                          isCorrect
                            ? 'border-emerald-300 bg-emerald-50 font-semibold text-emerald-950'
                            : 'border-slate-200 bg-slate-50/50 text-slate-700'
                        }`}
                      >
                        <span className="mr-2 font-mono-tabular">{String.fromCharCode(65 + optIdx)}.</span>
                        {opt}
                        {isCorrect && <span className="ml-2 text-emerald-700">(Correct Answer)</span>}
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-600">
                  <strong className="text-slate-800">Explanation: </strong>
                  {q.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
