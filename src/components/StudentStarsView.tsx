import { useMemo, useState } from 'react';
import { ArrowUpRight, Download, Printer, Search, Star, Trophy } from 'lucide-react';
import { getGradeConfig } from '../data/grades';
import { GradeLevel, StudentRecord } from '../types/assessment';
import { getStudentGradeLevel } from '../utils/analytics';

interface StudentStarsViewProps {
  students: StudentRecord[];
  onUpdateStudentStars?: (studentId: string, starsEarned: number) => Promise<number>;
  onInspectStudent?: (studentId: string, gradeLevel: GradeLevel) => void;
}

type GradeFilter = 'all' | GradeLevel;
type StarSortOption = 'stars_desc' | 'stars_asc' | 'name_asc' | 'grade_asc';

const GRADE_ORDER: Record<GradeLevel, number> = {
  grade1: 1,
  grade2: 2,
  grade3: 3,
  grade4: 4,
  grade5: 5,
  grade6: 6,
};

function getStars(student: StudentRecord): number {
  return Math.max(0, Math.round(student.portalStats?.starsEarned ?? 0));
}

function getRankBadgeClass(rank: number): string {
  if (rank === 1) return 'border-amber-300 bg-amber-100 text-amber-900';
  if (rank === 2) return 'border-slate-300 bg-slate-100 text-slate-800';
  if (rank === 3) return 'border-orange-300 bg-orange-100 text-orange-900';
  return 'border-sky-200 bg-sky-50 text-[#1E3A6D]';
}

