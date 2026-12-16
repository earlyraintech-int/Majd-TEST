import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Clock,
  Download,
  Eye,
  FileText,
  Gamepad2,
  Layers,
  Printer,
  Search,
  Star,
  Users,
} from 'lucide-react';
import { getGradeConfig } from '../data/grades';
import {
  GradeLevel,
  StudentRecord,
  SupervisorActivityLogItem,
  SupervisorActivityType,
  SupervisorCodeRecord,
} from '../types/assessment';
import { getStudentGradeLevel } from '../utils/analytics';

interface StudentUsageAnalyticsViewProps {
  students: StudentRecord[];
  onInspectStudent?: (studentId: string, gradeLevel: GradeLevel) => void;
  supervisorMode?: boolean;
  supervisorCodeRecord?: SupervisorCodeRecord | null;
  supervisorActivityLogs?: SupervisorActivityLogItem[];
}

type GradeFilter = 'all' | GradeLevel;
type UsageStatusFilter = 'all' | 'active' | 'inactive' | 'high';
type UsageSortOption =
  | 'activities_desc'
  | 'visits_desc'
  | 'stars_desc'
  | 'recent_desc'
  | 'activities_asc'
  | 'grade_asc'
  | 'name_asc';

type EngagementTier = 'high' | 'active' | 'inactive';

const GRADE_ORDER: Record<GradeLevel, number> = {
  grade1: 1,
  grade2: 2,
  grade3: 3,
  grade4: 4,
  grade5: 5,
  grade6: 6,
};

const ALL_GRADES: GradeLevel[] = ['grade1', 'grade2', 'grade3', 'grade4', 'grade5', 'grade6'];

interface StudentUsageRow {
  student: StudentRecord;
  gradeLevel: GradeLevel;
  gradeLabel: string;
  visits: number;
  games: number;
  worksheets: number;
  notes: number;
  flashcards: number;
  totalActivities: number;
  stars: number;
  lastActivityAt: string;
  lastActivityLabel: string;
  tier: EngagementTier;
}

function readNum(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
}

function buildUsageRow(student: StudentRecord): StudentUsageRow {
  const gradeLevel = getStudentGradeLevel(student);
  const gradeLabel = getGradeConfig(gradeLevel).label;
  const stats = student.portalStats;

  const visits = readNum(stats?.portalVisits);
  const games = readNum(stats?.gamesCompleted);
  const worksheets = readNum(stats?.worksheetsCompleted);
  const notes = readNum(stats?.notesViewed);
  const flashcards = readNum(stats?.flashcardsReviewed);
  const totalActivities = games + worksheets + notes + flashcards;
  const stars = readNum(stats?.starsEarned);
  const lastActivityAt = stats?.lastActivityAt ?? '';
  const lastActivityLabel = stats?.lastActivityLabel ?? '';

  const tier: EngagementTier =
    totalActivities >= 5 || visits >= 3
      ? 'high'
      : totalActivities > 0 || visits > 0 || stars > 0
      ? 'active'
      : 'inactive';

  return {
    student,
    gradeLevel,
    gradeLabel,
    visits,
    games,
    worksheets,
    notes,
    flashcards,
    totalActivities,
    stars,
    lastActivityAt,
    lastActivityLabel,
    tier,
  };
}

function formatShortDate(iso?: string): string {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
}

