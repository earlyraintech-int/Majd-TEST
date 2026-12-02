import { getGradeConfig } from '../data/grades';
import { GRADE_SORTER_CHALLENGES } from '../data/practiceChallenges';
import { GradeLevel, Question, StrandId, VocabularyTerm } from '../types/assessment';

export interface WordScrambleItem {
  id: string;
  term: string;
  word: string;
  hint: string;
  strandId: StrandId;
  strandTitle: string;
}

export function shuffleList<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function shuffleQuestionOptions(question: Question): Question {
  const indexed = question.options.map((opt, idx) => ({
    opt,
    isCorrect: idx === question.correctIndex,
  }));
  const mixed = shuffleList(indexed);
  const nextCorrectIndex = mixed.findIndex((item) => item.isCorrect);
  return {
    ...question,
    options: mixed.map((item) => item.opt),
    correctIndex: nextCorrectIndex >= 0 ? nextCorrectIndex : 0,
  };
}

/**
 * Generates fresh practice questions from curriculum vocabulary, revision units,
 * and sorter challenges so Practice Games have 60+ distinct questions per grade
 * rather than repeating only the 36 exam questions.
 */
export function buildExpandedPracticePool(
  gradeLevel: GradeLevel,
  baseQuestions: Question[],
  vocabulary: VocabularyTerm[],
  effectiveStrandFilter: StrandId | 'all' | 'weak_only',
  weakStrandSet: Set<StrandId>,
): Question[] {
  const gradeConfig = getGradeConfig(gradeLevel);
  const { strands, units } = gradeConfig;
  const generated: Question[] = [];

  const matchesFilter = (strandId: StrandId): boolean => {
    if (effectiveStrandFilter === 'weak_only' && weakStrandSet.size > 0) {
      return weakStrandSet.has(strandId);
    }
    if (effectiveStrandFilter !== 'all' && effectiveStrandFilter !== 'weak_only') {
      return strandId === effectiveStrandFilter;
    }
    return true;
  };

  // 1. Vocabulary Meaning -> Term questions
  const filteredVocab = vocabulary.filter((v) => matchesFilter(v.strandId));
  const vocabPool = filteredVocab.length > 0 ? filteredVocab : vocabulary;

  for (const item of vocabPool) {
    const otherTerms = shuffleList(
      vocabulary.filter((other) => other.term !== item.term),
    )
      .slice(0, 3)
      .map((other) => other.term);

    if (otherTerms.length === 3) {
      const strand = strands.find((s) => s.id === item.strandId);
      generated.push({
        id: `${gradeLevel}-gen-vterm-${item.term}`,
        gradeLevel,
        phase: 'pre',
        strandId: item.strandId,
        unitNumber: strand?.units[0] ?? 1,
        unitLabel: strand ? `${strand.shortTitle} · Key Term` : `${gradeConfig.label} Key Term`,
        skillTested: `Identify term: ${item.term}`,
        prompt: `Which ICT or STEM term matches this description: "${item.meaning}"`,
        options: [item.term, ...otherTerms],
        correctIndex: 0,
        explanation: `${item.term}: ${item.meaning}`,
      });
    }
  }

  // 2. Unit Key Fact Check questions
  const filteredUnits = units.filter((u) => matchesFilter(u.strandId));
  const unitPool = filteredUnits.length > 0 ? filteredUnits : units;

  for (const unit of unitPool) {
    const truePoint = unit.keyPoints[0];
    if (!truePoint) continue;
    const distractorUnits = shuffleList(units.filter((u) => u.unitNumber !== unit.unitNumber && u.keyPoints.length > 0));
    const distractorPoints = distractorUnits
      .slice(0, 3)
      .map((u) => u.keyPoints[0])
      .filter((pt): pt is string => Boolean(pt));

    if (distractorPoints.length === 3) {
      generated.push({
        id: `${gradeLevel}-gen-unit-${unit.unitNumber}`,
        gradeLevel,
        phase: 'post',
        strandId: unit.strandId,
        unitNumber: unit.unitNumber,
        unitLabel: `Unit ${unit.unitNumber} · ${unit.title}`,
        skillTested: unit.title,
        prompt: `In Unit ${unit.unitNumber} (${unit.title}), which statement is true?`,
        options: [truePoint, ...distractorPoints],
        correctIndex: 0,
        explanation: `${unit.examTip}`,
      });
    }
  }

  // 3. Sorter Classification Quick Questions (only when viewing all topics or general mix)
  if (effectiveStrandFilter === 'all') {
    const sorters = GRADE_SORTER_CHALLENGES[gradeLevel] ?? [];
    for (const challenge of sorters) {
      for (let i = 0; i < challenge.items.length; i += 1) {
        const entry = challenge.items[i];
        const correctLabel = entry.bucket === 'left' ? challenge.leftBucket : challenge.rightBucket;
        const wrongLabel = entry.bucket === 'left' ? challenge.rightBucket : challenge.leftBucket;
        generated.push({
          id: `${gradeLevel}-gen-sort-${challenge.id}-${i}`,
          gradeLevel,
          phase: 'pre',
          strandId: strands[0]?.id ?? baseQuestions[0]?.strandId ?? 'g1_parts_controls',
          unitNumber: 1,
          unitLabel: challenge.title,
          skillTested: challenge.title,
          prompt: `For "${challenge.title}", where does "${entry.label}" belong?`,
          options: [correctLabel, wrongLabel],
          correctIndex: 0,
          explanation: entry.reason,
        });
      }
    }
  }

  return [...baseQuestions, ...generated];
}

