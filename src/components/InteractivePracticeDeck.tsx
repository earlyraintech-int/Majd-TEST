import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  Delete,
  Eye,
  EyeOff,
  Flame,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Lightbulb,
  Lock,
  Play,
  Puzzle,
  RotateCcw,
  Shuffle,
  Sparkles,
  Square,
  Star,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  Wand2,
  XCircle,
} from 'lucide-react';
import { useSpeech } from '../context/SpeechContext';
import { GRADE_SORTER_CHALLENGES, SorterChallenge } from '../data/practiceChallenges';
import { isStemLabSupportedGrade } from '../data/stemLabTasks';
import { GradeLevel, PortalControlActivityId, Question, StrandId, StrandInfo, VocabularyTerm } from '../types/assessment';
import {
  addKidStars,
  getBeatClockBest,
  playCelebrationFanfare,
  playGentleTryAgain,
  playHappyDing,
  saveBeatClockBest,
} from '../utils/kidFeedback';
import { recordStudentPortalActivity } from '../services/studentCodeService';
import {
  WordScrambleItem,
  buildExpandedPracticePool,
  buildWordScrambleItems,
  drawNonRepeatingQuestions,
  scrambleWordLetters,
  shuffleList,
} from '../utils/practiceQuestionGenerator';
import { FlashcardIllustration } from './FlashcardIllustration';
import { QuestionPromptCard } from './PromptWithKeywordEmphasis';
import { QuestionVisualCard } from './QuestionVisualCard';
import { SpeakButton } from './SpeakButton';
import { StemLabView } from './StemLabView';

type PracticeMode = 'flashcards' | 'match' | 'sorter' | 'challenge' | 'beatclock' | 'scramble' | 'stemlab';

const MODE_LABELS: Record<PracticeMode, string> = {
  flashcards: 'Flashcards',
  match: 'Term Match',
  sorter: 'Category Sorter',
  challenge: 'Quick Challenge',
  beatclock: 'Beat the Clock',
  scramble: 'Word Scramble',
  stemlab: 'STEM Lab',
};

interface InteractivePracticeDeckProps {
  gradeLevel: GradeLevel;
  gradeLabel: string;
  vocabulary: VocabularyTerm[];
  questions: Question[];
  strands: StrandInfo[];
  effectiveStrandFilter: StrandId | 'all' | 'weak_only';
  weakStrandSet: Set<StrandId>;
  weakStrandIds?: StrandId[];
  hideHeader?: boolean;
  disabledActivities?: PortalControlActivityId[];
  lastCompletedActivityKey?: string;
  canSwitchToOtherActivity?: boolean;
  onOpenWorksheets?: () => void;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function InteractivePracticeDeck({
  gradeLevel,
  gradeLabel,
  vocabulary,
  questions,
  strands,
  effectiveStrandFilter,
  weakStrandSet,
  weakStrandIds = [],
  hideHeader = false,
  disabledActivities = [],
  lastCompletedActivityKey,
  canSwitchToOtherActivity = false,
  onOpenWorksheets,
}: InteractivePracticeDeckProps) {
  const supportsStemLab = isStemLabSupportedGrade(gradeLevel);

  const disabledActivitySet = useMemo(() => new Set<PortalControlActivityId>(disabledActivities), [disabledActivities]);
  const unlockedModes = useMemo<PracticeMode[]>(() => {
    const base: PracticeMode[] = ['flashcards', 'match', 'sorter', 'challenge', 'beatclock', 'scramble'];
    if (supportsStemLab) base.push('stemlab');
    return base.filter((m) => !disabledActivitySet.has(m));
  }, [supportsStemLab, disabledActivitySet]);

  const activeCooldownKey = canSwitchToOtherActivity ? lastCompletedActivityKey : undefined;
  const isModeCooldownBlocked = (m: PracticeMode) =>
    Boolean(activeCooldownKey && activeCooldownKey === `practice:${m}`);

  const [mode, setMode] = useState<PracticeMode>(() => {
    const initialBlockedKey = canSwitchToOtherActivity ? lastCompletedActivityKey : undefined;
    if (initialBlockedKey) {
      const nonBlocked = unlockedModes.find((m) => `practice:${m}` !== initialBlockedKey);
      if (nonBlocked) return nonBlocked;
    }
    return unlockedModes[0] ?? 'flashcards';
  });

  const prevGradeForModeRef = useRef<GradeLevel>(gradeLevel);

  const weakPriorityRank = useMemo(() => {
    const rankMap = new Map<StrandId, number>();
    weakStrandIds.forEach((id, idx) => rankMap.set(id, idx));
    return rankMap;
  }, [weakStrandIds]);

  useEffect(() => {
    const gradeChanged = prevGradeForModeRef.current !== gradeLevel;
    prevGradeForModeRef.current = gradeLevel;

    const teacherLockedCurrent = (!supportsStemLab && mode === 'stemlab') || disabledActivitySet.has(mode);
    const cooldownOnGradeChange = gradeChanged && isModeCooldownBlocked(mode);

    if (teacherLockedCurrent || cooldownOnGradeChange) {
      const nextMode = unlockedModes.find((m) => !isModeCooldownBlocked(m)) ?? unlockedModes[0];
      if (nextMode && nextMode !== mode) {
        setMode(nextMode);
      }
    }
  }, [gradeLevel, supportsStemLab, mode, disabledActivitySet, unlockedModes, activeCooldownKey]);

  // -------------------------------------------------------------------------
  // Filtered Vocabulary & Questions matching the active Strand/Weakness Filter
  // -------------------------------------------------------------------------
  const activeVocabulary = useMemo(() => {
    const filtered = vocabulary.filter((v) => {
      if (effectiveStrandFilter === 'weak_only' && weakStrandSet.size > 0) {
        return weakStrandSet.has(v.strandId);
      }
      if (effectiveStrandFilter !== 'all' && effectiveStrandFilter !== 'weak_only') {
        return v.strandId === effectiveStrandFilter;
      }
      return true;
    });
    const base = filtered.length > 0 ? filtered : vocabulary;
    if (weakStrandSet.size === 0 && weakPriorityRank.size === 0) return base;
    return [...base].sort((a, b) => {
      const rankA = weakPriorityRank.get(a.strandId) ?? (weakStrandSet.has(a.strandId) ? 99 : 999);
      const rankB = weakPriorityRank.get(b.strandId) ?? (weakStrandSet.has(b.strandId) ? 99 : 999);
      return rankA - rankB;
    });
  }, [vocabulary, effectiveStrandFilter, weakStrandSet, weakPriorityRank]);

  const activeQuestions = useMemo(() => {
    const filtered = questions.filter((q) => {
      if (effectiveStrandFilter === 'weak_only' && weakStrandSet.size > 0) {
        return weakStrandSet.has(q.strandId);
      }
      if (effectiveStrandFilter !== 'all' && effectiveStrandFilter !== 'weak_only') {
        return q.strandId === effectiveStrandFilter;
      }
      return true;
    });
    const base = filtered.length > 0 ? filtered : questions;
    if (weakStrandSet.size === 0 && weakPriorityRank.size === 0) return base;
    return [...base].sort((a, b) => {
      const rankA = weakPriorityRank.get(a.strandId) ?? (weakStrandSet.has(a.strandId) ? 99 : 999);
      const rankB = weakPriorityRank.get(b.strandId) ?? (weakStrandSet.has(b.strandId) ? 99 : 999);
      return rankA - rankB;
    });
  }, [questions, effectiveStrandFilter, weakStrandSet, weakPriorityRank]);

  const expandedPracticeQuestions = useMemo(
    () =>
      buildExpandedPracticePool(
        gradeLevel,
        activeQuestions,
        activeVocabulary,
        effectiveStrandFilter,
        weakStrandSet,
      ),
    [gradeLevel, activeQuestions, activeVocabulary, effectiveStrandFilter, weakStrandSet],
  );

  // -------------------------------------------------------------------------
  // MODE 1: Flashcards Studio State
  // -------------------------------------------------------------------------
  const [cardQueue, setCardQueue] = useState<VocabularyTerm[]>(activeVocabulary);
  const [cardIdx, setCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredTerms, setMasteredTerms] = useState<string[]>([]);
  const [flashcardView, setFlashcardView] = useState<'single' | 'grid'>('single');
  const [pictureQuiz, setPictureQuiz] = useState(false);
  const [gridFlippedTerms, setGridFlippedTerms] = useState<Record<string, boolean>>({});

  // Shared Browser Web Speech API Voice Reader
  const {
    supported: speechSupported,
    isSpeaking,
    activeSpeechId,
    speak,
    stop: stopSpeaking,
  } = useSpeech();
  const [autoRead, setAutoRead] = useState(false);

  useEffect(() => {
    setCardQueue(activeVocabulary);
    setCardIdx(0);
    setIsFlipped(false);
    setMasteredTerms([]);
    setGridFlippedTerms({});
    return () => {
      stopSpeaking();
    };
  }, [activeVocabulary, gradeLevel, stopSpeaking]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    return () => {
      stopSpeaking();
    };
  }, [mode, stopSpeaking]);

  const currentCard = cardQueue[cardIdx];
  const currentCardStrand = strands.find((s) => s.id === currentCard?.strandId);
  const flashcardSpeechId = currentCard
    ? `flashcard-${gradeLevel}-${currentCard.term}-${isFlipped ? 'back' : 'front'}`
    : 'flashcard-none';
  const isFlashcardSpeaking = isSpeaking && activeSpeechId === flashcardSpeechId;

  const activeCardSpeechText = currentCard
    ? isFlipped
      ? `${currentCard.term}. ${currentCard.meaning}`
      : pictureQuiz
        ? 'What ICT or STEM term does this picture show?'
        : `${currentCard.term}. ${currentCard.meaning}`
    : '';

  useEffect(() => {
    if (!speechSupported || mode !== 'flashcards' || flashcardView !== 'single' || !currentCard) return;
    if (autoRead && activeCardSpeechText) {
      speak(activeCardSpeechText, flashcardSpeechId);
      return () => {
        stopSpeaking();
      };
    }
    return undefined;
  }, [
    autoRead,
    mode,
    flashcardView,
    currentCard,
    activeCardSpeechText,
    flashcardSpeechId,
    speechSupported,
    speak,
    stopSpeaking,
  ]);

