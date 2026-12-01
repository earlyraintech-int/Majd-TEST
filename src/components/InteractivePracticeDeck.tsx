import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Puzzle,
  RotateCcw,
  Shuffle,
  Sparkles,
  Square,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { GRADE_SORTER_CHALLENGES, SorterChallenge } from '../data/practiceChallenges';
import { GradeLevel, Question, StrandId, StrandInfo, VocabularyTerm } from '../types/assessment';
import { FlashcardIllustration } from './FlashcardIllustration';
import { QuestionVisualCard } from './QuestionVisualCard';

type PracticeMode = 'flashcards' | 'match' | 'sorter' | 'challenge';

interface InteractivePracticeDeckProps {
  gradeLevel: GradeLevel;
  gradeLabel: string;
  vocabulary: VocabularyTerm[];
  questions: Question[];
  strands: StrandInfo[];
  effectiveStrandFilter: StrandId | 'all' | 'weak_only';
  weakStrandSet: Set<StrandId>;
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
}: InteractivePracticeDeckProps) {
  const [mode, setMode] = useState<PracticeMode>('flashcards');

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
    return filtered.length > 0 ? filtered : vocabulary;
  }, [vocabulary, effectiveStrandFilter, weakStrandSet]);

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
    return filtered.length > 0 ? filtered : questions;
  }, [questions, effectiveStrandFilter, weakStrandSet]);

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

  // Browser Web Speech API Voice Reader State
  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoRead, setAutoRead] = useState(false);
  const [speechRate, setSpeechRate] = useState<'0.8' | '1.0'>('1.0');
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const speechSeqRef = useRef(0);

  useEffect(() => {
    if (!speechSupported) return;
    const synth = window.speechSynthesis;

    const loadVoices = () => {
      const allVoices = synth.getVoices();
      const englishVoices = allVoices.filter((v) => v.lang.toLowerCase().startsWith('en'));
      const usableVoices = englishVoices.length > 0 ? englishVoices : allVoices;
      setAvailableVoices(usableVoices);
      setSelectedVoiceURI((prev) => {
        if (prev && usableVoices.some((v) => v.voiceURI === prev)) return prev;
        const preferred =
          usableVoices.find((v) => v.default) ||
          usableVoices.find((v) => v.lang.toLowerCase().includes('en-gb') || v.lang.toLowerCase().includes('en-us')) ||
          usableVoices[0];
        return preferred?.voiceURI ?? '';
      });
    };

    loadVoices();
    synth.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', loadVoices);
      synth.cancel();
    };
  }, [speechSupported]);

  const stopSpeaking = useCallback(() => {
    speechSeqRef.current += 1;
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [speechSupported]);

  const speakText = useCallback(
    (text: string) => {
      if (!speechSupported || !text.trim()) return;
      const synth = window.speechSynthesis;
      speechSeqRef.current += 1;
      const currentSeq = speechSeqRef.current;

      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const chosenVoice = availableVoices.find((v) => v.voiceURI === selectedVoiceURI);
      if (chosenVoice) {
        utterance.voice = chosenVoice;
        utterance.lang = chosenVoice.lang;
      } else {
        utterance.lang = 'en-US';
      }
      utterance.rate = Number(speechRate);
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        if (speechSeqRef.current === currentSeq) {
          setIsSpeaking(true);
        }
      };
      utterance.onend = () => {
        if (speechSeqRef.current === currentSeq) {
          setIsSpeaking(false);
        }
      };
      utterance.onerror = () => {
        if (speechSeqRef.current === currentSeq) {
          setIsSpeaking(false);
        }
      };

      synth.speak(utterance);
    },
    [availableVoices, selectedVoiceURI, speechRate, speechSupported],
  );

  useEffect(() => {
    setCardQueue(activeVocabulary);
    setCardIdx(0);
    setIsFlipped(false);
    setMasteredTerms([]);
    setGridFlippedTerms({});
    stopSpeaking();
  }, [activeVocabulary, gradeLevel, stopSpeaking]);

  useEffect(() => {
    if (mode !== 'flashcards') {
      stopSpeaking();
    }
  }, [mode, stopSpeaking]);

  const currentCard = cardQueue[cardIdx];
  const currentCardStrand = strands.find((s) => s.id === currentCard?.strandId);

  const activeCardSpeechText = currentCard
    ? isFlipped
      ? `${currentCard.term}. ${currentCard.meaning}`
      : pictureQuiz
        ? 'What ICT or STEM term does this picture show?'
        : currentCard.term
    : '';

  useEffect(() => {
    if (!speechSupported || mode !== 'flashcards' || !currentCard) return;
    if (autoRead) {
      speakText(activeCardSpeechText);
      return () => {
        speechSeqRef.current += 1;
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      };
    }
    stopSpeaking();
    return undefined;
  }, [autoRead, mode, currentCard, activeCardSpeechText, speechSupported, speakText, stopSpeaking]);

  const handleToggleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
    } else if (activeCardSpeechText) {
      speakText(activeCardSpeechText);
    }
  };

  const handleMarkCardGotIt = () => {
    if (!currentCard) return;
    if (!masteredTerms.includes(currentCard.term)) {
      setMasteredTerms((prev) => [...prev, currentCard.term]);
    }
    setIsFlipped(false);
    setCardIdx((prev) => (prev + 1 < cardQueue.length ? prev + 1 : 0));
  };

  const handleReviewCardAgain = () => {
    setIsFlipped(false);
    setCardIdx((prev) => (prev + 1 < cardQueue.length ? prev + 1 : 0));
  };

  const handleShuffleDeck = () => {
    setCardQueue(shuffleArray(activeVocabulary));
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
      setMatchedPairs((prev) => [...prev, selectedTerm]);
      setMatchStreak((prev) => prev + 1);
      setSelectedTerm(null);
      setMatchWrongPair(null);
    } else {
      setMatchStreak(0);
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
    }
    setSorterFeedback({
      correct: isCorrect,
      chosen: bucket,
      reason: currentSortItem.reason,
    });
  };

  const handleNextSorterItem = () => {
    setSorterFeedback(null);
    setSorterItemPos((prev) => prev + 1);
  };

  // -------------------------------------------------------------------------
  // MODE 4: Rapid-Fire Quick Challenge State
  // -------------------------------------------------------------------------
  const [challengeSet, setChallengeSet] = useState<Question[]>([]);
  const [challengePos, setChallengePos] = useState(0);
  const [challengeChoice, setChallengeChoice] = useState<number | null>(null);
  const [challengeCorrectCount, setChallengeCorrectCount] = useState(0);
  const [challengeStreak, setChallengeStreak] = useState(0);
  const [challengeBestStreak, setChallengeBestStreak] = useState(0);

  const startNewChallengeRound = (source: Question[]) => {
    const picked = shuffleArray(source).slice(0, Math.min(8, source.length));
    setChallengeSet(picked);
    setChallengePos(0);
    setChallengeChoice(null);
    setChallengeCorrectCount(0);
    setChallengeStreak(0);
  };

  useEffect(() => {
    startNewChallengeRound(activeQuestions);
    setChallengeBestStreak(0);
  }, [activeQuestions, gradeLevel]);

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
    } else {
      setChallengeStreak(0);
    }
  };

  const handleNextChallengeQ = () => {
    setChallengeChoice(null);
    setChallengePos((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher & Activity Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            {gradeLabel} Interactive Practice & Classroom Games
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Hands-on activities for class participation or independent study—instant feedback without affecting saved
            exam scores.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setMode('flashcards')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'flashcards' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Flashcards</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('match')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'match' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Puzzle className="h-3.5 w-3.5" />
            <span>Term Match</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('sorter')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'sorter' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Category Sorter</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('challenge')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'challenge' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            <span>Quick Challenge</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* MODE 1: PICTORIAL FLIP-CARD VOCABULARY STUDIO                     */}
      {/* ================================================================= */}
      {mode === 'flashcards' && currentCard && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="text-xs font-medium text-slate-600">
              {flashcardView === 'single' ? (
                <>
                  Card <span className="font-mono-tabular font-semibold text-slate-900">{cardIdx + 1}</span> of{' '}
                  <span className="font-mono-tabular font-semibold text-slate-900">{cardQueue.length}</span>
                  {' · '}
                </>
              ) : (
                <>
                  Showing <span className="font-mono-tabular font-semibold text-slate-900">{cardQueue.length}</span>{' '}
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
                onClick={handleResetDeck}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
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
                      isSpeaking
                        ? 'bg-[#1E3A6D] text-white hover:bg-[#162C54]'
                        : 'border border-[#1E3A6D]/30 bg-white text-[#1E3A6D] hover:bg-[#1E3A6D]/5'
                    }`}
                  >
                    {isSpeaking ? (
                      <>
                        <Square className="h-3.5 w-3.5 fill-current" />
                        <span>Stop Reading</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>{isFlipped ? 'Read Meaning' : pictureQuiz ? 'Read Clue' : 'Read Term'}</span>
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

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5">
                  <button
                    type="button"
                    onClick={() => setSpeechRate('0.8')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      speechRate === '0.8' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    0.8x Slow
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpeechRate('1.0')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      speechRate === '1.0' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    1.0x Normal
                  </button>
                </div>

                {availableVoices.length > 1 && (
                  <select
                    aria-label="Select browser reading voice"
                    value={selectedVoiceURI}
                    onChange={(e) => setSelectedVoiceURI(e.target.value)}
                    className="h-[34px] max-w-[190px] rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-[#1E3A6D] focus:outline-none"
                  >
                    {availableVoices.map((voice) => (
                      <option key={voice.voiceURI} value={voice.voiceURI}>
                        {voice.name} ({voice.lang})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-500">
              Browser voice reader is not supported in this browser environment.
            </div>
          )}

          {flashcardView === 'single' ? (
            <>
              {/* Tactile Pictorial Flashcard Stage */}
              <button
                type="button"
                onClick={() => setIsFlipped((prev) => !prev)}
                className={`w-full min-h-[300px] rounded-xl border p-6 sm:p-8 text-center transition-colors flex flex-col items-center justify-center gap-4 ${
                  isFlipped
                    ? 'border-[#1E3A6D]/40 bg-[#F8FAFC]'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-semibold text-slate-500">
                  {isFlipped
                    ? 'Definition / Meaning'
                    : pictureQuiz
                      ? 'Picture Clue · Name This Term'
                      : 'Pictorial Key Term'}{' '}
                  · {currentCardStrand?.shortTitle ?? gradeLabel}
                </div>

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
            /* Pictorial Flashcards Grid Gallery */
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cardQueue.map((item, idx) => {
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
                        {speechSupported && (
                          <button
                            type="button"
                            onClick={() =>
                              speakText(
                                flipped
                                  ? `${item.term}. ${item.meaning}`
                                  : pictureQuiz
                                    ? item.meaning
                                    : `${item.term}. ${item.meaning}`,
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-[#1E3A6D] hover:bg-slate-100 whitespace-nowrap shrink-0"
                          >
                            <Volume2 className="h-3 w-3" />
                            <span>Listen</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setCardIdx(idx);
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
      )}

      {/* ================================================================= */}
      {/* MODE 2: TERM MATCH PAIRS CHALLENGE                                */}
      {/* ================================================================= */}
      {mode === 'match' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Match Each Term to Its Meaning</h3>
              <p className="mt-0.5 text-xs text-slate-600">
                Tap a term on the left, then tap its matching definition on the right.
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
                onClick={() => startNewMatchRound(activeVocabulary)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>New Round</span>
              </button>
            </div>
          </div>

          {matchedPairs.length === matchRoundTerms.length && matchRoundTerms.length > 0 ? (
            <div className="py-8 text-center space-y-3">
              <Trophy className="mx-auto h-9 w-9 text-[#2E8B57]" />
              <div className="text-lg font-bold text-slate-900">All {matchRoundTerms.length} Pairs Matched!</div>
              <p className="text-sm text-slate-600">
                Completed in <span className="font-mono-tabular font-semibold">{matchAttempts}</span> tries. Play
                another round to practise more {gradeLabel} vocabulary.
              </p>
              <button
                type="button"
                onClick={() => startNewMatchRound(activeVocabulary)}
                className="mt-2 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1E3A6D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#162C54]"
              >
                <Shuffle className="h-4 w-4" />
                <span>Play Next Set</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Left column: Terms */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-500">1. Choose a Term</div>
                {matchRoundTerms.map((item) => {
                  const isMatched = matchedPairs.includes(item.term);
                  const isSelected = selectedTerm === item.term;
                  const isWrong = matchWrongPair?.term === item.term;
                  return (
                    <button
                      key={`term-${item.term}`}
                      type="button"
                      disabled={isMatched}
                      onClick={() => setSelectedTerm(isSelected ? null : item.term)}
                      className={`flex w-full min-h-[52px] items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm font-semibold transition-colors ${
                        isMatched
                          ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                          : isWrong
                          ? 'border-red-300 bg-red-50 text-red-800'
                          : isSelected
                          ? 'border-[#1E3A6D] bg-[#1E3A6D] text-white'
                          : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span>{item.term}</span>
                      {isMatched && <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />}
                    </button>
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
                    <button
                      key={`meaning-${item.term}`}
                      type="button"
                      disabled={isMatched || !selectedTerm}
                      onClick={() => handlePickMeaning(item)}
                      className={`flex w-full min-h-[52px] items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-xs leading-relaxed transition-colors ${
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
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* MODE 3: CATEGORY SORTER MINI-GAME                                 */}
      {/* ================================================================= */}
      {mode === 'sorter' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">{activeSorter.title}</h3>
              <p className="mt-0.5 text-xs text-slate-600">{activeSorter.instruction}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {gradeSorters.map((set, idx) => (
                <button
                  key={set.id}
                  type="button"
                  onClick={() => handleSelectSorterSet(idx)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    sorterIdx === idx
                      ? 'bg-[#1E3A6D] text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Activity {idx + 1}
                </button>
              ))}
            </div>
          </div>

          {sorterCompleted ? (
            <div className="py-8 text-center space-y-3">
              <Trophy className="mx-auto h-9 w-9 text-[#2E8B57]" />
              <div className="text-lg font-bold text-slate-900">
                Sorting Complete: <span className="font-mono-tabular">{sorterScore}/{sorterItems.length}</span> Correct
              </div>
              <p className="text-sm text-slate-600">
                Great practice! Replay this activity or switch to Activity {sorterIdx === 0 ? 2 : 1}.
              </p>
              <button
                type="button"
                onClick={() => handleSelectSorterSet(sorterIdx)}
                className="mt-2 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1E3A6D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#162C54]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Play Again</span>
              </button>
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

              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-7 text-center">
                <div className="text-xs font-medium text-slate-500">Where does this belong?</div>
                <div className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">{currentSortItem.label}</div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {(['left', 'right'] as const).map((side) => {
                  const bucketLabel = side === 'left' ? activeSorter.leftBucket : activeSorter.rightBucket;
                  const isChosen = sorterFeedback?.chosen === side;
                  const isCorrectSide = currentSortItem.bucket === side;
                  return (
                    <button
                      key={side}
                      type="button"
                      disabled={Boolean(sorterFeedback)}
                      onClick={() => handleChooseBucket(side)}
                      className={`min-h-[64px] rounded-xl border p-4 text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
                        sorterFeedback
                          ? isCorrectSide
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : isChosen
                            ? 'border-red-300 bg-red-50 text-red-800'
                            : 'border-slate-200 bg-white text-slate-400'
                          : 'border-slate-300 bg-white text-slate-900 hover:border-[#1E3A6D] hover:bg-slate-50'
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
                  <div className="text-xs leading-relaxed text-slate-700">
                    <strong className={sorterFeedback.correct ? 'text-emerald-700' : 'text-amber-700'}>
                      {sorterFeedback.correct ? 'Correct! ' : 'Not quite — '}
                    </strong>
                    {sorterFeedback.reason}
                  </div>
                  <button
                    type="button"
                    onClick={handleNextSorterItem}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1E3A6D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#162C54] whitespace-nowrap shrink-0"
                  >
                    <span>Next Item</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* MODE 4: RAPID-FIRE QUICK PRACTICE CHALLENGE                       */}
      {/* ================================================================= */}
      {mode === 'challenge' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Quick Practice Challenge (Instant Feedback)</h3>
              <p className="mt-0.5 text-xs text-slate-600">
                Practise {gradeLabel} questions together in class or independently—see why each answer is right.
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
                onClick={() => startNewChallengeRound(activeQuestions)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>New Set</span>
              </button>
            </div>
          </div>

          {challengeFinished ? (
            <div className="py-8 text-center space-y-3">
              <Trophy className="mx-auto h-9 w-9 text-[#2E8B57]" />
              <div className="text-lg font-bold text-slate-900">
                Practice Round Complete:{' '}
                <span className="font-mono-tabular">
                  {challengeCorrectCount}/{challengeSet.length}
                </span>{' '}
                (
                <span className="font-mono-tabular">
                  {Math.round((challengeCorrectCount / challengeSet.length) * 100)}%
                </span>
                )
              </div>
              <p className="text-sm text-slate-600">
                Best streak: <span className="font-mono-tabular font-semibold">{challengeBestStreak}</span> in a row.
                Ready for another round or the Post-Revision Test?
              </p>
              <button
                type="button"
                onClick={() => startNewChallengeRound(activeQuestions)}
                className="mt-2 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1E3A6D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#162C54]"
              >
                <Shuffle className="h-4 w-4" />
                <span>Start Fresh 8-Question Round</span>
              </button>
            </div>
          ) : activeChallengeQ ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  Challenge <strong className="font-mono-tabular text-slate-900">{challengePos + 1}</strong> of{' '}
                  <strong className="font-mono-tabular text-slate-900">{challengeSet.length}</strong>
                </span>
                <span>{activeChallengeQ.unitLabel}</span>
              </div>

              <div className="text-lg font-semibold leading-snug text-slate-900 text-balance">
                {activeChallengeQ.prompt}
              </div>

              {activeChallengeQ.visual && <QuestionVisualCard visual={activeChallengeQ.visual} />}

              <div className="grid grid-cols-1 gap-2.5">
                {activeChallengeQ.options.map((opt, idx) => {
                  const answered = challengeChoice !== null;
                  const isCorrect = idx === activeChallengeQ.correctIndex;
                  const isPicked = idx === challengeChoice;
                  const letter = String.fromCharCode(65 + idx);
                  return (
                    <button
                      key={`${activeChallengeQ.id}-opt-${idx}`}
                      type="button"
                      disabled={answered}
                      onClick={() => handleAnswerChallenge(idx)}
                      className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                        answered
                          ? isCorrect
                            ? 'border-emerald-300 bg-emerald-50 font-semibold text-emerald-900'
                            : isPicked
                            ? 'border-red-300 bg-red-50 text-red-900'
                            : 'border-slate-200 bg-white text-slate-500'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-[#1E3A6D] hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono-tabular text-xs font-bold text-slate-500">{letter}.</span>
                        <span>{opt}</span>
                      </div>
                      {answered && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />}
                      {answered && isPicked && !isCorrect && <XCircle className="h-4 w-4 text-red-700 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {challengeChoice !== null && (
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
                  <div className="max-w-2xl text-xs leading-relaxed text-slate-700">
                    <strong
                      className={
                        challengeChoice === activeChallengeQ.correctIndex ? 'text-emerald-700' : 'text-amber-700'
                      }
                    >
                      {challengeChoice === activeChallengeQ.correctIndex ? 'Spot on! ' : 'Good try — '}
                    </strong>
                    {activeChallengeQ.explanation}
                  </div>
                  <button
                    type="button"
                    onClick={handleNextChallengeQ}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1E3A6D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#162C54] whitespace-nowrap shrink-0"
                  >
                    <span>
                      {challengePos + 1 < challengeSet.length ? 'Next Challenge' : 'See Practice Summary'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
