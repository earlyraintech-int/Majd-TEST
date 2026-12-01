import {
  REVISION_CHECKLIST as G3_CHECKLIST,
  REVISION_UNITS as G3_UNITS,
  STRANDS as G3_STRANDS,
  VOCABULARY_GLOSSARY as G3_VOCABULARY,
} from './curriculum';
import {
  GRADE1_CHECKLIST,
  GRADE1_REVISION_UNITS,
  GRADE1_STRANDS,
  GRADE1_VOCABULARY,
} from './grade1Curriculum';
import { GRADE1_QUESTIONS } from './grade1Questions';
import {
  GRADE2_CHECKLIST,
  GRADE2_REVISION_UNITS,
  GRADE2_STRANDS,
  GRADE2_VOCABULARY,
} from './grade2Curriculum';
import { GRADE2_QUESTIONS } from './grade2Questions';
import {
  GRADE4_CHECKLIST,
  GRADE4_REVISION_UNITS,
  GRADE4_STRANDS,
  GRADE4_VOCABULARY,
} from './grade4Curriculum';
import { GRADE4_QUESTIONS } from './grade4Questions';
import {
  GRADE5_CHECKLIST,
  GRADE5_REVISION_UNITS,
  GRADE5_STRANDS,
  GRADE5_VOCABULARY,
} from './grade5Curriculum';
import { GRADE5_QUESTIONS } from './grade5Questions';
import {
  GRADE6_CHECKLIST,
  GRADE6_REVISION_UNITS,
  GRADE6_STRANDS,
  GRADE6_VOCABULARY,
} from './grade6Curriculum';
import { GRADE6_QUESTIONS } from './grade6Questions';
import { QUESTIONS as G3_QUESTIONS } from './questions';
import {
  AssessmentPhase,
  ChecklistItem,
  GradeLevel,
  Question,
  RevisionUnit,
  StrandInfo,
  StudentRecord,
  VocabularyTerm,
} from '../types/assessment';

export interface GradeConfig {
  id: GradeLevel;
  label: string;
  shortLabel: string;
  subject: string;
  sections: string[];
  strands: StrandInfo[];
  units: RevisionUnit[];
  vocabulary: VocabularyTerm[];
  checklist: ChecklistItem[];
  questions: Question[];
  sampleStudents: StudentRecord[];
}

const grade4SampleModules = import.meta.glob<{ INITIAL_GRADE4_STUDENTS?: StudentRecord[] }>(
  './grade4SampleStudents.ts',
  { eager: true },
);
const INITIAL_GRADE4_STUDENTS: StudentRecord[] =
  grade4SampleModules['./grade4SampleStudents.ts']?.INITIAL_GRADE4_STUDENTS ?? [];

export const GRADE_CONFIGS: Record<GradeLevel, GradeConfig> = {
  grade1: {
    id: 'grade1',
    label: 'Grade 1',
    shortLabel: 'G1',
    subject: 'ICT & STEM',
    sections: ['Grade 1A', 'Grade 1B', 'Grade 1C'],
    strands: GRADE1_STRANDS,
    units: GRADE1_REVISION_UNITS,
    vocabulary: GRADE1_VOCABULARY,
    checklist: GRADE1_CHECKLIST,
    questions: GRADE1_QUESTIONS,
    sampleStudents: [],
  },
  grade2: {
    id: 'grade2',
    label: 'Grade 2',
    shortLabel: 'G2',
    subject: 'ICT & STEM',
    sections: ['Grade 2A', 'Grade 2B', 'Grade 2C'],
    strands: GRADE2_STRANDS,
    units: GRADE2_REVISION_UNITS,
    vocabulary: GRADE2_VOCABULARY,
    checklist: GRADE2_CHECKLIST,
    questions: GRADE2_QUESTIONS,
    sampleStudents: [],
  },
  grade3: {
    id: 'grade3',
    label: 'Grade 3',
    shortLabel: 'G3',
    subject: 'ICT & STEM',
    sections: ['Grade 3A', 'Grade 3B', 'Grade 3C'],
    strands: G3_STRANDS,
    units: G3_UNITS,
    vocabulary: G3_VOCABULARY,
    checklist: G3_CHECKLIST,
    questions: G3_QUESTIONS.map((q) => ({ ...q, gradeLevel: 'grade3' })),
    sampleStudents: [],
  },
  grade4: {
    id: 'grade4',
    label: 'Grade 4',
    shortLabel: 'G4',
    subject: 'ICT & STEM',
    sections: ['Grade 4A', 'Grade 4B', 'Grade 4C'],
    strands: GRADE4_STRANDS,
    units: GRADE4_REVISION_UNITS,
    vocabulary: GRADE4_VOCABULARY,
    checklist: GRADE4_CHECKLIST,
    questions: GRADE4_QUESTIONS,
    sampleStudents: INITIAL_GRADE4_STUDENTS,
  },
  grade5: {
    id: 'grade5',
    label: 'Grade 5',
    shortLabel: 'G5',
    subject: 'ICT & STEM',
    sections: ['Grade 5A', 'Grade 5B', 'Grade 5C'],
    strands: GRADE5_STRANDS,
    units: GRADE5_REVISION_UNITS,
    vocabulary: GRADE5_VOCABULARY,
    checklist: GRADE5_CHECKLIST,
    questions: GRADE5_QUESTIONS,
    sampleStudents: [],
  },
  grade6: {
    id: 'grade6',
    label: 'Grade 6',
    shortLabel: 'G6',
    subject: 'ICT & STEM',
    sections: ['Grade 6A', 'Grade 6B', 'Grade 6C'],
    strands: GRADE6_STRANDS,
    units: GRADE6_REVISION_UNITS,
    vocabulary: GRADE6_VOCABULARY,
    checklist: GRADE6_CHECKLIST,
    questions: GRADE6_QUESTIONS,
    sampleStudents: [],
  },
};

export const ALL_QUESTIONS: Question[] = [
  ...GRADE_CONFIGS.grade1.questions,
  ...GRADE_CONFIGS.grade2.questions,
  ...GRADE_CONFIGS.grade3.questions,
  ...GRADE_CONFIGS.grade4.questions,
  ...GRADE_CONFIGS.grade5.questions,
  ...GRADE_CONFIGS.grade6.questions,
];

export function getGradeConfig(gradeLevel: GradeLevel = 'grade3'): GradeConfig {
  return GRADE_CONFIGS[gradeLevel] ?? GRADE_CONFIGS.grade3;
}

export function getQuestionsByGradeAndPhase(gradeLevel: GradeLevel, phase: AssessmentPhase): Question[] {
  return getGradeConfig(gradeLevel).questions.filter((q) => q.phase === phase);
}

export function inferGradeFromSection(section?: string): GradeLevel {
  if (section && section.startsWith('Grade 6')) return 'grade6';
  if (section && section.startsWith('Grade 5')) return 'grade5';
  if (section && section.startsWith('Grade 4')) return 'grade4';
  if (section && section.startsWith('Grade 2')) return 'grade2';
  if (section && section.startsWith('Grade 1')) return 'grade1';
  return 'grade3';
}
