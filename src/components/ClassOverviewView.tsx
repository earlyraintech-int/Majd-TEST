import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Download,
  KeyRound,
  Lock,
  Printer,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { getGradeConfig } from '../data/grades';
import { isStemLabSupportedGrade } from '../data/stemLabTasks';
import { BulkStarUpdateEntry } from '../services/firestoreService';
import {
  PORTAL_ACTIVITY_OPTIONS,
  normalizeStudentCode,
  sanitizeDisabledActivities,
  sanitizeDisabledWorksheetStrands,
} from '../services/studentCodeService';
import {
  GradeLevel,
  PortalControlActivityId,
  StrandId,
  StudentRecord,
  SupervisorActivityLogItem,
  SupervisorCodeRecord,
  TeacherPortalCodeRecord,
} from '../types/assessment';
import {
  computeCohortSummary,
  computeStrandBreakdowns,
  computeStudentWeakStrandIds,
  haveSameStrandIds,
} from '../utils/analytics';
import { CohortAnalyticsGraphs } from './AnalyticsGraphs';
import { SpeakButton } from './SpeakButton';
import { SupervisorPortalCodeCard } from './SupervisorPortalCodeCard';
import { TeacherPortalCodeCard } from './TeacherPortalCodeCard';

interface ClassOverviewViewProps {
  gradeLevel: GradeLevel;
  onChangeGradeLevel: (grade: GradeLevel) => void;
  students: StudentRecord[];
  onInspectStudent?: (studentId: string) => void;
  onPrintStudent?: (studentId: string) => void;
  onDeleteStudent?: (studentId: string) => Promise<void>;
  onAssignStudentCode?: (studentId: string, requestedCode?: string) => Promise<string>;
  onGenerateMissingCodes?: () => Promise<number>;
  onSyncWeakTopics?: () => Promise<number>;
  onUpdateStudentStars?: (studentId: string, starsEarned: number) => Promise<number>;
  onBulkUpdateStars?: (entries: BulkStarUpdateEntry[]) => Promise<number>;
  onUpdateStudentAccessControls?: (params: {
    students: StudentRecord[];
    disabledActivities: PortalControlActivityId[];
    disabledWorksheetStrands: StrandId[];
    gradeStrandIds: StrandId[];
  }) => Promise<number>;
  teacherCodeRecord?: TeacherPortalCodeRecord | null;
  onSaveTeacherCode?: (requestedCode?: string) => Promise<void>;
  onToggleTeacherCodeActive?: (active: boolean) => Promise<void>;
  onOpenLearnerPortal?: () => void;
  supervisorCodeRecord?: SupervisorCodeRecord | null;
  supervisorActivityLogs?: SupervisorActivityLogItem[];
  onSaveSupervisorCode?: (requestedCode?: string) => Promise<void>;
  onToggleSupervisorCodeActive?: (active: boolean) => Promise<void>;
  onSyncSupervisorSnapshots?: () => Promise<void>;
  onOpenSupervisorPortal?: () => void;
  supervisorMode?: boolean;
}

interface ParsedBulkStarRow {
  rawLine: string;
  name: string;
  stars: number;
  matchedStudent?: StudentRecord;
  candidates: StudentRecord[];
  isValid: boolean;
}

function matchStudentByName(
  rawName: string,
  gradeStudents: StudentRecord[],
): { matchedStudent?: StudentRecord; candidates: StudentRecord[] } {
  const normalized = rawName.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!normalized) return { candidates: [] };

  const exactMatch = gradeStudents.find((s) => s.name.trim().toLowerCase().replace(/\s+/g, ' ') === normalized);
  if (exactMatch) return { matchedStudent: exactMatch, candidates: [exactMatch] };

  const prefixMatches = gradeStudents.filter((s) =>
    s.name.trim().toLowerCase().replace(/\s+/g, ' ').startsWith(normalized),
  );
  if (prefixMatches.length === 1) return { matchedStudent: prefixMatches[0], candidates: prefixMatches };

  const tokens = normalized.split(' ');
  const tokenMatches = gradeStudents.filter((s) => {
    const words = s.name.trim().toLowerCase().split(/\s+/);
    return tokens.every((tok, idx) => (words[idx] ?? '').startsWith(tok));
  });
  if (tokenMatches.length === 1) return { matchedStudent: tokenMatches[0], candidates: tokenMatches };

  const candidates =
    prefixMatches.length > 0
      ? prefixMatches
      : tokenMatches.length > 0
      ? tokenMatches
      : gradeStudents.filter((s) => s.name.trim().toLowerCase().includes(normalized));

  return { candidates };
}

