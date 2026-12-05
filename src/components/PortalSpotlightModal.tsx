import { useEffect, useRef, useState } from 'react';
import { Clock, Flame, Medal, Sparkles, Star, Trophy, X } from 'lucide-react';
import { PortalSpotlightData, PortalSpotlightEntry } from '../types/assessment';

interface PortalSpotlightModalProps {
  isOpen: boolean;
  loading: boolean;
  data: PortalSpotlightData | null;
  currentStudentId?: string;
  onClose: () => void;
}

const AUTO_CLOSE_SECONDS = 60;

function getRankBadgeStyle(index: number): string {
  if (index === 0) return 'bg-amber-400 text-amber-950 border-amber-500';
  if (index === 1) return 'bg-slate-200 text-slate-800 border-slate-300';
  if (index === 2) return 'bg-orange-200 text-orange-950 border-orange-300';
  return 'bg-slate-100 text-slate-700 border-slate-200';
}

const GRADE_CLASS_BADGE: Record<string, string> = {
  grade1: 'border-sky-200 bg-sky-50 text-sky-900',
  grade2: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  grade3: 'border-amber-200 bg-amber-50 text-amber-900',
  grade4: 'border-rose-200 bg-rose-50 text-rose-900',
  grade5: 'border-teal-200 bg-teal-50 text-teal-900',
  grade6: 'border-indigo-200 bg-indigo-50 text-indigo-900',
};

function LeaderRow({
  entry,
  index,
  isCurrentStudent,
}: {
  entry: PortalSpotlightEntry;
  index: number;
  isCurrentStudent: boolean;
}) {
  const classBadgeTone = GRADE_CLASS_BADGE[entry.gradeLevel] ?? 'border-slate-200 bg-slate-100 text-slate-800';

  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
        isCurrentStudent ? 'border-emerald-300 bg-emerald-50/80' : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-mono-tabular text-xs font-bold ${getRankBadgeStyle(index)}`}
        >
          {index === 0 ? <Trophy className="h-4 w-4" /> : index < 3 ? <Medal className="h-4 w-4" /> : `#${index + 1}`}
        </div>
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-sm font-bold text-slate-900">{entry.firstName}</span>
            <span
              className={`rounded-md border px-2 py-0.5 text-[11px] font-bold whitespace-nowrap shrink-0 ${classBadgeTone}`}
            >
              {entry.classSection}
            </span>
            {isCurrentStudent && (
              <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white whitespace-nowrap shrink-0">
                You
              </span>
            )}
          </div>
          <div className="text-[11px] font-medium text-slate-500">
            <span className="font-mono-tabular">{entry.portalVisits}</span>{' '}
            {entry.portalVisits === 1 ? 'portal visit' : 'portal visits'}
          </div>
        </div>
      </div>

      <div className="shrink-0 text-right">
        <div className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 font-mono-tabular">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
          <span>{entry.starsEarned}</span>
        </div>
        <div className="text-[11px] font-semibold text-sky-800 font-mono-tabular">
          {entry.totalActivities} {entry.totalActivities === 1 ? 'activity' : 'activities'}
        </div>
      </div>
    </div>
  );
}

export function PortalSpotlightModal({
  isOpen,
  loading,
  data,
  currentStudentId,
  onClose,
}: PortalSpotlightModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(AUTO_CLOSE_SECONDS);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;
    setSecondsLeft(AUTO_CLOSE_SECONDS);

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const timeout = window.setTimeout(() => {
      onCloseRef.current();
    }, AUTO_CLOSE_SECONDS * 1000);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const leaders = (data?.leaders ?? []).slice(0, 3);
  const progressPercent = Math.max(0, Math.min(100, Math.round((secondsLeft / AUTO_CLOSE_SECONDS) * 100)));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="portal-spotlight-title"
      onClick={onClose}
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-3 sm:p-5 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Solid Navy Header */}
        <div className="bg-[#1E3A6D] text-white shrink-0">
          <div className="grid h-1.5 grid-cols-6">
            <div className="bg-[#0284C7]" />
            <div className="bg-[#059669]" />
            <div className="bg-[#D97706]" />
            <div className="bg-[#E11D48]" />
            <div className="bg-[#0D9488]" />
            <div className="bg-[#4F46E5]" />
          </div>

          <div className="flex items-start justify-between gap-4 px-5 py-4 sm:px-6">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-200">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>Majd International School · All Classes (Grades 1–6)</span>
              </div>
              <h2 id="portal-spotlight-title" className="text-lg font-bold tracking-tight text-white sm:text-xl">
                Top 3 Overall Students
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close top learners popup"
              className="rounded-lg bg-white/10 p-2 text-white transition-colors hover:bg-white/20 shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto bg-slate-50/70 p-4 sm:p-6">
          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm font-medium text-slate-600">
              Loading most active learners...
            </div>
          ) : leaders.length === 0 ? (
            <div className="rounded-xl border border-sky-200 bg-white p-6 text-center space-y-2">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <Trophy className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Top 3 Overall Spotlight Ready!</h3>
              <p className="mx-auto max-w-md text-xs leading-relaxed text-slate-600">
                Enter your entry code from your teacher slip and complete Practice Games, Worksheets, or Revision
                Notes to rank among the Top 3 overall learners across the school.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#1E3A6D]">
                  <Flame className="h-4 w-4 text-amber-500" />
                  <span>Top 3 Overall</span>
                </div>
                <span className="text-[11px] font-medium text-slate-500">Across all grades &amp; classes</span>
              </div>

              <div className="space-y-2.5">
                {leaders.map((entry, idx) => (
                  <LeaderRow
                    key={entry.studentId}
                    entry={entry}
                    index={idx}
                    isCurrentStudent={Boolean(currentStudentId && currentStudentId === entry.studentId)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Auto-Close Timer & Prominent Close Footer */}
        <div className="border-t border-slate-200 bg-white shrink-0">
          <div className="h-1 w-full bg-slate-100">
            <div
              className="h-full bg-[#0284C7] transition-all duration-1000 ease-linear"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-6">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
              <Clock className="h-3.5 w-3.5 text-[#0284C7]" />
              <span>
                Closes automatically in{' '}
                <strong className="font-mono-tabular text-slate-900">{secondsLeft}s</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1E3A6D] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#162C54] whitespace-nowrap shrink-0"
            >
              <X className="h-3.5 w-3.5" />
              <span>Close</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
