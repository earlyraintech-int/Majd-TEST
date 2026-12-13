import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Blocks,
  Cable,
  CheckCircle2,
  Clock,
  Cpu,
  Delete,
  GripVertical,
  Play,
  RotateCcw,
  Star,
  Table2,
  Trophy,
  Unplug,
  XCircle,
} from 'lucide-react';
import {
  ArduinoMatchTask,
  ArduinoPinPair,
  ExcelFormulaTask,
  ScratchOrderTask,
  StemBlockCategory,
  StemLabTask,
  StemOrderBlock,
  getStemLabTasksForGrade,
} from '../data/stemLabTasks';
import { recordStudentPortalActivity } from '../services/studentCodeService';
import { GradeLevel } from '../types/assessment';
import {
  addKidStars,
  playCelebrationFanfare,
  playGentleTryAgain,
  playHappyDing,
} from '../utils/kidFeedback';
import { QuestionPromptCard } from './PromptWithKeywordEmphasis';
import { SpeakButton } from './SpeakButton';

interface StemLabViewProps {
  gradeLevel: GradeLevel;
  gradeLabel: string;
  cooldownBlocked?: boolean;
  otherModeOptions?: Array<{ id: string; label: string }>;
  onSwitchPracticeMode?: (modeId: string) => void;
  onOpenWorksheets?: () => void;
}

const BLOCK_STYLES: Record<StemBlockCategory, string> = {
  events: 'border-amber-500 bg-amber-400 text-slate-950',
  motion: 'border-sky-700 bg-sky-600 text-white',
  control: 'border-amber-600 bg-amber-500 text-slate-950',
  variables: 'border-orange-700 bg-orange-600 text-white',
  looks: 'border-indigo-700 bg-indigo-600 text-white',
  arduino: 'border-emerald-800 bg-emerald-700 text-white',
  flowchart: 'border-teal-800 bg-teal-700 text-white',
};

const WIRE_BADGE_STYLES: Record<ArduinoPinPair['wireColor'], string> = {
  emerald: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  amber: 'border-amber-300 bg-amber-50 text-amber-900',
  rose: 'border-rose-300 bg-rose-50 text-rose-900',
  sky: 'border-sky-300 bg-sky-50 text-sky-900',
  indigo: 'border-indigo-300 bg-indigo-50 text-indigo-900',
};

const WIRE_DOT_STYLES: Record<ArduinoPinPair['wireColor'], string> = {
  emerald: 'bg-emerald-600',
  amber: 'bg-amber-500',
  rose: 'bg-rose-600',
  sky: 'bg-sky-600',
  indigo: 'bg-indigo-600',
};

function shuffleNonMatchingOrder(blocks: StemOrderBlock[], correctOrder: string[]): StemOrderBlock[] {
  const copy = [...blocks];
  for (let attempt = 0; attempt < 6; attempt += 1) {
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    const matchesAll = copy.every((b, idx) => b.id === correctOrder[idx]);
    if (!matchesAll) return copy;
  }
  return copy.reverse();
}

function shufflePairsForComponents(pairs: ArduinoPinPair[]): ArduinoPinPair[] {
  const copy = [...pairs];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  if (copy.length > 1 && copy.every((p, idx) => p.id === pairs[idx].id)) {
    const first = copy.shift();
    if (first) copy.push(first);
  }
  return copy;
}

function getTaskShortType(task: StemLabTask): string {
  if (task.type === 'scratch_order') return 'Blocks';
  if (task.type === 'excel_formula') return 'Excel';
  return 'Circuit';
}

