import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { OperationType, auth, db, handleFirestoreError } from '../firebase';
import {
  AssessmentAttempt,
  GradeLevel,
  StudentRecord,
  SupervisorActivityLogItem,
  SupervisorActivityType,
  SupervisorCodeRecord,
  SupervisorStudentSnapshotEntry,
} from '../types/assessment';
import { getStudentGradeLevel } from '../utils/analytics';
import {
  buildAnswersMap,
  isUserAdmin,
  reconstructAttempt,
  sanitizeAnswersMap,
  sanitizeGradeLevel,
  sanitizeName,
  sanitizeSection,
} from './firestoreService';
import {
  extractStudentFirstName,
  isValidStudentCodeFormat,
  normalizeStudentCode,
} from './studentCodeService';

export const SUPERVISOR_GRADES: GradeLevel[] = [
  'grade1',
  'grade2',
  'grade3',
  'grade4',
  'grade5',
  'grade6',
];

const SUPERVISOR_SESSION_STORAGE_KEY = 'majd_active_supervisor_code_v1';
const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export interface SupervisorSession {
  code: string;
  supervisorName: string;
  lastSyncedAt: string;
  totalStudentsSynced: number;
}

export interface SupervisorPortalBundle {
  session: SupervisorSession;
  students: StudentRecord[];
  checklistByStudent: Record<string, string[]>;
}

function assertAdminSession(): void {
  const current = auth.currentUser;
  if (!current || !isUserAdmin(current.email, current.emailVerified)) {
    throw new Error('Access denied. Only the authorized administrator account may manage supervisor access codes.');
  }
}

export function generateSupervisorCode(existingCodes?: Set<string>): string {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    let suffix = '';
    for (let i = 0; i < 4; i += 1) {
      const idx = Math.floor(Math.random() * CODE_ALPHABET.length);
      suffix += CODE_ALPHABET[idx];
    }
    const candidate = `SUP${suffix}`;
    if (!existingCodes || !existingCodes.has(candidate)) {
      return candidate;
    }
  }
  return `SUP${Date.now().toString(36).toUpperCase().slice(-4)}`;
}

export function getSavedSupervisorSession(): SupervisorSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SUPERVISOR_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SupervisorSession>;
    if (!parsed || typeof parsed.code !== 'string' || !isValidStudentCodeFormat(parsed.code)) {
      return null;
    }
    return {
      code: parsed.code,
      supervisorName:
        typeof parsed.supervisorName === 'string' && parsed.supervisorName.trim().length >= 2
          ? parsed.supervisorName.trim().slice(0, 80)
          : 'School Supervisor',
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt.slice(0, 40) : '',
      totalStudentsSynced:
        typeof parsed.totalStudentsSynced === 'number' && Number.isFinite(parsed.totalStudentsSynced)
          ? Math.max(0, Math.round(parsed.totalStudentsSynced))
          : 0,
    };
  } catch {
    return null;
  }
}

function saveSupervisorSession(session: SupervisorSession): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SUPERVISOR_SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota issues
  }
}

export function clearSavedSupervisorSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SUPERVISOR_SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage issues
  }
}

function clampCount(value: unknown, max = 100000): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(max, Math.round(value)));
}