  const handleToggleSpeak = () => {
    if (isFlashcardSpeaking) {
      stopSpeaking();
    } else if (activeCardSpeechText) {
      speak(activeCardSpeechText, flashcardSpeechId);
    }
  };

  const handleMarkCardGotIt = () => {
    if (!currentCard) return;

    if (!masteredTerms.includes(currentCard.term)) {
      setMasteredTerms((prev) => [...prev, currentCard.term]);
    }

    const nextQueue = cardQueue.filter((_, i) => i !== cardIdx);

    if (nextQueue.length === 0) {
      playCelebrationFanfare();
      void recordStudentPortalActivity({
        activityType: 'flashcard',
        summary: `Reviewed ${gradeLabel} Flashcards (${activeVocabulary.length} terms)`,
        gradeLevel,
        starsDelta: 0,
        completedActivityKey: 'practice:flashcards',
      });
    } else {
      playHappyDing();
    }

    setCardQueue(nextQueue);
    setCardIdx((prev) => (nextQueue.length > 0 ? prev % nextQueue.length : 0));
    setIsFlipped(false);
  };

  const handleReviewCardAgain = () => {
    if (!currentCard) return;
    setIsFlipped(false);
    if (cardQueue.length <= 1) return;
    const remaining = cardQueue.filter((_, i) => i !== cardIdx);
    const insertPos = Math.min(cardIdx + 2, remaining.length);
    const nextQueue = [
      ...remaining.slice(0, insertPos),
      currentCard,
      ...remaining.slice(insertPos),
    ];
    setCardQueue(nextQueue);
    setCardIdx(cardIdx < remaining.length ? cardIdx : 0);
  };

  const handleShuffleDeck = () => {
    const remaining = activeVocabulary.filter((v) => !masteredTerms.includes(v.term));
    const source = remaining.length > 0 ? remaining : activeVocabulary;
    if (remaining.length === 0) {
      setMasteredTerms([]);
    }
    setCardQueue(shuffleArray(source));
    setCardIdx(0);
    setIsFlipped(false);
  };

  const handleResetDeck = () => {
    setCardQueue(activeVocabulary);
    setCardIdx(0);
    setIsFlipped(false);
    setMasteredTerms([]);
    setGridFlippedTerms({});
  };

  // -------------------------------------------------------------------------
  // MODE 2: Term Match Challenge State
  // -------------------------------------------------------------------------
  const [matchRoundTerms, setMatchRoundTerms] = useState<VocabularyTerm[]>([]);
  const [matchMeaningsOrder, setMatchMeaningsOrder] = useState<VocabularyTerm[]>([]);
  const [selectedTerm, setSelectedTerm] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [matchWrongPair, setMatchWrongPair] = useState<{ term: string; meaningTerm: string } | null>(null);
  const [matchAttempts, setMatchAttempts] = useState(0);
  const [matchStreak, setMatchStreak] = useState(0);

  const startNewMatchRound = (source: VocabularyTerm[]) => {
    const picked = shuffleArray(source).slice(0, Math.min(5, source.length));
    setMatchRoundTerms(picked);
    setMatchMeaningsOrder(shuffleArray(picked));
    setSelectedTerm(null);
    setMatchedPairs([]);
    setMatchWrongPair(null);
    setMatchAttempts(0);
  };

  useEffect(() => {
    startNewMatchRound(activeVocabulary);
  }, [activeVocabulary, gradeLevel]);

  const handlePickMeaning = (meaningItem: VocabularyTerm) => {
    if (!selectedTerm || matchedPairs.includes(meaningItem.term)) return;
    setMatchAttempts((prev) => prev + 1);
    if (selectedTerm === meaningItem.term) {
      const nextMatched = [...matchedPairs, selectedTerm];
      setMatchedPairs(nextMatched);
      setMatchStreak((prev) => prev + 1);
      setSelectedTerm(null);
      setMatchWrongPair(null);
      addKidStars(1);
      if (nextMatched.length === matchRoundTerms.length && matchRoundTerms.length > 0) {
        playCelebrationFanfare();
        void recordStudentPortalActivity({
          activityType: 'game',
          summary: `Finished ${gradeLabel} Term Match (${matchRoundTerms.length} pairs)`,
          gradeLevel,
          starsDelta: Math.min(100, matchRoundTerms.length),
          completedActivityKey: 'practice:match',
        });
      } else {
        playHappyDing();
      }
    } else {
      setMatchStreak(0);
      playGentleTryAgain();
      setMatchWrongPair({ term: selectedTerm, meaningTerm: meaningItem.term });
      window.setTimeout(() => {
        setMatchWrongPair(null);
      }, 650);
    }
  };

  // -------------------------------------------------------------------------
  // MODE 3: Category Sorter State
  // -------------------------------------------------------------------------
  const gradeSorters: SorterChallenge[] = GRADE_SORTER_CHALLENGES[gradeLevel] ?? GRADE_SORTER_CHALLENGES.grade3;
  const [sorterIdx, setSorterIdx] = useState(0);
  const [sorterItems, setSorterItems] = useState(() => shuffleArray(gradeSorters[0].items));
  const [sorterItemPos, setSorterItemPos] = useState(0);
  const [sorterFeedback, setSorterFeedback] = useState<{
    correct: boolean;
    chosen: 'left' | 'right';
    reason: string;
  } | null>(null);
  const [sorterScore, setSorterScore] = useState(0);

  useEffect(() => {
    setSorterIdx(0);
    setSorterItems(shuffleArray(gradeSorters[0].items));
    setSorterItemPos(0);
    setSorterFeedback(null);
    setSorterScore(0);
  }, [gradeLevel, gradeSorters]);

  const activeSorter = gradeSorters[sorterIdx] ?? gradeSorters[0];
  const currentSortItem = sorterItems[sorterItemPos];
  const sorterCompleted = sorterItemPos >= sorterItems.length;

  const handleSelectSorterSet = (nextIdx: number) => {
    const target = gradeSorters[nextIdx];
    setSorterIdx(nextIdx);
    setSorterItems(shuffleArray(target.items));
    setSorterItemPos(0);
    setSorterFeedback(null);
    setSorterScore(0);
  };

  const handleChooseBucket = (bucket: 'left' | 'right') => {
    if (!currentSortItem || sorterFeedback) return;
    const isCorrect = currentSortItem.bucket === bucket;
    if (isCorrect) {
      setSorterScore((prev) => prev + 1);
      addKidStars(1);
      playHappyDing();
    } else {
      playGentleTryAgain();
    }
    setSorterFeedback({
      correct: isCorrect,
      chosen: bucket,
      reason: currentSortItem.reason,
    });
  };

  const handleNextSorterItem = () => {
    const nextPos = sorterItemPos + 1;
    setSorterFeedback(null);
    setSorterItemPos(nextPos);
    if (nextPos >= sorterItems.length) {
      addKidStars(2);
      playCelebrationFanfare();
      void recordStudentPortalActivity({
        activityType: 'game',
        summary: `Completed ${gradeLabel} Category Sorter (${sorterScore}/${sorterItems.length})`,
        gradeLevel,
        starsDelta: Math.min(100, sorterScore + 2),
        completedActivityKey: 'practice:sorter',
      });
    }
  };

  // -------------------------------------------------------------------------
  // MODE 4: Rapid-Fire Quick Challenge State (Non-Repeating Expanded Pool)
  // -------------------------------------------------------------------------
  const [challengeSet, setChallengeSet] = useState<Question[]>([]);
  const [challengePos, setChallengePos] = useState(0);
  const [challengeChoice, setChallengeChoice] = useState<number | null>(null);
  const [challengeCorrectCount, setChallengeCorrectCount] = useState(0);
  const [challengeStreak, setChallengeStreak] = useState(0);
  const [challengeBestStreak, setChallengeBestStreak] = useState(0);
  const prevChallengeIdsRef = useRef<string[]>([]);

  const startNewChallengeRound = (source: Question[]) => {
    const picked = drawNonRepeatingQuestions(gradeLevel, source, 8, prevChallengeIdsRef.current);
    prevChallengeIdsRef.current = picked.map((q) => q.id);
    setChallengeSet(picked);
    setChallengePos(0);
    setChallengeChoice(null);
    setChallengeCorrectCount(0);
    setChallengeStreak(0);
  };

  useEffect(() => {
    startNewChallengeRound(expandedPracticeQuestions);
    setChallengeBestStreak(0);
  }, [expandedPracticeQuestions, gradeLevel]);

  const activeChallengeQ = challengeSet[challengePos];
  const challengeFinished = challengeSet.length > 0 && challengePos >= challengeSet.length;

  const handleAnswerChallenge = (optIdx: number) => {
    if (!activeChallengeQ || challengeChoice !== null) return;
    setChallengeChoice(optIdx);
    if (optIdx === activeChallengeQ.correctIndex) {
      setChallengeCorrectCount((prev) => prev + 1);
      setChallengeStreak((prev) => {
        const next = prev + 1;
        setChallengeBestStreak((best) => Math.max(best, next));
        return next;
      });
      addKidStars(1);
      playHappyDing();
    } else {
      setChallengeStreak(0);
      playGentleTryAgain();
    }
  };

  const handleNextChallengeQ = () => {
    const nextPos = challengePos + 1;
    setChallengeChoice(null);
    setChallengePos(nextPos);
    if (nextPos >= challengeSet.length) {
      addKidStars(2);
      playCelebrationFanfare();
      void recordStudentPortalActivity({
        activityType: 'game',
        summary: `Completed ${gradeLabel} Quiz Challenge (${challengeCorrectCount}/${challengeSet.length})`,
        gradeLevel,
        starsDelta: Math.min(100, challengeCorrectCount + 2),
        completedActivityKey: 'practice:challenge',
      });
    }
  };

