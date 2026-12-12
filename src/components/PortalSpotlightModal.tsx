import { useEffect, useMemo, useRef, useState } from 'react';
import { Clock, Medal, Search, Star, Trophy, X } from 'lucide-react';
import { getGradeConfig } from '../data/grades';
import { GradeLevel, PortalSpotlightData, PortalSpotlightEntry } from '../types/assessment';

interface PortalSpotlightModalProps {
  isOpen: boolean;
  loading: boolean;
  data: PortalSpotlightData | null;
  currentStudentId?: string;
  onClose: () => void;
}

const AUTO_CLOSE_SECONDS = 60;
const GRADE_OPTIONS: GradeLevel[] = ['grade1', 'grade2', 'grade3', 'grade4', 'grade5', 'grade6'];

function getRankBadgeStyle(rank: number): string {
  if (rank === 1) return 'bg-amber-400 text-amber-950 border-amber-500';
  if (rank === 2) return 'bg-slate-200 text-slate-800 border-slate-300';
  if (rank === 3) return 'bg-orange-200 text-orange-950 border-orange-300';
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
  rank,
  isCurrentStudent,
}: {
  entry: PortalSpotlightEntry;
  rank: number;
  isCurrentStudent: boolean;
}) {
  const classBadgeTone = GRADE_CLASS_BADGE[entry.gradeLevel] ?? 'border-slate-200 bg-slate-100 text-slate-800';

  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
        isCurrentStudent ? 'border-emerald-300 bg-emerald-50/80' : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-mono-tabular text-xs font-bold ${getRankBadgeStyle(rank)}`}
        >
          {rank === 1 ? <Trophy className="h-4 w-4" /> : rank <= 3 ? <Medal className="h-4 w-4" /> : `#${rank}`}
        </div>
        <div className="min-w-0">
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
        </div>
      </div>

      <div className="shrink-0 text-right">
        <div
          className={`inline-flex items-center gap-1 text-sm font-bold font-mono-tabular ${
            entry.starsEarned > 0 ? 'text-amber-700' : 'text-slate-400'
          }`}
        >
          <Star
            className={`h-4 w-4 ${
              entry.starsEarned > 0 ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
            }`}
          />
          <span>{entry.starsEarned.toLocaleString()}</span>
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
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState<'all' | GradeLevel>('all');
  const onCloseRef = useRef(onClose);
  const secondsRef = useRef(AUTO_CLOSE_SECONDS);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const isBrowsingFiltered = Boolean(searchQuery.trim() || gradeFilter !== 'all');

  useEffect(() => {
    if (!isOpen) {
      secondsRef.current = AUTO_CLOSE_SECONDS;
      setSecondsLeft(AUTO_CLOSE_SECONDS);
      setSearchQuery('');
      setGradeFilter('all');
      return undefined;
    }

    secondsRef.current = AUTO_CLOSE_SECONDS;
    setSecondsLeft(AUTO_CLOSE_SECONDS);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || isBrowsingFiltered) return undefined;

    const interval = window.setInterval(() => {
      const next = Math.max(0, secondsRef.current - 1);
      secondsRef.current = next;
      setSecondsLeft(next);
      if (next <= 0) {
        window.clearInterval(interval);
        onCloseRef.current();
      }
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [isOpen, isBrowsingFiltered]);

  const allLeaders = useMemo(() => data?.leaders ?? [], [data]);

  const rankByStudentId = useMemo(() => {
    const map = new Map<string, number>();
    allLeaders.forEach((entry, idx) => {
      map.set(entry.studentId, idx + 1);
    });
    return map;
  }, [allLeaders]);

  const currentStudentEntry = useMemo(() => {
    if (!currentStudentId) return null;
    const entry = allLeaders.find((e) => e.studentId === currentStudentId);
    if (!entry) return null;
    return {
      entry,
      rank: rankByStudentId.get(entry.studentId) ?? 1,
    };
  }, [allLeaders, currentStudentId, rankByStudentId]);

  const filteredLeaders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLeaders.filter((entry) => {
      if (gradeFilter !== 'all' && entry.gradeLevel !== gradeFilter) return false;
      if (q) {
        const nameMatch = entry.firstName.toLowerCase().includes(q);
        const classMatch = entry.classSection.toLowerCase().includes(q);
        if (!nameMatch && !classMatch) return false;
      }
      return true;
    });
  }, [allLeaders, gradeFilter, searchQuery]);

  if (!isOpen) return null;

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
              <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-200">
                Majd International School · All Classes (Grades 1–6)
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 id="portal-spotlight-title" className="text-lg font-bold tracking-tight text-white sm:text-xl">
                  All Students Stars
                </h2>
                {!loading && allLeaders.length > 0 && (
                  <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono-tabular text-xs font-semibold text-sky-100">
                    {allLeaders.length} {allLeaders.length === 1 ? 'Student' : 'Students'}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close student stars popup"
              className="rounded-lg bg-white/10 p-2 text-white transition-colors hover:bg-white/20 shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Filter Bar + Your Rank Summary */}
        {!loading && allLeaders.length > 0 && (
          <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6 space-y-2.5 shrink-0">
            {currentStudentEntry && (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs">
                <span className="font-semibold text-emerald-950">
                  Your Ranking: <strong className="font-mono-tabular">#{currentStudentEntry.rank}</strong> of{' '}
                  <span className="font-mono-tabular">{allLeaders.length}</span>
                </span>
                <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-amber-700">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  <span>{currentStudentEntry.entry.starsEarned.toLocaleString()}</span>
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[160px]">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Find student or class..."
                  aria-label="Filter students in leaderboard"
                  className="min-h-[34px] w-full rounded-lg border border-slate-300 bg-white pr-2.5 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A6D] focus:outline-none"
                />
              </div>

              <select
                aria-label="Filter leaderboard by grade"
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value as 'all' | GradeLevel)}
                className="min-h-[34px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 focus:border-[#1E3A6D] focus:outline-none"
              >
                <option value="all">All Grades</option>
                {GRADE_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {getGradeConfig(g).label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto bg-slate-50/70 p-4 sm:p-5">
          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm font-medium text-slate-600">
              Loading all student stars...
            </div>
          ) : allLeaders.length === 0 ? (
            <div className="rounded-xl border border-sky-200 bg-white p-6 text-center space-y-2">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <Trophy className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Student Stars Board Ready!</h3>
              <p className="mx-auto max-w-md text-xs leading-relaxed text-slate-600">
                Enter your entry code from your teacher slip and complete Practice Games, Worksheets, or Revision
                Notes to earn stars and climb the school leaderboard.
              </p>
            </div>
          ) : filteredLeaders.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-xs font-medium text-slate-500">
              No students match your current search or grade filter.
            </div>
          ) : (
            <div className="space-y-2">
              {filteredLeaders.map((entry) => (
                <LeaderRow
                  key={entry.studentId}
                  entry={entry}
                  rank={rankByStudentId.get(entry.studentId) ?? 1}
                  isCurrentStudent={Boolean(currentStudentId && currentStudentId === entry.studentId)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Auto-Close Timer & Prominent Close Footer */}
        <div className="border-t border-slate-200 bg-white shrink-0">
          <svg
            viewBox="0 0 100 1"
            preserveAspectRatio="none"
            className="block h-1 w-full bg-slate-100"
            aria-hidden="true"
          >
            <rect
              x="0"
              y="0"
              width={isBrowsingFiltered ? 100 : progressPercent}
              height="1"
              fill="#0284C7"
            />
          </svg>
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-6">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
              <Clock className="h-3.5 w-3.5 text-[#0284C7]" />
              {isBrowsingFiltered ? (
                <span>Auto-close paused while filtering</span>
              ) : (
                <span>
                  Closes automatically in{' '}
                  <strong className="font-mono-tabular text-slate-900">{secondsLeft}s</strong>
                </span>
              )}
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
