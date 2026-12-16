export type GradeLevel = 'grade1' | 'grade2' | 'grade3' | 'grade4' | 'grade5' | 'grade6';

export type StrandId =
  | 'g1_parts_controls'
  | 'g1_paint_files'
  | 'g1_uses_devices'
  | 'g1_data_tables_net'
  | 'g1_algo_commands'
  | 'g1_coding_debug'
  | 'g2_parts_io'
  | 'g2_controls_devices'
  | 'g2_robots_canva'
  | 'g2_data_storage'
  | 'g2_algorithms_loops'
  | 'g2_debugging_coding'
  | 'hardware_input'
  | 'software_design'
  | 'data_problem_solving'
  | 'excel_charts'
  | 'algorithms_scratch'
  | 'game_debugging'
  | 'g4_office_design'
  | 'g4_safety_networks'
  | 'g4_wired_web'
  | 'g4_arduino_basics'
  | 'g4_inputs_conditionals'
  | 'g4_tinkercad_circuits'
  | 'g5_os_storage'
  | 'g5_canva_word'
  | 'g5_spreadsheets_data'
  | 'g5_arduino_pwm'
  | 'g5_circuits_inputs'
  | 'g5_breadboard_potentiometer'
  | 'g6_canva_word'
  | 'g6_flowcharts_algorithms'
  | 'g6_hardware_data'
  | 'g6_spreadsheets_stats'
  | 'g6_arduino_analog'
  | 'g6_melodies_circuits';

export type AssessmentPhase = 'pre' | 'post';

export type MasteryStatus = 'mastered' | 'developing' | 'needs_revision';

export interface StrandInfo {
  id: StrandId;
  code: string;
  title: string;
  shortTitle: string;
  units: number[];
  description: string;
}

export interface RevisionUnit {
  unitNumber: number;
  strandId: StrandId;
  part?: 'ICT' | 'STEM';
  title: string;
  summary: string;
  keyPoints: string[];
  comparisonTable?: {
    headers: string[];
    rows: string[][];
  };
  codeSnippet?: {
    title: string;
    lines: string[];
  };
  examTip: string;
}

export interface VocabularyTerm {
  term: string;
  meaning: string;
  strandId: StrandId;
}

export interface ChecklistItem {
  id: string;
  text: string;
  strandId: StrandId;
  unitNumber: number;
  section?: 'ICT' | 'STEM';
}

export type QuestionVisual =
  | {
      type: 'scratch_blocks';
      hat?: string;
      blocks: Array<{ label: string; kind: 'motion' | 'control' | 'variables' | 'looks' }>;
    }
  | {
      type: 'excel_table';
      title: string;
      headers: string[];
      rows: string[][];
      highlightFormula?: string;
    }
  | {
      type: 'chart_preview';
      chartType: 'pie' | 'bar' | 'column';
      title: string;
      items: Array<{ label: string; value: number; color: string }>;
    }
  | {
      type: 'word_formatting';
      sampleTitle: string;
      items: string[];
      listType: 'bulleted' | 'numbered';
    }
  | {
      type: 'arduino_code';
      title: string;
      lines: string[];
    };

export interface Question {
  id: string;
  gradeLevel?: GradeLevel;
  phase: AssessmentPhase;
  strandId: StrandId;
  unitNumber: number;
  unitLabel: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  skillTested: string;
  visual?: QuestionVisual;
}

export interface AnswerRecord {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
}

export interface AssessmentAttempt {
  id: string;
  studentId: string;
  studentName: string;
  gradeLevel?: GradeLevel;
  classSection: string;
  phase: AssessmentPhase;
  completedAt: string;
  durationSeconds: number;
  answers: AnswerRecord[];
  score: number;
  totalQuestions: number;
  percentage: number;
}

export type PortalActivityType = 'visit' | 'game' | 'flashcard' | 'worksheet' | 'notes';

export type PortalControlActivityId =
  | 'flashcards'
  | 'match'
  | 'sorter'
  | 'challenge'
  | 'beatclock'
  | 'scramble'
  | 'stemlab'
  | 'notes'
  | 'worksheets';

