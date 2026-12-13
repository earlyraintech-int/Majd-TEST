import { doc, getDoc, increment, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { getQuestionsByGradeAndPhase } from '../data/grades';
import { db } from '../firebase';
import {
  AssessmentAttempt,
  GradeLevel,
  PortalActivityType,
  PortalControlActivityId,
  PortalSpotlightData,
  PortalSpotlightEntry,
  StrandId,
} from '../types/assessment';
import { buildAttemptFromSelections, computeStudentWeakStrandIds, haveSameStrandIds } from '../utils/analytics';
import { addKidStars } from '../utils/kidFeedback';

export const POST_REVISION_PASS_PERCENT = 80;
export const POST_REVISION_PASS_BONUS_POINTS = 50;

const LINKED_STUDENT_STORAGE_KEY = 'majd_active_student_code_v1';
const SESSION_VISIT_KEY = 'majd_session_visit_code_v1';
const SESSION_NOTES_GRADE_KEY = 'majd_session_notes_grade_v1';

// Unambiguous uppercase alphanumeric characters (omits 0, O, 1, I)
const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export interface PortalActivityControlOption {
  id: PortalControlActivityId;
  label: string;
  category: 'game' | 'section';
  gradesNote?: string;
}

export const PORTAL_ACTIVITY_OPTIONS: PortalActivityControlOption[] = [
  { id: 'flashcards', label: 'Flashcards', category: 'game' },
  { id: 'match', label: 'Term Match', category: 'game' },
  { id: 'sorter', label: 'Category Sorter', category: 'game' },
  { id: 'challenge', label: 'Quick Challenge', category: 'game' },
  { id: 'beatclock', label: 'Beat the Clock', category: 'game' },
  { id: 'scramble', label: 'Word Scramble', category: 'game' },
  { id: 'stemlab', label: 'STEM Lab', category: 'game', gradesNote: 'Grades 3–6' },
  { id: 'notes', label: 'Revision Notes', category: 'section' },
  { id: 'worksheets', label: 'All Worksheets', category: 'section' },
];

const ALLOWED_PORTAL_ACTIVITY_IDS = new Set<PortalControlActivityId>(
  PORTAL_ACTIVITY_OPTIONS.map((opt) => opt.id),
);

export interface LinkedStudentSession {
  code: string;
  ownerUid: string;
  studentId: string;
  studentFirstName: string;
  gradeLevel: GradeLevel;
  classSection: string;
  isTeacherPreview?: boolean;
  weakStrandIds?: StrandId[];
  disabledActivities?: PortalControlActivityId[];
  disabledWorksheetStrands?: StrandId[];
  postScore?: number;
  postTotal?: number;
  postPercentage?: number;
  postDurationSeconds?: number;
  postCompletedAt?: string;
  postBonusAwarded?: boolean;
  lastCompletedActivityKey?: string;
}

export function sanitizeCompletedActivityKey(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim().slice(0, 64);
  return trimmed.length > 0 ? trimmed : undefined;
}

export function getLastCompletedActivityKey(): string | undefined {
  const session = getLinkedStudentCode();
  if (!session || session.isTeacherPreview) return undefined;
  return sanitizeCompletedActivityKey(session.lastCompletedActivityKey);
}

export function isPostRevisionPassed(session: LinkedStudentSession | null | undefined): boolean {
  if (!session) return false;
  if (session.isTeacherPreview) return true;
  return typeof session.postPercentage === 'number' && session.postPercentage >= POST_REVISION_PASS_PERCENT;
}

type StudentCodeListener = () => void;
const listeners = new Set<StudentCodeListener>();
type SpotlightListener = (data: PortalSpotlightData) => void;
const spotlightListeners = new Set<SpotlightListener>();

function emitStudentCodeChange(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeActiveStudentCode(listener: StudentCodeListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifyPortalSpotlightUpdated(data: PortalSpotlightData): void {
  spotlightListeners.forEach((listener) => listener(data));
}

export function subscribePortalSpotlightUpdated(listener: SpotlightListener): () => void {
  spotlightListeners.add(listener);
  return () => {
    spotlightListeners.delete(listener);
  };
}

export function normalizeStudentCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9\-]/g, '')
    .slice(0, 16);
}

export function isValidStudentCodeFormat(code: string): boolean {
  return /^[A-Z0-9\-]{3,16}$/.test(code);
}

export function generateSimpleStudentCode(existingCodes?: Set<string>): string {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    let code = '';
    for (let i = 0; i < 6; i += 1) {
      const idx = Math.floor(Math.random() * CODE_ALPHABET.length);
      code += CODE_ALPHABET[idx];
    }
    if (!existingCodes || !existingCodes.has(code)) {
      return code;
    }
  }
  return `M${Date.now().toString(36).toUpperCase().slice(-5)}`;
}