export function StudentStarsView({
  students,
  onUpdateStudentStars,
  onInspectStudent,
}: StudentStarsViewProps) {
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>('all');
  const [sectionFilter, setSectionFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<StarSortOption>('stars_desc');
  const [onlyWithStars, setOnlyWithStars] = useState(false);

  const [editingStarsId, setEditingStarsId] = useState<string | null>(null);
  const [starsDraft, setStarsDraft] = useState('');
  const [savingStarsId, setSavingStarsId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState('');

  // Compute global Top 5 ranks matching the school leaderboard ordering
  const overallTopRankById = useMemo(() => {
    const ranked = students
      .filter((s) => getStars(s) > 0)
      .sort((a, b) => {
        const starDiff = getStars(b) - getStars(a);
        if (starDiff !== 0) return starDiff;
        const aTime = a.portalStats?.lastActivityAt ?? '';
        const bTime = b.portalStats?.lastActivityAt ?? '';
        const timeCmp = bTime.localeCompare(aTime);
        if (timeCmp !== 0) return timeCmp;
        return a.name.localeCompare(b.name);
      })
      .slice(0, 5);

    const map = new Map<string, number>();
    ranked.forEach((student, index) => {
      map.set(student.id, index + 1);
    });
    return map;
  }, [students]);

  const availableSections = useMemo(() => {
    const scoped =
      gradeFilter === 'all'
        ? students
        : students.filter((s) => getStudentGradeLevel(s) === gradeFilter);
    return Array.from(new Set(scoped.map((s) => s.classSection))).sort();
  }, [students, gradeFilter]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = students.filter((student) => {
      const stuGrade = getStudentGradeLevel(student);
      if (gradeFilter !== 'all' && stuGrade !== gradeFilter) return false;
      if (sectionFilter !== 'all' && student.classSection !== sectionFilter) return false;
      if (onlyWithStars && getStars(student) <= 0) return false;

      if (q) {
        const nameMatch = student.name.toLowerCase().includes(q);
        const codeMatch = (student.studentCode ?? '').toLowerCase().includes(q);
        const sectionMatch = student.classSection.toLowerCase().includes(q);
        if (!nameMatch && !codeMatch && !sectionMatch) return false;
      }

      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'stars_desc') {
        const diff = getStars(b) - getStars(a);
        if (diff !== 0) return diff;
        const aTime = a.portalStats?.lastActivityAt ?? '';
        const bTime = b.portalStats?.lastActivityAt ?? '';
        const timeCmp = bTime.localeCompare(aTime);
        if (timeCmp !== 0) return timeCmp;
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'stars_asc') {
        const diff = getStars(a) - getStars(b);
        if (diff !== 0) return diff;
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'grade_asc') {
        const gradeDiff = GRADE_ORDER[getStudentGradeLevel(a)] - GRADE_ORDER[getStudentGradeLevel(b)];
        if (gradeDiff !== 0) return gradeDiff;
        const secDiff = a.classSection.localeCompare(b.classSection);
        if (secDiff !== 0) return secDiff;
        const starDiff = getStars(b) - getStars(a);
        if (starDiff !== 0) return starDiff;
        return a.name.localeCompare(b.name);
      }
      return a.name.localeCompare(b.name);
    });

    return list;
  }, [students, gradeFilter, sectionFilter, searchQuery, sortBy, onlyWithStars]);

  const summary = useMemo(() => {
    const totalStudents = filteredStudents.length;
    const totalStars = filteredStudents.reduce((acc, stu) => acc + getStars(stu), 0);
    const studentsWithStars = filteredStudents.filter((stu) => getStars(stu) > 0).length;
    const avgStars = totalStudents > 0 ? Math.round((totalStars / totalStudents) * 10) / 10 : 0;

    let topStudent: StudentRecord | null = null;
    for (const stu of filteredStudents) {
      if (!topStudent || getStars(stu) > getStars(topStudent)) {
        topStudent = stu;
      }
    }

    return {
      totalStudents,
      totalStars,
      studentsWithStars,
      avgStars,
      topStudent: topStudent && getStars(topStudent) > 0 ? topStudent : null,
    };
  }, [filteredStudents]);

  const handleChangeGradeFilter = (next: GradeFilter) => {
    setGradeFilter(next);
    setSectionFilter('all');
  };

  const handleExportCsv = () => {
    const headers = [
      'Rank',
      'Overall Top 5',
      'Student Name',
      'Grade',
      'Class Section',
      'Entry Code',
      'Stars Earned',
      'Games Completed',
      'Worksheets Completed',
      'Notes Viewed',
      'Flashcards Reviewed',
      'Portal Visits',
      'Last Activity',
    ];

    const rows = filteredStudents.map((student, idx) => {
      const stuGrade = getStudentGradeLevel(student);
      const gradeLabel = getGradeConfig(stuGrade).label;
      const stats = student.portalStats;
      const topRank = overallTopRankById.get(student.id);
      return [
        idx + 1,
        topRank ? `#${topRank}` : '',
        `"${student.name.replace(/"/g, '""')}"`,
        `"${gradeLabel}"`,
        `"${student.classSection}"`,
        `"${student.studentCode ?? ''}"`,
        getStars(student),
        stats?.gamesCompleted ?? 0,
        stats?.worksheetsCompleted ?? 0,
        stats?.notesViewed ?? 0,
        stats?.flashcardsReviewed ?? 0,
        stats?.portalVisits ?? 0,
        `"${(stats?.lastActivityLabel ?? '').replace(/"/g, '""')}"`,
      ].join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `majd_all_students_stars_${gradeFilter}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const reportDateLabel = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const scopeLabel =
    sectionFilter !== 'all'
      ? sectionFilter
      : gradeFilter === 'all'
      ? 'All Grades (Grades 1–6)'
      : getGradeConfig(gradeFilter).label;

  return (
    <section className="space-y-6 print:space-y-4">
      {/* Formal Printable Header */}
      <header className="print-only border-b-2 border-[#1E3A6D] pb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src="/assets/aistudio/Screenshot_2026-10-31_110225_7db56bb8.png"
              alt="Majd International School"
              className="h-11 w-auto shrink-0 object-contain"
            />
            <div className="min-w-0">
              <div className="text-xs font-bold uppercase tracking-wider text-[#1E3A6D]">
                Majd International School
              </div>
              <h1 className="text-xl font-bold text-slate-900">All Students Portal Stars Report</h1>
            </div>
          </div>
          <div className="shrink-0 whitespace-nowrap text-right text-xs text-slate-600">
            <div>
              Report Date: <strong className="text-slate-900">{reportDateLabel}</strong>
            </div>
            <div>
              Scope: <strong className="text-slate-900">{scopeLabel}</strong>
            </div>
          </div>
        </div>
      </header>

      {/* Screen Header */}
      <div className="no-print flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-slate-500">
            Majd International School · Grades 1–6 Leaderboard &amp; Star Tracker
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            All Students Stars
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Review and update star totals across every grade and class. All student star totals sync directly to the
            front-page Student Stars popup.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredStudents.length === 0}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Stars CSV</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            disabled={filteredStudents.length === 0}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#1E3A6D] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162C54] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Stars List</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 print:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Students in View</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-tabular text-3xl font-bold text-slate-900">{summary.totalStudents}</span>
            <span className="font-mono-tabular text-xs text-slate-500">
              {summary.studentsWithStars} with stars
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Total Stars Earned</div>
          <div className="mt-2 flex items-center gap-2">
            <Star className="h-5 w-5 fill-amber-400 text-amber-500 shrink-0" />
            <span className="font-mono-tabular text-3xl font-bold text-slate-900">
              {summary.totalStars.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Average Stars / Student</div>
          <div className="mt-2 font-mono-tabular text-3xl font-bold text-slate-900">{summary.avgStars}</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Highest Score in View</div>
          <div className="mt-2">
            {summary.topStudent ? (
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-base font-bold text-slate-900">{summary.topStudent.name}</div>
                  <div className="text-xs text-slate-500">{summary.topStudent.classSection}</div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono-tabular text-sm font-bold text-amber-800 shrink-0">
                  <Trophy className="h-3.5 w-3.5 text-amber-600" />
                  {getStars(summary.topStudent)}★
                </span>
              </div>
            ) : (
              <div className="text-base font-bold text-slate-400">No stars yet</div>
            )}
          </div>
        </div>
      </div>

      {/* Filters & Controls */}
      <div className="no-print rounded-xl border border-slate-200 bg-white p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Grade Filter */}
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleChangeGradeFilter('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                gradeFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Grades
            </button>
            {(['grade1', 'grade2', 'grade3', 'grade4', 'grade5', 'grade6'] as GradeLevel[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => handleChangeGradeFilter(g)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  gradeFilter === g ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {getGradeConfig(g).label}
              </button>
            ))}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 select-none">
            <input
              type="checkbox"
              checked={onlyWithStars}
              onChange={(e) => setOnlyWithStars(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#1E3A6D] focus:ring-[#1E3A6D]"
            />
            <span>Show students with stars only (1★+)</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by student name, class, or entry code..."
              className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-white pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A6D] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by class section"
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 focus:border-[#1E3A6D] focus:outline-none"
          >
            <option value="all">
              {gradeFilter === 'all' ? 'All Classes' : `All ${getGradeConfig(gradeFilter).label} Classes`}
            </option>
            {availableSections.map((sec) => (
              <option key={sec} value={sec}>
                {sec}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort students"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as StarSortOption)}
            className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 focus:border-[#1E3A6D] focus:outline-none"
          >
            <option value="stars_desc">Sort: Most Stars First</option>
            <option value="stars_asc">Sort: Fewest Stars First</option>
            <option value="name_asc">Sort: Student Name (A–Z)</option>
            <option value="grade_asc">Sort: Grade &amp; Class</option>
          </select>
        </div>

        {saveError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
            {saveError}
          </div>
        )}
      </div>

      {/* Stars Roster Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Student Stars Roster</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Showing {filteredStudents.length} {filteredStudents.length === 1 ? 'student' : 'students'} · Top 5
              overall badges reflect the school-wide leaderboard
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto print:overflow-visible">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-3">Rank</th>
                <th className="px-3 py-2.5">Student Name</th>
                <th className="px-3 py-2.5">Grade &amp; Class</th>
                <th className="px-3 py-2.5">Entry Code</th>
                <th className="px-3 py-2.5">Portal Activity</th>
                <th className="px-3 py-2.5 text-right">Stars Earned</th>
                {onInspectStudent && <th className="no-print py-2.5 pl-4 text-right">Report</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={onInspectStudent ? 7 : 6} className="py-10 text-center text-sm text-slate-500">
                    No students match the current filter.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, idx) => {
                  const stuGrade = getStudentGradeLevel(student);
                  const gradeLabel = getGradeConfig(stuGrade).label;
                  const stars = getStars(student);
                  const overallRank = overallTopRankById.get(student.id);
                  const stats = student.portalStats;
                  const totalActivities = stats
                    ? stats.gamesCompleted +
                      stats.worksheetsCompleted +
                      stats.notesViewed +
                      stats.flashcardsReviewed
                    : 0;

                  const isEditing = editingStarsId === student.id;
                  const isSaving = savingStarsId === student.id;

                  return (
                    <tr
                      key={student.id}
                      className={`print-break-inside-avoid ${
                        overallRank ? 'bg-amber-50/30 hover:bg-amber-50/60' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-3 pr-3 whitespace-nowrap">
                        {overallRank ? (
                          <span
                            title={`Overall School Rank #${overallRank}`}
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono-tabular text-xs font-bold ${getRankBadgeClass(
                              overallRank,
                            )}`}
                          >
                            {overallRank === 1 && <Trophy className="h-3 w-3" />}
                            <span>#{overallRank}</span>
                          </span>
                        ) : (
                          <span className="font-mono-tabular text-xs font-medium text-slate-400">#{idx + 1}</span>
                        )}
                      </td>

                      <td className="px-3 py-3 font-semibold text-slate-900">
                        <div className="flex items-center gap-2">
                          <span>{student.name}</span>
                          {overallRank && (
                            <span className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800">
                              Top 5
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-3 py-3 text-xs text-slate-600 whitespace-nowrap">
                        <span className="font-medium text-slate-800">{gradeLabel}</span> · {student.classSection}
                      </td>

                      <td className="px-3 py-3 font-mono-tabular text-xs font-bold tracking-wider text-[#1E3A6D] whitespace-nowrap">
                        {student.studentCode ?? '—'}
                      </td>

                      <td className="px-3 py-3 text-xs text-slate-600">
                        {stats && (totalActivities > 0 || stats.portalVisits > 0) ? (
                          <div>
                            <div className="font-mono-tabular text-slate-700">
                              {stats.gamesCompleted}g · {stats.worksheetsCompleted}w · {stats.notesViewed}n ·{' '}
                              {stats.flashcardsReviewed}f ({stats.portalVisits} visits)
                            </div>
                            {stats.lastActivityLabel && (
                              <div className="max-w-[220px] truncate text-[11px] text-slate-500">
                                {stats.lastActivityLabel}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">No portal activity yet</span>
                        )}
                      </td>

                      <td className="px-3 py-3 text-right whitespace-nowrap">
                        {isEditing && onUpdateStudentStars ? (
                          <div className="no-print inline-flex items-center justify-end gap-1.5">
                            <input
                              type="number"
                              min={0}
                              max={100000}
                              value={starsDraft}
                              onChange={(e) => setStarsDraft(e.target.value)}
                              aria-label={`Stars for ${student.name}`}
                              className="w-20 rounded border border-slate-300 bg-white px-2 py-1 text-right font-mono-tabular text-xs font-bold text-slate-900 focus:border-[#1E3A6D] focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={isSaving}
                              onClick={async () => {
                                const parsed = Number.parseInt(starsDraft, 10);
                                if (!Number.isFinite(parsed) || parsed < 0) {
                                  setSaveError('Please enter a valid non-negative star total.');
                                  return;
                                }
                                setSavingStarsId(student.id);
                                setSaveError('');
                                try {
                                  await onUpdateStudentStars(student.id, parsed);
                                  setEditingStarsId(null);
                                } catch (err) {
                                  setSaveError(err instanceof Error ? err.message : 'Unable to save stars.');
                                } finally {
                                  setSavingStarsId(null);
                                }
                              }}
                              className="rounded bg-[#1E3A6D] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#162C54] disabled:opacity-50"
                            >
                              {isSaving ? 'Saving...' : 'Save'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingStarsId(null)}
                              className="rounded px-1.5 py-1 text-[11px] text-slate-500 hover:text-slate-800"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center justify-end gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-mono-tabular text-xs font-bold ${
                                stars > 0
                                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                                  : 'border-slate-200 bg-slate-50 text-slate-500'
                              }`}
                            >
                              <Star
                                className={`h-3.5 w-3.5 ${
                                  stars > 0 ? 'fill-amber-400 text-amber-500' : 'text-slate-400'
                                }`}
                              />
                              <span>{stars.toLocaleString()}</span>
                            </span>
                            {onUpdateStudentStars && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingStarsId(student.id);
                                  setStarsDraft(String(stars));
                                  setSaveError('');
                                }}
                                className="no-print text-[11px] font-medium text-amber-700 hover:underline"
                              >
                                Edit ★
                              </button>
                            )}
                          </div>
                        )}
                      </td>

                      {onInspectStudent && (
                        <td className="no-print py-3 pl-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onInspectStudent(student.id, stuGrade)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-[#1E3A6D] transition-colors hover:bg-slate-50"
                          >
                            <span>View Report</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