export interface StudentCodeStats {
  code: string;
  studentId: string;
  ownerUid: string;
  studentFirstName: string;
  gradeLevel: GradeLevel;
  classSection: string;
  active: boolean;
  starsEarned: number;
  portalVisits: number;
  gamesCompleted: number;
  worksheetsCompleted: number;
  notesViewed: number;
  flashcardsReviewed: number;
  lastActivityLabel: string;
  lastActivityAt: string;
  lastCompletedActivityKey?: string;
  weakStrandIds?: StrandId[];
  disabledActivities?: PortalControlActivityId[];
  disabledWorksheetStrands?: StrandId[];
  postScore?: number;
  postTotal?: number;
  postPercentage?: number;
  postDurationSeconds?: number;
  postCompletedAt?: string;
  postAnswersMap?: Record<string, number>;
  postBonusAwarded?: boolean;
}

export interface TeacherPortalCodeRecord {
  code: string;
  ownerUid: string;
  teacherName: string;
  active: boolean;
  excludeFromLeaderboard: true;
  updatedAtIso: string;
}

export type SupervisorActivityType = 'visit' | 'usage' | 'class' | 'analytics' | 'revision' | 'refresh';

export interface SupervisorCodeRecord {
  code: string;
  ownerUid: string;
  supervisorName: string;
  active: boolean;
  lastSyncedAt: string;
  totalStudentsSynced: number;
  portalVisits: number;
  usageViews: number;
  classOverviewViews: number;
  weaknessAnalyticsViews: number;
  revisionGuideViews: number;
  lastAccessedAt: string;
  lastActivityLabel: string;
  lastGradeViewed: GradeLevel | '';
  updatedAtIso: string;
}

export interface SupervisorActivityLogItem {
  id: string;
  code: string;
  ownerUid: string;
  activityType: SupervisorActivityType;
  summary: string;
  gradeLevel: GradeLevel | '';
  createdAtIso: string;
}

export interface SupervisorStudentSnapshotEntry {
  id: string;
  name: string;
  gradeLevel: GradeLevel;
  classSection: string;
  starsEarned: number;
  portalVisits: number;
  gamesCompleted: number;
  worksheetsCompleted: number;
  notesViewed: number;
  flashcardsReviewed: number;
  lastActivityLabel: string;
  lastActivityAt: string;
  checklistIds?: string[];
  preScore?: number;
  preTotal?: number;
  prePercentage?: number;
  preDurationSeconds?: number;
  preCompletedAt?: string;
  preAnswersMap?: Record<string, number>;
  postScore?: number;
  postTotal?: number;
  postPercentage?: number;
  postDurationSeconds?: number;
  postCompletedAt?: string;
  postAnswersMap?: Record<string, number>;
}

export interface PortalActivityLogItem {
  id: string;
  code: string;
  ownerUid: string;
  activityType: PortalActivityType;
  summary: string;
  gradeLevel: GradeLevel;
  starsDelta: number;
  createdAtIso: string;
}

export interface PortalSpotlightEntry {
  studentId: string;
  firstName: string;
  gradeLevel: GradeLevel;
  classSection: string;
  starsEarned: number;
  portalVisits: number;
  totalActivities: number;
  usageScore: number;
  lastActivityLabel: string;
  lastActivityAt: string;
}

export interface PortalSpotlightData {
  active: boolean;
  totalTrackedStudents: number;
  leaders: PortalSpotlightEntry[];
  recentVisitors: PortalSpotlightEntry[];
}

export interface StudentRecord {
  id: string;
  name: string;
  gradeLevel?: GradeLevel;
  classSection: string;
  studentCode?: string;
  portalStats?: StudentCodeStats;
  preAttempt?: AssessmentAttempt;
  postAttempt?: AssessmentAttempt;
}

export interface StrandBreakdown {
  strand: StrandInfo;
  preCorrect: number;
  preTotal: number;
  prePercentage: number | null;
  postCorrect: number;
  postTotal: number;
  postPercentage: number | null;
  latestPercentage: number;
  gainDelta: number | null;
  status: MasteryStatus;
  missedQuestions: Array<{
    question: Question;
    selectedIndex: number;
    phase: AssessmentPhase;
  }>;
}