export function generateTeacherCheckCode(existingCodes?: Set<string>): string {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    let suffix = '';
    for (let i = 0; i < 4; i += 1) {
      const idx = Math.floor(Math.random() * CODE_ALPHABET.length);
      suffix += CODE_ALPHABET[idx];
    }
    const candidate = `TCH${suffix}`;
    if (!existingCodes || !existingCodes.has(candidate)) {
      return candidate;
    }
  }
  return `TCH${Date.now().toString(36).toUpperCase().slice(-4)}`;
}

export function extractStudentFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  const firstWord = trimmed.split(/\s+/)[0] ?? '';
  const candidate = firstWord.length >= 2 ? firstWord : trimmed;
  return candidate.slice(0, 80) || 'Student';
}

function sanitizeGrade(raw: unknown): GradeLevel {
  if (
    raw === 'grade1' ||
    raw === 'grade2' ||
    raw === 'grade3' ||
    raw === 'grade4' ||
    raw === 'grade5' ||
    raw === 'grade6'
  ) {
    return raw;
  }
  return 'grade1';
}

export function sanitizeWeakStrandIds(raw: unknown): StrandId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: StrandId[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && item.length >= 3 && item.length <= 40 && !seen.has(item)) {
      seen.add(item);
      result.push(item as StrandId);
      if (result.length >= 6) break;
    }
  }
  return result;
}

export function sanitizeDisabledActivities(raw: unknown): PortalControlActivityId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<PortalControlActivityId>();
  const result: PortalControlActivityId[] = [];
  for (const item of raw) {
    if (
      typeof item === 'string' &&
      ALLOWED_PORTAL_ACTIVITY_IDS.has(item as PortalControlActivityId) &&
      !seen.has(item as PortalControlActivityId)
    ) {
      const typed = item as PortalControlActivityId;
      seen.add(typed);
      result.push(typed);
      if (result.length >= 9) break;
    }
  }
  return result;
}

export function sanitizeDisabledWorksheetStrands(raw: unknown): StrandId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: StrandId[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && item.length >= 3 && item.length <= 40 && !seen.has(item)) {
      seen.add(item);
      result.push(item as StrandId);
      if (result.length >= 36) break;
    }
  }
  return result;
}

export function haveSameStringLists(a?: readonly string[], b?: readonly string[]): boolean {
  const left = Array.from(new Set(a ?? [])).sort();
  const right = Array.from(new Set(b ?? [])).sort();
  if (left.length !== right.length) return false;
  return left.every((val, idx) => val === right[idx]);
}

export interface GradePortalLockSummary {
  disabledActivities: PortalControlActivityId[];
  disabledWorksheetStrands: StrandId[];
  practiceLocked: boolean;
  notesLocked: boolean;
  allWorksheetsFlag: boolean;
  worksheetsLocked: boolean;
}

export function computePortalLocksForGrade(
  session: LinkedStudentSession | null,
  gradeStrandIds: readonly StrandId[],
  supportsStemLab: boolean,
): GradePortalLockSummary {
  if (!session || session.isTeacherPreview) {
    return {
      disabledActivities: [],
      disabledWorksheetStrands: [],
      practiceLocked: false,
      notesLocked: false,
      allWorksheetsFlag: false,
      worksheetsLocked: false,
    };
  }

  const disabledActivities = sanitizeDisabledActivities(session.disabledActivities);
  const disabledWorksheetStrands = sanitizeDisabledWorksheetStrands(session.disabledWorksheetStrands);
  const practiceIds: PortalControlActivityId[] = [
    'flashcards',
    'match',
    'sorter',
    'challenge',
    'beatclock',
    'scramble',
    ...(supportsStemLab ? (['stemlab'] as const) : []),
  ];

  const practiceLocked = practiceIds.every((id) => disabledActivities.includes(id));
  const notesLocked = disabledActivities.includes('notes');
  const allWorksheetsFlag = disabledActivities.includes('worksheets');
  const disabledGradeStrandCount = gradeStrandIds.filter((id) => disabledWorksheetStrands.includes(id)).length;
  const worksheetsLocked =
    allWorksheetsFlag || (gradeStrandIds.length > 0 && disabledGradeStrandCount >= gradeStrandIds.length);

  return {
    disabledActivities,
    disabledWorksheetStrands,
    practiceLocked,
    notesLocked,
    allWorksheetsFlag,
    worksheetsLocked,
  };
}

