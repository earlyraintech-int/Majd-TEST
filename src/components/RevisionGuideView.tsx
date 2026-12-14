import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, BookOpen, BookText, CheckSquare, ListChecks, Play, Search, Square } from 'lucide-react';
import { getGradeConfig } from '../data/grades';
import { GradeLevel, StrandId, StudentRecord } from '../types/assessment';
import { computeStrandBreakdowns } from '../utils/analytics';
import { addKidStars, playCelebrationFanfare, playHappyDing } from '../utils/kidFeedback';
import { recordStudentPortalActivity } from '../services/studentCodeService';
import { FlashcardIllustration } from './FlashcardIllustration';
import { GroupedTopicWorksheets } from './GroupedTopicWorksheets';
import { InteractivePracticeDeck } from './InteractivePracticeDeck';
import { SpeakButton } from './SpeakButton';

export type RevisionTab = 'notes' | 'worksheets' | 'practice' | 'vocabulary' | 'checklist';

interface RevisionGuideViewProps {
  gradeLevel: GradeLevel;
  onChangeGradeLevel: (grade: GradeLevel) => void;
  activeStudent?: StudentRecord;
  externalWeakStrandIds?: StrandId[];
  selectedStrandFilter: StrandId | 'all' | 'weak_only';
  onChangeStrandFilter: (filter: StrandId | 'all' | 'weak_only') => void;
  checkedChecklistIds: string[];
  onToggleChecklistItem: (id: string) => void;
  onStartPostTest?: () => void;
  isParentMode?: boolean;
  supervisorMode?: boolean;
  externalTabRequest?: { tab: RevisionTab; nonce: number };
}

