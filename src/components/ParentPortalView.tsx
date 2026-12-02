import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Award, Star, Volume2, VolumeX } from 'lucide-react';
import { getGradeConfig } from '../data/grades';
import {
  STEM_MILESTONE_BADGES,
  getKidSoundEnabled,
  getKidStars,
  getUnlockedBadges,
  setKidSoundEnabled,
  subscribeKidFeedback,
} from '../utils/kidFeedback';
import { GradeLevel, StrandId } from '../types/assessment';
import { CelebrationConfetti } from './CelebrationConfetti';
import { GroupedTopicWorksheets } from './GroupedTopicWorksheets';
import { InteractivePracticeDeck } from './InteractivePracticeDeck';
import { RevisionGuideView, RevisionTab } from './RevisionGuideView';
import { StemBadgesShelf } from './StemBadgesShelf';

export type ParentPage = 'worksheets' | 'practice' | 'notes';

interface ParentPortalViewProps {
  selectedGrade: GradeLevel | null;
  onSelectGrade: (grade: GradeLevel | null) => void;
  activePage: ParentPage;
  onChangePage: (page: ParentPage) => void;
}

const ALL_GRADES: GradeLevel[] = ['grade1', 'grade2', 'grade3', 'grade4', 'grade5', 'grade6'];
const EMPTY_WEAK_STRANDS = new Set<StrandId>();

