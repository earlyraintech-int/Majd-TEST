import { doc, getDoc, increment, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { GradeLevel, PortalActivityType } from '../types/assessment';

const LINKED_STUDENT_STORAGE_KEY = 'majd_active_student_code_v1';
const SESSION_VISIT_KEY = 'majd_session_visit_code_v1';
const SESSION_NOTES_GRADE_KEY = 'majd_session_notes_grade_v1';

// Unambiguous uppercase alphanumeric characters (omits 0, O, 1, I)
const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export interface LinkedStudentSession {
  code: string;
  ownerUid: string;
  studentId: string;
  studentFirstName: string;
  gradeLevel: GradeLevel;
  classSection: string;
}

type StudentCodeListener = () => void;
const listeners = new Set<StudentCodeListener>();

function emitStudentCodeChange(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeActiveStudentCode(listener: StudentCodeListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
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
  return /^[A-Z0-9\-]{4,16}$/.test(code);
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
}): Promise<void> {
  const session = getLinkedStudentCode();
  if (!session) return;

  const safeStars = Math.max(0, Math.min(100, Math.round(params.starsDelta ?? 0)));
  const trimmedSummary = params.summary.trim().slice(0, 120);
  const safeSummary = trimmedSummary.length >= 2 ? trimmedSummary : 'Completed portal activity';
  const nowIso = new Date().toISOString().slice(0, 40);

  const counterPatch: Record<string, unknown> = {
    lastActivityLabel: safeSummary,
    lastActivityAt: nowIso,
    updatedAt: serverTimestamp(),
  };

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
    throw new Error('Please enter a valid 4 to 16 character student code (letters and numbers).');
  }

  let snap;
  try {
    snap = await getDoc(doc(db, 'studentCodes', normalized));
  } catch {
    throw new Error('Code not found or inactive. Please check your slip or ask your teacher.');
  }

  if (!snap.exists()) {
    throw new Error('Code not found or inactive. Please check your slip or ask your teacher.');
  }

  const data = snap.data();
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
  };

  saveLinkedStudentSession(session);

  if (typeof window !== 'undefined') {
    const alreadyLoggedVisit = window.sessionStorage.getItem(SESSION_VISIT_KEY) === normalized;
    if (!alreadyLoggedVisit) {
      window.sessionStorage.setItem(SESSION_VISIT_KEY, normalized);
      void recordStudentPortalActivity({
        activityType: 'visit',
        summary: 'Entered student tracking code on Home Portal',
        gradeLevel: session.gradeLevel,
        starsDelta: 0,
      });
    }
  }

  return session;
}

export function trackSessionPortalVisitIfLinked(): void {
  if (typeof window === 'undefined') return;
  const session = getLinkedStudentCode();
  if (!session) return;
  const alreadyLogged = window.sessionStorage.getItem(SESSION_VISIT_KEY) === session.code;
  if (alreadyLogged) return;
  window.sessionStorage.setItem(SESSION_VISIT_KEY, session.code);
  void recordStudentPortalActivity({
    activityType: 'visit',
    summary: 'Visited Home Portal',
    gradeLevel: session.gradeLevel,
    starsDelta: 0,
  });
}

export function trackNotesViewOncePerGrade(gradeLevel: GradeLevel, gradeLabel: string): void {
  if (typeof window === 'undefined') return;
  const session = getLinkedStudentCode();
  if (!session) return;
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