export function getLinkedStudentCode(): LinkedStudentSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LINKED_STUDENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LinkedStudentSession>;
    if (
      !parsed ||
      typeof parsed.code !== 'string' ||
      !isValidStudentCodeFormat(parsed.code) ||
      typeof parsed.ownerUid !== 'string' ||
      typeof parsed.studentId !== 'string'
    ) {
      return null;
    }
    return {
      code: parsed.code,
      ownerUid: parsed.ownerUid,
      studentId: parsed.studentId,
      studentFirstName:
        typeof parsed.studentFirstName === 'string' && parsed.studentFirstName.trim().length >= 2
          ? parsed.studentFirstName
          : 'Student',
      gradeLevel: sanitizeGrade(parsed.gradeLevel),
      classSection: typeof parsed.classSection === 'string' ? parsed.classSection : 'Grade 1A',
      isTeacherPreview: parsed.isTeacherPreview === true,
      weakStrandIds: sanitizeWeakStrandIds(parsed.weakStrandIds),
      disabledActivities: sanitizeDisabledActivities(parsed.disabledActivities),
      disabledWorksheetStrands: sanitizeDisabledWorksheetStrands(parsed.disabledWorksheetStrands),
      postScore: typeof parsed.postScore === 'number' && Number.isFinite(parsed.postScore) ? Math.round(parsed.postScore) : undefined,
      postTotal: typeof parsed.postTotal === 'number' && Number.isFinite(parsed.postTotal) ? Math.round(parsed.postTotal) : undefined,
      postPercentage:
        typeof parsed.postPercentage === 'number' && Number.isFinite(parsed.postPercentage)
          ? Math.round(parsed.postPercentage)
          : undefined,
      postDurationSeconds:
        typeof parsed.postDurationSeconds === 'number' && Number.isFinite(parsed.postDurationSeconds)
          ? Math.round(parsed.postDurationSeconds)
          : undefined,
      postCompletedAt: typeof parsed.postCompletedAt === 'string' ? parsed.postCompletedAt : undefined,
      postBonusAwarded: parsed.postBonusAwarded === true,
      lastCompletedActivityKey: sanitizeCompletedActivityKey(parsed.lastCompletedActivityKey),
    };
  } catch {
    return null;
  }
}

function saveLinkedStudentSession(session: LinkedStudentSession): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LINKED_STUDENT_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
  emitStudentCodeChange();
}

export function clearLinkedStudentCode(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LINKED_STUDENT_STORAGE_KEY);
    window.sessionStorage.removeItem(SESSION_VISIT_KEY);
    window.sessionStorage.removeItem(SESSION_NOTES_GRADE_KEY);
  } catch {
    // Ignore storage errors
  }
  emitStudentCodeChange();
}