export function ClassOverviewView({
  gradeLevel,
  onChangeGradeLevel,
  students,
  onInspectStudent,
  onPrintStudent,
  onDeleteStudent,
  onAssignStudentCode,
  onGenerateMissingCodes,
  onSyncWeakTopics,
  onUpdateStudentStars,
  onBulkUpdateStars,
  onUpdateStudentAccessControls,
  teacherCodeRecord = null,
  onSaveTeacherCode,
  onToggleTeacherCodeActive,
  onOpenLearnerPortal,
  supervisorCodeRecord = null,
  supervisorActivityLogs = [],
  onSaveSupervisorCode,
  onToggleSupervisorCodeActive,
  onSyncSupervisorSnapshots,
  onOpenSupervisorPortal,
  supervisorMode = false,
}: ClassOverviewViewProps) {
  const gradeConfig = getGradeConfig(gradeLevel);
  const showCodeColumn = !supervisorMode;
  const showSelectionColumn = !supervisorMode && Boolean(onUpdateStudentAccessControls);
  const showActionColumn = Boolean(
    onInspectStudent || (!supervisorMode && (onPrintStudent || onDeleteStudent || onUpdateStudentAccessControls)),
  );

  const [sectionFilter, setSectionFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [editingCodeId, setEditingCodeId] = useState<string | null>(null);
  const [codeDraft, setCodeDraft] = useState('');
  const [savingCodeId, setSavingCodeId] = useState<string | null>(null);
  const [codeError, setCodeError] = useState('');
  const [generatingCodes, setGeneratingCodes] = useState(false);
  const [syncingWeakTopics, setSyncingWeakTopics] = useState(false);
  const [weakSyncStatus, setWeakSyncStatus] = useState('');

  const [editingStarsId, setEditingStarsId] = useState<string | null>(null);
  const [starsDraft, setStarsDraft] = useState('');
  const [savingStarsId, setSavingStarsId] = useState<string | null>(null);
  const [showBulkStarsPanel, setShowBulkStarsPanel] = useState(false);
  const [bulkStarsText, setBulkStarsText] = useState('');
  const [bulkStudentOverrides, setBulkStudentOverrides] = useState<Record<number, string>>({});
  const [createMissingForBulkStars, setCreateMissingForBulkStars] = useState(true);
  const [defaultBulkSection, setDefaultBulkSection] = useState<string>(gradeConfig.sections[0] ?? 'Grade 1A');
  const [savingBulkStars, setSavingBulkStars] = useState(false);
  const [bulkStarsStatus, setBulkStarsStatus] = useState('');

  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(new Set());
  const [accessModalStudents, setAccessModalStudents] = useState<StudentRecord[] | null>(null);
  const [draftDisabledActivities, setDraftDisabledActivities] = useState<Set<PortalControlActivityId>>(new Set());
  const [draftDisabledStrands, setDraftDisabledStrands] = useState<Set<StrandId>>(new Set());
  const [savingAccessControls, setSavingAccessControls] = useState(false);
  const [accessControlStatus, setAccessControlStatus] = useState('');
  const [accessControlError, setAccessControlError] = useState('');

  useEffect(() => {
    setSectionFilter('all');
    setConfirmDeleteId(null);
    setDeleteError('');
    setEditingCodeId(null);
    setCodeError('');
    setWeakSyncStatus('');
    setEditingStarsId(null);
    setStarsDraft('');
    setShowBulkStarsPanel(false);
    setBulkStarsText('');
    setBulkStudentOverrides({});
    setBulkStarsStatus('');
    setDefaultBulkSection(getGradeConfig(gradeLevel).sections[0] ?? 'Grade 1A');
    setSelectedStudentIds(new Set());
    setAccessModalStudents(null);
    setAccessControlStatus('');
    setAccessControlError('');
  }, [gradeLevel]);

  const parsedBulkRows = useMemo<ParsedBulkStarRow[]>(() => {
    const lines = bulkStarsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    return lines.map((rawLine, idx) => {
      const cleaned = rawLine.replace(/[★⭐]+$/g, '').replace(/\bstars?\b$/i, '').trim();
      const match = cleaned.match(/^(.+?)[\s,:\-–—]+(\d+)$/);
      if (!match) {
        return { rawLine, name: cleaned, stars: 0, candidates: [], isValid: false };
      }
      const name = match[1].trim();
      const stars = Math.max(0, Math.min(100000, Number.parseInt(match[2], 10)));
      const { matchedStudent: autoMatch, candidates } = matchStudentByName(name, students);
      const overrideId = bulkStudentOverrides[idx];
      const matchedStudent =
        overrideId === '__new__'
          ? undefined
          : overrideId
          ? students.find((s) => s.id === overrideId) ?? autoMatch
          : autoMatch;
      const validName = name.length >= 2 && name.length <= 80;
      return {
        rawLine,
        name,
        stars,
        matchedStudent,
        candidates,
        isValid: validName && Number.isFinite(stars),
      };
    });
  }, [bulkStarsText, students, bulkStudentOverrides]);

  const missingCodeCount = useMemo(
    () => students.filter((s) => !s.studentCode || !s.portalStats).length,
    [students],
  );

  const outdatedWeakSyncCount = useMemo(
    () =>
      students.filter((s) => {
        if (!s.portalStats || (!s.preAttempt && !s.postAttempt)) return false;
        const expected = computeStudentWeakStrandIds(s);
        return !haveSameStrandIds(s.portalStats.weakStrandIds, expected);
      }).length,
    [students],
  );

  const sections = useMemo(() => {
    const unique = Array.from(new Set(students.map((s) => s.classSection))).sort();
    return unique;
  }, [students]);

  const sectionStudents = useMemo(() => {
    return students.filter((s) => {
      if (sectionFilter !== 'all' && s.classSection !== sectionFilter) return false;
      if (searchQuery.trim() && !s.name.toLowerCase().includes(searchQuery.trim().toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [students, sectionFilter, searchQuery]);

  const supportsStemLab = isStemLabSupportedGrade(gradeLevel);
  const gradeActivityOptions = useMemo(
    () => PORTAL_ACTIVITY_OPTIONS.filter((opt) => opt.id !== 'stemlab' || supportsStemLab),
    [supportsStemLab],
  );
  const gradeStrandIdSet = useMemo(
    () => new Set<StrandId>(gradeConfig.strands.map((s) => s.id)),
    [gradeConfig.strands],
  );
  const selectedVisibleStudents = useMemo(
    () => sectionStudents.filter((s) => selectedStudentIds.has(s.id)),
    [sectionStudents, selectedStudentIds],
  );
  const allVisibleSelected =
    sectionStudents.length > 0 && selectedVisibleStudents.length === sectionStudents.length;

  const openAccessControlsModal = (targets: StudentRecord[]) => {
    if (targets.length === 0) return;
    const commonActivities = new Set<PortalControlActivityId>();
    for (const opt of gradeActivityOptions) {
      if (
        targets.every((s) =>
          sanitizeDisabledActivities(s.portalStats?.disabledActivities).includes(opt.id),
        )
      ) {
        commonActivities.add(opt.id);
      }
    }
    const commonStrands = new Set<StrandId>();
    for (const strand of gradeConfig.strands) {
      if (
        targets.every((s) =>
          sanitizeDisabledWorksheetStrands(s.portalStats?.disabledWorksheetStrands).includes(strand.id),
        )
      ) {
        commonStrands.add(strand.id);
      }
    }
    setDraftDisabledActivities(commonActivities);
    setDraftDisabledStrands(commonStrands);
    setAccessControlError('');
    setAccessControlStatus('');
    setAccessModalStudents(targets);
  };

  const cohort = useMemo(() => computeCohortSummary(sectionStudents, gradeLevel), [sectionStudents, gradeLevel]);

  const handleExportCsv = () => {
    const headers = [
      'Student Name',
      'Grade',
      'Class Section',
      ...(showCodeColumn ? ['Student Code'] : []),
      'Home Visits',
      'Home Activities',
      'Portal Stars',
      'Pre-Revision %',
      'Post-Revision %',
      'Learning Gain %',
      'Weakest Strand',
    ];
    const rows = sectionStudents.map((s) => {
      const breakdowns = computeStrandBreakdowns(s);
      const weakest = [...breakdowns].sort((a, b) => a.latestPercentage - b.latestPercentage)[0];
      const pre = s.preAttempt ? `${s.preAttempt.percentage}%` : 'Pending';
      const post = s.postAttempt ? `${s.postAttempt.percentage}%` : 'Pending';
      const gain =
        s.preAttempt && s.postAttempt ? `${s.postAttempt.percentage - s.preAttempt.percentage}%` : 'Pending';
      const stats = s.portalStats;
      const activities = stats
        ? stats.gamesCompleted + stats.flashcardsReviewed + stats.worksheetsCompleted + stats.notesViewed
        : 0;
      return [
        `"${s.name}"`,
        `"${gradeConfig.label}"`,
        `"${s.classSection}"`,
        ...(showCodeColumn ? [`"${s.studentCode ?? ''}"`] : []),
        stats ? stats.portalVisits : 0,
        activities,
        stats ? stats.starsEarned : 0,
        pre,
        post,
        gain,
        `"${weakest && (s.preAttempt || s.postAttempt) ? weakest.strand.title : 'Not Tested'}"`,
      ].join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `majd_${gradeLevel}_ict_revision_analytics.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const reportDateLabel = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const scopeLabel = sectionFilter === 'all' ? `All ${gradeConfig.label} Sections` : sectionFilter;

  return (
    <section className="space-y-8 print:space-y-5">
      {/* Formal Printable Class Report Header (Shown Only When Printing) */}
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
                Class ICT &amp; STEM Assessment &amp; Readiness Report
              </h1>
            </div>
          </div>
          <div className="shrink-0 whitespace-nowrap text-right text-xs text-slate-600">
            <div>
              Report Date: <strong className="text-slate-900">{reportDateLabel}</strong>
            </div>
            <div>
              Subject: <strong className="text-slate-900">{gradeConfig.label} {gradeConfig.subject}</strong>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
          <div>
            <span className="text-slate-500">Class Scope: </span>
            <strong className="text-slate-900">{scopeLabel}</strong>
          </div>
          <div>
            <span className="text-slate-500">Students in Cohort: </span>
            <strong className="text-slate-900">{cohort.totalStudents}</strong>
          </div>
          <div>
            <span className="text-slate-500">Post-Tested: </span>
            <strong className="text-slate-900">{cohort.postCompletedCount}</strong>
          </div>
          <div>
            <span className="text-slate-500">Priority Strand: </span>
            <strong className="text-slate-900">
              {cohort.weakestStrand ? `${cohort.weakestStrand.shortTitle} (${cohort.weakestStrand.avgLatest}%)` : 'No data'}
            </strong>
          </div>
        </div>
      </header>

      {/* Screen Header */}
      <div className="no-print flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-slate-500">
            Majd International School · {gradeConfig.label} Cohort Analytics · {gradeConfig.subject}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Class Weakness Matrix & Exam Readiness
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(['grade1', 'grade2', 'grade3', 'grade4', 'grade5', 'grade6'] as GradeLevel[]).map((g) => (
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

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find student..."
              className="min-h-[38px] w-48 rounded-lg border border-slate-300 bg-white pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A6D] focus:outline-none"
            />
          </div>

          <select
            aria-label={`Filter by ${gradeConfig.label} class section`}
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 focus:border-[#1E3A6D] focus:outline-none"
          >
            <option value="all">All {gradeConfig.label} Sections</option>
            {sections.map((sec) => (
              <option key={sec} value={sec}>
                {sec}
              </option>
            ))}
          </select>

          <SpeakButton
            speechId={`class-summary-${gradeLevel}-${sectionFilter}`}
            label="Read Class Summary"
            stopLabel="Stop Reading"
            text={`${gradeConfig.label} class overview. ${cohort.totalStudents} students in cohort, with ${cohort.postCompletedCount} post-tested. Average pre-revision score: ${cohort.avgPrePercentage !== null ? `${cohort.avgPrePercentage} percent` : 'not yet available'}. Average post-revision score: ${cohort.avgPostPercentage !== null ? `${cohort.avgPostPercentage} percent` : 'not yet available'}. ${cohort.weakestStrand ? `Most common class weakness is ${cohort.weakestStrand.title} with a class average of ${cohort.weakestStrand.avgLatest} percent and ${cohort.weakestStrand.weakStudentCount} students scoring below 67 percent.` : 'No strand weakness data recorded yet.'}`}
          />

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#1E3A6D] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162C54] whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Class Report</span>
          </button>
        </div>
      </div>

      {/* Cohort KPIs */}
      <div className="print-break-inside-avoid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 print:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Students in Cohort</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-tabular text-3xl font-bold text-slate-900">{cohort.totalStudents}</span>
            <span className="font-mono-tabular text-xs text-slate-500">
              {cohort.postCompletedCount} post-tested
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Class Avg Pre-Revision</div>
          <div className="mt-2 font-mono-tabular text-3xl font-bold text-slate-900">
            {cohort.avgPrePercentage !== null ? `${cohort.avgPrePercentage}%` : '—'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Class Avg Post-Revision</div>
          <div className="mt-2 font-mono-tabular text-3xl font-bold text-slate-900">
            {cohort.avgPostPercentage !== null ? `${cohort.avgPostPercentage}%` : '—'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Most Common Class Weakness</div>
          <div className="mt-2">
            <div className="truncate text-base font-bold text-slate-900">
              {cohort.weakestStrand ? cohort.weakestStrand.shortTitle : '—'}
            </div>
            <div className="mt-0.5 font-mono-tabular text-xs text-slate-500">
              {cohort.weakestStrand
                ? `${cohort.weakestStrand.avgLatest}% class avg · ${cohort.weakestStrand.weakStudentCount} students < 67%`
                : 'No data'}
            </div>
          </div>
        </div>
      </div>

      {(cohort.preCompletedCount > 0 || cohort.postCompletedCount > 0) && (
        <CohortAnalyticsGraphs
          gradeLabel={gradeConfig.label}
          strandStats={cohort.strandStats}
          students={sectionStudents}
        />
      )}

      {/* Class Strand Weakness Matrix */}
      <div className="print-break-inside-avoid rounded-xl border border-slate-200 bg-white p-6">
        <div className="border-b border-slate-200 pb-4">
          <h2 className="text-lg font-semibold text-slate-900">Curriculum Strand Weakness Distribution</h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Shows class-wide Pre vs. Post averages and how many {gradeConfig.label} students currently score below 67%
            on each strand.
          </p>
        </div>

        <div className="mt-4 overflow-x-auto print:overflow-visible">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-4">Curriculum Strand</th>
                <th className="px-4 py-2.5">Units</th>
                <th className="px-4 py-2.5 text-right">Avg Pre</th>
                <th className="px-4 py-2.5 text-right">Avg Post</th>
                <th className="px-4 py-2.5 text-right">Students &lt; 67%</th>
                <th className="py-2.5 pl-4">Class Mastery Bar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {cohort.strandStats.map((stat) => (
                <tr key={stat.strandId} className="print-break-inside-avoid hover:bg-slate-50/70">
                  <td className="py-3 pr-4 font-semibold text-slate-900">{stat.title}</td>
                  <td className="px-4 py-3 font-mono-tabular text-xs text-slate-500">
                    {stat.units.join(', ')}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-tabular text-slate-700">
                    {stat.avgPre !== null ? `${stat.avgPre}%` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-tabular font-semibold text-slate-900">
                    {stat.avgPost !== null ? `${stat.avgPost}%` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-tabular text-slate-700">
                    {stat.weakStudentCount}
                  </td>
                  <td className="w-48 py-3 pl-4">
                    <div className="flex items-center gap-2.5">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${
                            stat.avgLatest >= 80
                              ? 'bg-[#2E8B57]'
                              : stat.avgLatest >= 60
                              ? 'bg-amber-500'
                              : 'bg-red-600'
                          }`}
                          style={{ width: `${stat.avgLatest}%` }}
                        />
                      </div>
                      <span className="w-9 text-right font-mono-tabular text-xs font-semibold text-slate-700">
                        {stat.avgLatest}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {!supervisorMode && onSaveTeacherCode && onOpenLearnerPortal && (
        <TeacherPortalCodeCard
          teacherCodeRecord={teacherCodeRecord}
          onSaveCode={onSaveTeacherCode}
          onToggleActive={onToggleTeacherCodeActive}
          onOpenLearnerPortal={onOpenLearnerPortal}
        />
      )}

      {!supervisorMode && onSaveSupervisorCode && onOpenSupervisorPortal && (
        <SupervisorPortalCodeCard
          supervisorCodeRecord={supervisorCodeRecord}
          supervisorActivityLogs={supervisorActivityLogs}
          onSaveCode={onSaveSupervisorCode}
          onToggleActive={onToggleSupervisorCodeActive}
          onSyncSnapshots={onSyncSupervisorSnapshots}
          onOpenSupervisorPortal={onOpenSupervisorPortal}
        />
      )}

      {/* Individual Student Roster Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Student Assessment Roster</h2>
            <p className="mt-0.5 text-xs text-slate-600">
              {supervisorMode
                ? 'View student home portal engagement, diagnostic scores, and individual weakness reports.'
                : 'View student entry codes, home portal engagement, diagnostic scores, and individual weakness reports.'}
            </p>
          </div>
          {!supervisorMode && (
            <div className="no-print flex flex-wrap items-center gap-2">
            {onUpdateStudentAccessControls && sectionStudents.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  openAccessControlsModal(
                    selectedVisibleStudents.length > 0 ? selectedVisibleStudents : sectionStudents,
                  )
                }
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  selectedVisibleStudents.length > 0
                    ? 'border-[#1E3A6D] bg-[#1E3A6D] text-white hover:bg-[#162C54]'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                <span>
                  {selectedVisibleStudents.length > 0
                    ? `Lock Selected (${selectedVisibleStudents.length})`
                    : 'Lock Activities / Worksheets'}
                </span>
              </button>
            )}

            {onBulkUpdateStars && (
              <button
                type="button"
                onClick={() => {
                  setShowBulkStarsPanel((prev) => !prev);
                  setCodeError('');
                  setBulkStarsStatus('');
                }}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  showBulkStarsPanel
                    ? 'border-amber-400 bg-amber-100 text-amber-950'
                    : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                }`}
              >
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                <span>Update Stars</span>
              </button>
            )}

            {onSyncWeakTopics && outdatedWeakSyncCount > 0 && (
              <button
                type="button"
                disabled={syncingWeakTopics}
                onClick={async () => {
                  setSyncingWeakTopics(true);
                  setCodeError('');
                  setWeakSyncStatus('');
                  try {
                    const updated = await onSyncWeakTopics();
                    setWeakSyncStatus(
                      updated > 0
                        ? `Synced weak-topic focus to ${updated} student ${updated === 1 ? 'entry code' : 'entry codes'} for Home Revision.`
                        : 'All student entry codes are already up to date.',
                    );
                  } catch (err) {
                    setCodeError(err instanceof Error ? err.message : 'Unable to sync weak topics.');
                  } finally {
                    setSyncingWeakTopics(false);
                  }
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
                <span>
                  {syncingWeakTopics
                    ? 'Syncing Weak Topics...'
                    : `Sync Weak Topics (${outdatedWeakSyncCount})`}
                </span>
              </button>
            )}

            {onGenerateMissingCodes && missingCodeCount > 0 && (
              <button
                type="button"
                disabled={generatingCodes}
                onClick={async () => {
                  setGeneratingCodes(true);
                  setCodeError('');
                  try {
                    await onGenerateMissingCodes();
                  } catch (err) {
                    setCodeError(err instanceof Error ? err.message : 'Unable to generate student codes.');
                  } finally {
                    setGeneratingCodes(false);
                  }
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-[#0369A1] hover:bg-sky-100 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>
                  {generatingCodes
                    ? 'Generating Codes...'
                    : `Generate Missing Codes (${missingCodeCount})`}
                </span>
              </button>
            )}
            </div>
          )}
        </div>

        {showBulkStarsPanel && onBulkUpdateStars && (
          <div className="no-print mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Update {gradeConfig.label} Database Stars
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Enter one student per line (for example: <span className="font-mono-tabular font-semibold">Abdullah 146</span>). Updates database stars and syncs the Top Learners leaderboard.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBulkStarsPanel(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Close
              </button>
            </div>

            <textarea
              rows={4}
              value={bulkStarsText}
              onChange={(e) => {
                setBulkStarsText(e.target.value);
                setBulkStudentOverrides({});
                setBulkStarsStatus('');
                setCodeError('');
              }}
              placeholder={'Abdullah 146\nObaida 118'}
              aria-label="Bulk student stars input"
              className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 font-mono-tabular text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A6D] focus:outline-none"
            />

            {parsedBulkRows.length > 0 && (
              <div className="space-y-1.5 rounded-lg border border-amber-200 bg-white p-3">
                <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Preview ({parsedBulkRows.length})
                </div>
                <div className="space-y-2">
                  {parsedBulkRows.map((row, idx) => {
                    const currentStars = row.matchedStudent?.portalStats?.starsEarned ?? 0;
                    const overrideId = bulkStudentOverrides[idx];
                    const hasAmbiguousCandidates = !row.matchedStudent && row.candidates.length > 1 && overrideId !== '__new__';
                    const willApply =
                      row.isValid &&
                      (Boolean(row.matchedStudent) || (createMissingForBulkStars && !hasAmbiguousCandidates));
                    const dropdownOptions = row.candidates.length > 0 ? row.candidates : students;

                    return (
                      <div
                        key={`bulk-star-row-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-900">{row.name || row.rawLine}</span>
                          {row.matchedStudent ? (
                            <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                              Matched · {row.matchedStudent.name} ({row.matchedStudent.classSection})
                            </span>
                          ) : row.isValid ? (
                            <>
                              {hasAmbiguousCandidates ? (
                                <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                                  Multiple matches — select student
                                </span>
                              ) : (
                                <span
                                  className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                                    createMissingForBulkStars
                                      ? 'bg-sky-50 text-sky-800'
                                      : 'bg-red-50 text-red-700'
                                  }`}
                                >
                                  {createMissingForBulkStars
                                    ? `New student → will add to ${defaultBulkSection}`
                                    : `Not found in ${gradeConfig.label} roster`}
                                </span>
                              )}
                              {dropdownOptions.length > 0 && (
                                <select
                                  aria-label={`Select student for ${row.name}`}
                                  value={overrideId ?? ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setBulkStudentOverrides((prev) => {
                                      const next = { ...prev };
                                      if (!val) {
                                        delete next[idx];
                                      } else {
                                        next[idx] = val;
                                      }
                                      return next;
                                    });
                                  }}
                                  className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-800"
                                >
                                  <option value="">
                                    {hasAmbiguousCandidates ? 'Choose matching student...' : 'Or pick existing student...'}
                                  </option>
                                  {dropdownOptions.map((cand) => (
                                    <option key={cand.id} value={cand.id}>
                                      {cand.name} ({cand.classSection})
                                    </option>
                                  ))}
                                  {createMissingForBulkStars && hasAmbiguousCandidates && (
                                    <option value="__new__">Create new student in {defaultBulkSection}</option>
                                  )}
                                </select>
                              )}
                            </>
                          ) : (
                            <span className="rounded bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700">
                              Use format: Name 146
                            </span>
                          )}
                        </div>
                        {row.isValid && (
                          <div className="font-mono-tabular font-semibold text-amber-800">
                            {row.matchedStudent ? `${currentStars}★ → ` : ''}
                            {row.stars}★{!willApply ? ' (select or skipped)' : ''}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-700">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={createMissingForBulkStars}
                    onChange={(e) => setCreateMissingForBulkStars(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-[#1E3A6D]"
                  />
                  <span>Add unmatched students to:</span>
                </label>
                <select
                  aria-label="Class section for new students"
                  value={defaultBulkSection}
                  disabled={!createMissingForBulkStars}
                  onChange={(e) => setDefaultBulkSection(e.target.value)}
                  className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800 disabled:opacity-50"
                >
                  {gradeConfig.sections.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec}
                    </option>
                  ))}
                </select>
              </div>

              {(() => {
                const readyEntries: BulkStarUpdateEntry[] = parsedBulkRows
                  .filter((r, idx) => {
                    const hasAmbiguous =
                      !r.matchedStudent && r.candidates.length > 1 && bulkStudentOverrides[idx] !== '__new__';
                    return r.isValid && (Boolean(r.matchedStudent) || (createMissingForBulkStars && !hasAmbiguous));
                  })
                  .map((r) =>
                    r.matchedStudent
                      ? { student: r.matchedStudent, starsEarned: r.stars }
                      : {
                          newStudentName: r.name,
                          classSection: defaultBulkSection,
                          starsEarned: r.stars,
                        },
                  );
                return (
                  <button
                    type="button"
                    disabled={savingBulkStars || readyEntries.length === 0}
                    onClick={async () => {
                      if (readyEntries.length === 0) return;
                      setSavingBulkStars(true);
                      setCodeError('');
                      setBulkStarsStatus('');
                      try {
                        const savedCount = await onBulkUpdateStars(readyEntries);
                        setBulkStarsStatus(
                          `Saved database stars for ${savedCount} ${gradeConfig.label} ${savedCount === 1 ? 'student' : 'students'} and updated the Top Learners leaderboard.`,
                        );
                        setBulkStarsText('');
                        setBulkStudentOverrides({});
                      } catch (err) {
                        setCodeError(err instanceof Error ? err.message : 'Unable to save database stars.');
                      } finally {
                        setSavingBulkStars(false);
                      }
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#1E3A6D] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#162C54] disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                    <span>
                      {savingBulkStars
                        ? 'Saving Stars...'
                        : `Save Database Stars (${readyEntries.length})`}
                    </span>
                  </button>
                );
              })()}
            </div>
          </div>
        )}

        {accessControlStatus && (
          <div className="no-print mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
            {accessControlStatus}
          </div>
        )}

        {bulkStarsStatus && (
          <div className="no-print mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
            {bulkStarsStatus}
          </div>
        )}

        {weakSyncStatus && (
          <div className="no-print mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
            {weakSyncStatus}
          </div>
        )}

        {codeError && (
          <div className="no-print mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
            {codeError}
          </div>
        )}

        {(() => {
          const pendingDelete = confirmDeleteId ? students.find((s) => s.id === confirmDeleteId) : undefined;
          if (!pendingDelete || !onDeleteStudent) return null;
          const isRemoving = deletingId === pendingDelete.id;
          return (
            <div className="no-print mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-950">
              <div>
                Remove <strong className="font-semibold">{pendingDelete.name}</strong> ({pendingDelete.classSection})?
                This permanently deletes their student profile, entry code, and all saved pre/post test attempts.
                {deleteError && <div className="mt-1 font-medium text-red-700">{deleteError}</div>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={isRemoving}
                  onClick={() => {
                    setConfirmDeleteId(null);
                    setDeleteError('');
                  }}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isRemoving}
                  onClick={async () => {
                    setDeletingId(pendingDelete.id);
                    setDeleteError('');
                    try {
                      await onDeleteStudent(pendingDelete.id);
                      setConfirmDeleteId(null);
                    } catch (err) {
                      setDeleteError(err instanceof Error ? err.message : 'Unable to remove student.');
                    } finally {
                      setDeletingId(null);
                    }
                  }}
                  className="rounded-md bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {isRemoving ? 'Removing...' : 'Confirm Remove'}
                </button>
              </div>
            </div>
          );
        })()}

        <div className="mt-4 overflow-x-auto print:overflow-visible">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                {showSelectionColumn && (
                  <th className="no-print w-9 py-2.5 pr-2">
                    <input
                      type="checkbox"
                      aria-label="Select all visible students"
                      checked={allVisibleSelected}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedStudentIds(new Set(sectionStudents.map((s) => s.id)));
                        } else {
                          setSelectedStudentIds(new Set());
                        }
                      }}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-[#1E3A6D]"
                    />
                  </th>
                )}
                <th className="py-2.5 pr-4">Student Name</th>
                <th className="px-3 py-2.5">Class</th>
                {showCodeColumn && <th className="px-3 py-2.5">Entry Code</th>}
                <th className="px-3 py-2.5">Home Portal Use</th>
                <th className="px-3 py-2.5 text-right">Pre-Revision</th>
                <th className="px-3 py-2.5 text-right">Post-Revision</th>
                <th className="px-3 py-2.5 text-right">Gain</th>
                <th className="px-3 py-2.5">Weakest Area</th>
                {showActionColumn && <th className="no-print py-2.5 pl-4 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {sectionStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={7 + (showSelectionColumn ? 1 : 0) + (showCodeColumn ? 1 : 0) + (showActionColumn ? 1 : 0)}
                    className="py-8 text-center text-sm text-slate-500"
                  >
                    No students match the current filter.
                  </td>
                </tr>
              ) : (
                sectionStudents.map((student) => {
                  const breakdowns = computeStrandBreakdowns(student);
                  const weakest = [...breakdowns].sort((a, b) => a.latestPercentage - b.latestPercentage)[0];
                  const pre = student.preAttempt?.percentage ?? null;
                  const post = student.postAttempt?.percentage ?? null;
                  const gain = pre !== null && post !== null ? post - pre : null;
                  const isTargetDelete = confirmDeleteId === student.id;
                  const isEditingCode = editingCodeId === student.id;
                  const isSavingCode = savingCodeId === student.id;
                  const stats = student.portalStats;
                  const totalActivities = stats
                    ? stats.gamesCompleted +
                      stats.flashcardsReviewed +
                      stats.worksheetsCompleted +
                      stats.notesViewed
                    : 0;
                  const hasPortalUse = Boolean(
                    stats && (stats.portalVisits > 0 || totalActivities > 0 || stats.starsEarned > 0),
                  );
                  const isEditingStars = editingStarsId === student.id;
                  const isSavingStars = savingStarsId === student.id;
                  const studentDisabledActivities = sanitizeDisabledActivities(stats?.disabledActivities).filter(
                    (id) => id !== 'stemlab' || supportsStemLab,
                  );
                  const studentDisabledGradeStrands = sanitizeDisabledWorksheetStrands(
                    stats?.disabledWorksheetStrands,
                  ).filter((id) => gradeStrandIdSet.has(id));
                  const lockCount = studentDisabledActivities.length + studentDisabledGradeStrands.length;
                  const isSelectedRow = selectedStudentIds.has(student.id);

                  return (
                    <tr
                      key={student.id}
                      className={`print-break-inside-avoid ${
                        isTargetDelete ? 'bg-red-50/50' : isSelectedRow ? 'bg-sky-50/50' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      {showSelectionColumn && (
                        <td className="no-print py-3 pr-2">
                          <input
                            type="checkbox"
                            aria-label={`Select ${student.name}`}
                            checked={isSelectedRow}
                            onChange={(e) => {
                              setSelectedStudentIds((prev) => {
                                const next = new Set(prev);
                                if (e.target.checked) {
                                  next.add(student.id);
                                } else {
                                  next.delete(student.id);
                                }
                                return next;
                              });
                            }}
                            className="h-3.5 w-3.5 rounded border-slate-300 text-[#1E3A6D]"
                          />
                        </td>
                      )}
                      <td className="py-3 pr-4 font-semibold text-slate-900">{student.name}</td>
                      <td className="px-3 py-3 text-xs text-slate-600 whitespace-nowrap">{student.classSection}</td>
                      {showCodeColumn && (
                        <td className="px-3 py-3 text-xs">
                        {isEditingCode && onAssignStudentCode ? (
                          <div className="no-print flex flex-wrap items-center gap-1.5">
                            <input
                              type="text"
                              value={codeDraft}
                              onChange={(e) => setCodeDraft(normalizeStudentCode(e.target.value))}
                              placeholder="e.g. K7M"
                              maxLength={16}
                              className="w-24 rounded border border-slate-300 px-2 py-1 font-mono-tabular text-xs font-bold uppercase text-slate-900 focus:border-[#1E3A6D] focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={isSavingCode}
                              onClick={async () => {
                                setSavingCodeId(student.id);
                                setCodeError('');
                                try {
                                  await onAssignStudentCode(student.id, codeDraft);
                                  setEditingCodeId(null);
                                } catch (err) {
                                  setCodeError(err instanceof Error ? err.message : 'Unable to save code.');
                                } finally {
                                  setSavingCodeId(null);
                                }
                              }}
                              className="rounded bg-[#1E3A6D] px-2 py-1 text-[11px] font-semibold text-white hover:bg-[#162C54] disabled:opacity-50"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              disabled={isSavingCode}
                              title="Generate random code"
                              onClick={async () => {
                                setSavingCodeId(student.id);
                                setCodeError('');
                                try {
                                  await onAssignStudentCode(student.id);
                                  setEditingCodeId(null);
                                } catch (err) {
                                  setCodeError(err instanceof Error ? err.message : 'Unable to generate code.');
                                } finally {
                                  setSavingCodeId(null);
                                }
                              }}
                              className="rounded border border-slate-300 bg-white p-1 text-slate-700 hover:bg-slate-50"
                            >
                              <RefreshCw className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingCodeId(null)}
                              className="rounded px-1.5 py-1 text-[11px] text-slate-500 hover:text-slate-800"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 whitespace-nowrap">
                            <span className="font-mono-tabular font-bold tracking-wider text-[#1E3A6D]">
                              {student.studentCode ?? '—'}
                            </span>
                            {onAssignStudentCode && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCodeId(student.id);
                                  setCodeDraft(student.studentCode ?? '');
                                  setCodeError('');
                                }}
                                className="no-print text-[11px] font-medium text-sky-700 hover:underline"
                              >
                                {student.studentCode ? 'Edit' : 'Assign'}
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                      )}
                      <td className="px-3 py-3 text-xs">
                        {isEditingStars && onUpdateStudentStars ? (
                          <div className="no-print flex flex-wrap items-center gap-1.5">
                            <input
                              type="number"
                              min={0}
                              max={100000}
                              value={starsDraft}
                              onChange={(e) => setStarsDraft(e.target.value)}
                              aria-label={`Stars for ${student.name}`}
                              className="w-20 rounded border border-slate-300 px-2 py-1 font-mono-tabular text-xs font-bold text-slate-900 focus:border-[#1E3A6D] focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={isSavingStars}
                              onClick={async () => {
                                const parsed = Number.parseInt(starsDraft, 10);
                                if (!Number.isFinite(parsed) || parsed < 0) {
                                  setCodeError('Please enter a valid non-negative star total.');
                                  return;
                                }
                                setSavingStarsId(student.id);
                                setCodeError('');
                                try {
                                  await onUpdateStudentStars(student.id, parsed);
                                  setEditingStarsId(null);
                                } catch (err) {
                                  setCodeError(err instanceof Error ? err.message : 'Unable to save stars.');
                                } finally {
                                  setSavingStarsId(null);
                                }
                              }}
                              className="rounded bg-[#1E3A6D] px-2 py-1 text-[11px] font-semibold text-white hover:bg-[#162C54] disabled:opacity-50"
                            >
                              Save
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
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2 whitespace-nowrap">
                              {hasPortalUse && stats ? (
                                <span className="font-mono-tabular font-semibold text-emerald-800">
                                  {stats.portalVisits} {stats.portalVisits === 1 ? 'visit' : 'visits'} · {totalActivities}{' '}
                                  {totalActivities === 1 ? 'activity' : 'activities'} · {stats.starsEarned}★
                                </span>
                              ) : (
                                <span className="text-slate-400">Not used yet</span>
                              )}
                              {onUpdateStudentStars && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingStarsId(student.id);
                                    setStarsDraft(String(stats?.starsEarned ?? 0));
                                    setCodeError('');
                                  }}
                                  className="no-print text-[11px] font-medium text-amber-700 hover:underline"
                                >
                                  Edit ★
                                </button>
                              )}
                            </div>
                            {hasPortalUse && stats?.lastActivityLabel && (
                              <div className="max-w-[180px] truncate text-[11px] text-slate-500">
                                {stats.lastActivityLabel}
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right font-mono-tabular text-slate-700">
                        {pre !== null ? `${pre}%` : 'Pending'}
                      </td>
                      <td className="px-3 py-3 text-right font-mono-tabular font-semibold text-slate-900">
                        {post !== null ? `${post}%` : 'Pending'}
                      </td>
                      <td
                        className={`px-3 py-3 text-right font-mono-tabular font-semibold ${
                          gain === null ? 'text-slate-400' : gain >= 0 ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {gain === null ? '—' : `${gain >= 0 ? '+' : ''}${gain}%`}
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-700">
                        {student.preAttempt || student.postAttempt
                          ? weakest.latestPercentage < 80
                            ? `${weakest.strand.shortTitle} (${weakest.latestPercentage}%)`
                            : 'All Strands Mastered'
                          : 'Not Tested'}
                      </td>
                      {showActionColumn && (
                        <td className="no-print py-3 pl-4 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            {!supervisorMode && onUpdateStudentAccessControls && (
                              <button
                                type="button"
                                onClick={() => openAccessControlsModal([student])}
                                title={`Lock or unlock activities and worksheets for ${student.name}`}
                                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                                  lockCount > 0
                                    ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <Lock className="h-3.5 w-3.5" />
                                <span>{lockCount > 0 ? `Locks (${lockCount})` : 'Locks'}</span>
                              </button>
                            )}
                            {onInspectStudent && (
                              <button
                                type="button"
                                onClick={() => onInspectStudent(student.id)}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-[#1E3A6D] transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                              >
                                <span>View Report</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {!supervisorMode && onPrintStudent && (
                              <button
                                type="button"
                                onClick={() => onPrintStudent(student.id)}
                                title={`Print individual report for ${student.name}`}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                              >
                                <Printer className="h-3.5 w-3.5" />
                                <span>Print</span>
                              </button>
                            )}
                            {!supervisorMode && onDeleteStudent && (
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDeleteId(student.id);
                                  setDeleteError('');
                                }}
                                title={`Remove ${student.name}`}
                                className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 whitespace-nowrap shrink-0"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Remove</span>
                              </button>
                            )}
                          </div>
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

      {/* Student Access Controls Modal (Single Student or Bulk Selection) */}
      {accessModalStudents && onUpdateStudentAccessControls && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="access-controls-modal-title"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
        >
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
              <div>
                <div className="text-xs font-semibold text-slate-500">
                  {gradeConfig.label} Home Portal Controls
                </div>
                <h3 id="access-controls-modal-title" className="text-lg font-bold text-slate-900">
                  {accessModalStudents.length === 1
                    ? `Lock Activities & Worksheets · ${accessModalStudents[0].name}`
                    : `Bulk Lock Activities & Worksheets (${accessModalStudents.length} Students)`}
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Checked items are <strong className="text-slate-900">locked</strong> for{' '}
                  {accessModalStudents.length === 1
                    ? `${accessModalStudents[0].name} (${accessModalStudents[0].classSection})`
                    : `the ${accessModalStudents.length} selected students`}
                  . Teacher Preview mode stays unlocked.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAccessModalStudents(null)}
                aria-label="Close access controls modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {accessModalStudents.length > 1 && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                  <strong className="text-slate-900">Target Students:</strong>{' '}
                  {accessModalStudents.slice(0, 6).map((s) => s.name).join(', ')}
                  {accessModalStudents.length > 6
                    ? `, and ${accessModalStudents.length - 6} more`
                    : ''}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">
                  Locked: {draftDisabledActivities.size} activities · {draftDisabledStrands.size} worksheets
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDraftDisabledActivities(new Set(gradeActivityOptions.map((o) => o.id)));
                      setDraftDisabledStrands(new Set(gradeConfig.strands.map((s) => s.id)));
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    <Lock className="h-3 w-3" />
                    <span>Lock All</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftDisabledActivities(new Set());
                      setDraftDisabledStrands(new Set());
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                  >
                    <Unlock className="h-3 w-3" />
                    <span>Unlock All</span>
                  </button>
                </div>
              </div>

              {/* Section 1: Practice Games & Portal Sections */}
              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Practice Games &amp; Portal Sections
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {gradeActivityOptions.map((opt) => {
                    const checked = draftDisabledActivities.has(opt.id);
                    const lockedCountAmongTargets = accessModalStudents.filter((s) =>
                      sanitizeDisabledActivities(s.portalStats?.disabledActivities).includes(opt.id),
                    ).length;
                    const isPartial =
                      accessModalStudents.length > 1 &&
                      lockedCountAmongTargets > 0 &&
                      lockedCountAmongTargets < accessModalStudents.length;

                    return (
                      <label
                        key={opt.id}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs transition-colors ${
                          checked
                            ? 'border-amber-300 bg-amber-50 text-amber-950 font-semibold'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              setDraftDisabledActivities((prev) => {
                                const next = new Set(prev);
                                if (e.target.checked) {
                                  next.add(opt.id);
                                } else {
                                  next.delete(opt.id);
                                }
                                return next;
                              });
                            }}
                            className="h-3.5 w-3.5 rounded border-slate-300 text-amber-600 shrink-0"
                          />
                          <span className="truncate">{opt.label}</span>
                        </span>
                        {isPartial ? (
                          <span className="font-mono-tabular text-[10px] font-semibold text-amber-700 shrink-0">
                            {lockedCountAmongTargets}/{accessModalStudents.length}
                          </span>
                        ) : checked ? (
                          <Lock className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                        ) : null}
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Topic Worksheets for Current Grade */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    {gradeConfig.label} Topic Worksheets
                  </span>
                  {draftDisabledActivities.has('worksheets') && (
                    <span className="text-[11px] font-semibold text-amber-700">
                      &ldquo;All Worksheets&rdquo; is locked above (every worksheet hidden).
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {gradeConfig.strands.map((strand) => {
                    const checked = draftDisabledStrands.has(strand.id);
                    const lockedCountAmongTargets = accessModalStudents.filter((s) =>
                      sanitizeDisabledWorksheetStrands(s.portalStats?.disabledWorksheetStrands).includes(
                        strand.id,
                      ),
                    ).length;
                    const isPartial =
                      accessModalStudents.length > 1 &&
                      lockedCountAmongTargets > 0 &&
                      lockedCountAmongTargets < accessModalStudents.length;

                    return (
                      <label
                        key={strand.id}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs transition-colors ${
                          checked
                            ? 'border-amber-300 bg-amber-50 text-amber-950 font-semibold'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-start gap-2 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              setDraftDisabledStrands((prev) => {
                                const next = new Set(prev);
                                if (e.target.checked) {
                                  next.add(strand.id);
                                } else {
                                  next.delete(strand.id);
                                }
                                return next;
                              });
                            }}
                            className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-amber-600 shrink-0"
                          />
                          <span className="min-w-0">
                            <span className="block truncate">{strand.shortTitle}</span>
                            <span className="block font-mono-tabular text-[11px] font-normal text-slate-500">
                              {strand.code} · Units {strand.units.join(', ')}
                            </span>
                          </span>
                        </span>
                        {isPartial ? (
                          <span className="font-mono-tabular text-[10px] font-semibold text-amber-700 shrink-0">
                            {lockedCountAmongTargets}/{accessModalStudents.length}
                          </span>
                        ) : checked ? (
                          <Lock className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                        ) : null}
                      </label>
                    );
                  })}
                </div>
              </div>

              {accessControlError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
                  {accessControlError}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
              <button
                type="button"
                disabled={savingAccessControls}
                onClick={() => setAccessModalStudents(null)}
                className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingAccessControls}
                onClick={async () => {
                  setSavingAccessControls(true);
                  setAccessControlError('');
                  try {
                    const updated = await onUpdateStudentAccessControls({
                      students: accessModalStudents,
                      disabledActivities: Array.from(draftDisabledActivities),
                      disabledWorksheetStrands: Array.from(draftDisabledStrands),
                      gradeStrandIds: gradeConfig.strands.map((s) => s.id),
                    });
                    const lockedItemsTotal = draftDisabledActivities.size + draftDisabledStrands.size;
                    setAccessControlStatus(
                      accessModalStudents.length === 1
                        ? `Updated portal locks for ${accessModalStudents[0].name} (${lockedItemsTotal} locked).`
                        : `Updated portal locks for ${updated} ${gradeConfig.label} students (${lockedItemsTotal} locked items applied).`,
                    );
                    if (accessModalStudents.length > 1) {
                      setSelectedStudentIds(new Set());
                    }
                    setAccessModalStudents(null);
                  } catch (err) {
                    setAccessControlError(
                      err instanceof Error ? err.message : 'Unable to save activity and worksheet locks.',
                    );
                  } finally {
                    setSavingAccessControls(false);
                  }
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1E3A6D] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#162C54] disabled:opacity-50"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>{savingAccessControls ? 'Saving Locks...' : 'Save Locks'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Teacher Sign-Off Footer (Shown Only When Printing) */}
      <footer className="print-only print-break-inside-avoid rounded-xl border border-slate-300 p-5 space-y-6">
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wide text-slate-700">
            Class Reteaching Priority &amp; Remarks
          </div>
          <div className="border-b border-slate-300 pt-5" />
          <div className="border-b border-slate-300 pt-5" />
        </div>
        <div className="max-w-xs pt-4 text-xs text-slate-700">
          <div className="border-b border-slate-400 pb-6" />
          <div className="mt-1.5 font-semibold">Teacher Signature &amp; Date</div>
        </div>
      </footer>
    </section>
  );
}