function toSupervisorStudentSnapshotEntry(
  student: StudentRecord,
  checklistIds: string[] = [],
): SupervisorStudentSnapshotEntry | null {
  const safeId = student.id.trim();
  if (!safeId || safeId.length > 128 || !/^[a-zA-Z0-9_\-]+$/.test(safeId)) {
    return null;
  }

  const gradeLevel = sanitizeGradeLevel(getStudentGradeLevel(student), student.classSection);
  const classSection = sanitizeSection(student.classSection, gradeLevel);
  const name = sanitizeName(student.name);
  const stats = student.portalStats;

  const entry: SupervisorStudentSnapshotEntry = {
    id: safeId,
    name,
    gradeLevel,
    classSection,
    starsEarned: clampCount(stats?.starsEarned),
    portalVisits: clampCount(stats?.portalVisits),
    gamesCompleted: clampCount(stats?.gamesCompleted),
    worksheetsCompleted: clampCount(stats?.worksheetsCompleted),
    notesViewed: clampCount(stats?.notesViewed),
    flashcardsReviewed: clampCount(stats?.flashcardsReviewed),
    lastActivityLabel: typeof stats?.lastActivityLabel === 'string' ? stats.lastActivityLabel.trim().slice(0, 120) : '',
    lastActivityAt: typeof stats?.lastActivityAt === 'string' ? stats.lastActivityAt.trim().slice(0, 40) : '',
  };

  const cleanChecklist = checklistIds
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter((item) => item.length >= 1 && item.length <= 24)
    .slice(0, 45);
  if (cleanChecklist.length > 0) {
    entry.checklistIds = cleanChecklist;
  }

  if (student.preAttempt) {
    const preAnswers = buildAnswersMap(student.preAttempt, gradeLevel);
    const completedAt =
      typeof student.preAttempt.completedAt === 'string'
        ? student.preAttempt.completedAt.trim().slice(0, 40)
        : '';
    if (Object.keys(preAnswers).length === 18 && completedAt.length >= 10) {
      entry.preScore = clampCount(student.preAttempt.score, 18);
      entry.preTotal = 18;
      entry.prePercentage = clampCount(student.preAttempt.percentage, 100);
      entry.preDurationSeconds = Math.max(1, Math.min(14400, Math.round(student.preAttempt.durationSeconds || 1)));
      entry.preCompletedAt = completedAt;
      entry.preAnswersMap = preAnswers;
    }
  }

  if (student.postAttempt) {
    const postAnswers = buildAnswersMap(student.postAttempt, gradeLevel);
    const completedAt =
      typeof student.postAttempt.completedAt === 'string'
        ? student.postAttempt.completedAt.trim().slice(0, 40)
        : '';
    if (Object.keys(postAnswers).length === 18 && completedAt.length >= 10) {
      entry.postScore = clampCount(student.postAttempt.score, 18);
      entry.postTotal = 18;
      entry.postPercentage = clampCount(student.postAttempt.percentage, 100);
      entry.postDurationSeconds = Math.max(1, Math.min(14400, Math.round(student.postAttempt.durationSeconds || 1)));
      entry.postCompletedAt = completedAt;
      entry.postAnswersMap = postAnswers;
    }
  }

  return entry;
}

function reconstructStudentFromSnapshotEntry(raw: unknown): {
  student: StudentRecord;
  checklistIds: string[];
} | null {
  if (!raw || typeof raw !== 'object') return null;
  const d = raw as Record<string, unknown>;
  const id = typeof d.id === 'string' ? d.id.trim() : '';
  if (!id) return null;

  const classSection = typeof d.classSection === 'string' ? d.classSection : 'Grade 1A';
  const gradeLevel = sanitizeGradeLevel(d.gradeLevel, classSection);
  const name = typeof d.name === 'string' && d.name.trim() ? d.name.trim() : 'Student';

  const checklistIds = Array.isArray(d.checklistIds)
    ? d.checklistIds.filter((item): item is string => typeof item === 'string').slice(0, 45)
    : [];

  let preAttempt: AssessmentAttempt | undefined;
  if (typeof d.prePercentage === 'number' && Number.isFinite(d.prePercentage)) {
    preAttempt = reconstructAttempt(id, name, gradeLevel, classSection, 'pre', {
      gradeLevel,
      score: d.preScore,
      totalQuestions: d.preTotal ?? 18,
      percentage: d.prePercentage,
      durationSeconds: d.preDurationSeconds ?? 1,
      completedAt: d.preCompletedAt,
      answersMap: sanitizeAnswersMap(d.preAnswersMap) ?? {},
    });
  }

  let postAttempt: AssessmentAttempt | undefined;
  if (typeof d.postPercentage === 'number' && Number.isFinite(d.postPercentage)) {
    postAttempt = reconstructAttempt(id, name, gradeLevel, classSection, 'post', {
      gradeLevel,
      score: d.postScore,
      totalQuestions: d.postTotal ?? 18,
      percentage: d.postPercentage,
      durationSeconds: d.postDurationSeconds ?? 1,
      completedAt: d.postCompletedAt,
      answersMap: sanitizeAnswersMap(d.postAnswersMap) ?? {},
    });
  }

  return {
    student: {
      id,
      name,
      gradeLevel,
      classSection,
      portalStats: {
        code: '',
        studentId: id,
        ownerUid: '',
        studentFirstName: extractStudentFirstName(name),
        gradeLevel,
        classSection,
        active: true,
        starsEarned: clampCount(d.starsEarned),
        portalVisits: clampCount(d.portalVisits),
        gamesCompleted: clampCount(d.gamesCompleted),
        worksheetsCompleted: clampCount(d.worksheetsCompleted),
        notesViewed: clampCount(d.notesViewed),
        flashcardsReviewed: clampCount(d.flashcardsReviewed),
        lastActivityLabel: typeof d.lastActivityLabel === 'string' ? d.lastActivityLabel : '',
        lastActivityAt: typeof d.lastActivityAt === 'string' ? d.lastActivityAt : '',
      },
      preAttempt,
      postAttempt,
    },
    checklistIds,
  };
}