const SEEN_QUESTIONS_STORAGE_PREFIX = 'majd_practice_seen_q_';

export function loadSeenPracticeIds(gradeLevel: GradeLevel): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(`${SEEN_QUESTIONS_STORAGE_PREFIX}${gradeLevel}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveSeenPracticeIds(gradeLevel: GradeLevel, ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${SEEN_QUESTIONS_STORAGE_PREFIX}${gradeLevel}`, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Draws `count` questions prioritizing unseen IDs so consecutive rounds
 * never repeat the same set of questions until the full pool is exhausted.
 */
export function drawNonRepeatingQuestions(
  gradeLevel: GradeLevel,
  pool: Question[],
  count: number,
  avoidIds: string[] = [],
): Question[] {
  if (pool.length === 0) return [];

  const seenSet = new Set(loadSeenPracticeIds(gradeLevel));
  const avoidSet = new Set(avoidIds);

  let unseen = pool.filter((q) => !seenSet.has(q.id) && !avoidSet.has(q.id));
  let resetSeen = false;

  if (unseen.length < Math.min(count, pool.length)) {
    // Pool mostly exhausted — start a fresh cycle while still avoiding the previous round's IDs
    unseen = pool.filter((q) => !avoidSet.has(q.id));
    resetSeen = true;
    if (unseen.length === 0) {
      unseen = [...pool];
    }
  }

  const picked = shuffleList(unseen).slice(0, Math.min(count, unseen.length));

  // If we picked fewer than `count` because `unseen` ran out right on a boundary, top up from remaining pool
  if (picked.length < Math.min(count, pool.length)) {
    const pickedIds = new Set(picked.map((q) => q.id));
    const extras = shuffleList(pool.filter((q) => !pickedIds.has(q.id) && !avoidSet.has(q.id)));
    picked.push(...extras.slice(0, Math.min(count, pool.length) - picked.length));
  }

  const nextSeen = resetSeen
    ? picked.map((q) => q.id)
    : Array.from(new Set([...seenSet, ...picked.map((q) => q.id)]));
  saveSeenPracticeIds(gradeLevel, nextSeen);

  return picked.map(shuffleQuestionOptions);
}

/**
 * Builds clean Word Scramble items from the grade's vocabulary glossary.
 */
export function buildWordScrambleItems(
  vocabulary: VocabularyTerm[],
  strands: { id: StrandId; shortTitle: string }[],
): WordScrambleItem[] {
  const items: WordScrambleItem[] = [];
  const seenWords = new Set<string>();

  for (const v of vocabulary) {
    const primaryLabel = v.term.split('/')[0].split('(')[0].trim();
    const cleanLetters = primaryLabel.replace(/[^A-Za-z]/g, '').toUpperCase();
    if (cleanLetters.length < 3 || cleanLetters.length > 11) continue;
    if (seenWords.has(cleanLetters)) continue;
    seenWords.add(cleanLetters);

    const strand = strands.find((s) => s.id === v.strandId);
    items.push({
      id: `scramble-${v.term}`,
      term: v.term,
      word: cleanLetters,
      hint: v.meaning,
      strandId: v.strandId,
      strandTitle: strand?.shortTitle ?? 'ICT & STEM',
    });
  }

  return items;
}

export function scrambleWordLetters(word: string): string[] {
  const letters = word.split('');
  if (letters.length <= 1) return letters;
  const uniqueChars = new Set(letters);
  if (uniqueChars.size <= 1) return letters;

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const mixed = shuffleList(letters);
    if (mixed.join('') !== word) {
      return mixed;
    }
  }
  return [...letters.slice(1), letters[0]];
}