function StatusBadge({ tier }: { tier: EngagementTier }) {
  if (tier === 'high') {
    return (
      <span className="inline-flex items-center rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-800 whitespace-nowrap">
        Highly Active
      </span>
    );
  }
  if (tier === 'active') {
    return (
      <span className="inline-flex items-center rounded border border-sky-200 bg-sky-50 px-1.5 py-0.5 text-[11px] font-semibold text-sky-800 whitespace-nowrap">
        Active
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-500 whitespace-nowrap">
      Not Started
    </span>
  );
}

const SUPERVISOR_ACTIVITY_LABELS: Record<SupervisorActivityType, string> = {
  visit: 'Sign-In',
  usage: 'Usage Analytics',
  class: 'Class Overview',
  analytics: 'Weakness Analytics',
  revision: 'Revision Guide',
  refresh: 'Refresh',
};

function formatDateTime(iso?: string): string {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function StudentUsageAnalyticsView({
  students,
  onInspectStudent,
  supervisorMode = false,
  supervisorCodeRecord = null,
  supervisorActivityLogs = [],
}: StudentUsageAnalyticsViewProps) {
  const showStudentLinks = Boolean(onInspectStudent) && !supervisorMode;
  const showCodeColumn = !supervisorMode;

  const [gradeFilter, setGradeFilter] = useState<GradeFilter>('all');
  const [sectionFilter, setSectionFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<UsageStatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<UsageSortOption>('activities_desc');

  const availableSections = useMemo(() => {
    const scoped =
      gradeFilter === 'all'
        ? students
        : students.filter((s) => getStudentGradeLevel(s) === gradeFilter);
    return Array.from(new Set(scoped.map((s) => s.classSection))).sort();
  }, [students, gradeFilter]);

  const allRows = useMemo(() => students.map(buildUsageRow), [students]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = allRows.filter((row) => {
      if (gradeFilter !== 'all' && row.gradeLevel !== gradeFilter) return false;
      if (sectionFilter !== 'all' && row.student.classSection !== sectionFilter) return false;

      if (statusFilter === 'active' && row.tier === 'inactive') return false;
      if (statusFilter === 'inactive' && row.tier !== 'inactive') return false;
      if (statusFilter === 'high' && row.tier !== 'high') return false;

      if (q) {
        const nameMatch = row.student.name.toLowerCase().includes(q);
        const codeMatch = showCodeColumn && (row.student.studentCode ?? '').toLowerCase().includes(q);
        const sectionMatch = row.student.classSection.toLowerCase().includes(q);
        if (!nameMatch && !codeMatch && !sectionMatch) return false;
      }

      return true;
    });

    matched.sort((a, b) => {
      if (sortBy === 'activities_desc') {
        if (b.totalActivities !== a.totalActivities) return b.totalActivities - a.totalActivities;
        if (b.visits !== a.visits) return b.visits - a.visits;
        if (b.stars !== a.stars) return b.stars - a.stars;
        return a.student.name.localeCompare(b.student.name);
      }
      if (sortBy === 'visits_desc') {
        if (b.visits !== a.visits) return b.visits - a.visits;
        if (b.totalActivities !== a.totalActivities) return b.totalActivities - a.totalActivities;
        return a.student.name.localeCompare(b.student.name);
      }
      if (sortBy === 'stars_desc') {
        if (b.stars !== a.stars) return b.stars - a.stars;
        if (b.totalActivities !== a.totalActivities) return b.totalActivities - a.totalActivities;
        return a.student.name.localeCompare(b.student.name);
      }
      if (sortBy === 'recent_desc') {
        const timeCmp = b.lastActivityAt.localeCompare(a.lastActivityAt);
        if (timeCmp !== 0) return timeCmp;
        return b.totalActivities - a.totalActivities;
      }
      if (sortBy === 'activities_asc') {
        if (a.totalActivities !== b.totalActivities) return a.totalActivities - b.totalActivities;
        if (a.visits !== b.visits) return a.visits - b.visits;
        return a.student.name.localeCompare(b.student.name);
      }
      if (sortBy === 'grade_asc') {
        const gDiff = GRADE_ORDER[a.gradeLevel] - GRADE_ORDER[b.gradeLevel];
        if (gDiff !== 0) return gDiff;
        const secDiff = a.student.classSection.localeCompare(b.student.classSection);
        if (secDiff !== 0) return secDiff;
        if (b.totalActivities !== a.totalActivities) return b.totalActivities - a.totalActivities;
        return a.student.name.localeCompare(b.student.name);
      }
      return a.student.name.localeCompare(b.student.name);
    });

    return matched;
  }, [allRows, gradeFilter, sectionFilter, statusFilter, searchQuery, sortBy]);

  const summary = useMemo(() => {
    const totalStudents = filteredRows.length;
    let activeStudents = 0;
    let highlyActiveStudents = 0;
    let notStartedStudents = 0;
    let totalVisits = 0;
    let totalGames = 0;
    let totalWorksheets = 0;
    let totalNotes = 0;
    let totalFlashcards = 0;
    let totalActivities = 0;
    let totalStars = 0;

    for (const r of filteredRows) {
      if (r.tier !== 'inactive') activeStudents += 1;
      if (r.tier === 'high') highlyActiveStudents += 1;
      if (r.tier === 'inactive') notStartedStudents += 1;
      totalVisits += r.visits;
      totalGames += r.games;
      totalWorksheets += r.worksheets;
      totalNotes += r.notes;
      totalFlashcards += r.flashcards;
      totalActivities += r.totalActivities;
      totalStars += r.stars;
    }

    const adoptionPct = totalStudents > 0 ? Math.round((activeStudents / totalStudents) * 100) : 0;
    const avgActivitiesPerActive =
      activeStudents > 0 ? Math.round((totalActivities / activeStudents) * 10) / 10 : 0;
    const avgVisitsPerActive =
      activeStudents > 0 ? Math.round((totalVisits / activeStudents) * 10) / 10 : 0;

    return {
      totalStudents,
      activeStudents,
      highlyActiveStudents,
      notStartedStudents,
      adoptionPct,
      totalVisits,
      totalGames,
      totalWorksheets,
      totalNotes,
      totalFlashcards,
      totalActivities,
      totalStars,
      avgActivitiesPerActive,
      avgVisitsPerActive,
    };
  }, [filteredRows]);

  // Breakdown by Grade (when viewing All Grades) or by Class Section (when filtering one grade)
  const groupBreakdown = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        label: string;
        order: number;
        totalStudents: number;
        activeStudents: number;
        visits: number;
        activities: number;
        stars: number;
      }
    >();

    for (const r of filteredRows) {
      const key = gradeFilter === 'all' ? r.gradeLevel : r.student.classSection;
      const label = gradeFilter === 'all' ? r.gradeLabel : r.student.classSection;
      const order = gradeFilter === 'all' ? GRADE_ORDER[r.gradeLevel] : 0;

      const existing = map.get(key) ?? {
        key,
        label,
        order,
        totalStudents: 0,
        activeStudents: 0,
        visits: 0,
        activities: 0,
        stars: 0,
      };
      existing.totalStudents += 1;
      if (r.tier !== 'inactive') existing.activeStudents += 1;
      existing.visits += r.visits;
      existing.activities += r.totalActivities;
      existing.stars += r.stars;
      map.set(key, existing);
    }

    return Array.from(map.values()).sort((a, b) => {
      if (a.order !== b.order) return a.order - b.order;
      return a.label.localeCompare(b.label);
    });
  }, [filteredRows, gradeFilter]);

  const activityBreakdown = useMemo(() => {
    const maxCount = Math.max(
      1,
      summary.totalGames,
      summary.totalWorksheets,
      summary.totalNotes,
      summary.totalFlashcards,
    );
    return [
      {
        id: 'games',
        label: 'Practice Games',
        count: summary.totalGames,
        pctOfActivities:
          summary.totalActivities > 0 ? Math.round((summary.totalGames / summary.totalActivities) * 100) : 0,
        barWidth: Math.round((summary.totalGames / maxCount) * 100),
        barFill: '#059669',
        icon: Gamepad2,
      },
      {
        id: 'worksheets',
        label: 'Worksheets Completed',
        count: summary.totalWorksheets,
        pctOfActivities:
          summary.totalActivities > 0 ? Math.round((summary.totalWorksheets / summary.totalActivities) * 100) : 0,
        barWidth: Math.round((summary.totalWorksheets / maxCount) * 100),
        barFill: '#0284C7',
        icon: FileText,
      },
      {
        id: 'notes',
        label: 'Revision Notes Viewed',
        count: summary.totalNotes,
        pctOfActivities:
          summary.totalActivities > 0 ? Math.round((summary.totalNotes / summary.totalActivities) * 100) : 0,
        barWidth: Math.round((summary.totalNotes / maxCount) * 100),
        barFill: '#4F46E5',
        icon: BookOpen,
      },
      {
        id: 'flashcards',
        label: 'Flashcard Decks Reviewed',
        count: summary.totalFlashcards,
        pctOfActivities:
          summary.totalActivities > 0 ? Math.round((summary.totalFlashcards / summary.totalActivities) * 100) : 0,
        barWidth: Math.round((summary.totalFlashcards / maxCount) * 100),
        barFill: '#D97706',
        icon: Layers,
      },
    ];
  }, [summary]);

  const handleChangeGradeFilter = (next: GradeFilter) => {
    setGradeFilter(next);
    setSectionFilter('all');
  };

  const handleExportCsv = () => {
    const headers = [
      'Student Name',
      'Grade',
      'Class Section',
      ...(showCodeColumn ? ['Entry Code'] : []),
      'Engagement Status',
      'Portal Visits',
      'Games Completed',
      'Worksheets Completed',
      'Notes Viewed',
      'Flashcards Reviewed',
      'Total Activities',
      'Stars Earned',
      'Last Active Date',
      'Last Activity Summary',
    ];

    const rows = filteredRows.map((row) => {
      const statusText =
        row.tier === 'high' ? 'Highly Active' : row.tier === 'active' ? 'Active' : 'Not Started';
      return [
        `"${row.student.name.replace(/"/g, '""')}"`,
        `"${row.gradeLabel}"`,
        `"${row.student.classSection}"`,
        ...(showCodeColumn ? [`"${row.student.studentCode ?? ''}"`] : []),
        `"${statusText}"`,
        row.visits,
        row.games,
        row.worksheets,
        row.notes,
        row.flashcards,
        row.totalActivities,
        row.stars,
        `"${formatShortDate(row.lastActivityAt)}"`,
        `"${row.lastActivityLabel.replace(/"/g, '""')}"`,
      ].join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `majd_student_usage_analytics_${gradeFilter}.csv`;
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

  const statusFilterLabel =
    statusFilter === 'all'
      ? 'All Students'
      : statusFilter === 'high'
      ? 'Highly Active'
      : statusFilter === 'active'
      ? 'Active Learners'
      : 'Not Started';

  return (
    <section className="space-y-6 print:space-y-4">
      {/* Formal Printable Header (Shown Only When Printing) */}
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
              <h1 className="text-xl font-bold text-slate-900">
                Student Portal Usage Analytics Report
              </h1>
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

        <div className="mt-3 grid grid-cols-4 gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs">
          <div>
            <span className="text-slate-500">Filter: </span>
            <strong className="text-slate-900">{statusFilterLabel}</strong>
          </div>
          <div>
            <span className="text-slate-500">Active Learners: </span>
            <strong className="text-slate-900">
              {summary.activeStudents}/{summary.totalStudents} ({summary.adoptionPct}%)
            </strong>
          </div>
          <div>
            <span className="text-slate-500">Total Visits: </span>
            <strong className="text-slate-900">{summary.totalVisits.toLocaleString()}</strong>
          </div>
          <div>
            <span className="text-slate-500">Total Activities: </span>
            <strong className="text-slate-900">{summary.totalActivities.toLocaleString()}</strong>
          </div>
        </div>
      </header>

      {/* Screen Header */}
      <div className="no-print flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-slate-500">
            Majd International School · Home Revision Engagement &amp; Activity Analytics
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Student Usage Analytics
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Track portal visits, practice games, worksheets, revision notes, and flashcard usage across every grade and
            class. Print a formatted report or export CSV for administration records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredRows.length === 0}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Usage CSV</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            disabled={filteredRows.length === 0}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#1E3A6D] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162C54] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Usage Report</span>
          </button>
        </div>
      </div>

      {/* Filters & Controls */}
      <div className="no-print rounded-xl border border-slate-200 bg-white p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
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
            {ALL_GRADES.map((g) => (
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

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'high', label: 'Highly Active' },
                { id: 'active', label: 'Active (1+)' },
                { id: 'inactive', label: 'Not Started' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === opt.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={showCodeColumn ? 'Search by student name, class, or entry code...' : 'Search by student name or class...'}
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
            aria-label="Sort usage analytics"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as UsageSortOption)}
            className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 focus:border-[#1E3A6D] focus:outline-none"
          >
            <option value="activities_desc">Sort: Most Activities First</option>
            <option value="visits_desc">Sort: Most Portal Visits</option>
            <option value="stars_desc">Sort: Most Stars Earned</option>
            <option value="recent_desc">Sort: Recently Active</option>
            <option value="activities_asc">Sort: Least Active First</option>
            <option value="grade_asc">Sort: Grade &amp; Class</option>
            <option value="name_asc">Sort: Student Name (A–Z)</option>
          </select>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="print-break-inside-avoid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 print:grid-cols-4 print:gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 print:p-3.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Portal Adoption</span>
            <Users className="h-4 w-4 text-[#1E3A6D]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-tabular text-3xl font-bold text-slate-900 print:text-2xl">
              {summary.adoptionPct}%
            </span>
            <span className="font-mono-tabular text-xs text-slate-500">
              {summary.activeStudents}/{summary.totalStudents} active
            </span>
          </div>
          <div className="mt-1.5 text-[11px] text-slate-500">
            {summary.highlyActiveStudents} highly active · {summary.notStartedStudents} not started
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 print:p-3.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Portal Visits</span>
            <Activity className="h-4 w-4 text-[#0284C7]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-tabular text-3xl font-bold text-slate-900 print:text-2xl">
              {summary.totalVisits.toLocaleString()}
            </span>
            <span className="font-mono-tabular text-xs text-slate-500">
              {summary.avgVisitsPerActive} avg / active
            </span>
          </div>
          <div className="mt-1.5 text-[11px] text-slate-500">
            Entry-code sessions recorded
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 print:p-3.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Completed Activities</span>
            <BarChart3 className="h-4 w-4 text-[#059669]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-tabular text-3xl font-bold text-slate-900 print:text-2xl">
              {summary.totalActivities.toLocaleString()}
            </span>
            <span className="font-mono-tabular text-xs text-slate-500">
              {summary.avgActivitiesPerActive} avg / active
            </span>
          </div>
          <div className="mt-1.5 font-mono-tabular text-[11px] text-slate-500">
            {summary.totalGames}g · {summary.totalWorksheets}w · {summary.totalNotes}n · {summary.totalFlashcards}f
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 print:p-3.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Stars Earned</span>
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-tabular text-3xl font-bold text-slate-900 print:text-2xl">
              {summary.totalStars.toLocaleString()}
            </span>
            <span className="font-mono-tabular text-xs text-slate-500">
              {summary.activeStudents > 0
                ? `${Math.round((summary.totalStars / summary.activeStudents) * 10) / 10} avg / active`
                : '0 avg'}
            </span>
          </div>
          <div className="mt-1.5 text-[11px] text-slate-500">
            Across games &amp; worksheets
          </div>
        </div>
      </div>

      {/* Activity Mix & Grade/Class Engagement Breakdown */}
      <div className="print-break-inside-avoid grid grid-cols-1 gap-6 lg:grid-cols-2 print:grid-cols-2 print:gap-4">
        {/* Activity Breakdown */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 print:p-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Usage by Activity Type</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Share of {summary.totalActivities.toLocaleString()} completed portal activities
            </p>
          </div>

          <div className="mt-4 space-y-3.5">
            {activityBreakdown.map((item) => {
              const Icon = item.icon;
              const barPct = item.count > 0 ? Math.max(4, item.barWidth) : 0;
              return (
                <div key={item.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                      <Icon className="h-3.5 w-3.5 text-slate-500" />
                      <span>{item.label}</span>
                    </span>
                    <span className="font-mono-tabular text-slate-700">
                      <strong className="text-slate-900">{item.count.toLocaleString()}</strong>{' '}
                      <span className="text-slate-500">({item.pctOfActivities}%)</span>
                    </span>
                  </div>
                  <svg viewBox="0 0 100 4" preserveAspectRatio="none" className="h-2.5 w-full rounded-full">
                    <rect x={0} y={0} width={100} height={4} rx={2} fill="#F1F5F9" />
                    {barPct > 0 && (
                      <rect x={0} y={0} width={barPct} height={4} rx={2} fill={item.barFill} />
                    )}
                  </svg>
                </div>
              );
            })}
          </div>
        </div>

        {/* Grade / Section Breakdown */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 print:p-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              {gradeFilter === 'all' ? 'Engagement by Grade Level' : `${getGradeConfig(gradeFilter).label} Engagement by Class`}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Active student participation, visits, and completed activities
            </p>
          </div>

          {groupBreakdown.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No student usage records match the current filter.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {groupBreakdown.map((group) => {
                const pct =
                  group.totalStudents > 0
                    ? Math.round((group.activeStudents / group.totalStudents) * 100)
                    : 0;
                const barPct = pct > 0 ? Math.max(3, pct) : 0;
                return (
                  <div key={group.key} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-900">{group.label}</span>
                      <span className="font-mono-tabular text-slate-600">
                        <strong className="text-slate-900">
                          {group.activeStudents}/{group.totalStudents}
                        </strong>{' '}
                        active ({pct}%) · {group.visits} visits · {group.activities} acts · {group.stars}★
                      </span>
                    </div>
                    <svg viewBox="0 0 100 3" preserveAspectRatio="none" className="h-2 w-full rounded-full">
                      <rect x={0} y={0} width={100} height={3} rx={1.5} fill="#F1F5F9" />
                      {barPct > 0 && (
                        <rect x={0} y={0} width={barPct} height={3} rx={1.5} fill="#1E3A6D" />
                      )}
                    </svg>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Detailed Student Usage Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 print:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 print:pb-2.5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 print:text-base">
              Student Usage Breakdown
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Showing {filteredRows.length} {filteredRows.length === 1 ? 'student' : 'students'} in {scopeLabel}
            </p>
          </div>
          <div className="hidden print:block text-[11px] text-slate-500">
            Status: Highly Active = 5+ activities or 3+ visits · Active = 1+ activity/visit · Not Started = 0
          </div>
        </div>

        <div className="mt-4 overflow-x-auto print:mt-2 print:overflow-visible">
          <table className="w-full border-collapse text-left text-xs sm:text-sm print:text-[11px]">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 print:text-[10px]">
                <th className="py-2 pr-2">#</th>
                <th className="px-2 py-2">Student Name</th>
                <th className="px-2 py-2">Class</th>
                {showCodeColumn && <th className="px-2 py-2">Code</th>}
                <th className="px-2 py-2 text-right">Visits</th>
                <th className="px-2 py-2 text-right">Games</th>
                <th className="px-2 py-2 text-right">Wkshts</th>
                <th className="px-2 py-2 text-right">Notes</th>
                <th className="px-2 py-2 text-right">Cards</th>
                <th className="px-2 py-2 text-right">Total</th>
                <th className="px-2 py-2 text-right">Stars</th>
                <th className="px-2 py-2">Last Active</th>
                <th className="px-2 py-2">Status</th>
                {showStudentLinks && <th className="no-print py-2 pl-2 text-right">Report</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={12 + (showCodeColumn ? 1 : 0) + (showStudentLinks ? 1 : 0)}
                    className="py-10 text-center text-sm text-slate-500"
                  >
                    No student usage records match the current filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row, idx) => (
                  <tr
                    key={row.student.id}
                    className="print-break-inside-avoid hover:bg-slate-50/70"
                  >
                    <td className="py-2.5 pr-2 font-mono-tabular text-xs text-slate-400 print:py-1.5">
                      {idx + 1}
                    </td>
                    <td className="px-2 py-2.5 font-semibold text-slate-900 print:py-1.5">
                      {row.student.name}
                    </td>
                    <td className="px-2 py-2.5 text-xs text-slate-600 whitespace-nowrap print:py-1.5">
                      {row.student.classSection}
                    </td>
                    {showCodeColumn && (
                      <td className="px-2 py-2.5 font-mono-tabular text-xs font-bold tracking-wider text-[#1E3A6D] whitespace-nowrap print:py-1.5">
                        {row.student.studentCode ?? '—'}
                      </td>
                    )}
                    <td className="px-2 py-2.5 text-right font-mono-tabular text-slate-700 print:py-1.5">
                      {row.visits}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono-tabular text-slate-700 print:py-1.5">
                      {row.games}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono-tabular text-slate-700 print:py-1.5">
                      {row.worksheets}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono-tabular text-slate-700 print:py-1.5">
                      {row.notes}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono-tabular text-slate-700 print:py-1.5">
                      {row.flashcards}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono-tabular font-bold text-slate-900 print:py-1.5">
                      {row.totalActivities}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono-tabular font-semibold text-amber-700 whitespace-nowrap print:py-1.5">
                      {row.stars}★
                    </td>
                    <td className="px-2 py-2.5 text-xs text-slate-600 print:py-1.5">
                      <div className="whitespace-nowrap font-medium text-slate-700">
                        {formatShortDate(row.lastActivityAt)}
                      </div>
                      {row.lastActivityLabel && (
                        <div className="max-w-[170px] truncate text-[11px] text-slate-500 print:max-w-[130px]">
                          {row.lastActivityLabel}
                        </div>
                      )}
                    </td>
                    <td className="px-2 py-2.5 print:py-1.5">
                      <StatusBadge tier={row.tier} />
                    </td>
                    {showStudentLinks && onInspectStudent && (
                      <td className="no-print py-2.5 pl-2 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onInspectStudent(row.student.id, row.gradeLevel)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold text-[#1E3A6D] transition-colors hover:bg-slate-50"
                        >
                          <span>View</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
            {filteredRows.length > 0 && (
              <tfoot>
                <tr className="border-t-2 border-slate-300 bg-slate-50 font-semibold text-slate-900 print:text-[11px]">
                  <td colSpan={showCodeColumn ? 4 : 3} className="px-2 py-2.5 text-xs uppercase tracking-wide text-slate-600">
                    Totals ({filteredRows.length} students)
                  </td>
                  <td className="px-2 py-2.5 text-right font-mono-tabular">
                    {summary.totalVisits}
                  </td>
                  <td className="px-2 py-2.5 text-right font-mono-tabular">
                    {summary.totalGames}
                  </td>
                  <td className="px-2 py-2.5 text-right font-mono-tabular">
                    {summary.totalWorksheets}
                  </td>
                  <td className="px-2 py-2.5 text-right font-mono-tabular">
                    {summary.totalNotes}
                  </td>
                  <td className="px-2 py-2.5 text-right font-mono-tabular">
                    {summary.totalFlashcards}
                  </td>
                  <td className="px-2 py-2.5 text-right font-mono-tabular">
                    {summary.totalActivities}
                  </td>
                  <td className="px-2 py-2.5 text-right font-mono-tabular text-amber-800">
                    {summary.totalStars}★
                  </td>
                  <td colSpan={showStudentLinks ? 3 : 2} className="px-2 py-2.5 text-xs font-normal text-slate-500">
                    {summary.activeStudents} active · {summary.adoptionPct}% adoption
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Supervisor Oversight Usage Report (Teacher View Only) */}
      {!supervisorMode && supervisorCodeRecord && (
        <div className="print-break-inside-avoid rounded-xl border border-emerald-200 bg-white p-6 space-y-4 print:p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-[#059669]">
                <Eye className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">Supervisor Portal Usage</h2>
                <p className="text-xs text-slate-500">
                  Access code{' '}
                  <span className="font-mono-tabular font-bold text-[#1E3A6D]">{supervisorCodeRecord.code}</span> ·{' '}
                  {supervisorCodeRecord.active ? 'Active' : 'Paused'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              <span>
                Last visited:{' '}
                <strong className="text-slate-800">
                  {supervisorCodeRecord.lastAccessedAt
                    ? formatDateTime(supervisorCodeRecord.lastAccessedAt)
                    : 'No visits yet'}
                </strong>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-slate-500">Portal Sessions</div>
              <div className="mt-0.5 font-mono-tabular text-xl font-bold text-[#1E3A6D]">
                {supervisorCodeRecord.portalVisits}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-slate-500">Total Section Views</div>
              <div className="mt-0.5 font-mono-tabular text-xl font-bold text-slate-900">
                {supervisorCodeRecord.usageViews +
                  supervisorCodeRecord.classOverviewViews +
                  supervisorCodeRecord.weaknessAnalyticsViews +
                  supervisorCodeRecord.revisionGuideViews}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-slate-500">Usage Analytics</div>
              <div className="mt-0.5 font-mono-tabular text-xl font-bold text-[#059669]">
                {supervisorCodeRecord.usageViews}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-slate-500">Class Overview</div>
              <div className="mt-0.5 font-mono-tabular text-xl font-bold text-slate-900">
                {supervisorCodeRecord.classOverviewViews}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-slate-500">Weakness Analytics</div>
              <div className="mt-0.5 font-mono-tabular text-xl font-bold text-slate-900">
                {supervisorCodeRecord.weaknessAnalyticsViews}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-slate-500">Revision Guide</div>
              <div className="mt-0.5 font-mono-tabular text-xl font-bold text-slate-900">
                {supervisorCodeRecord.revisionGuideViews}
              </div>
            </div>
          </div>

          {supervisorActivityLogs.length > 0 && (
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <div className="border-b border-slate-200 bg-slate-50 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wide text-slate-600">
                Recent Supervisor Activity ({supervisorActivityLogs.length})
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      <th className="px-3.5 py-2">Section</th>
                      <th className="px-3.5 py-2">Activity</th>
                      <th className="px-3.5 py-2">Grade</th>
                      <th className="px-3.5 py-2 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {supervisorActivityLogs.slice(0, 10).map((log) => (
                      <tr key={log.id}>
                        <td className="px-3.5 py-2 whitespace-nowrap">
                          <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                            {SUPERVISOR_ACTIVITY_LABELS[log.activityType]}
                          </span>
                        </td>
                        <td className="px-3.5 py-2 font-medium text-slate-800">{log.summary}</td>
                        <td className="px-3.5 py-2 text-slate-600 whitespace-nowrap">
                          {log.gradeLevel ? getGradeConfig(log.gradeLevel).label : 'All Grades'}
                        </td>
                        <td className="px-3.5 py-2 text-right font-mono-tabular text-slate-500 whitespace-nowrap">
                          {log.createdAtIso ? formatDateTime(log.createdAtIso) : 'Just now'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