let lastSupervisorSyncSignature = '';
let supervisorSyncLock: Promise<void> = Promise.resolve();
let supervisorUsageLock: Promise<void> = Promise.resolve();

function sanitizeOptionalGradeLevel(value: unknown): GradeLevel | '' {
  if (
    value === 'grade1' ||
    value === 'grade2' ||
    value === 'grade3' ||
    value === 'grade4' ||
    value === 'grade5' ||
    value === 'grade6'
  ) {
    return value;
  }
  return '';
}

export function subscribeSupervisorPortalCode(
  uid: string,
  onUpdate: (record: SupervisorCodeRecord | null) => void,
  onError?: (error: Error) => void,
): () => void {
  if (!isUserAdmin(auth.currentUser?.email, auth.currentUser?.emailVerified)) {
    onUpdate(null);
    return () => {};
  }

  const q = query(collection(db, 'supervisorCodes'), where('ownerUid', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onUpdate(null);
        return;
      }

      const records: SupervisorCodeRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        const updatedAtIso = data.updatedAt instanceof Timestamp ? data.updatedAt.toDate().toISOString() : '';
        return {
          code: typeof data.code === 'string' ? data.code : d.id,
          ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : uid,
          supervisorName:
            typeof data.supervisorName === 'string' && data.supervisorName.trim().length >= 2
              ? data.supervisorName.trim()
              : 'School Supervisor',
          active: data.active === true,
          lastSyncedAt: typeof data.lastSyncedAt === 'string' ? data.lastSyncedAt : '',
          totalStudentsSynced: clampCount(data.totalStudentsSynced, 5000),
          portalVisits: clampCount(data.portalVisits),
          usageViews: clampCount(data.usageViews),
          classOverviewViews: clampCount(data.classOverviewViews),
          weaknessAnalyticsViews: clampCount(data.weaknessAnalyticsViews),
          revisionGuideViews: clampCount(data.revisionGuideViews),
          lastAccessedAt: typeof data.lastAccessedAt === 'string' ? data.lastAccessedAt : '',
          lastActivityLabel: typeof data.lastActivityLabel === 'string' ? data.lastActivityLabel : '',
          lastGradeViewed: sanitizeOptionalGradeLevel(data.lastGradeViewed),
          updatedAtIso,
        };
      });

      records.sort((a, b) => {
        if (a.active !== b.active) return a.active ? -1 : 1;
        return b.updatedAtIso.localeCompare(a.updatedAtIso);
      });

      onUpdate(records[0] ?? null);
    },
    (error) => {
      if (onError) {
        onError(error instanceof Error ? error : new Error(String(error)));
      }
    },
  );
}