export function RevisionGuideView({
  gradeLevel,
  onChangeGradeLevel,
  activeStudent,
  externalWeakStrandIds = [],
  selectedStrandFilter,
  onChangeStrandFilter,
  checkedChecklistIds,
  onToggleChecklistItem,
  onStartPostTest,
  isParentMode = false,
  supervisorMode = false,
  externalTabRequest,
}: RevisionGuideViewProps) {
  const [activeTab, setActiveTab] = useState<RevisionTab>(externalTabRequest?.tab ?? 'notes');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (externalTabRequest) {
      setActiveTab(externalTabRequest.tab);
    }
  }, [externalTabRequest]);

  const gradeConfig = getGradeConfig(gradeLevel);
  const { strands, units, vocabulary, checklist, questions } = gradeConfig;

  const effectiveStrandFilter: StrandId | 'all' | 'weak_only' = useMemo(() => {
    if (selectedStrandFilter === 'all' || selectedStrandFilter === 'weak_only') {
      return selectedStrandFilter;
    }
    return strands.some((s) => s.id === selectedStrandFilter) ? selectedStrandFilter : 'all';
  }, [selectedStrandFilter, strands]);

  const breakdowns = useMemo(
    () => (activeStudent ? computeStrandBreakdowns(activeStudent) : []),
    [activeStudent],
  );
  const weakStrandSet = useMemo(() => {
    const fromStudent = breakdowns
      .filter(
        (b) =>
          activeStudent &&
          (activeStudent.preAttempt || activeStudent.postAttempt) &&
          b.latestPercentage < 80,
      )
      .map((b) => b.strand.id);
    if (fromStudent.length > 0) {
      return new Set<StrandId>(fromStudent);
    }
    return new Set<StrandId>(externalWeakStrandIds.filter((id) => strands.some((s) => s.id === id)));
  }, [breakdowns, activeStudent, externalWeakStrandIds, strands]);

  const externalWeakRank = useMemo(() => {
    const map = new Map<StrandId, number>();
    externalWeakStrandIds.forEach((id, idx) => map.set(id, idx));
    return map;
  }, [externalWeakStrandIds]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredUnits = useMemo(() => {
    const filtered = units.filter((unit) => {
      if (effectiveStrandFilter === 'weak_only' && weakStrandSet.size > 0 && !weakStrandSet.has(unit.strandId)) {
        return false;
      }
      if (
        effectiveStrandFilter !== 'all' &&
        effectiveStrandFilter !== 'weak_only' &&
        unit.strandId !== effectiveStrandFilter
      ) {
        return false;
      }
      if (!normalizedQuery) return true;
      const codeText = unit.codeSnippet ? `${unit.codeSnippet.title} ${unit.codeSnippet.lines.join(' ')}` : '';
      const haystack = `${unit.title} ${unit.summary} ${unit.keyPoints.join(' ')} ${unit.examTip} ${codeText}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
    if (weakStrandSet.size === 0) return filtered;
    return [...filtered].sort((a, b) => {
      const rankA = externalWeakRank.get(a.strandId) ?? (weakStrandSet.has(a.strandId) ? 99 : 999);
      const rankB = externalWeakRank.get(b.strandId) ?? (weakStrandSet.has(b.strandId) ? 99 : 999);
      return rankA - rankB;
    });
  }, [units, effectiveStrandFilter, weakStrandSet, externalWeakRank, normalizedQuery]);

  const filteredVocabulary = useMemo(() => {
    return vocabulary.filter((item) => {
      if (effectiveStrandFilter === 'weak_only' && weakStrandSet.size > 0 && !weakStrandSet.has(item.strandId)) {
        return false;
      }
      if (
        effectiveStrandFilter !== 'all' &&
        effectiveStrandFilter !== 'weak_only' &&
        item.strandId !== effectiveStrandFilter
      ) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        item.term.toLowerCase().includes(normalizedQuery) || item.meaning.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [vocabulary, effectiveStrandFilter, weakStrandSet, normalizedQuery]);

  const filteredChecklist = useMemo(() => {
    return checklist.filter((item) => {
      if (effectiveStrandFilter === 'weak_only' && weakStrandSet.size > 0 && !weakStrandSet.has(item.strandId)) {
        return false;
      }
      if (
        effectiveStrandFilter !== 'all' &&
        effectiveStrandFilter !== 'weak_only' &&
        item.strandId !== effectiveStrandFilter
      ) {
        return false;
      }
      if (!normalizedQuery) return true;
      return item.text.toLowerCase().includes(normalizedQuery);
    });
  }, [checklist, effectiveStrandFilter, weakStrandSet, normalizedQuery]);

  const checkedSet = new Set(checkedChecklistIds);
  const completedChecklistCount = checklist.filter((c) => checkedSet.has(c.id)).length;

  return (
    <section className="space-y-6">
      {/* Header (Teacher Mode Only - Parent Portal renders its own clean grade bar) */}
      {!isParentMode && (
        <div className="no-print flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-slate-500">
              Majd International School · {gradeConfig.label} End-of-Term Summary Notes · {gradeConfig.subject}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Targeted Revision Guide & Checklist
            </h1>
            <p className="text-sm text-slate-600">
              {weakStrandSet.size > 0 && activeStudent
                ? `Showing priority topics for ${activeStudent.name} (${weakStrandSet.size} strands below 80% mastery).`
                : `Review all ${units.length} ${gradeConfig.label} ICT & STEM units, grouped topic worksheets, exam vocabulary, and the end-of-term checklist.`}
            </p>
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

            {!supervisorMode && onStartPostTest && (
              <button
                type="button"
                onClick={onStartPostTest}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#2E8B57] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#236E44] whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4" />
                <span>Ready for Post-Revision Test</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Controls Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        {/* Colourful Section Selection Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('notes')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'notes'
                ? 'border-[#4F46E5] bg-[#4F46E5] text-white'
                : 'border-indigo-200 bg-indigo-50 text-indigo-900 hover:border-indigo-400 hover:bg-indigo-100'
            }`}
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>Summary Notes ({units.length} Units)</span>
          </button>
          {!isParentMode && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('worksheets')}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'worksheets'
                    ? 'border-[#0284C7] bg-[#0284C7] text-white'
                    : 'border-sky-200 bg-sky-50 text-sky-900 hover:border-sky-400 hover:bg-sky-100'
                }`}
              >
                <BookText className="h-4 w-4 shrink-0" />
                <span>Topic Worksheets ({strands.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('practice')}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'practice'
                    ? 'border-[#D97706] bg-[#D97706] text-white'
                    : 'border-amber-200 bg-amber-50 text-amber-900 hover:border-amber-400 hover:bg-amber-100'
                }`}
              >
                <Play className="h-4 w-4 shrink-0" />
                <span>Practice &amp; Games</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setActiveTab('vocabulary')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'vocabulary'
                ? 'border-[#0D9488] bg-[#0D9488] text-white'
                : 'border-teal-200 bg-teal-50 text-teal-900 hover:border-teal-400 hover:bg-teal-100'
            }`}
          >
            <BookText className="h-4 w-4 shrink-0" />
            <span>Exam Vocabulary ({vocabulary.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('checklist')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'checklist'
                ? 'border-[#059669] bg-[#059669] text-white'
                : 'border-emerald-200 bg-emerald-50 text-emerald-900 hover:border-emerald-400 hover:bg-emerald-100'
            }`}
          >
            <ListChecks className="h-4 w-4 shrink-0" />
            <span>Revision Checklist ({completedChecklistCount}/{checklist.length})</span>
          </button>
        </div>

        {/* Search & Strand Filter */}
        <div className="flex flex-wrap items-center gap-3">
          {activeTab !== 'practice' && activeTab !== 'worksheets' && (
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search topic or term..."
                className="min-h-[38px] w-56 rounded-lg border border-slate-300 bg-white pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A6D] focus:outline-none"
              />
            </div>
          )}

          <select
            aria-label="Filter by curriculum strand"
            value={effectiveStrandFilter}
            onChange={(e) => onChangeStrandFilter(e.target.value as StrandId | 'all' | 'weak_only')}
            className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 focus:border-[#1E3A6D] focus:outline-none"
          >
            <option value="all">
              All {strands.length} Topic Groups ({units.length} Units)
            </option>
            {weakStrandSet.size > 0 && (
              <option value="weak_only">Priority Weaknesses Only ({weakStrandSet.size} Strands)</option>
            )}
            {strands.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tab 1: Units */}
      {activeTab === 'notes' && (
        filteredUnits.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm text-slate-600">No summary units match your current search or strand filter.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onChangeStrandFilter('all');
              }}
              className="mt-3 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-xs font-medium text-slate-600">
              Showing <span className="font-mono-tabular font-semibold text-slate-900">{filteredUnits.length}</span> pictorial summary {filteredUnits.length === 1 ? 'unit' : 'units'} for {gradeConfig.label}
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {filteredUnits.map((unit) => {
                const isPriority = weakStrandSet.has(unit.strandId);
                const strand = strands.find((s) => s.id === unit.strandId);
                const partLabel = unit.part === 'ICT' ? 'Part A: ICT' : unit.part === 'STEM' ? 'Part B: STEM' : null;
                const unitSpeechText = `Unit ${unit.unitNumber}: ${unit.title}. ${unit.summary}. Key points: ${unit.keyPoints.join('. ')}. Exam Focus: ${unit.examTip}`;
                return (
                  <article
                    key={`${gradeLevel}-unit-${unit.unitNumber}`}
                    className={`flex flex-col justify-between rounded-xl border bg-white p-6 ${
                      isPriority ? 'border-amber-300' : 'border-slate-200'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs font-medium text-slate-500">
                          Unit {unit.unitNumber}
                          {partLabel ? ` · ${partLabel}` : ''} · {strand?.shortTitle}
                        </div>
                        <div className="flex items-center gap-2">
                          {isPriority && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              <span>Priority Review</span>
                            </span>
                          )}
                          <SpeakButton
                            compact
                            speechId={`unit-${gradeLevel}-${unit.unitNumber}`}
                            label="Listen"
                            text={unitSpeechText}
                          />
                        </div>
                      </div>

                      <FlashcardIllustration term={unit.title} size="unit" />

                      <h2 className="text-lg font-bold text-slate-900">
                        {String(unit.unitNumber).padStart(2, '0')}. {unit.title}
                      </h2>

                      <p className="text-sm leading-relaxed text-slate-600">{unit.summary}</p>

                      <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-700">
                        {unit.keyPoints.map((pt) => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>

                      {unit.codeSnippet && (
                        <div className="overflow-hidden rounded-lg border border-slate-700 bg-slate-900 text-slate-100">
                          <div className="border-b border-slate-700 bg-slate-800/80 px-3 py-1.5 text-[11px] font-semibold text-slate-300">
                            {unit.codeSnippet.title}
                          </div>
                          <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed">
                            {unit.codeSnippet.lines.map((line, i) => (
                              <div key={`${unit.unitNumber}-line-${i}`} className="flex gap-3">
                                <span className="w-5 select-none text-right font-mono-tabular text-slate-500">
                                  {i + 1}
                                </span>
                                <span className="text-emerald-300">{line}</span>
                              </div>
                            ))}
                          </pre>
                        </div>
                      )}

                      {unit.comparisonTable && (
                        <div className="overflow-hidden rounded-lg border border-slate-200">
                          <table className="w-full border-collapse text-left text-xs">
                            <thead>
                              <tr className="border-b border-slate-200 bg-slate-50">
                                {unit.comparisonTable.headers.map((h) => (
                                  <th key={h} className="px-3 py-2 font-semibold text-slate-800">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 bg-white">
                              {unit.comparisonTable.rows.map((row, idx) => (
                                <tr key={`${row[0]}-${idx}`}>
                                  {row.map((cell, cIdx) => (
                                    <td key={`${cell}-${cIdx}`} className="px-3 py-2 text-slate-700">
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
                      <strong className="text-amber-950">Exam Focus: </strong>
                      {unit.examTip}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )
      )}

      {/* Tab 2: Grouped Topic Worksheets */}
      {activeTab === 'worksheets' && (
        <GroupedTopicWorksheets
          gradeLevel={gradeLevel}
          selectedStrandId={effectiveStrandFilter}
          onSelectStrand={(strandId) => onChangeStrandFilter(strandId)}
          onOpenNotesForStrand={(strandId) => {
            onChangeStrandFilter(strandId);
            setActiveTab('notes');
          }}
        />
      )}

      {/* Tab 3: Interactive Practice & Classroom Games */}
      {activeTab === 'practice' && (
        <InteractivePracticeDeck
          gradeLevel={gradeLevel}
          gradeLabel={gradeConfig.label}
          vocabulary={vocabulary}
          questions={questions}
          strands={strands}
          effectiveStrandFilter={effectiveStrandFilter}
          weakStrandSet={weakStrandSet}
        />
      )}

      {/* Tab 3: Exam Vocabulary */}
      {activeTab === 'vocabulary' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <div className="text-xs font-medium text-slate-600">
              Showing <span className="font-mono-tabular font-semibold text-slate-900">{filteredVocabulary.length}</span> pictorial vocabulary {filteredVocabulary.length === 1 ? 'term' : 'terms'}
            </div>
            <SpeakButton
              speechId={`vocab-all-${gradeLevel}`}
              label="Read All Vocabulary"
              stopLabel="Stop Reading"
              text={filteredVocabulary.map((item) => `${item.term}. ${item.meaning}`).join('. ')}
            />
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3">Picture</th>
                  <th className="px-4 py-3">Exam Term</th>
                  <th className="px-4 py-3">Meaning</th>
                  <th className="px-4 py-3">Curriculum Strand</th>
                  <th className="px-4 py-3 text-right">Audio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredVocabulary.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-sm text-slate-500">
                      No vocabulary terms match your current search or filter.
                    </td>
                  </tr>
                ) : (
                  filteredVocabulary.map((item) => {
                    const strand = strands.find((s) => s.id === item.strandId);
                    const isPriority = weakStrandSet.has(item.strandId);
                    return (
                      <tr key={`${gradeLevel}-${item.term}`} className="hover:bg-slate-50/70">
                        <td className="px-4 py-2.5">
                          <FlashcardIllustration term={item.term} size="thumb" />
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-900">{item.term}</td>
                        <td className="px-4 py-3 text-slate-700">{item.meaning}</td>
                        <td className="px-4 py-3 text-xs text-slate-500">
                          {strand?.shortTitle}
                          {isPriority && <span className="ml-2 font-semibold text-amber-700">· Priority</span>}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <SpeakButton
                            compact
                            speechId={`vocab-${gradeLevel}-${item.term}`}
                            label="Listen"
                            text={`${item.term}. ${item.meaning}`}
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: End-of-Term Revision Checklist */}
      {activeTab === 'checklist' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {gradeConfig.label} End-of-Term Revision Checklist
              </h2>
              <p className="text-xs text-slate-600">
                {supervisorMode
                  ? `Read-only end-of-term curriculum revision checklist for ${gradeConfig.label}.`
                  : (
                    <>
                      Tick off each skill after revising it.
                      {activeStudent ? ` Items marked Priority match ${activeStudent.name}’s weak strands.` : ''}
                    </>
                  )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <SpeakButton
                speechId={`checklist-all-${gradeLevel}`}
                label="Read Checklist"
                stopLabel="Stop Reading"
                text={filteredChecklist.map((item, idx) => `Item ${idx + 1}: ${item.text}`).join('. ')}
              />
              {!supervisorMode && (
                <div className="font-mono-tabular text-sm font-semibold text-slate-900">
                  {completedChecklistCount} / {checklist.length} Completed
                  {completedChecklistCount === checklist.length && checklist.length > 0 && (
                    <span className="ml-2 text-emerald-700">· All Done!</span>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 divide-y divide-slate-200">
            {filteredChecklist.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                No checklist items match your current search or filter.
              </div>
            ) : (
              filteredChecklist.map((item) => {
                const checked = !supervisorMode && checkedSet.has(item.id);
                const isPriority = weakStrandSet.has(item.strandId);
                const itemBody = (
                  <>
                    <div className="flex items-center gap-3 min-w-0">
                      {checked ? (
                        <CheckSquare className="h-4 w-4 text-[#059669] shrink-0" />
                      ) : (
                        <Square className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                      <span className={`text-sm ${checked ? 'text-emerald-900 line-through' : 'text-slate-800'}`}>
                        {item.text}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs shrink-0">
                      {isPriority && !checked && (
                        <span className="font-semibold text-amber-700">Priority</span>
                      )}
                      <span className="font-mono-tabular text-slate-500">
                        {item.section ? `${item.section} · ` : ''}Unit {item.unitNumber}
                      </span>
                    </div>
                  </>
                );
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 py-2.5 px-2.5 rounded-lg transition-colors ${
                      checked ? 'bg-emerald-50/60' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    {supervisorMode ? (
                      <div className="flex flex-1 items-center justify-between gap-4 text-left min-w-0 py-1">
                        {itemBody}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (!checked && isParentMode) {
                            addKidStars(1);
                            if (completedChecklistCount + 1 === checklist.length) {
                              playCelebrationFanfare();
                            } else {
                              playHappyDing();
                            }
                            void recordStudentPortalActivity({
                              activityType: 'notes',
                              summary: `Checked ${gradeConfig.label} Unit ${item.unitNumber} checklist`,
                              gradeLevel,
                              starsDelta: 1,
                            });
                          }
                          onToggleChecklistItem(item.id);
                        }}
                        className="flex flex-1 items-center justify-between gap-4 text-left min-w-0 py-1"
                      >
                        {itemBody}
                      </button>
                    )}
                    <SpeakButton
                      compact
                      speechId={`chk-${item.id}`}
                      label="Listen"
                      text={item.text}
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </section>
  );
}
