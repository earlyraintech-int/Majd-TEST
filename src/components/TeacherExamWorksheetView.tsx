import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Printer,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import { GRADE_EXAM_WORKSHEETS } from '../data/gradeWorksheets';
import { getGradeConfig } from '../data/grades';
import { GradeLevel } from '../types/assessment';

interface TeacherExamWorksheetViewProps {
  gradeLevel: GradeLevel;
  onChangeGradeLevel: (grade: GradeLevel) => void;
}

const ALL_GRADES: GradeLevel[] = ['grade1', 'grade2', 'grade3', 'grade4', 'grade5', 'grade6'];

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function TeacherExamWorksheetView({
  gradeLevel,
  onChangeGradeLevel,
}: TeacherExamWorksheetViewProps) {
  const baseWorksheet = GRADE_EXAM_WORKSHEETS[gradeLevel] ?? GRADE_EXAM_WORKSHEETS.grade1;
  const gradeConfig = getGradeConfig(gradeLevel);

  const [customTitle, setCustomTitle] = useState(baseWorksheet.defaultTitle);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [shuffledVersion, setShuffledVersion] = useState<{
    tfOrder: number[];
    mcOrder: number[];
    gapOrder: number[];
    wordBank: string[];
    formLabel: string;
  } | null>(null);

  // Screen-only teacher interactive preview state
  const [previewTf, setPreviewTf] = useState<Record<string, boolean>>({});
  const [previewMc, setPreviewMc] = useState<Record<string, number>>({});
  const [previewGap, setPreviewGap] = useState<Record<string, string>>({});
  const [selectedBankWord, setSelectedBankWord] = useState<string | null>(null);
  const [showPreviewScore, setShowPreviewScore] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  useEffect(() => {
    setCustomTitle(baseWorksheet.defaultTitle);
    setShuffledVersion(null);
    setPreviewTf({});
    setPreviewMc({});
    setPreviewGap({});
    setSelectedBankWord(null);
    setShowPreviewScore(false);
  }, [gradeLevel, baseWorksheet.defaultTitle]);

  const orderedTrueFalse = useMemo(() => {
    if (!shuffledVersion) return baseWorksheet.trueFalse;
    return shuffledVersion.tfOrder.map((idx) => baseWorksheet.trueFalse[idx]).filter(Boolean);
  }, [baseWorksheet.trueFalse, shuffledVersion]);

  const orderedMcq = useMemo(() => {
    if (!shuffledVersion) return baseWorksheet.multipleChoice;
    return shuffledVersion.mcOrder.map((idx) => baseWorksheet.multipleChoice[idx]).filter(Boolean);
  }, [baseWorksheet.multipleChoice, shuffledVersion]);

  const orderedGaps = useMemo(() => {
    if (!shuffledVersion) return baseWorksheet.fillInGaps;
    return shuffledVersion.gapOrder.map((idx) => baseWorksheet.fillInGaps[idx]).filter(Boolean);
  }, [baseWorksheet.fillInGaps, shuffledVersion]);

  const orderedWordBank = useMemo(() => {
    if (!shuffledVersion) return baseWorksheet.wordBank;
    return shuffledVersion.wordBank;
  }, [baseWorksheet.wordBank, shuffledVersion]);

  const handleShuffleOrder = () => {
    setShuffledVersion({
      tfOrder: shuffleArray(baseWorksheet.trueFalse.map((_, idx) => idx)),
      mcOrder: shuffleArray(baseWorksheet.multipleChoice.map((_, idx) => idx)),
      gapOrder: shuffleArray(baseWorksheet.fillInGaps.map((_, idx) => idx)),
      wordBank: shuffleArray(baseWorksheet.wordBank),
      formLabel: 'Version B (Shuffled)',
    });
  };

  const handleResetOrder = () => {
    setShuffledVersion(null);
  };

  const handleClearPreview = () => {
    setPreviewTf({});
    setPreviewMc({});
    setPreviewGap({});
    setSelectedBankWord(null);
    setShowPreviewScore(false);
  };

  const previewAnsweredCount =
    Object.keys(previewTf).length + Object.keys(previewMc).length + Object.keys(previewGap).length;

  const previewScore = useMemo(() => {
    let score = 0;
    for (const item of orderedTrueFalse) {
      if (previewTf[item.id] === item.answer) score += 1;
    }
    for (const item of orderedMcq) {
      if (previewMc[item.id] === item.correctIndex) score += 1;
    }
    for (const item of orderedGaps) {
      if (previewGap[item.id]?.trim().toLowerCase() === item.answer.toLowerCase()) score += 1;
    }
    return score;
  }, [orderedTrueFalse, orderedMcq, orderedGaps, previewTf, previewMc, previewGap]);

  const usedPreviewWords = useMemo(() => {
    return new Set(Object.values(previewGap).filter(Boolean));
  }, [previewGap]);

  const handleAssignGapWord = (gapId: string) => {
    if (showAnswerKey) return;
    if (selectedBankWord) {
      setPreviewGap((prev) => ({ ...prev, [gapId]: selectedBankWord }));
      setSelectedBankWord(null);
      return;
    }
    if (previewGap[gapId]) {
      setPreviewGap((prev) => {
        const next = { ...prev };
        delete next[gapId];
        return next;
      });
    }
  };

  const handleCopyPlainText = async () => {
    const lines: string[] = [
      `MAJD INTERNATIONAL SCHOOL`,
      customTitle.trim() || baseWorksheet.defaultTitle,
      `Name: ____________________________   Class: __________   Score: _____ / ${baseWorksheet.totalMarks}`,
      '',
      `Section 1: True or False\t\t\t\t\t${baseWorksheet.section1Marks} marks`,
      `Circle True or False.`,
    ];

    orderedTrueFalse.forEach((q, idx) => {
      lines.push(`${idx + 1}. ${q.statement}`);
      lines.push(`   True          False`);
    });

    lines.push('');
    lines.push(`Section 2: Multiple Choice\t\t\t\t\t${baseWorksheet.section2Marks} marks`);
    lines.push(`Circle the correct answer.`);

    orderedMcq.forEach((q, idx) => {
      lines.push(`${idx + 7}. ${q.prompt}`);
      lines.push(`   ${q.options.join('          ')}`);
    });

    lines.push('');
    lines.push(`Section 3: Fill in the Gaps\t\t\t\t\t${baseWorksheet.section3Marks} marks`);
    lines.push(`Choose a word from the word bank. Write it on the line. One word is not needed.`);
    lines.push(`Word bank:   ${orderedWordBank.join('        ')}`);
    lines.push('');

    orderedGaps.forEach((q, idx) => {
      lines.push(`${idx + 14}. ${q.beforeBlank}____________________${q.afterBlank}`);
    });

    if (showAnswerKey) {
      lines.push('');
      lines.push('--- TEACHER ANSWER KEY ---');
      orderedTrueFalse.forEach((q, idx) => {
        lines.push(`${idx + 1}. ${q.answer ? 'True' : 'False'}`);
      });
      orderedMcq.forEach((q, idx) => {
        lines.push(`${idx + 7}. ${q.options[q.correctIndex]}`);
      });
      orderedGaps.forEach((q, idx) => {
        lines.push(`${idx + 14}. ${q.answer}`);
      });
      lines.push(`Unused word: ${baseWorksheet.unusedWord}`);
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedText(true);
      window.setTimeout(() => setCopiedText(false), 2200);
    } catch {
      // Ignore clipboard error if blocked
    }
  };

  return (
    <section className="space-y-6">
      {/* Screen Toolbar (Hidden when printing) */}
      <div className="no-print space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A6D]">
              <FileText className="h-3.5 w-3.5" />
              <span>Majd International School · Teacher Printable Exam Worksheets</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {gradeConfig.label} Printable Worksheet (20 Marks)
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm">
              Structured 3-section paper worksheet (6 True/False, 7 Multiple Choice, and 7 Word Bank Fill-in-the-Gaps with 1 extra distractor). Print blank student copies, shuffle for an alternate form, or print the Teacher Answer Key.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyPlainText}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {copiedText ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedText ? 'Copied Text!' : 'Copy Worksheet Text'}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1E3A6D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#162C54] whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{showAnswerKey ? 'Print Answer Key' : 'Print Student Worksheet'}</span>
            </button>
          </div>
        </div>

        {/* Grade & Worksheet Controls */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
              {ALL_GRADES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => onChangeGradeLevel(g)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    gradeLevel === g ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {getGradeConfig(g).label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleShuffleOrder}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Shuffle Order</span>
              </button>

              {shuffledVersion && (
                <button
                  type="button"
                  onClick={handleResetOrder}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Order</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowAnswerKey((prev) => !prev)}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  showAnswerKey
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {showAnswerKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>{showAnswerKey ? 'Hide Answer Key' : 'Show Answer Key'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="flex flex-1 min-w-[240px] items-center gap-2">
              <label htmlFor="worksheet-title-input" className="text-xs font-semibold text-slate-600 whitespace-nowrap">
                Header Title:
              </label>
              <input
                id="worksheet-title-input"
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                maxLength={90}
                className="min-h-[36px] flex-1 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 focus:border-[#1E3A6D] focus:outline-none"
              />
            </div>

            {!showAnswerKey && previewAnsweredCount > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowPreviewScore((prev) => !prev)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-[#0369A1] hover:bg-sky-100 whitespace-nowrap"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>
                    {showPreviewScore
                      ? `Preview Score: ${previewScore} / ${baseWorksheet.totalMarks}`
                      : `Check Preview (${previewAnsweredCount}/${baseWorksheet.totalMarks})`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleClearPreview}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
                >
                  <span>Clear Preview</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Printable & Interactive Exam Sheet */}
      <article className="print-worksheet-sheet mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 space-y-7 shadow-xs">
        {/* Paper Header */}
        <header className="border-b-2 border-[#1E3A6D] pb-4 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/Screenshot_2026-10-31_110225_7db56bb8.png"
                alt="Majd International School"
                referrerPolicy="no-referrer"
                className="h-11 w-auto shrink-0 object-contain"
              />
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#1E3A6D]">
                  Majd International School · {gradeConfig.label} {gradeConfig.subject}
                </div>
                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                  {customTitle.trim() || baseWorksheet.defaultTitle}
                </h2>
                <p className="text-xs text-slate-600">{baseWorksheet.subtitle}</p>
              </div>
            </div>

            <div className="text-right shrink-0 space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 font-mono-tabular text-xs font-bold text-slate-900">
                Total: {baseWorksheet.totalMarks} Marks
              </div>
              {showAnswerKey && (
                <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                  Teacher Answer Key
                </div>
              )}
              {!showAnswerKey && shuffledVersion && (
                <div className="text-[11px] font-semibold text-slate-500">
                  {shuffledVersion.formLabel}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-300 bg-slate-50/70 px-4 py-3 text-xs text-slate-700 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <span className="font-semibold text-slate-900">Name: </span>
              <span className="inline-block w-48 border-b border-slate-400 align-bottom">&nbsp;</span>
            </div>
            <div>
              <span className="font-semibold text-slate-900">Class: </span>
              <span className="inline-block w-24 border-b border-slate-400 align-bottom">&nbsp;</span>
            </div>
            <div>
              <span className="font-semibold text-slate-900">Score: </span>
              <span className="inline-block w-10 border-b border-slate-400 align-bottom">&nbsp;</span>
              <span className="font-semibold text-slate-900"> / {baseWorksheet.totalMarks}</span>
            </div>
          </div>
        </header>

        {/* Section 1: True or False (6 marks) */}
        <section className="space-y-4">
          <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-1.5">
            <div>
              <h3 className="text-base font-bold text-slate-900">Section 1: True or False</h3>
              <p className="text-xs text-slate-600">Circle True or False.</p>
            </div>
            <span className="font-mono-tabular text-xs font-bold text-slate-800 whitespace-nowrap">
              {baseWorksheet.section1Marks} marks
            </span>
          </div>

          <ol className="space-y-3.5">
            {orderedTrueFalse.map((item, idx) => {
              const selected = previewTf[item.id];
              return (
                <li key={item.id} className="print-break-inside-avoid space-y-1.5">
                  <div className="flex items-start gap-2.5 text-sm text-slate-900">
                    <span className="font-mono-tabular font-semibold text-slate-700 w-6 shrink-0">
                      {idx + 1}.
                    </span>
                    <div className="flex-1 space-y-1.5">
                      <p className="leading-snug">{item.statement}</p>
                      <div className="flex flex-wrap items-center gap-6 pt-0.5 text-sm">
                        {([true, false] as const).map((boolVal) => {
                          const label = boolVal ? 'True' : 'False';
                          const isCorrectAnswer = showAnswerKey && item.answer === boolVal;
                          const isPreviewSelected = !showAnswerKey && selected === boolVal;
                          const isPreviewCorrect = showPreviewScore && isPreviewSelected && item.answer === boolVal;
                          const isPreviewWrong = showPreviewScore && isPreviewSelected && item.answer !== boolVal;

                          return (
                            <button
                              key={label}
                              type="button"
                              disabled={showAnswerKey}
                              onClick={() =>
                                setPreviewTf((prev) => ({
                                  ...prev,
                                  [item.id]: boolVal,
                                }))
                              }
                              className={`rounded-full px-3 py-0.5 text-sm transition-colors print:px-2 print:py-0 ${
                                isCorrectAnswer
                                  ? 'border-2 border-emerald-600 bg-emerald-50 font-bold text-emerald-900'
                                  : isPreviewCorrect
                                  ? 'no-print-highlight border-2 border-emerald-600 bg-emerald-50 font-bold text-emerald-900 print:border-0 print:bg-transparent print:font-normal print:text-slate-900'
                                  : isPreviewWrong
                                  ? 'border-2 border-red-500 bg-red-50 font-semibold text-red-800 print:border-0 print:bg-transparent print:font-normal print:text-slate-900'
                                  : isPreviewSelected
                                  ? 'border-2 border-[#1E3A6D] bg-slate-100 font-semibold text-[#1E3A6D] print:border-0 print:bg-transparent print:font-normal print:text-slate-900'
                                  : 'border border-transparent font-medium text-slate-800 hover:bg-slate-100'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                      {showAnswerKey && (
                        <p className="text-xs text-emerald-800 bg-emerald-50/70 rounded px-2.5 py-1 border border-emerald-200">
                          <strong>Key:</strong> {item.answer ? 'True' : 'False'} — {item.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Section 2: Multiple Choice (7 marks) */}
        <section className="space-y-4">
          <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-1.5">
            <div>
              <h3 className="text-base font-bold text-slate-900">Section 2: Multiple Choice</h3>
              <p className="text-xs text-slate-600">Circle the correct answer.</p>
            </div>
            <span className="font-mono-tabular text-xs font-bold text-slate-800 whitespace-nowrap">
              {baseWorksheet.section2Marks} marks
            </span>
          </div>

          <ol className="space-y-4">
            {orderedMcq.map((item, idx) => {
              const selectedIdx = previewMc[item.id];
              return (
                <li key={item.id} className="print-break-inside-avoid space-y-1.5">
                  <div className="flex items-start gap-2.5 text-sm text-slate-900">
                    <span className="font-mono-tabular font-semibold text-slate-700 w-6 shrink-0">
                      {idx + 7}.
                    </span>
                    <div className="flex-1 space-y-1.5">
                      <p className="leading-snug">{item.prompt}</p>
                      <div className="flex flex-wrap items-center gap-x-7 gap-y-2 pt-0.5 text-sm">
                        {item.options.map((opt, optIdx) => {
                          const isCorrectAnswer = showAnswerKey && item.correctIndex === optIdx;
                          const isPreviewSelected = !showAnswerKey && selectedIdx === optIdx;
                          const isPreviewCorrect =
                            showPreviewScore && isPreviewSelected && item.correctIndex === optIdx;
                          const isPreviewWrong =
                            showPreviewScore && isPreviewSelected && item.correctIndex !== optIdx;

                          return (
                            <button
                              key={`${item.id}-${optIdx}`}
                              type="button"
                              disabled={showAnswerKey}
                              onClick={() =>
                                setPreviewMc((prev) => ({
                                  ...prev,
                                  [item.id]: optIdx,
                                }))
                              }
                              className={`rounded-full px-3 py-0.5 text-sm transition-colors print:px-2 print:py-0 ${
                                isCorrectAnswer
                                  ? 'border-2 border-emerald-600 bg-emerald-50 font-bold text-emerald-900'
                                  : isPreviewCorrect
                                  ? 'border-2 border-emerald-600 bg-emerald-50 font-bold text-emerald-900 print:border-0 print:bg-transparent print:font-normal print:text-slate-900'
                                  : isPreviewWrong
                                  ? 'border-2 border-red-500 bg-red-50 font-semibold text-red-800 print:border-0 print:bg-transparent print:font-normal print:text-slate-900'
                                  : isPreviewSelected
                                  ? 'border-2 border-[#1E3A6D] bg-slate-100 font-semibold text-[#1E3A6D] print:border-0 print:bg-transparent print:font-normal print:text-slate-900'
                                  : 'border border-transparent font-medium text-slate-800 hover:bg-slate-100'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {showAnswerKey && (
                        <p className="text-xs text-emerald-800 bg-emerald-50/70 rounded px-2.5 py-1 border border-emerald-200">
                          <strong>Key:</strong> {item.options[item.correctIndex]} — {item.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Section 3: Fill in the Gaps (7 marks) */}
        <section className="space-y-4">
          <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-1.5">
            <div>
              <h3 className="text-base font-bold text-slate-900">Section 3: Fill in the Gaps</h3>
              <p className="text-xs text-slate-600">
                Choose a word from the word bank. Write it on the line. One word is not needed.
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-bold text-slate-800 whitespace-nowrap">
              {baseWorksheet.section3Marks} marks
            </span>
          </div>

          {/* Word Bank */}
          <div className="print-break-inside-avoid rounded-xl border border-slate-300 bg-slate-50 px-4 py-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-700 mr-1">
                Word bank:
              </span>
              {orderedWordBank.map((word) => {
                const isUnusedDistractor = showAnswerKey && word === baseWorksheet.unusedWord;
                const isSelectedWord = !showAnswerKey && selectedBankWord === word;
                const isUsedInPreview = !showAnswerKey && usedPreviewWords.has(word);

                return (
                  <button
                    key={word}
                    type="button"
                    disabled={showAnswerKey}
                    onClick={() =>
                      setSelectedBankWord((prev) => (prev === word ? null : word))
                    }
                    className={`rounded-md px-2.5 py-1 text-sm font-semibold transition-colors print:px-1.5 print:py-0 ${
                      isUnusedDistractor
                        ? 'border border-amber-300 bg-amber-50 text-amber-900 line-through'
                        : isSelectedWord
                        ? 'border border-[#1E3A6D] bg-[#1E3A6D] text-white print:border-0 print:bg-transparent print:text-slate-900'
                        : isUsedInPreview
                        ? 'border border-slate-200 bg-white text-slate-400 line-through print:border-0 print:bg-transparent print:text-slate-900 print:no-underline'
                        : 'border border-slate-200 bg-white text-slate-900 hover:border-slate-400 print:border-0 print:bg-transparent'
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
            {showAnswerKey && (
              <p className="mt-2 text-xs text-amber-800">
                <strong>Word not needed:</strong> {baseWorksheet.unusedWord}
              </p>
            )}
            {!showAnswerKey && selectedBankWord && (
              <p className="no-print mt-2 text-xs font-medium text-[#1E3A6D]">
                Click any blank line below to place <strong>{selectedBankWord}</strong> (for screen preview).
              </p>
            )}
          </div>

          <ol className="space-y-4">
            {orderedGaps.map((item, idx) => {
              const previewVal = previewGap[item.id] ?? '';
              const isPreviewCorrect =
                showPreviewScore &&
                previewVal.trim().toLowerCase() === item.answer.toLowerCase();
              const isPreviewWrong =
                showPreviewScore &&
                Boolean(previewVal) &&
                previewVal.trim().toLowerCase() !== item.answer.toLowerCase();

              return (
                <li key={item.id} className="print-break-inside-avoid space-y-1">
                  <div className="flex items-start gap-2.5 text-sm text-slate-900 leading-relaxed">
                    <span className="font-mono-tabular font-semibold text-slate-700 w-6 shrink-0">
                      {idx + 14}.
                    </span>
                    <div className="flex-1">
                      <span>{item.beforeBlank}</span>
                      {showAnswerKey ? (
                        <span className="inline-block min-w-[140px] border-b-2 border-emerald-600 px-2 text-center font-bold text-emerald-800">
                          {item.answer}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAssignGapWord(item.id)}
                          title={
                            selectedBankWord
                              ? `Place "${selectedBankWord}" here`
                              : previewVal
                              ? 'Click to clear preview word'
                              : 'Select a word from the word bank to preview'
                          }
                          className={`inline-block min-w-[155px] border-b border-slate-800 px-2 text-center align-baseline transition-colors ${
                            isPreviewCorrect
                              ? 'border-b-2 border-emerald-600 font-bold text-emerald-800 print:border-slate-800 print:border-b print:text-transparent'
                              : isPreviewWrong
                              ? 'border-b-2 border-red-500 font-semibold text-red-700 print:border-slate-800 print:border-b print:text-transparent'
                              : previewVal
                              ? 'font-semibold text-[#1E3A6D] print:text-transparent'
                              : 'text-transparent hover:bg-slate-100'
                          }`}
                        >
                          {previewVal || '\u00A0'}
                        </button>
                      )}
                      <span>{item.afterBlank}</span>

                      {showAnswerKey && (
                        <p className="mt-1 text-xs text-emerald-800 bg-emerald-50/70 rounded px-2.5 py-1 border border-emerald-200">
                          <strong>Key:</strong> {item.answer} — {item.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </article>
    </section>
  );
}
