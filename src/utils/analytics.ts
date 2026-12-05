import { ALL_QUESTIONS, getGradeConfig, getQuestionsByGradeAndPhase, inferGradeFromSection } from '../data/grades';
import {
  AssessmentAttempt,
  AssessmentPhase,
  GradeLevel,
  MasteryStatus,
  Question,
  StrandBreakdown,
  StrandId,
  StudentRecord,
} from '../types/assessment';

const questionMap = new Map<string, Question>(ALL_QUESTIONS.map((q) => [q.id, q]));

export function getMasteryStatus(percentage: number): MasteryStatus {
  if (percentage >= 80) return 'mastered';
  if (percentage >= 60) return 'developing';
  return 'needs_revision';
}

export function getMasteryLabel(status: MasteryStatus): string {
  switch (status) {
    case 'mastered':
      return 'Mastered';
    case 'developing':
      return 'Developing';
    case 'needs_revision':
      return 'Needs Revision';
  }
}

export function getStudentGradeLevel(student: StudentRecord): GradeLevel {
  return student.gradeLevel ?? inferGradeFromSection(student.classSection);
}

export function computeStrandBreakdowns(student: StudentRecord): StrandBreakdown[] {
  const gradeLevel = getStudentGradeLevel(student);
  const { strands } = getGradeConfig(gradeLevel);

  const preAnswers = student.preAttempt?.answers ?? [];
  const postAnswers = student.postAttempt?.answers ?? [];

  return strands.map((strand) => {
    const preStrandAnswers = preAnswers.filter((a) => questionMap.get(a.questionId)?.strandId === strand.id);
    const postStrandAnswers = postAnswers.filter((a) => questionMap.get(a.questionId)?.strandId === strand.id);

    const preCorrect = preStrandAnswers.filter((a) => a.isCorrect).length;
    const preTotal = preStrandAnswers.length;
    const prePercentage = preTotal > 0 ? Math.round((preCorrect / preTotal) * 100) : null;

    const postCorrect = postStrandAnswers.filter((a) => a.isCorrect).length;
    const postTotal = postStrandAnswers.length;
    const postPercentage = postTotal > 0 ? Math.round((postCorrect / postTotal) * 100) : null;

    const latestPercentage = postPercentage ?? prePercentage ?? 0;
    const gainDelta = prePercentage !== null && postPercentage !== null ? postPercentage - prePercentage : null;

    const missedQuestions: StrandBreakdown['missedQuestions'] = [];
    const activePhase: AssessmentPhase = student.postAttempt ? 'post' : 'pre';
    const activeAnswers = activePhase === 'post' ? postStrandAnswers : preStrandAnswers;

    for (const ans of activeAnswers) {
      if (!ans.isCorrect) {
        const q = questionMap.get(ans.questionId);
        if (q) {
          missedQuestions.push({
            question: q,
            selectedIndex: ans.selectedIndex,
            phase: activePhase,
          });
        }
      }
    }

    return {
      strand,
      preCorrect,
      preTotal,
      prePercentage,
      postCorrect,
      postTotal,
      postPercentage,
      latestPercentage,
      gainDelta,
      status: getMasteryStatus(latestPercentage),
      missedQuestions,
    };
  });
}

export function computeStudentWeakStrandIds(student: StudentRecord): StrandId[] {
  if (!student.preAttempt && !student.postAttempt) return [];
  const breakdowns = computeStrandBreakdowns(student);
  return breakdowns
    .filter((b) => (b.preTotal > 0 || b.postTotal > 0) && b.latestPercentage < 80)
    .sort((a, b) => a.latestPercentage - b.latestPercentage)
    .slice(0, 6)
    .map((b) => b.strand.id);
}

export function haveSameStrandIds(
  a?: readonly StrandId[] | null,
  b?: readonly StrandId[] | null,
): boolean {
  const listA = a ?? [];
  const listB = b ?? [];
  if (listA.length !== listB.length) return false;
  for (let i = 0; i < listA.length; i += 1) {
    if (listA[i] !== listB[i]) return false;
  }
  return true;
}

export interface CohortStrandStat {
  strandId: StrandId;
  title: string;
  shortTitle: string;
  units: number[];
  avgPre: number | null;
  avgPost: number | null;
  avgLatest: number;
  weakStudentCount: number;
  status: MasteryStatus;
}

export interface CohortSummary {
  totalStudents: number;
  preCompletedCount: number;
  postCompletedCount: number;
  avgPrePercentage: number | null;
  avgPostPercentage: number | null;
  avgGainDelta: number | null;
  strandStats: CohortStrandStat[];
  weakestStrand: CohortStrandStat | null;
}