export function subscribeSupervisorActivityLogs(
  code: string,
  onUpdate: (logs: SupervisorActivityLogItem[]) => void,
  onError?: (error: Error) => void,
): () => void {
  if (!isUserAdmin(auth.currentUser?.email, auth.currentUser?.emailVerified) || !isValidStudentCodeFormat(code)) {
    onUpdate([]);
    return () => {};
  }

  const normalized = normalizeStudentCode(code);
  const logsQuery = query(
    collection(db, 'supervisorCodes', normalized, 'activityLogs'),
    orderBy('createdAt', 'desc'),
    limit(20),
  );

  return onSnapshot(
    logsQuery,
    (snapshot) => {
      const items: SupervisorActivityLogItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        const createdAtIso =
          data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : '';
        const rawType = typeof data.activityType === 'string' ? data.activityType : 'visit';
        const activityType: SupervisorActivityType =
          rawType === 'usage' ||
          rawType === 'class' ||
          rawType === 'analytics' ||
          rawType === 'revision' ||
          rawType === 'refresh'
            ? rawType
            : 'visit';

        return {
          id: d.id,
          code: typeof data.code === 'string' ? data.code : normalized,
          ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : '',
          activityType,
          summary: typeof data.summary === 'string' ? data.summary : 'Viewed Supervisor Portal',
          gradeLevel: sanitizeOptionalGradeLevel(data.gradeLevel),
          createdAtIso,
        };
      });
      onUpdate(items);
    },
    (error) => {
      if (onError) {
        onError(error instanceof Error ? error : new Error(String(error)));
      }
    },
  );
}

export async function recordSupervisorUsageEvent(params: {
  code: string;
  activityType: SupervisorActivityType;
  summary: string;
  gradeLevel?: GradeLevel | '';
}): Promise<void> {
  const normalized = normalizeStudentCode(params.code);
  if (!isValidStudentCodeFormat(normalized)) return;

  const run = async (): Promise<void> => {
    const codeRef = doc(db, 'supervisorCodes', normalized);
    const snap = await getDoc(codeRef);
    if (!snap.exists()) return;
    const data = snap.data();
    if (data.active !== true) return;
    const ownerUid = typeof data.ownerUid === 'string' ? data.ownerUid.trim() : '';
    if (!ownerUid || ownerUid.length > 128 || !/^[a-zA-Z0-9_\-]+$/.test(ownerUid)) return;

    const nowIso = new Date().toISOString().slice(0, 40);
    const safeSummary = params.summary.trim().slice(0, 120) || 'Viewed Supervisor Portal';
    const safeGrade = sanitizeOptionalGradeLevel(params.gradeLevel);

    const updatePayload: Record<string, unknown> = {
      lastAccessedAt: nowIso,
      lastActivityLabel: safeSummary,
      lastGradeViewed: safeGrade,
      updatedAt: serverTimestamp(),
    };

    if (params.activityType === 'visit') {
      updatePayload.portalVisits = clampCount(data.portalVisits, 99999) + 1;
      updatePayload.usageViews = clampCount(data.usageViews, 99999) + 1;
    } else if (params.activityType === 'usage') {
      updatePayload.usageViews = clampCount(data.usageViews, 99999) + 1;
    } else if (params.activityType === 'class') {
      updatePayload.classOverviewViews = clampCount(data.classOverviewViews, 99999) + 1;
    } else if (params.activityType === 'analytics') {
      updatePayload.weaknessAnalyticsViews = clampCount(data.weaknessAnalyticsViews, 99999) + 1;
    } else if (params.activityType === 'revision') {
      updatePayload.revisionGuideViews = clampCount(data.revisionGuideViews, 99999) + 1;
    }

    await Promise.all([
      updateDoc(codeRef, updatePayload),
      addDoc(collection(db, 'supervisorCodes', normalized, 'activityLogs'), {
        code: normalized,
        ownerUid,
        activityType: params.activityType,
        summary: safeSummary.length >= 2 ? safeSummary : 'Viewed Supervisor Portal',
        gradeLevel: safeGrade,
        createdAt: serverTimestamp(),
      }),
    ]);
  };

  const previous = supervisorUsageLock;
  let releaseLock!: () => void;
  supervisorUsageLock = new Promise<void>((resolve) => {
    releaseLock = resolve;
  });

  await previous;
  try {
    await run();
  } catch {
    // Non-fatal usage tracking so supervisor oversight never breaks on transient errors
  } finally {
    releaseLock();
  }
}