export function StemLabView({
  gradeLevel,
  gradeLabel,
  cooldownBlocked = false,
  otherModeOptions = [],
  onSwitchPracticeMode,
  onOpenWorksheets,
}: StemLabViewProps) {
  const tasks = useMemo(() => getStemLabTasksForGrade(gradeLevel), [gradeLevel]);
  const [taskIndex, setTaskIndex] = useState(0);
  const [solvedTaskIds, setSolvedTaskIds] = useState<string[]>([]);

  // Reset to task 0 whenever grade changes
  useEffect(() => {
    setTaskIndex(0);
    setSolvedTaskIds([]);
  }, [gradeLevel]);

  const activeTask = tasks[taskIndex];
  const allSolved = tasks.length > 0 && solvedTaskIds.length >= tasks.length;

  const markTaskSolved = (task: StemLabTask) => {
    setSolvedTaskIds((prev) => {
      if (prev.includes(task.id)) return prev;
      const next = [...prev, task.id];
      const earnedStars = next.length >= tasks.length ? 5 : 2;
      addKidStars(earnedStars);
      if (next.length >= tasks.length) {
        playCelebrationFanfare();
      } else {
        playHappyDing();
      }
      const summaryText = `Completed STEM Lab: ${task.title} (${gradeLabel})`.slice(0, 118);
      void recordStudentPortalActivity({
        activityType: 'game',
        summary: summaryText,
        gradeLevel,
        starsDelta: earnedStars,
        completedActivityKey: next.length >= tasks.length ? 'practice:stemlab' : undefined,
      });
      return next;
    });
  };

  if (tasks.length === 0 || !activeTask) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
        Hands-on STEM Lab challenges are tailored for Grades 3–6. Try Flashcards, Term Match, or Word Scramble above!
      </div>
    );
  }

  if (cooldownBlocked && !allSolved) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-8 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
          <Clock className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-base font-bold text-slate-900">Try Another Activity First!</h3>
          <p className="mx-auto max-w-md text-xs leading-relaxed text-slate-700">
            You just completed <strong>STEM Lab</strong>. Complete any other practice game or worksheet first before
            repeating this one!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {otherModeOptions.slice(0, 4).map((opt) => (
            <button
              key={`stem-switch-${opt.id}`}
              type="button"
              onClick={() => onSwitchPracticeMode?.(opt.id)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cyan-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-cyan-950 hover:bg-cyan-50 whitespace-nowrap shrink-0"
            >
              <span>Play {opt.label}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ))}
          {onOpenWorksheets && (
            <button
              type="button"
              onClick={onOpenWorksheets}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0E7490] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#155E75] whitespace-nowrap shrink-0"
            >
              <span>Go to Worksheets</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-cyan-200 bg-white p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-100 pb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            {gradeLabel} Hands-On STEM Lab (Blocks, Excel &amp; Circuits)
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Complete practical mini-challenges beyond multiple choice—order code blocks, build real Excel formulas, and
            wire circuits cleanly.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="font-mono-tabular font-semibold text-cyan-900">
            Solved: {solvedTaskIds.length}/{tasks.length}
          </span>
          <SpeakButton
            compact
            speechId={`stemlab-task-${activeTask.id}`}
            label="Read Challenge"
            text={`${activeTask.title}. ${activeTask.prompt}`}
          />
        </div>
      </div>

      {/* Challenge Selector Strip */}
      <div className="flex flex-wrap gap-2">
        {tasks.map((task, idx) => {
          const isCurrent = idx === taskIndex;
          const isSolved = solvedTaskIds.includes(task.id);
          return (
            <button
              key={task.id}
              type="button"
              onClick={() => setTaskIndex(idx)}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isCurrent
                  ? 'border-[#0E7490] bg-[#0E7490] text-white'
                  : isSolved
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-300 hover:bg-cyan-50/50'
              }`}
            >
              {task.type === 'scratch_order' && <Blocks className="h-3.5 w-3.5 shrink-0" />}
              {task.type === 'excel_formula' && <Table2 className="h-3.5 w-3.5 shrink-0" />}
              {task.type === 'arduino_match' && <Cpu className="h-3.5 w-3.5 shrink-0" />}
              <span>
                {idx + 1}. {getTaskShortType(task)}
              </span>
              {isSolved && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Prompt Card */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-semibold text-cyan-800">{activeTask.unitLabel}</span>
          <span>
            Task <strong className="font-mono-tabular text-slate-900">{taskIndex + 1}</strong> of{' '}
            <strong className="font-mono-tabular text-slate-900">{tasks.length}</strong> ·{' '}
            <strong className="text-slate-800">{activeTask.title}</strong>
          </span>
        </div>
        <QuestionPromptCard prompt={activeTask.prompt} tone="sky" />
      </div>

      {/* Interactive Challenge Stage */}
      {activeTask.type === 'scratch_order' && (
        <ScratchOrderStage
          key={activeTask.id}
          task={activeTask}
          alreadySolved={solvedTaskIds.includes(activeTask.id)}
          onSolved={() => markTaskSolved(activeTask)}
        />
      )}

      {activeTask.type === 'excel_formula' && (
        <ExcelFormulaStage
          key={activeTask.id}
          task={activeTask}
          alreadySolved={solvedTaskIds.includes(activeTask.id)}
          onSolved={() => markTaskSolved(activeTask)}
        />
      )}

      {activeTask.type === 'arduino_match' && (
        <ArduinoMatchStage
          key={activeTask.id}
          task={activeTask}
          alreadySolved={solvedTaskIds.includes(activeTask.id)}
          onSolved={() => markTaskSolved(activeTask)}
        />
      )}

      {/* Footer Navigation & Grade Lab Celebration */}
      {allSolved && (
        <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700 shrink-0">
                <Trophy className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {gradeLabel} STEM Lab Complete!
                </div>
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  <span>You completed every interactive coding, spreadsheet, and circuit challenge!</span>
                </div>
              </div>
            </div>
            {cooldownBlocked ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                <span>Complete another activity first to replay</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSolvedTaskIds([]);
                  setTaskIndex(0);
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay All Challenges</span>
              </button>
            )}
          </div>
          {cooldownBlocked && (otherModeOptions.length > 0 || onOpenWorksheets) && (
            <div className="flex flex-wrap items-center gap-2 border-t border-emerald-200/80 pt-3">
              <span className="text-xs font-semibold text-slate-700 mr-1">Switch to:</span>
              {otherModeOptions.slice(0, 3).map((opt) => (
                <button
                  key={`stem-done-switch-${opt.id}`}
                  type="button"
                  onClick={() => onSwitchPracticeMode?.(opt.id)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-cyan-300 bg-white px-3 py-1 text-xs font-semibold text-cyan-950 hover:bg-cyan-50 whitespace-nowrap shrink-0"
                >
                  <span>{opt.label}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              ))}
              {onOpenWorksheets && (
                <button
                  type="button"
                  onClick={onOpenWorksheets}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#0E7490] px-3 py-1 text-xs font-semibold text-white hover:bg-[#155E75] whitespace-nowrap shrink-0"
                >
                  <span>Worksheets</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {tasks.length > 1 && (
        <div className="flex items-center justify-between border-t border-slate-200 pt-4">
          <span className="text-xs text-slate-500">
            {solvedTaskIds.includes(activeTask.id)
              ? 'Challenge verified! Move to the next hands-on mission.'
              : 'Earn +2 Stars the first time you solve each challenge.'}
          </span>
          <button
            type="button"
            onClick={() => setTaskIndex((prev) => (prev + 1) % tasks.length)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0E7490] px-4 py-2 text-xs font-semibold text-white hover:bg-[#155E75] whitespace-nowrap shrink-0"
          >
            <span>{taskIndex + 1 < tasks.length ? 'Next Challenge' : 'Back to Task 1'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

// ===========================================================================
// 1. DRAGGABLE + ACCESSIBLE BLOCK ORDERING STAGE
// ===========================================================================
function ScratchOrderStage({
  task,
  alreadySolved,
  onSolved,
}: {
  task: ScratchOrderTask;
  alreadySolved: boolean;
  onSolved: () => void;
}) {
  const [orderedBlocks, setOrderedBlocks] = useState<StemOrderBlock[]>(() =>
    shuffleNonMatchingOrder(task.blocks, task.correctOrder),
  );
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const moveBlock = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= orderedBlocks.length || fromIdx === toIdx) return;
    setOrderedBlocks((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
    setChecked(false);
    setIsCorrect(false);
  };

  const handleCheck = () => {
    const matches = orderedBlocks.every((blk, idx) => blk.id === task.correctOrder[idx]);
    setChecked(true);
    setIsCorrect(matches);
    if (matches) {
      onSolved();
    } else {
      playGentleTryAgain();
    }
  };

  const handleReset = () => {
    setOrderedBlocks(shuffleNonMatchingOrder(task.blocks, task.correctOrder));
    setChecked(false);
    setIsCorrect(false);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span>Drag blocks up/down or use the arrow buttons to set the exact run order.</span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Shuffle Blocks</span>
          </button>
        </div>

        <div className="space-y-2 pt-1">
          {task.hatLabel && (
            <div className="inline-flex rounded-t-xl rounded-b-md border border-amber-500 bg-amber-400 px-4 py-2 font-mono-tabular text-xs font-bold text-slate-950">
              {task.hatLabel}
            </div>
          )}

          {orderedBlocks.map((block, idx) => {
            const slotCorrect = checked && block.id === task.correctOrder[idx];
            const slotWrong = checked && block.id !== task.correctOrder[idx];
            return (
              <div
                key={block.id}
                draggable={!isCorrect}
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => {
                  e.preventDefault();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragIdx !== null) {
                    moveBlock(dragIdx, idx);
                    setDragIdx(null);
                  }
                }}
                onDragEnd={() => setDragIdx(null)}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-white p-2.5 transition-colors ${
                  dragIdx === idx
                    ? 'border-[#0E7490] bg-cyan-50/40 opacity-75'
                    : slotCorrect
                      ? 'border-emerald-300 bg-emerald-50/50'
                      : slotWrong
                        ? 'border-amber-300 bg-amber-50/50'
                        : 'border-slate-200 hover:border-slate-300'
                } ${!isCorrect ? 'cursor-grab active:cursor-grabbing' : ''}`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-100 font-mono-tabular text-[11px] font-bold text-slate-600">
                    {idx + 1}
                  </span>
                  <GripVertical className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <div
                    className={`rounded-md border px-3 py-1.5 font-mono-tabular text-xs font-semibold shadow-2xs ${
                      BLOCK_STYLES[block.category]
                    } ${block.indent ? 'sm:ml-4' : ''}`}
                  >
                    {block.label}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {checked && (
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold mr-1 ${
                        slotCorrect ? 'text-emerald-700' : 'text-amber-800'
                      }`}
                    >
                      {slotCorrect ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Right spot</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Move</span>
                        </>
                      )}
                    </span>
                  )}

                  <button
                    type="button"
                    disabled={idx === 0 || isCorrect}
                    onClick={() => moveBlock(idx, idx - 1)}
                    aria-label={`Move "${block.label}" up`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === orderedBlocks.length - 1 || isCorrect}
                    onClick={() => moveBlock(idx, idx + 1)}
                    aria-label={`Move "${block.label}" down`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleCheck}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#059669] px-5 py-2 text-xs font-semibold text-white hover:bg-[#047857]"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>Check Script Order</span>
        </button>

        {(checked || alreadySolved) && (
          <div
            className={`flex-1 rounded-lg border px-4 py-2.5 text-xs leading-relaxed ${
              isCorrect || alreadySolved
                ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                : 'border-amber-200 bg-amber-50 text-amber-950'
            }`}
          >
            {isCorrect ? (
              <>
                <strong className="text-emerald-800">Awesome! +2 Stars — </strong>
                {task.explanation}
              </>
            ) : (
              <span>
                <strong>Keep trying:</strong> Check the highlighted step numbers and adjust the block order, then click{' '}
                <strong>Check Script Order</strong> again.
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ===========================================================================
// 2. INTERACTIVE EXCEL FORMULA BUILDER STAGE
// ===========================================================================
function normalizeFormula(raw: string): string {
  return raw.replace(/\s+/g, '').toUpperCase();
}

function ExcelFormulaStage({
  task,
  alreadySolved,
  onSolved,
}: {
  task: ExcelFormulaTask;
  alreadySolved: boolean;
  onSolved: () => void;
}) {
  const [tokenHistory, setTokenHistory] = useState<string[]>([]);
  const [formulaInput, setFormulaInput] = useState('');
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleAppendToken = (token: string) => {
    setTokenHistory((prev) => [...prev, token]);
    setFormulaInput((prev) => `${prev}${token}`);
    setChecked(false);
    setIsCorrect(false);
  };

  const handleUndo = () => {
    if (tokenHistory.length === 0) {
      setFormulaInput((prev) => prev.slice(0, -1));
      return;
    }
    const lastToken = tokenHistory[tokenHistory.length - 1];
    setTokenHistory((prev) => prev.slice(0, -1));
    setFormulaInput((prev) => (prev.endsWith(lastToken) ? prev.slice(0, -lastToken.length) : prev));
    setChecked(false);
    setIsCorrect(false);
  };

  const handleClear = () => {
    setTokenHistory([]);
    setFormulaInput('');
    setChecked(false);
    setIsCorrect(false);
  };

  const handleRunFormula = () => {
    const normalized = normalizeFormula(formulaInput);
    const valid = task.acceptedFormulas.some((acc) => normalizeFormula(acc) === normalized);
    setChecked(true);
    setIsCorrect(valid);
    if (valid) {
      onSolved();
    } else {
      playGentleTryAgain();
    }
  };

  const showComputed = isCorrect || alreadySolved;

  return (
    <div className="space-y-4">
      {/* Mini Spreadsheet Frame */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Formula Bar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-3.5 py-2.5">
          <span className="rounded border border-slate-300 bg-white px-2 py-1 font-mono-tabular text-xs font-bold text-slate-700">
            {task.targetCellRef}
          </span>
          <span className="font-mono-tabular text-xs font-bold italic text-emerald-700">fx</span>
          <input
            type="text"
            value={formulaInput}
            onChange={(e) => {
              setFormulaInput(e.target.value);
              setTokenHistory([]);
              setChecked(false);
              setIsCorrect(false);
            }}
            placeholder="Tap formula chips below or type e.g. =SUM(B2:B5)"
            aria-label={`Formula for cell ${task.targetCellRef}`}
            className="min-w-[200px] flex-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 font-mono-tabular text-xs font-semibold text-slate-900 focus:border-[#0E7490] focus:outline-none"
          />
        </div>

        {/* Table Grid */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-100/80 text-slate-600">
                <th className="w-10 border-r border-slate-200 px-2 py-2 text-center font-mono-tabular font-normal">
                  1
                </th>
                {task.headers.map((header, idx) => (
                  <th
                    key={header}
                    className="border-r border-slate-200 px-3.5 py-2 font-semibold text-slate-800 last:border-r-0"
                  >
                    <span className="mr-1.5 font-mono-tabular text-slate-400">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {task.rows.map((row, rowIdx) => {
                const isTargetRow = rowIdx === task.targetRowIndex;
                return (
                  <tr key={`${row[0]}-${rowIdx}`} className={isTargetRow ? 'bg-sky-50/50 font-semibold' : 'bg-white'}>
                    <td className="border-r border-slate-200 bg-slate-50 px-2 py-2 text-center font-mono-tabular text-slate-500">
                      {rowIdx + 2}
                    </td>
                    {row.map((cell, cellIdx) => {
                      const isTargetCell = isTargetRow && cellIdx === task.targetColIndex;
                      return (
                        <td
                          key={`${rowIdx}-${cellIdx}`}
                          className={`border-r border-slate-200 px-3.5 py-2 last:border-r-0 ${
                            isTargetCell
                              ? showComputed
                                ? 'bg-emerald-50 font-mono-tabular text-right font-bold text-emerald-800 ring-2 ring-inset ring-emerald-500'
                                : 'bg-amber-50 font-mono-tabular text-right font-bold text-[#1E3A6D] ring-2 ring-inset ring-[#0E7490]'
                              : cellIdx > 0
                                ? 'font-mono-tabular text-right text-slate-800'
                                : 'text-slate-700'
                          }`}
                        >
                          {isTargetCell ? (showComputed ? task.computedResult : formulaInput || '?') : cell}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Formula Token Chips */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span>Tap the formula pieces in order to build the formula for cell {task.targetCellRef}:</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!formulaInput}
              onClick={handleUndo}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              <Delete className="h-3 w-3" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              disabled={!formulaInput}
              onClick={handleClear}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {task.formulaTokens.map((token) => (
            <button
              key={token}
              type="button"
              onClick={() => handleAppendToken(token)}
              className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 font-mono-tabular text-xs font-bold text-[#1E3A6D] transition-colors hover:border-[#0E7490] hover:bg-cyan-50"
            >
              {token}
            </button>
          ))}
        </div>
      </div>

      {/* Run Formula Action & Feedback */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleRunFormula}
          disabled={!formulaInput.trim()}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#059669] px-5 py-2 text-xs font-semibold text-white hover:bg-[#047857] disabled:opacity-40"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>Run Formula</span>
        </button>

        {(checked || alreadySolved) && (
          <div
            className={`flex-1 rounded-lg border px-4 py-2.5 text-xs leading-relaxed ${
              isCorrect || alreadySolved
                ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                : 'border-amber-200 bg-amber-50 text-amber-950'
            }`}
          >
            {isCorrect ? (
              <>
                <strong className="text-emerald-800">
                  Cell {task.targetCellRef} = {task.computedResult}! +2 Stars —{' '}
                </strong>
                {task.explanation}
              </>
            ) : !formulaInput.trim().startsWith('=') ? (
              <span>
                <strong>Tip:</strong> Every Excel formula must start with an equals sign (
                <code className="font-mono-tabular font-bold">=</code>).
              </span>
            ) : (
              <span>
                <strong>Not quite:</strong> Check the function name and cell range (for example{' '}
                <code className="font-mono-tabular font-bold">B2:B5</code>), then tap <strong>Run Formula</strong> again.
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ===========================================================================
// 3. INTERACTIVE ARDUINO PIN & COMPONENT WIRING BOARD STAGE
// ===========================================================================
function ArduinoMatchStage({
  task,
  alreadySolved,
  onSolved,
}: {
  task: ArduinoMatchTask;
  alreadySolved: boolean;
  onSolved: () => void;
}) {
  const [shuffledComponents, setShuffledComponents] = useState<ArduinoPinPair[]>(() =>
    shufflePairsForComponents(task.pairs),
  );
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [draggingPinId, setDraggingPinId] = useState<string | null>(null);
  // Maps componentPairId -> connected pinPairId
  const [connections, setConnections] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [allMatched, setAllMatched] = useState(false);

  const wirePinToComponent = (pinId: string, componentPairId: string) => {
    setConnections((prev) => {
      const next: Record<string, string> = {};
      // Remove pinId if it was already wired elsewhere
      Object.entries(prev).forEach(([compId, wiredPinId]) => {
        if (wiredPinId !== pinId) {
          next[compId] = wiredPinId;
        }
      });
      next[componentPairId] = pinId;
      return next;
    });
    setSelectedPinId(null);
    setChecked(false);
    setAllMatched(false);
  };

  const disconnectComponent = (componentPairId: string) => {
    setConnections((prev) => {
      const next = { ...prev };
      delete next[componentPairId];
      return next;
    });
    setChecked(false);
    setAllMatched(false);
  };

  const handleReset = () => {
    setConnections({});
    setSelectedPinId(null);
    setChecked(false);
    setAllMatched(false);
    setShuffledComponents(shufflePairsForComponents(task.pairs));
  };

  const handleCheckCircuit = () => {
    const valid = task.pairs.every((p) => connections[p.id] === p.id);
    setChecked(true);
    setAllMatched(valid);
    if (valid) {
      onSolved();
    } else {
      playGentleTryAgain();
    }
  };

  const wiredCount = Object.keys(connections).length;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span>
            Tap (or drag) a pin on the left, then tap the matching component on the right to connect each jumper wire.
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Unplug All</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Left Column: Pins / Terminals */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700">1. Pins &amp; Terminals</div>
            {task.pairs.map((pinPair) => {
              const isSelected = selectedPinId === pinPair.id;
              const isWired = Object.values(connections).includes(pinPair.id);
              return (
                <button
                  key={pinPair.id}
                  type="button"
                  draggable
                  onDragStart={() => setDraggingPinId(pinPair.id)}
                  onDragEnd={() => setDraggingPinId(null)}
                  onClick={() => setSelectedPinId((prev) => (prev === pinPair.id ? null : pinPair.id))}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                    isSelected
                      ? 'border-[#0E7490] bg-cyan-50 ring-2 ring-[#0E7490]/25'
                      : isWired
                        ? `${WIRE_BADGE_STYLES[pinPair.wireColor]} font-semibold`
                        : 'border-slate-200 bg-white text-slate-800 hover:border-cyan-300 hover:bg-cyan-50/40'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`h-3 w-3 rounded-full shrink-0 ${WIRE_DOT_STYLES[pinPair.wireColor]}`} />
                    <div>
                      <div className="font-mono-tabular text-xs font-bold text-slate-900">{pinPair.pinLabel}</div>
                      <div className="text-[11px] text-slate-500">{pinPair.pinRoleHint}</div>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-600 shrink-0">
                    {isSelected ? 'Selected' : isWired ? 'Wired' : 'Select'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Column: Circuit Components */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700">2. Circuit Components &amp; Roles</div>
            {shuffledComponents.map((compPair) => {
              const wiredPinId = connections[compPair.id];
              const wiredPin = wiredPinId ? task.pairs.find((p) => p.id === wiredPinId) : undefined;
              const wireCorrect = checked && wiredPinId === compPair.id;
              const wireWrong = checked && wiredPinId !== undefined && wiredPinId !== compPair.id;

              return (
                <div
                  key={compPair.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (draggingPinId) {
                      wirePinToComponent(draggingPinId, compPair.id);
                      setDraggingPinId(null);
                    }
                  }}
                  className={`rounded-lg border bg-white p-3 transition-colors ${
                    wireCorrect
                      ? 'border-emerald-300 bg-emerald-50/60'
                      : wireWrong
                        ? 'border-red-300 bg-red-50/60'
                        : selectedPinId
                          ? 'border-cyan-300 hover:bg-cyan-50/40'
                          : 'border-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedPinId) {
                        wirePinToComponent(selectedPinId, compPair.id);
                      }
                    }}
                    className="w-full text-left"
                  >
                    <div className="text-xs font-semibold text-slate-900">{compPair.componentLabel}</div>
                    {!wiredPin && (
                      <div className="mt-1 text-[11px] text-slate-500">
                        {selectedPinId ? 'Tap here to connect selected pin' : 'Drop or connect a pin here'}
                      </div>
                    )}
                  </button>

                  {wiredPin && (
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono-tabular text-[11px] font-semibold ${
                          WIRE_BADGE_STYLES[wiredPin.wireColor]
                        }`}
                      >
                        <Cable className="h-3 w-3 shrink-0" />
                        <span>{wiredPin.pinLabel}</span>
                      </span>

                      <div className="flex items-center gap-2">
                        {checked && (
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                              wireCorrect ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {wireCorrect ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>Safe match</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="h-3.5 w-3.5" />
                                <span>Wrong pin</span>
                              </>
                            )}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => disconnectComponent(compPair.id)}
                          aria-label={`Unplug ${wiredPin.pinLabel}`}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                        >
                          <Unplug className="h-3 w-3" />
                          <span>Unplug</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Check Circuit Action & Feedback */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={wiredCount < task.pairs.length}
          onClick={handleCheckCircuit}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#059669] px-5 py-2 text-xs font-semibold text-white hover:bg-[#047857] disabled:opacity-40"
        >
          <Cpu className="h-3.5 w-3.5" />
          <span>Check Circuit ({wiredCount}/{task.pairs.length} Wired)</span>
        </button>

        {(checked || alreadySolved) && (
          <div
            className={`flex-1 rounded-lg border px-4 py-2.5 text-xs leading-relaxed ${
              allMatched || alreadySolved
                ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                : 'border-amber-200 bg-amber-50 text-amber-950'
            }`}
          >
            {allMatched ? (
              <>
                <strong className="text-emerald-800">Circuit Verified! +2 Stars — </strong>
                {task.explanation}
              </>
            ) : (
              <span>
                <strong>Check wiring:</strong> Unplug any pin marked <em>Wrong pin</em> and reconnect it to the matching
                component.
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