function loadParentChecklist(gradeLevel: GradeLevel): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(`majd_parent_checklist_${gradeLevel}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function ParentPortalView({
  selectedGrade,
  onSelectGrade,
  activePage,
  onChangePage,
}: ParentPortalViewProps) {
  const [selectedStrandFilter, setSelectedStrandFilter] = useState<StrandId | 'all' | 'weak_only'>('all');
  const [checkedByGrade, setCheckedByGrade] = useState<Record<string, string[]>>({});
  const [revisionTabRequest, setRevisionTabRequest] = useState<{ tab: RevisionTab; nonce: number }>({
    tab: 'notes',
    nonce: 0,
  });
  const [stars, setStars] = useState<number>(getKidStars);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(getKidSoundEnabled);
  const [showGradeBadges, setShowGradeBadges] = useState(false);

  useEffect(() => {
    return subscribeKidFeedback(() => {
      setStars(getKidStars());
      setSoundEnabledState(getKidSoundEnabled());
    });
  }, []);

  useEffect(() => {
    setSelectedStrandFilter('all');
  }, [selectedGrade]);

  const gradeLevel = selectedGrade ?? 'grade1';
  const gradeConfig = getGradeConfig(gradeLevel);
  const { strands, units, vocabulary, questions } = gradeConfig;

  const checkedChecklistIds = useMemo(() => {
    if (checkedByGrade[gradeLevel]) return checkedByGrade[gradeLevel];
    return loadParentChecklist(gradeLevel);
  }, [checkedByGrade, gradeLevel]);

  const handleToggleChecklistItem = (id: string) => {
    const next = checkedChecklistIds.includes(id)
      ? checkedChecklistIds.filter((item) => item !== id)
      : [...checkedChecklistIds, id];
    setCheckedByGrade((prev) => ({ ...prev, [gradeLevel]: next }));
    try {
      window.localStorage.setItem(`majd_parent_checklist_${gradeLevel}`, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors cleanly
    }
  };

  const effectivePracticeFilter: StrandId | 'all' | 'weak_only' = useMemo(() => {
    if (selectedStrandFilter === 'all' || selectedStrandFilter === 'weak_only') return 'all';
    return strands.some((s) => s.id === selectedStrandFilter) ? selectedStrandFilter : 'all';
  }, [selectedStrandFilter, strands]);

  // SCREEN 1: COLOURFUL SOLID-PALETTE GRADE PICKER (NO GRADIENTS)
  const GRADE_THEMES: Record<
    GradeLevel,
    {
      num: string;
      cardBg: string;
      badgeBg: string;
      titleText: string;
      metaText: string;
      ctaText: string;
    }
  > = {
    grade1: {
      num: '1',
      cardBg: 'border-sky-200 bg-sky-50 hover:border-sky-400 hover:bg-sky-100/70',
      badgeBg: 'bg-[#0284C7] text-white',
      titleText: 'text-sky-950',
      metaText: 'text-sky-800',
      ctaText: 'text-[#0369A1]',
    },
    grade2: {
      num: '2',
      cardBg: 'border-emerald-200 bg-emerald-50 hover:border-emerald-400 hover:bg-emerald-100/70',
      badgeBg: 'bg-[#059669] text-white',
      titleText: 'text-emerald-950',
      metaText: 'text-emerald-800',
      ctaText: 'text-[#047857]',
    },
    grade3: {
      num: '3',
      cardBg: 'border-amber-200 bg-amber-50 hover:border-amber-400 hover:bg-amber-100/70',
      badgeBg: 'bg-[#D97706] text-white',
      titleText: 'text-amber-950',
      metaText: 'text-amber-800',
      ctaText: 'text-[#B45309]',
    },
    grade4: {
      num: '4',
      cardBg: 'border-rose-200 bg-rose-50 hover:border-rose-400 hover:bg-rose-100/70',
      badgeBg: 'bg-[#E11D48] text-white',
      titleText: 'text-rose-950',
      metaText: 'text-rose-800',
      ctaText: 'text-[#BE123C]',
    },
    grade5: {
      num: '5',
      cardBg: 'border-teal-200 bg-teal-50 hover:border-teal-400 hover:bg-teal-100/70',
      badgeBg: 'bg-[#0D9488] text-white',
      titleText: 'text-teal-950',
      metaText: 'text-teal-800',
      ctaText: 'text-[#0F766E]',
    },
    grade6: {
      num: '6',
      cardBg: 'border-indigo-200 bg-indigo-50 hover:border-indigo-400 hover:bg-indigo-100/70',
      badgeBg: 'bg-[#4F46E5] text-white',
      titleText: 'text-indigo-950',
      metaText: 'text-indigo-800',
      ctaText: 'text-[#4338CA]',
    },
  };

  const unlockedBadgeCount = getUnlockedBadges(stars).length;

  if (!selectedGrade) {
    return (
      <section className="mx-auto max-w-5xl space-y-8 py-2">
        <CelebrationConfetti />
        {/* Crisp Solid-Colour Banner (Zero Gradients) */}
        <div className="overflow-hidden rounded-2xl bg-[#1E3A6D] text-white">
          <div className="grid h-2 grid-cols-6">
            <div className="bg-[#0284C7]" />
            <div className="bg-[#059669]" />
            <div className="bg-[#D97706]" />
            <div className="bg-[#E11D48]" />
            <div className="bg-[#0D9488]" />
            <div className="bg-[#4F46E5]" />
          </div>
          <div className="px-6 py-8 text-center sm:px-10 sm:py-10 space-y-3">
            <div className="text-xs font-semibold text-sky-200">
              Majd International School · Home Study &amp; Revision
            </div>
            <h1 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl text-balance">
              Pick Your Class &amp; Start Playing!
            </h1>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-200">
              Choose your grade below for colourful Practice Games, picture Revision Notes, and fun Worksheets.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-sky-100">
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#34D399]" />
                <span>Practice Games</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#FBBF24]" />
                <span>Revision Notes</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#38BDF8]" />
                <span>Topic Worksheets</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                <span className="font-mono-tabular">
                  {stars > 0 ? `${stars} Stars Earned` : 'Earn Stars as You Learn!'}
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* 6 Colour-Coded Solid Grade Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_GRADES.map((g) => {
            const cfg = getGradeConfig(g);
            const theme = GRADE_THEMES[g];
            return (
              <button
                key={g}
                type="button"
                onClick={() => onSelectGrade(g)}
                className={`group flex flex-col justify-between rounded-xl border p-6 text-left transition-all duration-150 hover:-translate-y-0.5 ${theme.cardBg}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className={`text-xs font-medium ${theme.metaText}`}>
                      {cfg.subject} · <span className="font-mono-tabular">{cfg.units.length}</span> Units ·{' '}
                      <span className="font-mono-tabular">{cfg.strands.length}</span> Worksheets
                    </div>
                    <div className={`text-2xl font-bold tracking-tight ${theme.titleText}`}>
                      {cfg.label}
                    </div>
                  </div>
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-lg font-bold ${theme.badgeBg}`}
                  >
                    G{theme.num}
                  </div>
                </div>

                <div className={`mt-6 inline-flex items-center gap-1.5 text-xs font-semibold ${theme.ctaText}`}>
                  <span>Start {cfg.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Collectible STEM Milestone Badges Shelf */}
        <StemBadgesShelf stars={stars} />
      </section>
    );
  }

  // SCREEN 2: SELECTED GRADE WITH 3 SEPARATE PAGES (WORKSHEETS | PRACTICE GAMES | REVISION NOTES)
  return (
    <section className="space-y-6">
      <CelebrationConfetti />
      <div className="no-print flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {gradeConfig.label} {gradeConfig.subject}
          </h1>
          <div className="text-xs text-slate-500">
            {units.length} Revision Units · {strands.length} Topic Worksheets · {vocabulary.length} Illustrated Terms
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 whitespace-nowrap">
            <Star className="h-4 w-4 fill-amber-400 text-amber-500 shrink-0" />
            <span className="font-mono-tabular">{stars}</span>
            <span>{stars === 1 ? 'Star' : 'Stars'}</span>
          </div>

          <button
            type="button"
            onClick={() => setShowGradeBadges((prev) => !prev)}
            aria-pressed={showGradeBadges}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              showGradeBadges
                ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Award className="h-3.5 w-3.5 text-amber-600" />
            <span>
              Badges ({unlockedBadgeCount}/{STEM_MILESTONE_BADGES.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setKidSoundEnabled(!soundEnabled)}
            aria-pressed={soundEnabled}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              soundEnabled
                ? 'border-sky-200 bg-sky-50 text-sky-900 hover:bg-sky-100'
                : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          <select
            aria-label="Switch class grade"
            value={gradeLevel}
            onChange={(e) => onSelectGrade(e.target.value as GradeLevel)}
            className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 focus:border-[#1E3A6D] focus:outline-none"
          >
            {ALL_GRADES.map((g) => (
              <option key={g} value={g}>
                {getGradeConfig(g).label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showGradeBadges && <StemBadgesShelf stars={stars} compact />}

      {/* PAGE 1: WORKSHEETS */}
      {activePage === 'worksheets' && (
        <GroupedTopicWorksheets
          gradeLevel={gradeLevel}
          selectedStrandId={selectedStrandFilter}
          onSelectStrand={(strandId) => setSelectedStrandFilter(strandId)}
          onOpenNotesForStrand={(strandId) => {
            setSelectedStrandFilter(strandId);
            setRevisionTabRequest((prev) => ({ tab: 'notes', nonce: prev.nonce + 1 }));
            onChangePage('notes');
          }}
        />
      )}

      {/* PAGE 1: PRACTICE GAMES */}
      {activePage === 'practice' && (
        <InteractivePracticeDeck
          gradeLevel={gradeLevel}
          gradeLabel={gradeConfig.label}
          vocabulary={vocabulary}
          questions={questions}
          strands={strands}
          effectiveStrandFilter={effectivePracticeFilter}
          weakStrandSet={EMPTY_WEAK_STRANDS}
          hideHeader={true}
        />
      )}

      {/* PAGE 3: REVISION NOTES (Summary Notes, Vocabulary, Checklist) */}
      {activePage === 'notes' && (
        <RevisionGuideView
          gradeLevel={gradeLevel}
          onChangeGradeLevel={(g) => onSelectGrade(g)}
          selectedStrandFilter={selectedStrandFilter}
          onChangeStrandFilter={setSelectedStrandFilter}
          checkedChecklistIds={checkedChecklistIds}
          onToggleChecklistItem={handleToggleChecklistItem}
          isParentMode={true}
          externalTabRequest={revisionTabRequest}
        />
      )}
    </section>
  );
}