export async function syncSupervisorGradeSnapshots(params: {
  uid: string;
  code: string;
  students: StudentRecord[];
  checklistByStudent: Record<string, string[]>;
  force?: boolean;
}): Promise<{ syncedAt: string; totalStudentsSynced: number }> {
  const run = async (): Promise<{ syncedAt: string; totalStudentsSynced: number }> => {
    assertAdminSession();
    const { uid, code, students, checklistByStudent, force = false } = params;
    if (!isValidStudentCodeFormat(code)) {
      throw new Error('Invalid supervisor code format.');
    }

    const grouped = new Map<GradeLevel, SupervisorStudentSnapshotEntry[]>();
    for (const grade of SUPERVISOR_GRADES) {
      grouped.set(grade, []);
    }

    for (const stu of students) {
      const entry = toSupervisorStudentSnapshotEntry(stu, checklistByStudent[stu.id] ?? []);
      if (!entry) continue;
      const bucket = grouped.get(entry.gradeLevel);
      if (bucket && bucket.length < 300) {
        bucket.push(entry);
      }
    }

    for (const bucket of grouped.values()) {
      bucket.sort((a, b) => a.name.localeCompare(b.name));
    }

    const payloadSignature = JSON.stringify({
      code,
      grades: SUPERVISOR_GRADES.map((g) => grouped.get(g) ?? []),
    });

    if (!force && payloadSignature === lastSupervisorSyncSignature) {
      const total = SUPERVISOR_GRADES.reduce((sum, g) => sum + (grouped.get(g)?.length ?? 0), 0);
      return { syncedAt: new Date().toISOString().slice(0, 40), totalStudentsSynced: total };
    }

    const syncedAt = new Date().toISOString().slice(0, 40);
    let totalStudentsSynced = 0;

    await Promise.all(
      SUPERVISOR_GRADES.map(async (gradeLevel) => {
        const entries = grouped.get(gradeLevel) ?? [];
        totalStudentsSynced += entries.length;
        const gradeRef = doc(db, 'supervisorCodes', code, 'grades', gradeLevel);
        const gradePath = `supervisorCodes/${code}/grades/${gradeLevel}`;
        try {
          const existingSnap = await getDoc(gradeRef);
          if (existingSnap.exists()) {
            await updateDoc(gradeRef, {
              studentCount: entries.length,
              students: entries,
              syncedAt,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(gradeRef, {
              ownerUid: uid,
              gradeLevel,
              studentCount: entries.length,
              students: entries,
              syncedAt,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, gradePath);
        }
      }),
    );

    const clampedTotal = Math.max(0, Math.min(5000, totalStudentsSynced));
    try {
      await updateDoc(doc(db, 'supervisorCodes', code), {
        lastSyncedAt: syncedAt,
        totalStudentsSynced: clampedTotal,
        updatedAt: serverTimestamp(),
      });
      lastSupervisorSyncSignature = payloadSignature;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `supervisorCodes/${code}`);
    }

    return { syncedAt, totalStudentsSynced: clampedTotal };
  };

  const previous = supervisorSyncLock;
  let releaseLock!: () => void;
  supervisorSyncLock = new Promise<void>((resolve) => {
    releaseLock = resolve;
  });

  await previous;
  try {
    return await run();
  } finally {
    releaseLock();
  }
}

export async function createOrUpdateSupervisorCode(params: {
  uid: string;
  supervisorName?: string;
  requestedCode?: string;
  currentCode?: string;
  existingForbiddenCodes?: Set<string>;
  students: StudentRecord[];
  checklistByStudent: Record<string, string[]>;
}): Promise<SupervisorCodeRecord> {
  assertAdminSession();
  const {
    uid,
    supervisorName = 'School Supervisor',
    requestedCode,
    currentCode,
    existingForbiddenCodes,
    students,
    checklistByStudent,
  } = params;

  let nextCode: string;
  if (requestedCode !== undefined && requestedCode.trim().length > 0) {
    nextCode = normalizeStudentCode(requestedCode);
    if (!isValidStudentCodeFormat(nextCode)) {
      throw new Error('Supervisor code must be 3 to 16 characters using letters, numbers, or hyphens (e.g. SUP-MAJD).');
    }
  } else {
    nextCode = generateSupervisorCode(existingForbiddenCodes);
  }

  if (existingForbiddenCodes && existingForbiddenCodes.has(nextCode)) {
    throw new Error(`Code ${nextCode} is already in use. Please pick a different Supervisor Access Code.`);
  }

  try {
    const [studentCollision, teacherCollision] = await Promise.all([
      getDoc(doc(db, 'studentCodes', nextCode)),
      getDoc(doc(db, 'teacherPortalCodes', nextCode)),
    ]);
    if (studentCollision.exists() || teacherCollision.exists()) {
      throw new Error(`Code ${nextCode} is already assigned elsewhere. Please pick a different Supervisor Code.`);
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('already assigned elsewhere')) {
      throw err;
    }
  }

  if (nextCode !== currentCode) {
    try {
      const existingSup = await getDoc(doc(db, 'supervisorCodes', nextCode));
      if (existingSup.exists() && existingSup.data()?.ownerUid !== uid) {
        throw new Error(`Code ${nextCode} is already in use by another account. Please choose a different code.`);
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('already in use')) {
        throw err;
      }
    }
  }

  const trimmedName = supervisorName.trim().slice(0, 80);
  const safeName = trimmedName.length >= 2 ? trimmedName : 'School Supervisor';
  const codeRef = doc(db, 'supervisorCodes', nextCode);
  const codePath = `supervisorCodes/${nextCode}`;
  const nowIso = new Date().toISOString().slice(0, 40);

  let preservedStats = {
    portalVisits: 0,
    usageViews: 0,
    classOverviewViews: 0,
    weaknessAnalyticsViews: 0,
    revisionGuideViews: 0,
    lastAccessedAt: '',
    lastActivityLabel: '',
    lastGradeViewed: '' as GradeLevel | '',
  };

  try {
    const existingSelfSnap = currentCode === nextCode ? await getDoc(codeRef) : null;
    if (existingSelfSnap && existingSelfSnap.exists()) {
      const existingData = existingSelfSnap.data();
      preservedStats = {
        portalVisits: clampCount(existingData.portalVisits),
        usageViews: clampCount(existingData.usageViews),
        classOverviewViews: clampCount(existingData.classOverviewViews),
        weaknessAnalyticsViews: clampCount(existingData.weaknessAnalyticsViews),
        revisionGuideViews: clampCount(existingData.revisionGuideViews),
        lastAccessedAt: typeof existingData.lastAccessedAt === 'string' ? existingData.lastAccessedAt : '',
        lastActivityLabel: typeof existingData.lastActivityLabel === 'string' ? existingData.lastActivityLabel : '',
        lastGradeViewed: sanitizeOptionalGradeLevel(existingData.lastGradeViewed),
      };
      await updateDoc(codeRef, {
        supervisorName: safeName,
        active: true,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(codeRef, {
        code: nextCode,
        ownerUid: uid,
        supervisorName: safeName,
        active: true,
        lastSyncedAt: '',
        totalStudentsSynced: 0,
        portalVisits: 0,
        usageViews: 0,
        classOverviewViews: 0,
        weaknessAnalyticsViews: 0,
        revisionGuideViews: 0,
        lastAccessedAt: '',
        lastActivityLabel: '',
        lastGradeViewed: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, codePath);
  }

  const syncResult = await syncSupervisorGradeSnapshots({
    uid,
    code: nextCode,
    students,
    checklistByStudent,
    force: true,
  });

  if (currentCode && currentCode !== nextCode && isValidStudentCodeFormat(currentCode)) {
    try {
      const logsSnap = await getDocs(collection(db, 'supervisorCodes', currentCode, 'activityLogs'));
      await Promise.all([
        ...SUPERVISOR_GRADES.map((g) => deleteDoc(doc(db, 'supervisorCodes', currentCode, 'grades', g))),
        ...logsSnap.docs.map((logDoc) => deleteDoc(logDoc.ref)),
      ]);
      await deleteDoc(doc(db, 'supervisorCodes', currentCode));
    } catch {
      // Best-effort cleanup of old supervisor code, snapshots, and logs
    }
  }

  return {
    code: nextCode,
    ownerUid: uid,
    supervisorName: safeName,
    active: true,
    lastSyncedAt: syncResult.syncedAt || nowIso,
    totalStudentsSynced: syncResult.totalStudentsSynced,
    ...preservedStats,
    updatedAtIso: new Date().toISOString(),
  };
}

export async function toggleSupervisorCodeActive(code: string, active: boolean): Promise<void> {
  assertAdminSession();
  if (!isValidStudentCodeFormat(code)) {
    throw new Error('Invalid supervisor code format.');
  }
  const codePath = `supervisorCodes/${code}`;
  try {
    await updateDoc(doc(db, 'supervisorCodes', code), {
      active,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, codePath);
  }
}

export async function verifyAndLoadSupervisorPortal(rawCode: string): Promise<SupervisorPortalBundle> {
  const normalized = normalizeStudentCode(rawCode);
  if (!isValidStudentCodeFormat(normalized)) {
    throw new Error('Please enter a valid 3 to 16 character supervisor access code.');
  }

  let codeSnap = null;
  try {
    codeSnap = await getDoc(doc(db, 'supervisorCodes', normalized));
  } catch {
    codeSnap = null;
  }

  if (!codeSnap || !codeSnap.exists()) {
    throw new Error('Supervisor code not found or currently paused. Please ask the school administrator.');
  }

  const codeData = codeSnap.data();
  if (codeData.active !== true) {
    throw new Error('This supervisor access code is currently paused. Please contact the administrator.');
  }

  const supervisorName =
    typeof codeData.supervisorName === 'string' && codeData.supervisorName.trim().length >= 2
      ? codeData.supervisorName.trim().slice(0, 80)
      : 'School Supervisor';
  const lastSyncedAt = typeof codeData.lastSyncedAt === 'string' ? codeData.lastSyncedAt : '';
  const totalStudentsSynced = clampCount(codeData.totalStudentsSynced, 5000);

  const gradeSnaps = await Promise.all(
    SUPERVISOR_GRADES.map(async (gradeId) => {
      try {
        return await getDoc(doc(db, 'supervisorCodes', normalized, 'grades', gradeId));
      } catch {
        return null;
      }
    }),
  );

  const students: StudentRecord[] = [];
  const checklistByStudent: Record<string, string[]> = {};

  for (const snap of gradeSnaps) {
    if (!snap || !snap.exists()) continue;
    const data = snap.data();
    const rawStudents = Array.isArray(data.students) ? data.students : [];
    for (const item of rawStudents) {
      const reconstructed = reconstructStudentFromSnapshotEntry(item);
      if (!reconstructed) continue;
      students.push(reconstructed.student);
      checklistByStudent[reconstructed.student.id] = reconstructed.checklistIds;
    }
  }

  students.sort((a, b) => a.name.localeCompare(b.name));

  const session: SupervisorSession = {
    code: normalized,
    supervisorName,
    lastSyncedAt,
    totalStudentsSynced: students.length > 0 ? students.length : totalStudentsSynced,
  };

  saveSupervisorSession(session);

  return {
    session,
    students,
    checklistByStudent,
  };
}