export function computeCohortSummary(students: StudentRecord[], gradeLevel: GradeLevel = 'grade3'): CohortSummary {
  const { strands } = getGradeConfig(gradeLevel);
  const preCompleted = students.filter((s) => Boolean(s.preAttempt));
  const postCompleted = students.filter((s) => Boolean(s.postAttempt));
  const bothCompleted = students.filter((s) => Boolean(s.preAttempt && s.postAttempt));

  const avgPrePercentage =
    preCompleted.length > 0
      ? Math.round(preCompleted.reduce((acc, s) => acc + (s.preAttempt?.percentage ?? 0), 0) / preCompleted.length)
      : null;

  const avgPostPercentage =
    postCompleted.length > 0
      ? Math.round(postCompleted.reduce((acc, s) => acc + (s.postAttempt?.percentage ?? 0), 0) / postCompleted.length)
      : null;

  const avgGainDelta =
    bothCompleted.length > 0
      ? Math.round(
          bothCompleted.reduce(
            (acc, s) => acc + ((s.postAttempt?.percentage ?? 0) - (s.preAttempt?.percentage ?? 0)),
            0,
          ) / bothCompleted.length,
        )
      : null;

  const perStudentBreakdowns = students.map((s) => ({
    student: s,
    breakdowns: computeStrandBreakdowns(s),
  }));

  const strandStats: CohortStrandStat[] = strands.map((strand) => {
    const preVals: number[] = [];
    const postVals: number[] = [];
    const latestVals: number[] = [];
    let weakCount = 0;

    for (const item of perStudentBreakdowns) {
      if (!item.student.preAttempt && !item.student.postAttempt) continue;
      const b = item.breakdowns.find((x) => x.strand.id === strand.id);
      if (!b) continue;
      if (b.prePercentage !== null) preVals.push(b.prePercentage);
      if (b.postPercentage !== null) postVals.push(b.postPercentage);
      latestVals.push(b.latestPercentage);
      if (b.latestPercentage < 67) weakCount += 1;
    }

    const avgPre = preVals.length > 0 ? Math.round(preVals.reduce((a, b) => a + b, 0) / preVals.length) : null;
    const avgPost = postVals.length > 0 ? Math.round(postVals.reduce((a, b) => a + b, 0) / postVals.length) : null;
    const avgLatest =
      latestVals.length > 0 ? Math.round(latestVals.reduce((a, b) => a + b, 0) / latestVals.length) : 0;

    return {
      strandId: strand.id,
      title: strand.title,
      shortTitle: strand.shortTitle,
      units: strand.units,
      avgPre,
      avgPost,
      avgLatest,
      weakStudentCount: weakCount,
      status: getMasteryStatus(avgLatest),
    };
  });

  const sortedByWeakness = [...strandStats].sort((a, b) => a.avgLatest - b.avgLatest);

  return {
    totalStudents: students.length,
    preCompletedCount: preCompleted.length,
    postCompletedCount: postCompleted.length,
    avgPrePercentage,
    avgPostPercentage,
    avgGainDelta,
    strandStats,
    weakestStrand: sortedByWeakness.length > 0 ? sortedByWeakness[0] : null,
  };
}

export function buildAttemptFromSelections(params: {
  studentId: string;
  studentName: string;
  gradeLevel: GradeLevel;
  classSection: string;
  phase: AssessmentPhase;
  selections: Record<string, number>;
  durationSeconds: number;
}): AssessmentAttempt {
  const phaseQuestions = getQuestionsByGradeAndPhase(params.gradeLevel, params.phase);
  const answers = phaseQuestions.map((q) => {
    const selectedIndex = params.selections[q.id] ?? -1;
    return {
      questionId: q.id,
      selectedIndex,
      isCorrect: selectedIndex === q.correctIndex,
    };
  });

  const score = answers.filter((a) => a.isCorrect).length;
  const totalQuestions = phaseQuestions.length;
  const percentage = Math.round((score / totalQuestions) * 100);

  return {
    id: `${params.studentId}-${params.phase}-${Date.now()}`,
    studentId: params.studentId,
    studentName: params.studentName,
    gradeLevel: params.gradeLevel,
    classSection: params.classSection,
    phase: params.phase,
    completedAt: new Date().toISOString(),
    durationSeconds: params.durationSeconds,
    answers,
    score,
    totalQuestions,
    percentage,
  };
}