  // -------------------------------------------------------------------------
  // MODE 5: Timed "Beat the Clock" 60-Second Bonus Round State
  // -------------------------------------------------------------------------
  const [clockPhase, setClockPhase] = useState<'ready' | 'playing' | 'finished'>('ready');
  const [clockSecondsLeft, setClockSecondsLeft] = useState(60);
  const [clockQueue, setClockQueue] = useState<Question[]>([]);
  const [clockPos, setClockPos] = useState(0);
  const [clockChoice, setClockChoice] = useState<number | null>(null);
  const [clockScore, setClockScore] = useState(0);
  const [clockAnsweredCount, setClockAnsweredCount] = useState(0);
  const [clockStreak, setClockStreak] = useState(0);
  const [clockBestScore, setClockBestScore] = useState(() => getBeatClockBest(gradeLevel));
  const [clockIsNewBest, setClockIsNewBest] = useState(false);
  const [clockBonusAwarded, setClockBonusAwarded] = useState(0);
  const clockAdvanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setClockPhase('ready');
    setClockSecondsLeft(60);
    setClockChoice(null);
    setClockScore(0);
    setClockAnsweredCount(0);
    setClockStreak(0);
    setClockBestScore(getBeatClockBest(gradeLevel));
    setClockIsNewBest(false);
    setClockBonusAwarded(0);
    if (clockAdvanceTimerRef.current !== null) {
      window.clearTimeout(clockAdvanceTimerRef.current);
      clockAdvanceTimerRef.current = null;
    }
  }, [gradeLevel, expandedPracticeQuestions]);

  useEffect(() => {
    if (mode !== 'beatclock' && clockPhase === 'playing') {
      setClockPhase('ready');
      setClockSecondsLeft(60);
      setClockChoice(null);
      if (clockAdvanceTimerRef.current !== null) {
        window.clearTimeout(clockAdvanceTimerRef.current);
        clockAdvanceTimerRef.current = null;
      }
    }
  }, [mode, clockPhase]);

  useEffect(() => {
    if (clockPhase !== 'playing') return undefined;
    const intervalId = window.setInterval(() => {
      setClockSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [clockPhase]);

  useEffect(() => {
    if (clockPhase !== 'playing' || clockSecondsLeft > 0) return;
    if (clockAdvanceTimerRef.current !== null) {
      window.clearTimeout(clockAdvanceTimerRef.current);
      clockAdvanceTimerRef.current = null;
    }
    const prevBest = getBeatClockBest(gradeLevel);
    const beatPrev = clockScore > prevBest && clockScore > 0;
    const nextBest = saveBeatClockBest(gradeLevel, clockScore);
    const bonus = beatPrev ? 3 : clockScore >= 3 ? 2 : clockScore > 0 ? 1 : 0;
    if (bonus > 0) {
      addKidStars(bonus);
    }
    if (clockScore > 0) {
      playCelebrationFanfare();
    } else {
      playGentleTryAgain();
    }
    void recordStudentPortalActivity({
      activityType: 'game',
      summary: `Beat the Clock: ${clockScore} right in 60s (${gradeLabel})`,
      gradeLevel,
      starsDelta: Math.min(100, clockScore + bonus),
      completedActivityKey: 'practice:beatclock',
    });
    setClockBestScore(nextBest);
    setClockIsNewBest(beatPrev);
    setClockBonusAwarded(bonus);
    setClockPhase('finished');
  }, [clockPhase, clockSecondsLeft, clockScore, gradeLevel, gradeLabel]);

  useEffect(() => {
    return () => {
      if (clockAdvanceTimerRef.current !== null) {
        window.clearTimeout(clockAdvanceTimerRef.current);
      }
    };
  }, []);

  const startBeatClockRound = () => {
    if (clockAdvanceTimerRef.current !== null) {
      window.clearTimeout(clockAdvanceTimerRef.current);
      clockAdvanceTimerRef.current = null;
    }
    const drawn = drawNonRepeatingQuestions(
      gradeLevel,
      expandedPracticeQuestions,
      Math.min(24, expandedPracticeQuestions.length),
    );
    setClockQueue(drawn);
    setClockPos(0);
    setClockChoice(null);
    setClockScore(0);
    setClockAnsweredCount(0);
    setClockStreak(0);
    setClockSecondsLeft(60);
    setClockIsNewBest(false);
    setClockBonusAwarded(0);
    setClockPhase('playing');
  };

  const activeClockQ = clockQueue[clockPos];

  const handleAnswerBeatClock = (optIdx: number) => {
    if (clockPhase !== 'playing' || !activeClockQ || clockChoice !== null) return;
    setClockChoice(optIdx);
    setClockAnsweredCount((prev) => prev + 1);
    if (optIdx === activeClockQ.correctIndex) {
      setClockScore((prev) => prev + 1);
      setClockStreak((prev) => prev + 1);
      addKidStars(1);
      playHappyDing();
    } else {
      setClockStreak(0);
      playGentleTryAgain();
    }

    clockAdvanceTimerRef.current = window.setTimeout(() => {
      setClockChoice(null);
      setClockPos((prev) => {
        const nextPos = prev + 1;
        if (nextPos >= clockQueue.length) {
          setClockQueue(
            drawNonRepeatingQuestions(
              gradeLevel,
              expandedPracticeQuestions,
              Math.min(24, expandedPracticeQuestions.length),
            ),
          );
          return 0;
        }
        return nextPos;
      });
    }, 420);
  };

  // -------------------------------------------------------------------------
  // MODE 6: Word Scramble State
  // -------------------------------------------------------------------------
  const scramblePool = useMemo(
    () => buildWordScrambleItems(activeVocabulary, strands),
    [activeVocabulary, strands],
  );
  const [scrambleRound, setScrambleRound] = useState<WordScrambleItem[]>([]);
  const [scramblePos, setScramblePos] = useState(0);
  const [scrambledTiles, setScrambledTiles] = useState<string[]>([]);
  const [pickedTileIndices, setPickedTileIndices] = useState<number[]>([]);
  const [scrambleSolved, setScrambleSolved] = useState(false);
  const [scrambleWrong, setScrambleWrong] = useState(false);
  const [scrambleCorrectCount, setScrambleCorrectCount] = useState(0);
  const prevScrambleWordsRef = useRef<string[]>([]);

  const loadScrambleWord = (item?: WordScrambleItem) => {
    if (!item) {
      setScrambledTiles([]);
      setPickedTileIndices([]);
      setScrambleSolved(false);
      setScrambleWrong(false);
      return;
    }
    setScrambledTiles(scrambleWordLetters(item.word));
    setPickedTileIndices([]);
    setScrambleSolved(false);
    setScrambleWrong(false);
  };

  const startNewScrambleRound = (pool: WordScrambleItem[]) => {
    const unseen = pool.filter((item) => !prevScrambleWordsRef.current.includes(item.word));
    const source = unseen.length >= Math.min(6, pool.length) ? unseen : pool;
    const picked = shuffleList(source).slice(0, Math.min(6, source.length));
    prevScrambleWordsRef.current = picked.map((p) => p.word);
    setScrambleRound(picked);
    setScramblePos(0);
    setScrambleCorrectCount(0);
    loadScrambleWord(picked[0]);
  };

  useEffect(() => {
    startNewScrambleRound(scramblePool);
  }, [scramblePool, gradeLevel]);

  const activeScrambleItem = scrambleRound[scramblePos];
  const scrambleFinished = scrambleRound.length > 0 && scramblePos >= scrambleRound.length;

  const evaluatePickedLetters = (nextPicked: number[]) => {
    if (!activeScrambleItem) return;
    if (nextPicked.length === activeScrambleItem.word.length) {
      const formed = nextPicked.map((idx) => scrambledTiles[idx]).join('');
      if (formed === activeScrambleItem.word) {
        setScrambleSolved(true);
        setScrambleWrong(false);
        setScrambleCorrectCount((prev) => prev + 1);
        addKidStars(1);
        playHappyDing();
      } else {
        setScrambleWrong(true);
        playGentleTryAgain();
      }
    } else {
      setScrambleWrong(false);
    }
  };

  const handlePickScrambleTile = (tileIdx: number) => {
    if (!activeScrambleItem || scrambleSolved || pickedTileIndices.includes(tileIdx)) return;
    if (pickedTileIndices.length >= activeScrambleItem.word.length) return;
    const nextPicked = [...pickedTileIndices, tileIdx];
    setPickedTileIndices(nextPicked);
    evaluatePickedLetters(nextPicked);
  };

  const handleRemoveScrambleSlot = (slotIdx: number) => {
    if (scrambleSolved) return;
    const nextPicked = pickedTileIndices.filter((_, i) => i !== slotIdx);
    setPickedTileIndices(nextPicked);
    setScrambleWrong(false);
  };

  const handleHintScramble = () => {
    if (!activeScrambleItem || scrambleSolved) return;
    // Keep only matching prefix letters, then place the next correct letter
    let validPrefixLen = 0;
    while (
      validPrefixLen < pickedTileIndices.length &&
      scrambledTiles[pickedTileIndices[validPrefixLen]] === activeScrambleItem.word[validPrefixLen]
    ) {
      validPrefixLen += 1;
    }
    const basePicked = pickedTileIndices.slice(0, validPrefixLen);
    const neededChar = activeScrambleItem.word[validPrefixLen];
    const matchingTileIdx = scrambledTiles.findIndex(
      (ch, idx) => ch === neededChar && !basePicked.includes(idx),
    );
    if (matchingTileIdx === -1) return;
    const nextPicked = [...basePicked, matchingTileIdx];
    setPickedTileIndices(nextPicked);
    evaluatePickedLetters(nextPicked);
  };

  const handleNextScrambleWord = () => {
    const nextPos = scramblePos + 1;
    setScramblePos(nextPos);
    if (nextPos >= scrambleRound.length) {
      addKidStars(2);
      playCelebrationFanfare();
      void recordStudentPortalActivity({
        activityType: 'game',
        summary: `Solved ${scrambleCorrectCount}/${scrambleRound.length} Word Scrambles (${gradeLabel})`,
        gradeLevel,
        starsDelta: Math.min(100, scrambleCorrectCount + 2),
        completedActivityKey: 'practice:scramble',
      });
    } else {
      loadScrambleWord(scrambleRound[nextPos]);
    }
  };

  useEffect(() => {
    if (mode !== 'scramble' || scrambleFinished || !activeScrambleItem) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }

      if (e.key === 'Enter' && scrambleSolved) {
        e.preventDefault();
        handleNextScrambleWord();
        return;
      }
      if (e.key === 'Backspace' && !scrambleSolved && pickedTileIndices.length > 0) {
        e.preventDefault();
        handleRemoveScrambleSlot(pickedTileIndices.length - 1);
        return;
      }
      if (/^[a-zA-Z]$/.test(e.key) && !scrambleSolved) {
        const ch = e.key.toUpperCase();
        const availableIdx = scrambledTiles.findIndex(
          (tileChar, idx) => tileChar === ch && !pickedTileIndices.includes(idx),
        );
        if (availableIdx !== -1) {
          e.preventDefault();
          handlePickScrambleTile(availableIdx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const otherModeOptions = unlockedModes
    .filter((m) => !isModeCooldownBlocked(m))
    .map((m) => ({ id: m, label: MODE_LABELS[m] }));

  const renderCooldownSwitchButtons = (compact = false) => (
    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
      {otherModeOptions.slice(0, compact ? 3 : 4).map((opt) => (
        <button
          key={`cooldown-switch-${opt.id}`}
          type="button"
          onClick={() => setMode(opt.id)}
          className={`inline-flex ${compact ? 'min-h-[36px]' : 'min-h-[38px]'} items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100/70 whitespace-nowrap shrink-0`}
        >
          <span>Play {opt.label}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      ))}
      {onOpenWorksheets && (
        <button
          type="button"
          onClick={onOpenWorksheets}
          className={`inline-flex ${compact ? 'min-h-[36px]' : 'min-h-[38px]'} items-center gap-1.5 rounded-lg bg-[#D97706] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#B45309] whitespace-nowrap shrink-0`}
        >
          <span>Go to Worksheets</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );

  const renderModeCooldownCard = (modeTitle: string) => (
    <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-8 text-center space-y-4">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
        <Clock className="h-6 w-6" />
      </div>
      <div className="space-y-1.5">
        <h3 className="text-base font-bold text-slate-900">Try Another Activity First!</h3>
        <p className="mx-auto max-w-md text-xs leading-relaxed text-slate-700">
          You just completed <strong>{modeTitle}</strong>. Complete any other practice game or worksheet first before
          repeating this one!
        </p>
      </div>
      {renderCooldownSwitchButtons(false)}
    </div>
  );

  const renderCompletionCooldownNotice = (modeTitle: string) => (
    <div className="mt-2 space-y-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-center">
      <div className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-amber-950">
        <Clock className="h-3.5 w-3.5 text-amber-700 shrink-0" />
        <span>Complete another activity before repeating {modeTitle}.</span>
      </div>
      {renderCooldownSwitchButtons(true)}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Mode Switcher & Activity Header */}
      <div
        className={
          hideHeader
            ? `grid grid-cols-2 gap-3 sm:grid-cols-3 ${supportsStemLab ? 'lg:grid-cols-7' : 'lg:grid-cols-6'}`
            : 'flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5'
        }
      >
        {!hideHeader && (
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {gradeLabel} Interactive Practice & Classroom Games
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Hands-on activities for class participation or independent study—instant feedback without affecting saved
              exam scores.
            </p>
          </div>
        )}

        <div className={hideHeader ? 'contents' : 'flex flex-wrap items-center gap-2'}>
          <button
            type="button"
            disabled={disabledActivitySet.has('flashcards')}
            title={
              disabledActivitySet.has('flashcards')
                ? 'Locked by teacher'
                : isModeCooldownBlocked('flashcards')
                  ? 'Completed last — complete another activity first before repeating'
                  : undefined
            }
            onClick={() => setMode('flashcards')}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              disabledActivitySet.has('flashcards')
                ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-75'
                : mode === 'flashcards'
                  ? 'border-[#0284C7] bg-[#0284C7] text-white'
                  : isModeCooldownBlocked('flashcards')
                    ? 'border-amber-200 bg-amber-50/70 text-amber-900 hover:border-amber-300'
                    : 'border-sky-200 bg-sky-50 text-sky-900 hover:border-sky-400 hover:bg-sky-100'
            }`}
          >
            {disabledActivitySet.has('flashcards') ? (
              <Lock className="h-3.5 w-3.5 shrink-0" />
            ) : isModeCooldownBlocked('flashcards') ? (
              <Clock className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Layers className="h-4 w-4 shrink-0" />
            )}
            <span>Flashcards</span>
          </button>
          <button
            type="button"
            disabled={disabledActivitySet.has('match')}
            title={
              disabledActivitySet.has('match')
                ? 'Locked by teacher'
                : isModeCooldownBlocked('match')
                  ? 'Completed last — complete another activity first before repeating'
                  : undefined
            }
            onClick={() => setMode('match')}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              disabledActivitySet.has('match')
                ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-75'
                : mode === 'match'
                  ? 'border-[#059669] bg-[#059669] text-white'
                  : isModeCooldownBlocked('match')
                    ? 'border-amber-200 bg-amber-50/70 text-amber-900 hover:border-amber-300'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-900 hover:border-emerald-400 hover:bg-emerald-100'
            }`}
          >
            {disabledActivitySet.has('match') ? (
              <Lock className="h-3.5 w-3.5 shrink-0" />
            ) : isModeCooldownBlocked('match') ? (
              <Clock className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Puzzle className="h-4 w-4 shrink-0" />
            )}
            <span>Term Match</span>
          </button>
          <button
            type="button"
            disabled={disabledActivitySet.has('sorter')}
            title={
              disabledActivitySet.has('sorter')
                ? 'Locked by teacher'
                : isModeCooldownBlocked('sorter')
                  ? 'Completed last — complete another activity first before repeating'
                  : undefined
            }
            onClick={() => setMode('sorter')}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              disabledActivitySet.has('sorter')
                ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-75'
                : mode === 'sorter'
                  ? 'border-[#D97706] bg-[#D97706] text-white'
                  : isModeCooldownBlocked('sorter')
                    ? 'border-amber-200 bg-amber-50/70 text-amber-900 hover:border-amber-300'
                    : 'border-amber-200 bg-amber-50 text-amber-900 hover:border-amber-400 hover:bg-amber-100'
            }`}
          >
            {disabledActivitySet.has('sorter') ? (
              <Lock className="h-3.5 w-3.5 shrink-0" />
            ) : isModeCooldownBlocked('sorter') ? (
              <Clock className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Sparkles className="h-4 w-4 shrink-0" />
            )}
            <span>Category Sorter</span>
          </button>
          <button
            type="button"
            disabled={disabledActivitySet.has('challenge')}
            title={
              disabledActivitySet.has('challenge')
                ? 'Locked by teacher'
                : isModeCooldownBlocked('challenge')
                  ? 'Completed last — complete another activity first before repeating'
                  : undefined
            }
            onClick={() => setMode('challenge')}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              disabledActivitySet.has('challenge')
                ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-75'
                : mode === 'challenge'
                  ? 'border-[#E11D48] bg-[#E11D48] text-white'
                  : isModeCooldownBlocked('challenge')
                    ? 'border-amber-200 bg-amber-50/70 text-amber-900 hover:border-amber-300'
                    : 'border-rose-200 bg-rose-50 text-rose-900 hover:border-rose-400 hover:bg-rose-100'
            }`}
          >
            {disabledActivitySet.has('challenge') ? (
              <Lock className="h-3.5 w-3.5 shrink-0" />
            ) : isModeCooldownBlocked('challenge') ? (
              <Clock className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Flame className="h-4 w-4 shrink-0" />
            )}
            <span>Quick Challenge</span>
          </button>
          <button
            type="button"
            disabled={disabledActivitySet.has('beatclock')}
            title={
              disabledActivitySet.has('beatclock')
                ? 'Locked by teacher'
                : isModeCooldownBlocked('beatclock')
                  ? 'Completed last — complete another activity first before repeating'
                  : undefined
            }
            onClick={() => setMode('beatclock')}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              disabledActivitySet.has('beatclock')
                ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-75'
                : mode === 'beatclock'
                  ? 'border-[#4F46E5] bg-[#4F46E5] text-white'
                  : isModeCooldownBlocked('beatclock')
                    ? 'border-amber-200 bg-amber-50/70 text-amber-900 hover:border-amber-300'
                    : 'border-indigo-200 bg-indigo-50 text-indigo-900 hover:border-indigo-400 hover:bg-indigo-100'
            }`}
          >
            {disabledActivitySet.has('beatclock') ? (
              <Lock className="h-3.5 w-3.5 shrink-0" />
            ) : isModeCooldownBlocked('beatclock') ? (
              <Clock className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Timer className="h-4 w-4 shrink-0" />
            )}
            <span>Beat the Clock</span>
          </button>
          <button
            type="button"
            disabled={disabledActivitySet.has('scramble')}
            title={
              disabledActivitySet.has('scramble')
                ? 'Locked by teacher'
                : isModeCooldownBlocked('scramble')
                  ? 'Completed last — complete another activity first before repeating'
                  : undefined
            }
            onClick={() => setMode('scramble')}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              disabledActivitySet.has('scramble')
                ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-75'
                : mode === 'scramble'
                  ? 'border-[#0D9488] bg-[#0D9488] text-white'
                  : isModeCooldownBlocked('scramble')
                    ? 'border-amber-200 bg-amber-50/70 text-amber-900 hover:border-amber-300'
                    : 'border-teal-200 bg-teal-50 text-teal-900 hover:border-teal-400 hover:bg-teal-100'
            }`}
          >
            {disabledActivitySet.has('scramble') ? (
              <Lock className="h-3.5 w-3.5 shrink-0" />
            ) : isModeCooldownBlocked('scramble') ? (
              <Clock className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Wand2 className="h-4 w-4 shrink-0" />
            )}
            <span>Word Scramble</span>
          </button>
          {supportsStemLab && (
            <button
              type="button"
              disabled={disabledActivitySet.has('stemlab')}
              title={
                disabledActivitySet.has('stemlab')
                  ? 'Locked by teacher'
                  : isModeCooldownBlocked('stemlab')
                    ? 'Completed last — complete another activity first before repeating'
                    : undefined
              }
              onClick={() => setMode('stemlab')}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                disabledActivitySet.has('stemlab')
                  ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-75'
                  : mode === 'stemlab'
                    ? 'border-[#0E7490] bg-[#0E7490] text-white'
                    : isModeCooldownBlocked('stemlab')
                      ? 'border-amber-200 bg-amber-50/70 text-amber-900 hover:border-amber-300'
                      : 'border-cyan-200 bg-cyan-50 text-cyan-900 hover:border-cyan-400 hover:bg-cyan-100'
              }`}
            >
              {disabledActivitySet.has('stemlab') ? (
                <Lock className="h-3.5 w-3.5 shrink-0" />
              ) : isModeCooldownBlocked('stemlab') ? (
                <Clock className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Cpu className="h-4 w-4 shrink-0" />
              )}
              <span>STEM Lab</span>
            </button>
          )}
        </div>
      </div>

      {unlockedModes.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Lock className="h-5 w-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Practice Activities Locked by Teacher</h3>
          <p className="mx-auto max-w-md text-xs text-slate-600">
            Your teacher has temporarily locked the practice games for your account. Check Revision Notes or Worksheets, or ask your teacher when these activities open.
          </p>
        </div>
      ) : (
        <>
          {/* ================================================================= */}
          {/* MODE 1: PICTORIAL FLIP-CARD VOCABULARY STUDIO                     */}
          {/* ================================================================= */}
          {mode === 'flashcards' && activeVocabulary.length > 0 && (
            isModeCooldownBlocked('flashcards') && cardQueue.length > 0 ? (
              renderModeCooldownCard('Flashcards')
            ) : (
        <div className="rounded-xl border border-sky-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="text-xs font-medium text-slate-600">
              {flashcardView === 'single' ? (
                currentCard ? (
                  <>
                    Remaining Card{' '}
                    <span className="font-mono-tabular font-semibold text-slate-900">{cardIdx + 1}</span> of{' '}
                    <span className="font-mono-tabular font-semibold text-slate-900">{cardQueue.length}</span>
                    {' · '}
                  </>
                ) : (
                  <>Deck Complete · </>
                )
              ) : (
                <>
                  Showing <span className="font-mono-tabular font-semibold text-slate-900">{activeVocabulary.length}</span>{' '}
                  pictorial cards ·{' '}
                </>
              )}
              <span className="font-mono-tabular font-semibold text-[#2E8B57]">
                {masteredTerms.length}/{activeVocabulary.length} Mastered
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setFlashcardView('single')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    flashcardView === 'single' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>Single Card</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setFlashcardView('grid');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    flashcardView === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>Picture Grid</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setPictureQuiz((prev) => !prev)}
                aria-pressed={pictureQuiz}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  pictureQuiz
                    ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {pictureQuiz ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>Picture Quiz: {pictureQuiz ? 'On' : 'Off'}</span>
              </button>

              <button
                type="button"
                onClick={handleShuffleDeck}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Shuffle</span>
              </button>
              <button
                type="button"
                disabled={isModeCooldownBlocked('flashcards')}
                onClick={handleResetDeck}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Progress strip */}
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#2E8B57] transition-all duration-200"
              style={{
                width: `${activeVocabulary.length > 0 ? Math.round((masteredTerms.length / activeVocabulary.length) * 100) : 0}%`,
              }}
            />
          </div>

          {/* Browser Voice Reader Toolbar */}
          {speechSupported ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {flashcardView === 'single' ? (
                  <button
                    type="button"
                    onClick={handleToggleSpeak}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isFlashcardSpeaking
                        ? 'bg-[#1E3A6D] text-white hover:bg-[#162C54]'
                        : 'border border-[#1E3A6D]/30 bg-white text-[#1E3A6D] hover:bg-[#1E3A6D]/5'
                    }`}
                  >
                    {isFlashcardSpeaking ? (
                      <>
                        <Square className="h-3.5 w-3.5 fill-current" />
                        <span>Stop Reading</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>{isFlipped ? 'Read Meaning' : pictureQuiz ? 'Read Clue' : 'Read Card'}</span>
                      </>
                    )}
                  </button>
                ) : (
                  isSpeaking && (
                    <button
                      type="button"
                      onClick={stopSpeaking}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#1E3A6D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#162C54] whitespace-nowrap shrink-0"
                    >
                      <Square className="h-3.5 w-3.5 fill-current" />
                      <span>Stop Reading</span>
                    </button>
                  )
                )}

                {flashcardView === 'single' && (
                  <button
                    type="button"
                    onClick={() => setAutoRead((prev) => !prev)}
                    aria-pressed={autoRead}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      autoRead
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {autoRead ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                    <span>Auto-Read: {autoRead ? 'On' : 'Off'}</span>
                  </button>
                )}

                {flashcardView === 'grid' && (
                  <span className="text-xs font-medium text-slate-600">
                    Tap any card picture to flip, or click Listen to hear it read aloud.
                  </span>
                )}
              </div>

              <span className="text-[11px] font-medium text-slate-500">
                Change reading speed or browser voice in the Voice Reader bar {hideHeader ? 'below' : 'above'}
              </span>
            </div>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-500">
              Browser voice reader is not supported in this browser environment.
            </div>
          )}

          {flashcardView === 'single' ? (
            currentCard ? (
              <>
                {/* Tactile Pictorial Flashcard Stage */}
                <div
                  className={`w-full overflow-hidden rounded-xl border transition-colors ${
                    isFlipped
                      ? 'border-emerald-300 bg-emerald-50/50'
                      : 'border-sky-200 bg-white'
                  }`}
                >
                  <div
                    className={`flex items-center justify-between gap-3 border-b px-5 py-3 ${
                      isFlipped ? 'border-emerald-200 bg-emerald-50' : 'border-sky-100 bg-sky-50'
                    }`}
                  >
                    <div className={`text-xs font-semibold ${isFlipped ? 'text-emerald-900' : 'text-sky-900'}`}>
                      {isFlipped
                        ? 'Answer & Meaning'
                        : pictureQuiz
                          ? 'Picture Clue · Guess the Term'
                          : 'Pictorial Key Term'}{' '}
                      · {currentCardStrand?.shortTitle ?? gradeLabel}
                      {currentCard && weakStrandSet.has(currentCard.strandId) && (
                        <span className="ml-2 text-[#B45309]">· Priority Topic</span>
                      )}
                    </div>
                    <SpeakButton
                      compact
                      speechId={flashcardSpeechId}
                      label={isFlipped ? 'Listen to Meaning' : pictureQuiz ? 'Listen to Clue' : 'Listen'}
                      text={activeCardSpeechText}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsFlipped((prev) => !prev)}
                    className="w-full min-h-[260px] p-6 sm:p-8 text-center flex flex-col items-center justify-center gap-4 hover:bg-slate-50/40 rounded-b-xl"
                  >
                    {!isFlipped ? (
                      <div className="flex w-full flex-col items-center gap-4">
                        <FlashcardIllustration term={currentCard.term} size="stage" />
                        {pictureQuiz ? (
                          <div className="text-lg font-semibold text-[#1E3A6D] sm:text-xl text-balance">
                            What ICT or STEM term does this picture show?
                          </div>
                        ) : (
                          <div className="text-2xl font-bold tracking-tight text-[#1E3A6D] sm:text-3xl text-balance">
                            {currentCard.term}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex w-full max-w-2xl flex-col items-center gap-4 sm:flex-row sm:text-left">
                        <FlashcardIllustration term={currentCard.term} size="mini" />
                        <div className="space-y-1.5">
                          <div className="text-lg font-bold text-[#1E3A6D]">{currentCard.term}</div>
                          <p className="text-base font-medium leading-relaxed text-slate-900 sm:text-lg text-balance">
                            {currentCard.meaning}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <Eye className="h-3.5 w-3.5" />
                      <span>
                        {isFlipped
                          ? 'Tap card to return to picture'
                          : pictureQuiz
                            ? 'Tap card to check answer & meaning'
                            : 'Tap card to reveal meaning'}
                      </span>
                    </div>
                  </button>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsFlipped(false);
                      setCardIdx((prev) => (prev > 0 ? prev - 1 : cardQueue.length - 1));
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Previous</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleReviewCardAgain}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Practice Again</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleMarkCardGotIt}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#2E8B57] px-4 py-2 text-xs font-semibold text-white hover:bg-[#236E44] whitespace-nowrap shrink-0"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Got It! Next Card</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 py-10 px-6 text-center space-y-3">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400 text-amber-950">
                  <Trophy className="h-7 w-7" />
                </div>
                <div className="text-xl font-bold text-slate-900">
                  Yay! All {activeVocabulary.length} {gradeLabel} Terms Mastered!
                </div>
                <p className="text-xs font-medium text-slate-600">
                  Practice mode complete — flashcards help you revise without awarding stars.
                </p>
                <div>
                  {isModeCooldownBlocked('flashcards') ? (
                    renderCompletionCooldownNotice('Flashcards')
                  ) : (
                    <button
                      type="button"
                      onClick={handleResetDeck}
                      className="mt-2 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0284C7] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0369A1]"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Play Full Deck Again</span>
                    </button>
                  )}
                </div>
              </div>
            )
          ) : (
            /* Pictorial Flashcards Grid Gallery */
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {activeVocabulary.map((item) => {
                const flipped = Boolean(gridFlippedTerms[item.term]);
                const mastered = masteredTerms.includes(item.term);
                const itemStrand = strands.find((s) => s.id === item.strandId);
                return (
                  <div
                    key={item.term}
                    className={`flex flex-col justify-between overflow-hidden rounded-xl border transition-colors ${
                      mastered ? 'border-emerald-300 bg-emerald-50/20' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setGridFlippedTerms((prev) => ({
                          ...prev,
                          [item.term]: !prev[item.term],
                        }))
                      }
                      className="flex flex-1 flex-col items-center justify-between gap-3 p-4 text-center hover:bg-slate-50/60"
                    >
                      {!flipped ? (
                        <>
                          <FlashcardIllustration term={item.term} size="grid" />
                          <div className="space-y-1">
                            <div className="text-base font-bold text-[#1E3A6D]">
                              {pictureQuiz ? 'Tap to reveal term' : item.term}
                            </div>
                            <div className="text-[11px] font-medium text-slate-500">Tap picture to flip</div>
                          </div>
                        </>
                      ) : (
                        <div className="flex min-h-[168px] flex-col items-center justify-center gap-2 px-1">
                          <div className="text-sm font-bold text-[#1E3A6D]">{item.term}</div>
                          <p className="text-xs font-medium leading-relaxed text-slate-700">{item.meaning}</p>
                          <div className="mt-1 text-[11px] font-medium text-slate-400">Tap to see picture</div>
                        </div>
                      )}
                    </button>

                    <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-3 py-2">
                      <span className="truncate text-[11px] font-medium text-slate-500">
                        {itemStrand?.shortTitle ?? gradeLabel}
                        {mastered ? ' · Mastered' : ''}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <SpeakButton
                          compact
                          speechId={`flashcard-grid-${gradeLevel}-${item.term}`}
                          label="Listen"
                          text={
                            flipped
                              ? `${item.term}. ${item.meaning}`
                              : pictureQuiz
                                ? item.meaning
                                : `${item.term}. ${item.meaning}`
                          }
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const existingIdx = cardQueue.findIndex((c) => c.term === item.term);
                            if (existingIdx >= 0) {
                              setCardIdx(existingIdx);
                            } else {
                              setMasteredTerms((prev) => prev.filter((t) => t !== item.term));
                              setCardQueue((prev) => [item, ...prev]);
                              setCardIdx(0);
                            }
                            setIsFlipped(false);
                            setFlashcardView('single');
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
                        >
                          <span>Study</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
            )
          )}

      {/* ================================================================= */}
      {/* MODE 2: TERM MATCH PAIRS CHALLENGE                                */}
      {/* ================================================================= */}
      {mode === 'match' && (
        isModeCooldownBlocked('match') && !(matchedPairs.length === matchRoundTerms.length && matchRoundTerms.length > 0) ? (
          renderModeCooldownCard('Term Match')
        ) : (
        <div className="rounded-xl border border-emerald-200 bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 pb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Match Each Picture Term to Its Meaning</h3>
              <p className="mt-0.5 text-xs text-slate-600">
                Tap a picture term on the left, then tap its matching meaning on the right to earn stars!
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="font-mono-tabular text-slate-600">
                Matched: <strong className="text-slate-900">{matchedPairs.length}/{matchRoundTerms.length}</strong>
              </span>
              <span className="font-mono-tabular text-slate-600">
                Attempts: <strong className="text-slate-900">{matchAttempts}</strong>
              </span>
              <span className="font-mono-tabular text-emerald-700 font-semibold">
                Streak: {matchStreak}
              </span>
              <button
                type="button"
                disabled={isModeCooldownBlocked('match')}
                onClick={() => startNewMatchRound(activeVocabulary)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>New Round</span>
              </button>
            </div>
          </div>

          {matchedPairs.length === matchRoundTerms.length && matchRoundTerms.length > 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 py-8 px-6 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400 text-amber-950">
                <Trophy className="h-7 w-7" />
              </div>
              <div className="text-xl font-bold text-slate-900">All {matchRoundTerms.length} Pairs Matched!</div>
              <p className="text-xs font-medium text-slate-600">
                Finished in <span className="font-mono-tabular font-semibold text-slate-800">{matchAttempts}</span> tries!
              </p>
              <p className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-amber-700">
                <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                <span>+{matchRoundTerms.length} Stars Earned!</span>
              </p>
              <div>
                {isModeCooldownBlocked('match') ? (
                  renderCompletionCooldownNotice('Term Match')
                ) : (
                  <button
                    type="button"
                    onClick={() => startNewMatchRound(activeVocabulary)}
                    className="mt-2 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#059669] px-5 py-2 text-sm font-semibold text-white hover:bg-[#047857]"
                  >
                    <Shuffle className="h-4 w-4" />
                    <span>Play Next Set</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Left column: Pictorial Terms */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-500">1. Choose a Pictorial Term</div>
                {matchRoundTerms.map((item) => {
                  const isMatched = matchedPairs.includes(item.term);
                  const isSelected = selectedTerm === item.term;
                  const isWrong = matchWrongPair?.term === item.term;
                  return (
                    <div key={`term-${item.term}`} className="flex items-stretch gap-2">
                      <button
                        type="button"
                        disabled={isMatched}
                        onClick={() => setSelectedTerm(isSelected ? null : item.term)}
                        className={`flex flex-1 min-h-[68px] items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-sm font-semibold transition-colors ${
                          isMatched
                            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                            : isWrong
                            ? 'border-red-300 bg-red-50 text-red-800'
                            : isSelected
                            ? 'border-[#1E3A6D] bg-[#1E3A6D] text-white'
                            : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <FlashcardIllustration term={item.term} size="thumb" />
                          <span className="truncate">{item.term}</span>
                        </div>
                        {isMatched && <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />}
                      </button>
                      <SpeakButton
                        compact
                        speechId={`match-term-${gradeLevel}-${item.term}`}
                        label="Listen"
                        text={item.term}
                        className="self-center"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Right column: Definitions */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-500">2. Tap Its Meaning</div>
                {matchMeaningsOrder.map((item) => {
                  const isMatched = matchedPairs.includes(item.term);
                  const isWrong = matchWrongPair?.meaningTerm === item.term;
                  return (
                    <div key={`meaning-${item.term}`} className="flex items-stretch gap-2">
                      <button
                        type="button"
                        disabled={isMatched || !selectedTerm}
                        onClick={() => handlePickMeaning(item)}
                        className={`flex flex-1 min-h-[68px] items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-xs leading-relaxed transition-colors ${
                          isMatched
                            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                            : isWrong
                            ? 'border-red-300 bg-red-50 text-red-800'
                            : selectedTerm
                            ? 'border-slate-300 bg-white text-slate-800 hover:border-[#1E3A6D] hover:bg-slate-50'
                            : 'border-slate-200 bg-slate-50/60 text-slate-600'
                        }`}
                      >
                        <span>{item.meaning}</span>
                        {isMatched && <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />}
                      </button>
                      <SpeakButton
                        compact
                        speechId={`match-meaning-${gradeLevel}-${item.term}`}
                        label="Listen"
                        text={item.meaning}
                        className="self-center"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        )
      )}

      {/* ================================================================= */}
      {/* MODE 3: CATEGORY SORTER MINI-GAME                                 */}
      {/* ================================================================= */}
      {mode === 'sorter' && (
        isModeCooldownBlocked('sorter') && !sorterCompleted ? (
          renderModeCooldownCard('Category Sorter')
        ) : (
        <div className="rounded-xl border border-amber-200 bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-100 pb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">{activeSorter.title}</h3>
              <p className="mt-0.5 text-xs text-slate-600">{activeSorter.instruction}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {gradeSorters.map((set, idx) => (
                <button
                  key={set.id}
                  type="button"
                  disabled={isModeCooldownBlocked('sorter')}
                  onClick={() => handleSelectSorterSet(idx)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 ${
                    sorterIdx === idx
                      ? 'bg-[#D97706] text-white'
                      : 'border border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100'
                  }`}
                >
                  Activity {idx + 1}
                </button>
              ))}
            </div>
          </div>

          {sorterCompleted ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 py-8 px-6 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400 text-amber-950">
                <Trophy className="h-7 w-7" />
              </div>
              <div className="text-xl font-bold text-slate-900">
                Sorting Complete: <span className="font-mono-tabular">{sorterScore}/{sorterItems.length}</span> Correct!
              </div>
              <p className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-amber-700">
                <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                <span>+2 Bonus Stars Earned! Try Activity {sorterIdx === 0 ? 2 : 1} next.</span>
              </p>
              <div>
                {isModeCooldownBlocked('sorter') ? (
                  renderCompletionCooldownNotice('Category Sorter')
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSelectSorterSet(sorterIdx)}
                    className="mt-2 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#D97706] px-5 py-2 text-sm font-semibold text-white hover:bg-[#B45309]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Play Again</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>
                  Item <strong className="font-mono-tabular text-slate-900">{sorterItemPos + 1}</strong> of{' '}
                  <strong className="font-mono-tabular text-slate-900">{sorterItems.length}</strong>
                </span>
                <span className="font-mono-tabular font-semibold text-emerald-700">
                  Score: {sorterScore}/{sorterItems.length}
                </span>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-6 text-center space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-amber-900">Where does this belong?</div>
                  <SpeakButton
                    compact
                    speechId={`sorter-item-${gradeLevel}-${activeSorter.id}-${sorterItemPos}`}
                    label="Listen"
                    text={`${activeSorter.instruction}. Item: ${currentSortItem.label}. Choice A: ${activeSorter.leftBucket}. Choice B: ${activeSorter.rightBucket}.`}
                  />
                </div>
                <FlashcardIllustration term={currentSortItem.label} size="stage" />
                <div className="text-xl font-bold text-slate-900 sm:text-2xl">{currentSortItem.label}</div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {(['left', 'right'] as const).map((side) => {
                  const bucketLabel = side === 'left' ? activeSorter.leftBucket : activeSorter.rightBucket;
                  const isChosen = sorterFeedback?.chosen === side;
                  const isCorrectSide = currentSortItem.bucket === side;
                  const idleClass =
                    side === 'left'
                      ? 'border-sky-300 bg-sky-50 text-sky-950 hover:border-sky-400 hover:bg-sky-100'
                      : 'border-amber-300 bg-amber-50 text-amber-950 hover:border-amber-400 hover:bg-amber-100';
                  return (
                    <button
                      key={side}
                      type="button"
                      disabled={Boolean(sorterFeedback)}
                      onClick={() => handleChooseBucket(side)}
                      className={`min-h-[68px] rounded-xl border p-4 text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
                        sorterFeedback
                          ? isCorrectSide
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                            : isChosen
                            ? 'border-red-300 bg-red-50 text-red-800'
                            : 'border-slate-200 bg-white text-slate-400'
                          : idleClass
                      }`}
                    >
                      {sorterFeedback && isCorrectSide && <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />}
                      {sorterFeedback && isChosen && !isCorrectSide && (
                        <XCircle className="h-4 w-4 text-red-700 shrink-0" />
                      )}
                      <span>{bucketLabel}</span>
                    </button>
                  );
                })}
              </div>

              {sorterFeedback && (
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
                  <div className="flex flex-wrap items-center gap-3 text-xs leading-relaxed text-slate-700">
                    <div>
                      <strong className={sorterFeedback.correct ? 'text-emerald-700' : 'text-amber-700'}>
                        {sorterFeedback.correct ? 'Awesome! +1 Star — ' : 'Nice try — '}
                      </strong>
                      {sorterFeedback.reason}
                    </div>
                    <SpeakButton
                      compact
                      speechId={`sorter-fb-${gradeLevel}-${activeSorter.id}-${sorterItemPos}`}
                      label="Listen"
                      text={`${sorterFeedback.correct ? 'Awesome!' : 'Nice try.'} ${sorterFeedback.reason}`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleNextSorterItem}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#D97706] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B45309] whitespace-nowrap shrink-0"
                  >
                    <span>Next Item</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        )
      )}

      {/* ================================================================= */}
      {/* MODE 4: RAPID-FIRE QUICK PRACTICE CHALLENGE                       */}
      {/* ================================================================= */}
      {mode === 'challenge' && (
        isModeCooldownBlocked('challenge') && !challengeFinished ? (
          renderModeCooldownCard('Quick Challenge')
        ) : (
        <div className="rounded-xl border border-rose-200 bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-100 pb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Quick Challenge (Instant Feedback)</h3>
              <p className="mt-0.5 text-xs text-slate-600">
                Answer {gradeLabel} questions and earn a star for every right answer!
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="font-mono-tabular text-slate-600">
                Score: <strong className="text-slate-900">{challengeCorrectCount}/{challengeSet.length}</strong>
              </span>
              <span className="font-mono-tabular font-semibold text-amber-700">
                Streak: {challengeStreak} (Best {challengeBestStreak})
              </span>
              <button
                type="button"
                disabled={isModeCooldownBlocked('challenge')}
                onClick={() => startNewChallengeRound(activeQuestions)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>New Set</span>
              </button>
            </div>
          </div>

          {challengeFinished ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50/50 px-6 py-8 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                <Trophy className="h-8 w-8" />
              </div>
              <div className="text-lg font-bold text-slate-900">
                Superstar Effort! Challenge Complete:{' '}
                <span className="font-mono-tabular">
                  {challengeCorrectCount}/{challengeSet.length}
                </span>{' '}
                (
                <span className="font-mono-tabular">
                  {Math.round((challengeCorrectCount / challengeSet.length) * 100)}%
                </span>
                )
              </div>
              <p className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-amber-800">
                <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                <span>+2 Bonus Stars earned! Best streak: {challengeBestStreak} in a row.</span>
              </p>
              <div>
                {isModeCooldownBlocked('challenge') ? (
                  renderCompletionCooldownNotice('Quick Challenge')
                ) : (
                  <button
                    type="button"
                    onClick={() => startNewChallengeRound(activeQuestions)}
                    className="mt-2 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#E11D48] px-5 py-2 text-sm font-semibold text-white hover:bg-[#BE123C]"
                  >
                    <Shuffle className="h-4 w-4" />
                    <span>Play Fresh 8-Question Round</span>
                  </button>
                )}
              </div>
            </div>
          ) : activeChallengeQ ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  Challenge <strong className="font-mono-tabular text-slate-900">{challengePos + 1}</strong> of{' '}
                  <strong className="font-mono-tabular text-slate-900">{challengeSet.length}</strong>
                </span>
                <div className="flex items-center gap-3">
                  <span className="font-medium text-rose-800">
                    {weakStrandSet.has(activeChallengeQ.strandId) && (
                      <strong className="mr-1.5 text-[#B45309]">Priority Focus ·</strong>
                    )}
                    {activeChallengeQ.unitLabel}
                  </span>
                  <SpeakButton
                    compact
                    speechId={`challenge-q-${activeChallengeQ.id}`}
                    label="Read Question & Options"
                    text={`${activeChallengeQ.prompt}. Options: ${activeChallengeQ.options
                      .map((opt, idx) => `${String.fromCharCode(65 + idx)}, ${opt}`)
                      .join('. ')}`}
                  />
                </div>
              </div>

              <QuestionPromptCard prompt={activeChallengeQ.prompt} tone="rose" />

              {activeChallengeQ.visual && <QuestionVisualCard visual={activeChallengeQ.visual} />}

              <div className="grid grid-cols-1 gap-2.5">
                {activeChallengeQ.options.map((opt, idx) => {
                  const answered = challengeChoice !== null;
                  const isCorrect = idx === activeChallengeQ.correctIndex;
                  const isPicked = idx === challengeChoice;
                  const letter = String.fromCharCode(65 + idx);
                  return (
                    <div key={`${activeChallengeQ.id}-opt-${idx}`} className="flex items-stretch gap-2">
                      <button
                        type="button"
                        disabled={answered}
                        onClick={() => handleAnswerChallenge(idx)}
                        className={`flex min-h-[48px] flex-1 items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                          answered
                            ? isCorrect
                              ? 'border-emerald-300 bg-emerald-50 font-semibold text-emerald-900'
                              : isPicked
                              ? 'border-red-300 bg-red-50 text-red-900'
                              : 'border-slate-200 bg-white text-slate-500'
                            : 'border-rose-200 bg-white text-slate-800 hover:border-[#E11D48] hover:bg-rose-50/50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono-tabular text-xs font-bold ${
                              answered
                                ? isCorrect
                                  ? 'bg-[#059669] text-white'
                                  : isPicked
                                    ? 'bg-red-600 text-white'
                                    : 'bg-slate-100 text-slate-500'
                                : 'bg-rose-100 text-rose-900'
                            }`}
                          >
                            {letter}
                          </span>
                          <span>{opt}</span>
                        </div>
                        {answered && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />}
                        {answered && isPicked && !isCorrect && <XCircle className="h-4 w-4 text-red-700 shrink-0" />}
                      </button>
                      <SpeakButton
                        iconOnly
                        compact
                        speechId={`challenge-opt-${activeChallengeQ.id}-${idx}`}
                        label={`Listen to option ${letter}`}
                        stopLabel={`Stop reading option ${letter}`}
                        text={`${letter}. ${opt}`}
                        className="self-center"
                      />
                    </div>
                  );
                })}
              </div>

              {challengeChoice !== null && (
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
                  <div className="flex max-w-2xl flex-wrap items-center gap-3 text-xs leading-relaxed text-slate-700">
                    <div>
                      <strong
                        className={
                          challengeChoice === activeChallengeQ.correctIndex ? 'text-emerald-700' : 'text-amber-700'
                        }
                      >
                        {challengeChoice === activeChallengeQ.correctIndex ? 'Awesome! +1 Star — ' : 'Nice try — '}
                      </strong>
                      {activeChallengeQ.explanation}
                    </div>
                    <SpeakButton
                      compact
                      speechId={`challenge-exp-${activeChallengeQ.id}`}
                      label="Listen"
                      text={`${challengeChoice === activeChallengeQ.correctIndex ? 'Awesome!' : 'Nice try.'} ${activeChallengeQ.explanation}`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleNextChallengeQ}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#E11D48] px-4 py-2 text-xs font-semibold text-white hover:bg-[#BE123C] whitespace-nowrap shrink-0"
                  >
                    <span>
                      {challengePos + 1 < challengeSet.length ? 'Next Challenge' : 'See Summary'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
        )
      )}

      {/* ================================================================= */}
      {/* MODE 5: TIMED "BEAT THE CLOCK" 60-SECOND BONUS ROUND              */}
      {/* ================================================================= */}
      {mode === 'beatclock' && (
        isModeCooldownBlocked('beatclock') && clockPhase !== 'finished' ? (
          renderModeCooldownCard('Beat the Clock')
        ) : (
        <div className="rounded-xl border border-indigo-200 bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-100 pb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Beat the Clock (60-Second Bonus Round)</h3>
              <p className="mt-0.5 text-xs text-slate-600">
                Race the 60-second timer and answer as many {gradeLabel} questions as you can for a new high score!
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span
                className={`inline-flex items-center gap-1.5 font-mono-tabular font-bold ${
                  clockPhase === 'playing' && clockSecondsLeft <= 10 ? 'text-[#E11D48]' : 'text-[#4F46E5]'
                }`}
              >
                <Timer className="h-4 w-4" />
                <span>{clockSecondsLeft}s</span>
              </span>
              <span className="font-mono-tabular text-slate-600">
                Score: <strong className="text-slate-900">{clockScore}</strong>
              </span>
              <span className="font-mono-tabular font-semibold text-amber-700">
                Best: {clockBestScore}
              </span>
              {clockPhase === 'playing' && (
                <button
                  type="button"
                  onClick={() => {
                    if (clockAdvanceTimerRef.current !== null) {
                      window.clearTimeout(clockAdvanceTimerRef.current);
                      clockAdvanceTimerRef.current = null;
                    }
                    setClockPhase('ready');
                    setClockSecondsLeft(60);
                    setClockChoice(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-900 hover:bg-indigo-100 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Restart</span>
                </button>
              )}
            </div>
          </div>

          {clockPhase === 'ready' && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 px-6 py-10 text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#4F46E5] text-white">
                <Timer className="h-8 w-8" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-xl font-bold text-slate-900">Ready for the 60-Second Dash?</h4>
                <p className="mx-auto max-w-md text-sm text-slate-600">
                  Every right answer earns <strong>+1 Star</strong> and automatically jumps to the next question. Beat
                  your personal high score for bonus stars!
                </p>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-900">
                <Trophy className="h-4 w-4 text-amber-600" />
                <span className="font-mono-tabular">
                  {gradeLabel} Personal Best: {clockBestScore} {clockBestScore === 1 ? 'Point' : 'Points'}
                </span>
              </div>
              <div>
                <button
                  type="button"
                  onClick={startBeatClockRound}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4F46E5] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#4338CA]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Start 60-Second Round</span>
                </button>
              </div>
            </div>
          )}

          {clockPhase === 'finished' && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 px-6 py-8 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                <Trophy className="h-8 w-8" />
              </div>
              {clockIsNewBest && (
                <div className="text-xs font-bold uppercase tracking-wider text-[#4F46E5]">
                  New {gradeLabel} Personal Best!
                </div>
              )}
              <div className="text-xl font-bold text-slate-900">
                Time&apos;s Up! You Scored{' '}
                <span className="font-mono-tabular text-[#4F46E5]">{clockScore}</span>{' '}
                {clockScore === 1 ? 'Point' : 'Points'}
              </div>
              <p className="text-xs text-slate-600">
                Answered <span className="font-mono-tabular font-semibold">{clockAnsweredCount}</span> questions in 60
                seconds · Personal Best: <span className="font-mono-tabular font-semibold">{clockBestScore}</span>
              </p>
              {clockBonusAwarded > 0 && (
                <p className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-amber-800">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                  <span>
                    +{clockBonusAwarded} Bonus {clockBonusAwarded === 1 ? 'Star' : 'Stars'} earned!
                  </span>
                </p>
              )}
              <div>
                {isModeCooldownBlocked('beatclock') ? (
                  renderCompletionCooldownNotice('Beat the Clock')
                ) : (
                  <button
                    type="button"
                    onClick={startBeatClockRound}
                    className="mt-2 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#4F46E5] px-5 py-2 text-sm font-semibold text-white hover:bg-[#4338CA]"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Play Another 60s Round</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {clockPhase === 'playing' && activeClockQ && (
            <div className="space-y-5">
              {/* Timer progress strip */}
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-indigo-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    clockSecondsLeft <= 10 ? 'bg-[#E11D48]' : 'bg-[#4F46E5]'
                  }`}
                  style={{ width: `${Math.round((clockSecondsLeft / 60) * 100)}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-medium text-indigo-900">
                  {weakStrandSet.has(activeClockQ.strandId) && (
                    <strong className="mr-1.5 text-[#B45309]">Priority Focus ·</strong>
                  )}
                  {activeClockQ.unitLabel}
                </span>
                <span className="font-mono-tabular font-semibold text-amber-700">
                  Speed Streak: {clockStreak}
                </span>
              </div>

              <QuestionPromptCard prompt={activeClockQ.prompt} tone="indigo" />

              {activeClockQ.visual && <QuestionVisualCard visual={activeClockQ.visual} />}

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {activeClockQ.options.map((opt, idx) => {
                  const answered = clockChoice !== null;
                  const isCorrect = idx === activeClockQ.correctIndex;
                  const isPicked = idx === clockChoice;
                  const letter = String.fromCharCode(65 + idx);
                  return (
                    <button
                      key={`${activeClockQ.id}-clock-${clockPos}-${idx}`}
                      type="button"
                      disabled={answered}
                      onClick={() => handleAnswerBeatClock(idx)}
                      className={`flex min-h-[52px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                        answered
                          ? isCorrect
                            ? 'border-emerald-300 bg-emerald-50 font-semibold text-emerald-900'
                            : isPicked
                              ? 'border-red-300 bg-red-50 text-red-900'
                              : 'border-slate-200 bg-white text-slate-400'
                          : 'border-indigo-200 bg-white text-slate-800 hover:border-[#4F46E5] hover:bg-indigo-50/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono-tabular text-xs font-bold ${
                            answered
                              ? isCorrect
                                ? 'bg-[#059669] text-white'
                                : isPicked
                                  ? 'bg-red-600 text-white'
                                  : 'bg-slate-100 text-slate-500'
                              : 'bg-indigo-100 text-indigo-900'
                          }`}
                        >
                          {letter}
                        </span>
                        <span>{opt}</span>
                      </div>
                      {answered && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />}
                      {answered && isPicked && !isCorrect && <XCircle className="h-4 w-4 text-red-700 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        )
      )}

      {/* ================================================================= */}
      {/* MODE 6: WORD SCRAMBLE (UNSCRAMBLE ICT & STEM VOCABULARY)          */}
      {/* ================================================================= */}
      {mode === 'scramble' && (
        isModeCooldownBlocked('scramble') && !scrambleFinished ? (
          renderModeCooldownCard('Word Scramble')
        ) : (
        <div className="rounded-xl border border-teal-200 bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-teal-100 pb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Word Scramble (Picture Clue Spelling)</h3>
              <p className="mt-0.5 text-xs text-slate-600">
                Look at the picture and clue, then tap the scrambled letters (or type them!) in the right order.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="font-mono-tabular text-slate-600">
                Solved: <strong className="text-slate-900">{scrambleCorrectCount}/{scrambleRound.length}</strong>
              </span>
              <button
                type="button"
                disabled={isModeCooldownBlocked('scramble')}
                onClick={() => startNewScrambleRound(scramblePool)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-900 hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>New Words</span>
              </button>
            </div>
          </div>

          {scrambleFinished ? (
            <div className="rounded-xl border border-teal-200 bg-teal-50/50 px-6 py-8 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                <Trophy className="h-8 w-8" />
              </div>
              <div className="text-lg font-bold text-slate-900">
                Word Wizard! Unscrambled{' '}
                <span className="font-mono-tabular">
                  {scrambleCorrectCount}/{scrambleRound.length}
                </span>{' '}
                {gradeLabel} Terms
              </div>
              <p className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-amber-800">
                <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                <span>+2 Bonus Stars earned!</span>
              </p>
              <div>
                {isModeCooldownBlocked('scramble') ? (
                  renderCompletionCooldownNotice('Word Scramble')
                ) : (
                  <button
                    type="button"
                    onClick={() => startNewScrambleRound(scramblePool)}
                    className="mt-2 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0F766E]"
                  >
                    <Shuffle className="h-4 w-4" />
                    <span>Play Fresh 6-Word Round</span>
                  </button>
                )}
              </div>
            </div>
          ) : activeScrambleItem ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  Word <strong className="font-mono-tabular text-slate-900">{scramblePos + 1}</strong> of{' '}
                  <strong className="font-mono-tabular text-slate-900">{scrambleRound.length}</strong> ·{' '}
                  <span className="font-mono-tabular font-semibold text-teal-800">
                    {activeScrambleItem.word.length} Letters
                  </span>
                </span>
                <span className="font-medium text-teal-800">{activeScrambleItem.strandTitle}</span>
              </div>

              {/* Picture + Clue Card */}
              <div className="flex flex-col items-center gap-4 rounded-xl border border-teal-200 bg-teal-50/40 p-5 sm:flex-row sm:items-center">
                <FlashcardIllustration term={activeScrambleItem.term} size="mini" />
                <div className="flex-1 space-y-2 text-center sm:text-left">
                  <div className="text-xs font-semibold uppercase tracking-wide text-teal-800">Picture Clue</div>
                  <p className="text-sm font-medium leading-relaxed text-slate-900">{activeScrambleItem.hint}</p>
                </div>
                <SpeakButton
                  compact
                  speechId={`scramble-clue-${activeScrambleItem.id}`}
                  label="Listen"
                  text={activeScrambleItem.hint}
                />
              </div>

              {/* Answer Letter Slots */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                {Array.from({ length: activeScrambleItem.word.length }).map((_, slotIdx) => {
                  const tileIdx = pickedTileIndices[slotIdx];
                  const char = tileIdx !== undefined ? scrambledTiles[tileIdx] : '';
                  return (
                    <button
                      key={`slot-${activeScrambleItem.id}-${slotIdx}`}
                      type="button"
                      disabled={char === '' || scrambleSolved}
                      onClick={() => handleRemoveScrambleSlot(slotIdx)}
                      aria-label={char ? `Remove letter ${char}` : `Empty letter slot ${slotIdx + 1}`}
                      className={`flex h-12 w-11 items-center justify-center rounded-xl border-2 font-mono-tabular text-lg font-bold transition-colors ${
                        scrambleSolved
                          ? 'border-[#059669] bg-emerald-50 text-emerald-900'
                          : scrambleWrong
                            ? 'border-red-300 bg-red-50 text-red-800'
                            : char
                              ? 'border-[#0D9488] bg-teal-50 text-teal-950 hover:bg-teal-100'
                              : 'border-dashed border-slate-300 bg-slate-50 text-slate-400'
                      }`}
                    >
                      {char}
                    </button>
                  );
                })}
              </div>

              {/* Scrambled Letter Tiles */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {scrambledTiles.map((letter, tileIdx) => {
                  const isUsed = pickedTileIndices.includes(tileIdx);
                  return (
                    <button
                      key={`tile-${activeScrambleItem.id}-${tileIdx}`}
                      type="button"
                      disabled={isUsed || scrambleSolved}
                      onClick={() => handlePickScrambleTile(tileIdx)}
                      className={`flex h-12 w-11 items-center justify-center rounded-xl border font-mono-tabular text-lg font-bold transition-all ${
                        isUsed
                          ? 'border-slate-200 bg-slate-100 text-slate-300'
                          : 'border-teal-300 bg-white text-teal-950 hover:-translate-y-0.5 hover:border-[#0D9488] hover:bg-teal-50'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>

              {/* Controls / Feedback Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                {scrambleSolved ? (
                  <>
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
                      <span>
                        Awesome! +1 Star — You spelled <strong>{activeScrambleItem.term}</strong>!
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleNextScrambleWord}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E] whitespace-nowrap shrink-0"
                    >
                      <span>{scramblePos + 1 < scrambleRound.length ? 'Next Word' : 'See Summary'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="text-xs font-medium">
                      {scrambleWrong ? (
                        <span className="text-red-700 font-semibold">
                          Almost! Tap a placed letter or Clear to try again.
                        </span>
                      ) : (
                        <span className="text-slate-500">Tap letters above or type on your keyboard.</span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleHintScramble}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 whitespace-nowrap shrink-0"
                      >
                        <Lightbulb className="h-3.5 w-3.5" />
                        <span>Hint</span>
                      </button>
                      <button
                        type="button"
                        disabled={pickedTileIndices.length === 0}
                        onClick={() => handleRemoveScrambleSlot(pickedTileIndices.length - 1)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap shrink-0"
                      >
                        <Delete className="h-3.5 w-3.5" />
                        <span>Undo</span>
                      </button>
                      <button
                        type="button"
                        disabled={pickedTileIndices.length === 0}
                        onClick={() => {
                          setPickedTileIndices([]);
                          setScrambleWrong(false);
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Clear</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-sm text-slate-500">
              No single-word vocabulary items available in this filter.
            </div>
          )}
        </div>
        )
      )}

      {/* ================================================================= */}
      {/* MODE 7: HANDS-ON STEM LAB (GRADES 3–6)                            */}
      {/* ================================================================= */}
      {mode === 'stemlab' && supportsStemLab && (
        <StemLabView
          gradeLevel={gradeLevel}
          gradeLabel={gradeLabel}
          cooldownBlocked={isModeCooldownBlocked('stemlab')}
          otherModeOptions={otherModeOptions}
          onSwitchPracticeMode={(id) => setMode(id as PracticeMode)}
          onOpenWorksheets={onOpenWorksheets}
        />
      )}
        </>
      )}
    </div>
  );
}