export async function recordStudentPortalActivity(params: {
  activityType: PortalActivityType;
  summary: string;
  gradeLevel: GradeLevel;
  starsDelta?: number;
  completedActivityKey?: string;
}): Promise<void> {
  const session = getLinkedStudentCode();
  if (!session || session.isTeacherPreview) return;

  const safeStars = Math.max(0, Math.min(100, Math.round(params.starsDelta ?? 0)));
  const trimmedSummary = params.summary.trim().slice(0, 120);
  const safeSummary = trimmedSummary.length >= 2 ? trimmedSummary : 'Completed portal activity';
  const nowIso = new Date().toISOString().slice(0, 40);
  const cleanActivityKey = sanitizeCompletedActivityKey(params.completedActivityKey);

  if (cleanActivityKey && session.lastCompletedActivityKey !== cleanActivityKey) {
    saveLinkedStudentSession({
      ...session,
      lastCompletedActivityKey: cleanActivityKey,
    });
  }

  const counterPatch: Record<string, unknown> = {
    lastActivityLabel: safeSummary,
    lastActivityAt: nowIso,
    updatedAt: serverTimestamp(),
  };

  if (cleanActivityKey) {
    counterPatch.lastCompletedActivityKey = cleanActivityKey;
  }

  if (safeStars > 0) {
    counterPatch.starsEarned = increment(safeStars);
  }

  switch (params.activityType) {
    case 'visit':
      counterPatch.portalVisits = increment(1);
      break;
    case 'game':
      counterPatch.gamesCompleted = increment(1);
      break;
    case 'worksheet':
      counterPatch.worksheetsCompleted = increment(1);
      break;
    case 'notes':
      counterPatch.notesViewed = increment(1);
      break;
    case 'flashcard':
      counterPatch.flashcardsReviewed = increment(1);
      break;
  }

  try {
    await updateDoc(doc(db, 'studentCodes', session.code), counterPatch);

    const logId = `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    await setDoc(doc(db, 'studentCodes', session.code, 'activityLogs', logId), {
      code: session.code,
      ownerUid: session.ownerUid,
      activityType: params.activityType,
      summary: safeSummary,
      gradeLevel: params.gradeLevel,
      starsDelta: safeStars,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Portal tracking is best-effort so kids can always continue learning uninterrupted
  }
}

export async function verifyAndLinkStudentCode(rawCode: string): Promise<LinkedStudentSession> {
  const normalized = normalizeStudentCode(rawCode);
  if (!isValidStudentCodeFormat(normalized)) {
    throw new Error('Please enter a valid 3 to 16 character student code (letters and numbers).');
  }

  let studentSnap = null;
  try {
    studentSnap = await getDoc(doc(db, 'studentCodes', normalized));
  } catch {
    studentSnap = null;
  }

  if (studentSnap && studentSnap.exists()) {
    const data = studentSnap.data();
    if (data.active !== true || typeof data.ownerUid !== 'string' || typeof data.studentId !== 'string') {
      throw new Error('Code not found or inactive. Please check your slip or ask your teacher.');
    }

    const session: LinkedStudentSession = {
      code: normalized,
      ownerUid: data.ownerUid,
      studentId: data.studentId,
      studentFirstName:
        typeof data.studentFirstName === 'string' && data.studentFirstName.trim().length >= 2
          ? data.studentFirstName
          : 'Student',
      gradeLevel: sanitizeGrade(data.gradeLevel),
      classSection: typeof data.classSection === 'string' ? data.classSection : 'Grade 1A',
      isTeacherPreview: false,
      weakStrandIds: sanitizeWeakStrandIds(data.weakStrandIds),
      disabledActivities: sanitizeDisabledActivities(data.disabledActivities),
      disabledWorksheetStrands: sanitizeDisabledWorksheetStrands(data.disabledWorksheetStrands),
      postScore: typeof data.postScore === 'number' && Number.isFinite(data.postScore) ? Math.round(data.postScore) : undefined,
      postTotal: typeof data.postTotal === 'number' && Number.isFinite(data.postTotal) ? Math.round(data.postTotal) : undefined,
      postPercentage:
        typeof data.postPercentage === 'number' && Number.isFinite(data.postPercentage)
          ? Math.round(data.postPercentage)
          : undefined,
      postDurationSeconds:
        typeof data.postDurationSeconds === 'number' && Number.isFinite(data.postDurationSeconds)
          ? Math.round(data.postDurationSeconds)
          : undefined,
      postCompletedAt: typeof data.postCompletedAt === 'string' ? data.postCompletedAt : undefined,
      postBonusAwarded: data.postBonusAwarded === true,
      lastCompletedActivityKey: sanitizeCompletedActivityKey(data.lastCompletedActivityKey),
    };

    saveLinkedStudentSession(session);

    if (typeof window !== 'undefined') {
      const alreadyLoggedVisit = window.sessionStorage.getItem(SESSION_VISIT_KEY) === normalized;
      if (!alreadyLoggedVisit) {
        window.sessionStorage.setItem(SESSION_VISIT_KEY, normalized);
        await recordStudentPortalActivity({
          activityType: 'visit',
          summary: 'Entered entry code on Home Portal',
          gradeLevel: session.gradeLevel,
          starsDelta: 0,
        });
      }
    }

    return session;
  }

  let teacherSnap = null;
  try {
    teacherSnap = await getDoc(doc(db, 'teacherPortalCodes', normalized));
  } catch {
    teacherSnap = null;
  }

  if (teacherSnap && teacherSnap.exists()) {
    const tData = teacherSnap.data();
    if (
      tData.active === true &&
      tData.excludeFromLeaderboard === true &&
      typeof tData.ownerUid === 'string'
    ) {
      const teacherSession: LinkedStudentSession = {
        code: normalized,
        ownerUid: tData.ownerUid,
        studentId: `teacher-${tData.ownerUid}`,
        studentFirstName:
          typeof tData.teacherName === 'string' && tData.teacherName.trim().length >= 2
            ? tData.teacherName.trim().slice(0, 80)
            : 'Teacher',
        gradeLevel: 'grade1',
        classSection: 'Teacher Preview',
        isTeacherPreview: true,
      };
      saveLinkedStudentSession(teacherSession);
      return teacherSession;
    }
  }

  throw new Error('Code not found or inactive. Please check your slip or ask your teacher.');
}

export async function trackSessionPortalVisitIfLinked(): Promise<void> {
  if (typeof window === 'undefined') return;
  const session = getLinkedStudentCode();
  if (!session || session.isTeacherPreview) return;
  const alreadyLogged = window.sessionStorage.getItem(SESSION_VISIT_KEY) === session.code;
  if (alreadyLogged) return;
  window.sessionStorage.setItem(SESSION_VISIT_KEY, session.code);
  await recordStudentPortalActivity({
    activityType: 'visit',
    summary: 'Visited Home Portal',
    gradeLevel: session.gradeLevel,
    starsDelta: 0,
  });
}

export function trackNotesViewOncePerGrade(gradeLevel: GradeLevel, gradeLabel: string): void {
  if (typeof window === 'undefined') return;
  const session = getLinkedStudentCode();
  if (!session || session.isTeacherPreview) return;
  const token = `${session.code}:${gradeLevel}`;
  if (window.sessionStorage.getItem(SESSION_NOTES_GRADE_KEY) === token) return;
  window.sessionStorage.setItem(SESSION_NOTES_GRADE_KEY, token);
  void recordStudentPortalActivity({
    activityType: 'notes',
    summary: `Read ${gradeLabel} Revision Notes`,
    gradeLevel,
    starsDelta: 0,
  });
}

function parseSpotlightEntry(raw: unknown): PortalSpotlightEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const readNum = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0);
  const studentId = typeof r.studentId === 'string' ? r.studentId : '';
  const firstName = typeof r.firstName === 'string' && r.firstName.trim() ? r.firstName.trim() : '';
  if (!studentId || !firstName) return null;

  return {
    studentId,
    firstName,
    gradeLevel: sanitizeGrade(r.gradeLevel),
    classSection: typeof r.classSection === 'string' ? r.classSection : 'Grade 1A',
    starsEarned: readNum(r.starsEarned),
    portalVisits: readNum(r.portalVisits),
    totalActivities: readNum(r.totalActivities),
    usageScore: readNum(r.usageScore),
    lastActivityLabel: typeof r.lastActivityLabel === 'string' ? r.lastActivityLabel : '',
    lastActivityAt: typeof r.lastActivityAt === 'string' ? r.lastActivityAt : '',
  };
}

export async function fetchPortalSpotlight(): Promise<PortalSpotlightData> {
  const leadersByStudent = new Map<string, PortalSpotlightEntry>();
  const visitorsByStudent = new Map<string, PortalSpotlightEntry>();
  let totalTrackedStudents = 0;
  let active = true;

  try {
    const snap = await getDoc(doc(db, 'portalSpotlight', 'topLearners'));
    if (snap.exists()) {
      const data = snap.data();
      active = data.active !== false;
      if (typeof data.totalTrackedStudents === 'number' && Number.isFinite(data.totalTrackedStudents)) {
        totalTrackedStudents = Math.max(0, Math.round(data.totalTrackedStudents));
      }
      if (Array.isArray(data.leaders)) {
        for (const item of data.leaders) {
          const parsed = parseSpotlightEntry(item);
          if (parsed) leadersByStudent.set(parsed.studentId, parsed);
        }
      }
      if (Array.isArray(data.recentVisitors)) {
        for (const item of data.recentVisitors) {
          const parsed = parseSpotlightEntry(item);
          if (parsed) visitorsByStudent.set(parsed.studentId, parsed);
        }
      }
    }
  } catch {
    // Graceful fallback if spotlight doc is unavailable
  }

  // Merge live stats for the currently linked student on this device (strictly skip teacher check codes)
  const linked = getLinkedStudentCode();
  if (linked && !linked.isTeacherPreview) {
    try {
      const codeSnap = await getDoc(doc(db, 'studentCodes', linked.code));
      if (codeSnap.exists()) {
        const d = codeSnap.data();
        if (d.active === true) {
          const readNum = (v: unknown) =>
            typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0;
          const starsEarned = readNum(d.starsEarned);
          const portalVisits = readNum(d.portalVisits);
          const totalActivities =
            readNum(d.gamesCompleted) +
            readNum(d.worksheetsCompleted) +
            readNum(d.flashcardsReviewed) +
            readNum(d.notesViewed);
          const usageScore = starsEarned;
          const freshWeakStrandIds = sanitizeWeakStrandIds(d.weakStrandIds);
          const freshDisabledActivities = sanitizeDisabledActivities(d.disabledActivities);
          const freshDisabledWorksheetStrands = sanitizeDisabledWorksheetStrands(d.disabledWorksheetStrands);
          const freshGrade = sanitizeGrade(d.gradeLevel);
          const freshSection = typeof d.classSection === 'string' ? d.classSection : linked.classSection;
          const freshFirstName =
            typeof d.studentFirstName === 'string' && d.studentFirstName.trim()
              ? d.studentFirstName.trim()
              : linked.studentFirstName;
          const freshPostScore =
            typeof d.postScore === 'number' && Number.isFinite(d.postScore) ? Math.round(d.postScore) : undefined;
          const freshPostTotal =
            typeof d.postTotal === 'number' && Number.isFinite(d.postTotal) ? Math.round(d.postTotal) : undefined;
          const freshPostPercentage =
            typeof d.postPercentage === 'number' && Number.isFinite(d.postPercentage)
              ? Math.round(d.postPercentage)
              : undefined;
          const freshPostDurationSeconds =
            typeof d.postDurationSeconds === 'number' && Number.isFinite(d.postDurationSeconds)
              ? Math.round(d.postDurationSeconds)
              : undefined;
          const freshPostCompletedAt =
            typeof d.postCompletedAt === 'string' && d.postCompletedAt.length >= 10 ? d.postCompletedAt : undefined;
          const freshPostBonusAwarded = d.postBonusAwarded === true;
          const freshLastCompletedActivityKey = sanitizeCompletedActivityKey(d.lastCompletedActivityKey);

          if (
            !haveSameStrandIds(linked.weakStrandIds, freshWeakStrandIds) ||
            !haveSameStringLists(linked.disabledActivities, freshDisabledActivities) ||
            !haveSameStringLists(linked.disabledWorksheetStrands, freshDisabledWorksheetStrands) ||
            linked.gradeLevel !== freshGrade ||
            linked.classSection !== freshSection ||
            linked.studentFirstName !== freshFirstName ||
            linked.postPercentage !== freshPostPercentage ||
            linked.postScore !== freshPostScore ||
            linked.postCompletedAt !== freshPostCompletedAt ||
            linked.postBonusAwarded !== freshPostBonusAwarded ||
            linked.lastCompletedActivityKey !== freshLastCompletedActivityKey
          ) {
            saveLinkedStudentSession({
              ...linked,
              studentFirstName: freshFirstName,
              gradeLevel: freshGrade,
              classSection: freshSection,
              weakStrandIds: freshWeakStrandIds,
              disabledActivities: freshDisabledActivities,
              disabledWorksheetStrands: freshDisabledWorksheetStrands,
              postScore: freshPostScore,
              postTotal: freshPostTotal,
              postPercentage: freshPostPercentage,
              postDurationSeconds: freshPostDurationSeconds,
              postCompletedAt: freshPostCompletedAt,
              postBonusAwarded: freshPostBonusAwarded,
              lastCompletedActivityKey: freshLastCompletedActivityKey,
            });
          }

          const liveEntry: PortalSpotlightEntry = {
            studentId: linked.studentId,
            firstName: freshFirstName,
            gradeLevel: freshGrade,
            classSection: freshSection,
            starsEarned,
            portalVisits,
            totalActivities,
            usageScore,
            lastActivityLabel: typeof d.lastActivityLabel === 'string' ? d.lastActivityLabel : '',
            lastActivityAt: typeof d.lastActivityAt === 'string' ? d.lastActivityAt : '',
          };
          leadersByStudent.set(liveEntry.studentId, liveEntry);
          if (portalVisits > 0) {
            visitorsByStudent.set(liveEntry.studentId, liveEntry);
          }
          totalTrackedStudents = Math.max(totalTrackedStudents, leadersByStudent.size);
        }
      }
    } catch {
      // Ignore if linked code lookup fails
    }
  }

  const leaders = Array.from(leadersByStudent.values())
    .sort((a, b) => {
      if (b.starsEarned !== a.starsEarned) return b.starsEarned - a.starsEarned;
      const timeCmp = b.lastActivityAt.localeCompare(a.lastActivityAt);
      if (timeCmp !== 0) return timeCmp;
      return a.firstName.localeCompare(b.firstName);
    })
    .slice(0, 500);

  const recentVisitors = Array.from(visitorsByStudent.values())
    .sort((a, b) => {
      const timeCmp = b.lastActivityAt.localeCompare(a.lastActivityAt);
      if (timeCmp !== 0) return timeCmp;
      return b.portalVisits - a.portalVisits;
    })
    .slice(0, 8);

  return {
    active,
    totalTrackedStudents,
    leaders,
    recentVisitors,
  };
}

export async function refreshLinkedStudentSession(): Promise<void> {
  const linked = getLinkedStudentCode();
  if (!linked || linked.isTeacherPreview) return;
  try {
    const codeSnap = await getDoc(doc(db, 'studentCodes', linked.code));
    if (!codeSnap.exists()) return;
    const d = codeSnap.data();
    if (d.active !== true) return;
    const freshWeakStrandIds = sanitizeWeakStrandIds(d.weakStrandIds);
    const freshDisabledActivities = sanitizeDisabledActivities(d.disabledActivities);
    const freshDisabledWorksheetStrands = sanitizeDisabledWorksheetStrands(d.disabledWorksheetStrands);
    const freshGrade = sanitizeGrade(d.gradeLevel);
    const freshSection = typeof d.classSection === 'string' ? d.classSection : linked.classSection;
    const freshFirstName =
      typeof d.studentFirstName === 'string' && d.studentFirstName.trim()
        ? d.studentFirstName.trim()
        : linked.studentFirstName;
    const freshPostScore =
      typeof d.postScore === 'number' && Number.isFinite(d.postScore) ? Math.round(d.postScore) : undefined;
    const freshPostTotal =
      typeof d.postTotal === 'number' && Number.isFinite(d.postTotal) ? Math.round(d.postTotal) : undefined;
    const freshPostPercentage =
      typeof d.postPercentage === 'number' && Number.isFinite(d.postPercentage)
        ? Math.round(d.postPercentage)
        : undefined;
    const freshPostDurationSeconds =
      typeof d.postDurationSeconds === 'number' && Number.isFinite(d.postDurationSeconds)
        ? Math.round(d.postDurationSeconds)
        : undefined;
    const freshPostCompletedAt =
      typeof d.postCompletedAt === 'string' && d.postCompletedAt.length >= 10 ? d.postCompletedAt : undefined;
    const freshPostBonusAwarded = d.postBonusAwarded === true;
    const freshLastCompletedActivityKey = sanitizeCompletedActivityKey(d.lastCompletedActivityKey);

    if (
      !haveSameStrandIds(linked.weakStrandIds, freshWeakStrandIds) ||
      !haveSameStringLists(linked.disabledActivities, freshDisabledActivities) ||
      !haveSameStringLists(linked.disabledWorksheetStrands, freshDisabledWorksheetStrands) ||
      linked.gradeLevel !== freshGrade ||
      linked.classSection !== freshSection ||
      linked.studentFirstName !== freshFirstName ||
      linked.postPercentage !== freshPostPercentage ||
      linked.postScore !== freshPostScore ||
      linked.postCompletedAt !== freshPostCompletedAt ||
      linked.postBonusAwarded !== freshPostBonusAwarded ||
      linked.lastCompletedActivityKey !== freshLastCompletedActivityKey
    ) {
      saveLinkedStudentSession({
        ...linked,
        studentFirstName: freshFirstName,
        gradeLevel: freshGrade,
        classSection: freshSection,
        weakStrandIds: freshWeakStrandIds,
        disabledActivities: freshDisabledActivities,
        disabledWorksheetStrands: freshDisabledWorksheetStrands,
        postScore: freshPostScore,
        postTotal: freshPostTotal,
        postPercentage: freshPostPercentage,
        postDurationSeconds: freshPostDurationSeconds,
        postCompletedAt: freshPostCompletedAt,
        postBonusAwarded: freshPostBonusAwarded,
        lastCompletedActivityKey: freshLastCompletedActivityKey,
      });
    }
  } catch {
    // Best-effort live sync
  }
}

export async function submitStudentPortalPostRevisionTest(params: {
  session: LinkedStudentSession;
  selections: Record<string, number>;
  durationSeconds: number;
}): Promise<{
  attempt: AssessmentAttempt;
  passed: boolean;
  bonusPointsAwarded: number;
  updatedSession: LinkedStudentSession;
}> {
  const { session, selections, durationSeconds } = params;
  const safeDuration = Math.max(1, Math.min(14400, Math.round(durationSeconds)));
  const attempt = buildAttemptFromSelections({
    studentId: session.studentId,
    studentName: session.studentFirstName,
    gradeLevel: session.gradeLevel,
    classSection: session.classSection,
    phase: 'post',
    selections,
    durationSeconds: safeDuration,
  });

  const phaseQuestions = getQuestionsByGradeAndPhase(session.gradeLevel, 'post');
  const postAnswersMap: Record<string, number> = {};
  for (const q of phaseQuestions) {
    const found = attempt.answers.find((a) => a.questionId === q.id);
    postAnswersMap[q.id] = found ? found.selectedIndex : -1;
  }

  const weakStrandIds = computeStudentWeakStrandIds({
    id: session.studentId,
    name: session.studentFirstName,
    gradeLevel: session.gradeLevel,
    classSection: session.classSection,
    postAttempt: attempt,
  });

  const passed = attempt.percentage >= POST_REVISION_PASS_PERCENT;
  const completedAt = attempt.completedAt.slice(0, 40);
  const codeRef = doc(db, 'studentCodes', session.code);

  let existingSnap = null;
  try {
    existingSnap = await getDoc(codeRef);
  } catch {
    existingSnap = null;
  }

  if (existingSnap && existingSnap.exists()) {
    const existingData = existingSnap.data();
    if (typeof existingData.postPercentage === 'number' && existingData.postPercentage >= POST_REVISION_PASS_PERCENT) {
      const syncedSession: LinkedStudentSession = {
        ...session,
        weakStrandIds: sanitizeWeakStrandIds(existingData.weakStrandIds),
        postScore: typeof existingData.postScore === 'number' ? Math.round(existingData.postScore) : attempt.score,
        postTotal:
          typeof existingData.postTotal === 'number' ? Math.round(existingData.postTotal) : attempt.totalQuestions,
        postPercentage: Math.round(existingData.postPercentage),
        postDurationSeconds:
          typeof existingData.postDurationSeconds === 'number'
            ? Math.round(existingData.postDurationSeconds)
            : safeDuration,
        postCompletedAt:
          typeof existingData.postCompletedAt === 'string' ? existingData.postCompletedAt : completedAt,
        postBonusAwarded: existingData.postBonusAwarded === true,
      };
      saveLinkedStudentSession(syncedSession);
      return {
        attempt,
        passed: true,
        bonusPointsAwarded: 0,
        updatedSession: syncedSession,
      };
    }
  }

  const alreadyBonusAwarded = existingSnap?.exists()
    ? existingSnap.data()?.postBonusAwarded === true
    : session.postBonusAwarded === true;
  const shouldAwardBonus = passed && !alreadyBonusAwarded;

  const activityLabel = passed
    ? shouldAwardBonus
      ? `Passed Post-Revision Test (${attempt.percentage}% · +${POST_REVISION_PASS_BONUS_POINTS} stars)`
      : `Passed Post-Revision Test (${attempt.percentage}%)`
    : `Post-Revision Test (${attempt.percentage}% · needs ${POST_REVISION_PASS_PERCENT}%+)`;

  const updatePayload: Record<string, unknown> = {
    postScore: attempt.score,
    postTotal: attempt.totalQuestions,
    postPercentage: attempt.percentage,
    postDurationSeconds: safeDuration,
    postCompletedAt: completedAt,
    postAnswersMap,
    weakStrandIds,
    lastActivityLabel: activityLabel.slice(0, 120),
    lastActivityAt: completedAt,
    updatedAt: serverTimestamp(),
  };

  if (shouldAwardBonus) {
    updatePayload.starsEarned = increment(POST_REVISION_PASS_BONUS_POINTS);
    updatePayload.postBonusAwarded = true;
  }

  try {
    await updateDoc(codeRef, updatePayload);
  } catch (err) {
    // Check if an existing passing score (>= 80%) already exists on Firestore
    try {
      const snap = await getDoc(codeRef);
      if (snap.exists()) {
        const d = snap.data();
        if (typeof d.postPercentage === 'number' && d.postPercentage >= POST_REVISION_PASS_PERCENT) {
          const syncedSession: LinkedStudentSession = {
            ...session,
            weakStrandIds: sanitizeWeakStrandIds(d.weakStrandIds),
            postScore: typeof d.postScore === 'number' ? Math.round(d.postScore) : attempt.score,
            postTotal: typeof d.postTotal === 'number' ? Math.round(d.postTotal) : attempt.totalQuestions,
            postPercentage: Math.round(d.postPercentage),
            postDurationSeconds:
              typeof d.postDurationSeconds === 'number' ? Math.round(d.postDurationSeconds) : safeDuration,
            postCompletedAt: typeof d.postCompletedAt === 'string' ? d.postCompletedAt : completedAt,
            postBonusAwarded: d.postBonusAwarded === true,
          };
          saveLinkedStudentSession(syncedSession);
          return {
            attempt,
            passed: true,
            bonusPointsAwarded: 0,
            updatedSession: syncedSession,
          };
        }
      }
    } catch {
      // Ignore fallback lookup failure and throw original save error
    }
    throw err instanceof Error
      ? err
      : new Error('Unable to save your Post-Revision Test score. Please check your connection and try again.');
  }

  const bonusPointsAwarded = shouldAwardBonus ? POST_REVISION_PASS_BONUS_POINTS : 0;
  if (bonusPointsAwarded > 0) {
    addKidStars(bonusPointsAwarded);
  }

  const updatedSession: LinkedStudentSession = {
    ...session,
    weakStrandIds,
    postScore: attempt.score,
    postTotal: attempt.totalQuestions,
    postPercentage: attempt.percentage,
    postDurationSeconds: safeDuration,
    postCompletedAt: completedAt,
    postBonusAwarded: shouldAwardBonus ? true : alreadyBonusAwarded,
  };
  saveLinkedStudentSession(updatedSession);

  return {
    attempt,
    passed,
    bonusPointsAwarded,
    updatedSession,
  };
}
