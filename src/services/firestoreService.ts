import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { GRADE_CONFIGS, getQuestionsByGradeAndPhase, inferGradeFromSection } from '../data/grades';
import { ADMIN_EMAIL, OperationType, auth, db, handleFirestoreError } from '../firebase';
import {
  AnswerRecord,
  AssessmentAttempt,
  AssessmentPhase,
  GradeLevel,
  PortalActivityLogItem,
  PortalActivityType,
  PortalControlActivityId,
  PortalSpotlightEntry,
  StrandId,
  StudentCodeStats,
  StudentRecord,
  TeacherPortalCodeRecord,
} from '../types/assessment';
import { computeStudentWeakStrandIds, haveSameStrandIds } from '../utils/analytics';
import {
  POST_REVISION_PASS_BONUS_POINTS,
  POST_REVISION_PASS_PERCENT,
  extractStudentFirstName,
  generateSimpleStudentCode,
  generateTeacherCheckCode,
  isValidStudentCodeFormat,
  normalizeStudentCode,
  notifyPortalSpotlightUpdated,
  sanitizeCompletedActivityKey,
  sanitizeDisabledActivities,
  sanitizeDisabledWorksheetStrands,
  sanitizeWeakStrandIds,
} from './studentCodeService';

const ALLOWED_SECTIONS = [
  'Grade 1A',
  'Grade 1B',
  'Grade 1C',
  'Grade 2A',
  'Grade 2B',
  'Grade 2C',
  'Grade 3A',
  'Grade 3B',
  'Grade 3C',
  'Grade 4A',
  'Grade 4B',
  'Grade 4C',
  'Grade 5A',
  'Grade 5B',
  'Grade 5C',
  'Grade 6A',
  'Grade 6B',
  'Grade 6C',
] as const;

const REMOVED_MOCK_STUDENT_IDS = new Set([
  'stu-layla',
  'stu-omar',
  'stu-sara',
  'stu-yusuf',
  'stu-amina',
  'stu-zaid',
  'stu-g5-layla',
  'stu-g5-omar',
  'stu-g5-noor',
  'stu-g5-ziad',
  'stu-g6-salma',
  'stu-g6-faisal',
  'stu-g6-jana',
  'stu-g6-yasser',
]);

export function isUserAdmin(email?: string | null, emailVerified?: boolean): boolean {
  return Boolean(emailVerified && email && email.toLowerCase() === ADMIN_EMAIL.toLowerCase());
}

function assertAdminSession(): void {
  const current = auth.currentUser;
  if (!current || !isUserAdmin(current.email, current.emailVerified)) {
    throw new Error('Access denied. Only the authorized administrator account may perform this action.');
  }
}

export function sanitizeSection(section: string, gradeLevel: GradeLevel): string {
  if ((ALLOWED_SECTIONS as readonly string[]).includes(section)) return section;
  if (gradeLevel === 'grade6') return 'Grade 6A';
  if (gradeLevel === 'grade5') return 'Grade 5A';
  if (gradeLevel === 'grade4') return 'Grade 4A';
  if (gradeLevel === 'grade2') return 'Grade 2A';
  if (gradeLevel === 'grade1') return 'Grade 1A';
  return 'Grade 3A';
}

export function sanitizeName(name: string): string {
  const trimmed = name.trim().slice(0, 80);
  return trimmed.length >= 2 ? trimmed : 'Majd Student';
}

export function sanitizeGradeLevel(gradeLevel: unknown, section?: string): GradeLevel {
  if (
    gradeLevel === 'grade1' ||
    gradeLevel === 'grade2' ||
    gradeLevel === 'grade3' ||
    gradeLevel === 'grade4' ||
    gradeLevel === 'grade5' ||
    gradeLevel === 'grade6'
  ) {
    return gradeLevel;
  }
  return inferGradeFromSection(section);
}

export function sanitizeAnswersMap(raw: unknown): Record<string, number> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const entries = Object.entries(raw as Record<string, unknown>);
  if (entries.length !== 18) return undefined;
  const clean: Record<string, number> = {};
  for (const [k, v] of entries) {
    if (typeof v === 'number' && Number.isFinite(v)) {
      clean[k] = Math.round(v);
    } else {
      return undefined;
    }
  }
  return clean;
}

function parseStudentCodeDoc(codeId: string, data: Record<string, unknown>): StudentCodeStats {
  const classSection = typeof data.classSection === 'string' ? data.classSection : 'Grade 1A';
  const gradeLevel = sanitizeGradeLevel(data.gradeLevel, classSection);
  const readCount = (val: unknown) => (typeof val === 'number' && Number.isFinite(val) ? Math.max(0, val) : 0);
  const readOptionalInt = (val: unknown) =>
    typeof val === 'number' && Number.isFinite(val) ? Math.round(val) : undefined;

  return {
    code: typeof data.code === 'string' ? data.code : codeId,
    studentId: typeof data.studentId === 'string' ? data.studentId : '',
    ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : '',
    studentFirstName: typeof data.studentFirstName === 'string' ? data.studentFirstName : 'Student',
    gradeLevel,
    classSection,
    active: data.active === true,
    starsEarned: readCount(data.starsEarned),
    portalVisits: readCount(data.portalVisits),
    gamesCompleted: readCount(data.gamesCompleted),
    worksheetsCompleted: readCount(data.worksheetsCompleted),
    notesViewed: readCount(data.notesViewed),
    flashcardsReviewed: readCount(data.flashcardsReviewed),
    lastActivityLabel: typeof data.lastActivityLabel === 'string' ? data.lastActivityLabel : '',
    lastActivityAt: typeof data.lastActivityAt === 'string' ? data.lastActivityAt : '',
    lastCompletedActivityKey: sanitizeCompletedActivityKey(data.lastCompletedActivityKey),
    weakStrandIds: sanitizeWeakStrandIds(data.weakStrandIds),
    disabledActivities: sanitizeDisabledActivities(data.disabledActivities),
    disabledWorksheetStrands: sanitizeDisabledWorksheetStrands(data.disabledWorksheetStrands),
    postScore: readOptionalInt(data.postScore),
    postTotal: readOptionalInt(data.postTotal),
    postPercentage: readOptionalInt(data.postPercentage),
    postDurationSeconds: readOptionalInt(data.postDurationSeconds),
    postCompletedAt:
      typeof data.postCompletedAt === 'string' && data.postCompletedAt.length >= 10
        ? data.postCompletedAt
        : undefined,
    postAnswersMap: sanitizeAnswersMap(data.postAnswersMap),
    postBonusAwarded: data.postBonusAwarded === true,
  };
}

const syncedPortalPostToStudentKeys = new Set<string>();
const syncedStudentPostToCodeKeys = new Set<string>();

async function syncPortalPassingPostAttemptToStudentRecord(params: {
  uid: string;
  studentId: string;
  gradeLevel: GradeLevel;
  attempt: AssessmentAttempt;
}): Promise<void> {
  const { uid, studentId, gradeLevel, attempt } = params;
  const syncKey = `${studentId}:${attempt.completedAt}:${attempt.percentage}`;
  if (syncedPortalPostToStudentKeys.has(syncKey)) return;
  syncedPortalPostToStudentKeys.add(syncKey);

  const answersMap = buildAnswersMap(attempt, gradeLevel);
  const safeDuration = Math.max(1, Math.min(attempt.durationSeconds, 14400));
  const safeCompletedAt = attempt.completedAt.slice(0, 40);
  const studentRef = doc(db, 'students', studentId);
  const attemptRef = doc(db, 'students', studentId, 'attempts', 'post');

  try {
    const existingAttempt = await getDoc(attemptRef);
    if (existingAttempt.exists()) {
      await updateDoc(attemptRef, {
        score: attempt.score,
        totalQuestions: attempt.totalQuestions,
        percentage: attempt.percentage,
        durationSeconds: safeDuration,
        completedAt: safeCompletedAt,
        answersMap,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(attemptRef, {
        ownerUid: uid,
        studentId,
        gradeLevel,
        phase: 'post',
        score: attempt.score,
        totalQuestions: attempt.totalQuestions,
        percentage: attempt.percentage,
        durationSeconds: safeDuration,
        completedAt: safeCompletedAt,
        answersMap,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await updateDoc(studentRef, {
      postScore: attempt.score,
      postTotal: attempt.totalQuestions,
      postPercentage: attempt.percentage,
      postDurationSeconds: safeDuration,
      postCompletedAt: safeCompletedAt,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    syncedPortalPostToStudentKeys.delete(syncKey);
    console.warn('Unable to sync portal Post-Revision score to student record:', err);
  }
}

async function backfillStudentPostAttemptToCodeDoc(params: {
  code: string;
  gradeLevel: GradeLevel;
  postAttempt: AssessmentAttempt;
}): Promise<void> {
  const { code, gradeLevel, postAttempt } = params;
  const syncKey = `${code}:${postAttempt.completedAt}:${postAttempt.percentage}`;
  if (syncedStudentPostToCodeKeys.has(syncKey)) return;
  syncedStudentPostToCodeKeys.add(syncKey);

  const answersMap = buildAnswersMap(postAttempt, gradeLevel);
  try {
    await updateDoc(doc(db, 'studentCodes', code), {
      postScore: postAttempt.score,
      postTotal: postAttempt.totalQuestions,
      postPercentage: postAttempt.percentage,
      postDurationSeconds: Math.max(1, Math.min(postAttempt.durationSeconds, 14400)),
      postCompletedAt: postAttempt.completedAt.slice(0, 40),
      postAnswersMap: answersMap,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    syncedStudentPostToCodeKeys.delete(syncKey);
    console.warn('Unable to backfill Post-Revision status to student code:', err);
  }
}

let lastSyncedSpotlightSignature = '';
let spotlightSyncInFlight = false;
let queuedSpotlightCodes: StudentCodeStats[] | null = null;
let activeSpotlightPromise: Promise<void> | null = null;

function toSpotlightEntry(stats: StudentCodeStats): PortalSpotlightEntry | null {
  const studentId = stats.studentId.trim();
  if (!studentId || !/^[a-zA-Z0-9_\-]+$/.test(studentId) || studentId.length > 128) {
    return null;
  }
  const safeGrade = sanitizeGradeLevel(stats.gradeLevel, stats.classSection);
  const safeSection = sanitizeSection(stats.classSection, safeGrade);
  const firstName = extractStudentFirstName(stats.studentFirstName).slice(0, 80) || 'Student';
  const starsEarned = Math.max(0, Math.min(100000, Math.round(stats.starsEarned)));
  const portalVisits = Math.max(0, Math.min(100000, Math.round(stats.portalVisits)));
  const totalActivities = Math.max(
    0,
    Math.min(
      400000,
      Math.round(
        stats.gamesCompleted + stats.worksheetsCompleted + stats.flashcardsReviewed + stats.notesViewed,
      ),
    ),
  );
  const usageScore = starsEarned;

  return {
    studentId,
    firstName,
    gradeLevel: safeGrade,
    classSection: safeSection,
    starsEarned,
    portalVisits,
    totalActivities,
    usageScore,
    lastActivityLabel: stats.lastActivityLabel.trim().slice(0, 120),
    lastActivityAt: stats.lastActivityAt.trim().slice(0, 40),
  };
}

function compareSpotlightLeaders(a: PortalSpotlightEntry, b: PortalSpotlightEntry): number {
  if (b.starsEarned !== a.starsEarned) return b.starsEarned - a.starsEarned;
  const timeCmp = b.lastActivityAt.localeCompare(a.lastActivityAt);
  if (timeCmp !== 0) return timeCmp;
  return a.firstName.localeCompare(b.firstName);
}

async function syncPortalSpotlightFromCodes(codes: Iterable<StudentCodeStats>): Promise<void> {
  const snapshotCodes = Array.from(codes);
  if (spotlightSyncInFlight) {
    queuedSpotlightCodes = snapshotCodes;
    if (activeSpotlightPromise) {
      await activeSpotlightPromise;
    }
    return;
  }

  const runSync = async (batchCodes: StudentCodeStats[]): Promise<void> => {
    const byStudentId = new Map<string, PortalSpotlightEntry>();
    let totalTrackedStudents = 0;

    for (const codeStats of batchCodes) {
      if (!codeStats.active) continue;
      const entry = toSpotlightEntry(codeStats);
      if (!entry) continue;
      const existingEntry = byStudentId.get(entry.studentId);
      if (!existingEntry) {
        totalTrackedStudents += 1;
        byStudentId.set(entry.studentId, entry);
      } else if (compareSpotlightLeaders(entry, existingEntry) < 0) {
        byStudentId.set(entry.studentId, entry);
      }
    }

    const entries = Array.from(byStudentId.values());

    const leaders = [...entries].sort(compareSpotlightLeaders).slice(0, 500);

    const recentVisitors = entries
      .filter((entry) => entry.portalVisits > 0)
      .sort((a, b) => {
        const timeCmp = b.lastActivityAt.localeCompare(a.lastActivityAt);
        if (timeCmp !== 0) return timeCmp;
        if (b.portalVisits !== a.portalVisits) return b.portalVisits - a.portalVisits;
        return b.usageScore - a.usageScore;
      })
      .slice(0, 8);

    const clampedTotal = Math.max(0, Math.min(5000, totalTrackedStudents));
    notifyPortalSpotlightUpdated({
      active: true,
      totalTrackedStudents: clampedTotal,
      leaders,
      recentVisitors,
    });

    const signature = JSON.stringify({ totalTrackedStudents: clampedTotal, leaders, recentVisitors });
    if (signature === lastSyncedSpotlightSignature) {
      return;
    }

    const spotlightRef = doc(db, 'portalSpotlight', 'topLearners');
    try {
      const existingSnap = await getDoc(spotlightRef);
      if (existingSnap.exists() && existingSnap.data()?.createdAt) {
        await updateDoc(spotlightRef, {
          active: true,
          totalTrackedStudents: clampedTotal,
          leaders,
          recentVisitors,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(spotlightRef, {
          active: true,
          totalTrackedStudents: clampedTotal,
          leaders,
          recentVisitors,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      lastSyncedSpotlightSignature = signature;
    } catch (err) {
      console.warn('Unable to sync portal spotlight:', err);
    }
  };

  spotlightSyncInFlight = true;
  activeSpotlightPromise = (async () => {
    try {
      await runSync(snapshotCodes);
      while (queuedSpotlightCodes) {
        const nextBatch = queuedSpotlightCodes;
        queuedSpotlightCodes = null;
        await runSync(nextBatch);
      }
    } finally {
      spotlightSyncInFlight = false;
      activeSpotlightPromise = null;
    }
  })();

  await activeSpotlightPromise;
}

async function syncAllPortalSpotlightFromFirestore(): Promise<void> {
  try {
    const codesSnap = await getDocs(collection(db, 'studentCodes'));
    const allCodes = codesSnap.docs.map((d) => parseStudentCodeDoc(d.id, d.data()));
    lastSyncedSpotlightSignature = '';
    await syncPortalSpotlightFromCodes(allCodes);
  } catch (err) {
    console.warn('Unable to refresh portal spotlight:', err);
  }
}

export function buildAnswersMap(attempt: AssessmentAttempt, gradeLevel: GradeLevel): Record<string, number> {
  const map: Record<string, number> = {};
  const phaseQuestions = getQuestionsByGradeAndPhase(gradeLevel, attempt.phase);
  for (const q of phaseQuestions) {
    const found = attempt.answers.find((a) => a.questionId === q.id);
    map[q.id] = found ? found.selectedIndex : -1;
  }
  return map;
}

export function reconstructAttempt(
  studentId: string,
  studentName: string,
  gradeLevel: GradeLevel,
  classSection: string,
  phase: AssessmentPhase,
  data: Record<string, unknown>,
): AssessmentAttempt {
  const effectiveGrade = sanitizeGradeLevel(data.gradeLevel, classSection) || gradeLevel;
  const phaseQuestions = getQuestionsByGradeAndPhase(effectiveGrade, phase);
  const answersMap = (data.answersMap as Record<string, number>) ?? {};

  const answers: AnswerRecord[] = phaseQuestions.map((q) => {
    const selectedIndex = typeof answersMap[q.id] === 'number' ? answersMap[q.id] : -1;
    return {
      questionId: q.id,
      selectedIndex,
      isCorrect: selectedIndex === q.correctIndex,
    };
  });

  return {
    id: `${studentId}-${phase}`,
    studentId,
    studentName,
    gradeLevel: effectiveGrade,
    classSection,
    phase,
    completedAt: typeof data.completedAt === 'string' ? data.completedAt : new Date().toISOString(),
    durationSeconds: typeof data.durationSeconds === 'number' ? data.durationSeconds : 1,
    answers,
    score: typeof data.score === 'number' ? data.score : answers.filter((a) => a.isCorrect).length,
    totalQuestions: typeof data.totalQuestions === 'number' ? data.totalQuestions : phaseQuestions.length,
    percentage: typeof data.percentage === 'number' ? data.percentage : 0,
  };
}

export interface StudentFirestoreBundle {
  students: StudentRecord[];
  checklistByStudent: Record<string, string[]>;
}

export function subscribeStudentsFromFirestore(
  uid: string,
  isAdmin: boolean,
  onUpdate: (bundle: StudentFirestoreBundle) => void,
  onError: (error: Error) => void,
): () => void {
  if (!isAdmin || !isUserAdmin(auth.currentUser?.email, auth.currentUser?.emailVerified)) {
    onError(new Error('Access denied. Only the authorized administrator account may view student records.'));
    return () => {};
  }
  const studentsPath = 'students';
  const codesPath = 'studentCodes';
  const studentsQuery = isAdmin
    ? collection(db, studentsPath)
    : query(collection(db, studentsPath), where('ownerUid', '==', uid));
  const codesQuery = isAdmin
    ? collection(db, codesPath)
    : query(collection(db, codesPath), where('ownerUid', '==', uid));

  let latestStudentDocs: Array<{ id: string; data: Record<string, unknown>; ref: ReturnType<typeof doc> }> | null = null;
  let codesByStudentId = new Map<string, StudentCodeStats>();
  let codesByCode = new Map<string, StudentCodeStats>();
  let emitCounter = 0;

  const rebuildAndEmit = async () => {
    if (!latestStudentDocs) return;
    const myEmitId = ++emitCounter;

    try {
      const activeDocs = latestStudentDocs.filter((d) => !REMOVED_MOCK_STUDENT_IDS.has(d.id));
      const staleMockDocs = latestStudentDocs.filter((d) => REMOVED_MOCK_STUDENT_IDS.has(d.id));

      if (isAdmin && staleMockDocs.length > 0) {
        await Promise.all(
          staleMockDocs.map(async (mockDoc) => {
            try {
              const attemptsSnap = await getDocs(collection(db, `students/${mockDoc.id}/attempts`));
              await Promise.all(attemptsSnap.docs.map((a) => deleteDoc(a.ref)));
              await deleteDoc(mockDoc.ref);
            } catch (err) {
              handleFirestoreError(err, OperationType.DELETE, `students/${mockDoc.id}`);
            }
          }),
        );
      }

      const checklistByStudent: Record<string, string[]> = {};
      const records: StudentRecord[] = await Promise.all(
        activeDocs.map(async (studentDoc) => {
          const data = studentDoc.data;
          const studentId = studentDoc.id;
          const name = typeof data.name === 'string' ? data.name : 'Student';
          const classSection = typeof data.classSection === 'string' ? data.classSection : 'Grade 3A';
          const gradeLevel = sanitizeGradeLevel(data.gradeLevel, classSection);
          const checklistIds = Array.isArray(data.checklistIds)
            ? data.checklistIds.filter((item): item is string => typeof item === 'string').slice(0, 45)
            : [];
          checklistByStudent[studentId] = checklistIds;

          const attemptsPath = `students/${studentId}/attempts`;
          const attemptsQuery = isAdmin
            ? collection(db, attemptsPath)
            : query(collection(db, attemptsPath), where('ownerUid', '==', uid));

          let preAttempt: AssessmentAttempt | undefined;
          let postAttempt: AssessmentAttempt | undefined;

          try {
            const attemptsSnap = await getDocs(attemptsQuery);
            for (const attemptDoc of attemptsSnap.docs) {
              const aData = attemptDoc.data();
              if (aData.phase === 'pre') {
                preAttempt = reconstructAttempt(studentId, name, gradeLevel, classSection, 'pre', aData);
              } else if (aData.phase === 'post') {
                postAttempt = reconstructAttempt(studentId, name, gradeLevel, classSection, 'post', aData);
              }
            }
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, attemptsPath);
          }

          const rawStudentCode = typeof data.studentCode === 'string' ? data.studentCode : undefined;
          const portalStats =
            (rawStudentCode ? codesByCode.get(rawStudentCode) : undefined) ?? codesByStudentId.get(studentId);
          const effectiveCode = rawStudentCode ?? portalStats?.code;

          // Sync Post-Revision Test status between studentCodes (portal) and students/attempts (teacher)
          if (
            portalStats &&
            typeof portalStats.postPercentage === 'number' &&
            portalStats.postPercentage >= 80 &&
            portalStats.postCompletedAt &&
            (!postAttempt || portalStats.postCompletedAt > postAttempt.completedAt)
          ) {
            const portalPostAttempt = reconstructAttempt(studentId, name, gradeLevel, classSection, 'post', {
              gradeLevel,
              score: portalStats.postScore,
              totalQuestions: portalStats.postTotal ?? 18,
              percentage: portalStats.postPercentage,
              durationSeconds: portalStats.postDurationSeconds ?? 1,
              completedAt: portalStats.postCompletedAt,
              answersMap: portalStats.postAnswersMap ?? {},
            });
            postAttempt = portalPostAttempt;
            if (isAdmin) {
              const ownerUid = typeof data.ownerUid === 'string' && data.ownerUid ? data.ownerUid : uid;
              void syncPortalPassingPostAttemptToStudentRecord({
                uid: ownerUid,
                studentId,
                gradeLevel,
                attempt: portalPostAttempt,
              });
            }
          } else if (
            isAdmin &&
            postAttempt &&
            portalStats &&
            (portalStats.postPercentage === undefined ||
              (postAttempt.completedAt > (portalStats.postCompletedAt ?? '') &&
                (postAttempt.percentage >= 80 || portalStats.postPercentage < 80)))
          ) {
            void backfillStudentPostAttemptToCodeDoc({
              code: portalStats.code,
              gradeLevel,
              postAttempt,
            });
          }

          return {
            id: studentId,
            name,
            gradeLevel,
            classSection,
            studentCode: effectiveCode,
            portalStats,
            preAttempt,
            postAttempt,
          };
        }),
      );

      if (myEmitId !== emitCounter) return;
      records.sort((a, b) => a.name.localeCompare(b.name));
      onUpdate({ students: records, checklistByStudent });
    } catch (err) {
      onError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const unsubStudents = onSnapshot(
    studentsQuery,
    (snapshot) => {
      latestStudentDocs = snapshot.docs.map((d) => ({
        id: d.id,
        data: d.data(),
        ref: d.ref,
      }));
      void rebuildAndEmit();
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, studentsPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );

  const unsubCodes = onSnapshot(
    codesQuery,
    (snapshot) => {
      const nextByStudent = new Map<string, StudentCodeStats>();
      const nextByCode = new Map<string, StudentCodeStats>();
      for (const codeDoc of snapshot.docs) {
        const parsed = parseStudentCodeDoc(codeDoc.id, codeDoc.data());
        nextByCode.set(parsed.code, parsed);
        if (parsed.studentId) {
          nextByStudent.set(parsed.studentId, parsed);
        }
      }
      codesByStudentId = nextByStudent;
      codesByCode = nextByCode;
      if (isAdmin) {
        void syncPortalSpotlightFromCodes(nextByCode.values());
      }
      if (latestStudentDocs) {
        void rebuildAndEmit();
      }
    },
    () => {
      // Non-fatal if studentCodes is momentarily unavailable; primary roster remains functional
    },
  );

  return () => {
    unsubStudents();
    unsubCodes();
  };
}

export function subscribeStudentActivityLogs(
  code: string | undefined,
  isAdmin: boolean,
  uid: string,
  onUpdate: (logs: PortalActivityLogItem[]) => void,
): () => void {
  if (!code || !isValidStudentCodeFormat(code)) {
    onUpdate([]);
    return () => {};
  }

  const logsPath = `studentCodes/${code}/activityLogs`;
  const logsQuery = isAdmin
    ? collection(db, logsPath)
    : query(collection(db, logsPath), where('ownerUid', '==', uid));

  return onSnapshot(
    logsQuery,
    (snapshot) => {
      const items: PortalActivityLogItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : '';
        const rawType = data.activityType;
        const activityType: PortalActivityType =
          rawType === 'visit' ||
          rawType === 'game' ||
          rawType === 'flashcard' ||
          rawType === 'worksheet' ||
          rawType === 'notes'
            ? rawType
            : 'visit';
        return {
          id: d.id,
          code: typeof data.code === 'string' ? data.code : code,
          ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : uid,
          activityType,
          summary: typeof data.summary === 'string' ? data.summary : 'Portal activity',
          gradeLevel: sanitizeGradeLevel(data.gradeLevel),
          starsDelta: typeof data.starsDelta === 'number' ? data.starsDelta : 0,
          createdAtIso: createdAt,
        };
      });

      items.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
      onUpdate(items.slice(0, 12));
    },
    () => {
      onUpdate([]);
    },
  );
}

async function createStudentCodeDocument(params: {
  uid: string;
  code: string;
  studentId: string;
  studentName: string;
  gradeLevel: GradeLevel;
  classSection: string;
  preserveStats?: StudentCodeStats;
  weakStrandIds?: StrandId[];
  postAttempt?: AssessmentAttempt;
  awardPostBonus?: boolean;
}): Promise<void> {
  const {
    uid,
    code,
    studentId,
    studentName,
    gradeLevel,
    classSection,
    preserveStats,
    weakStrandIds,
    postAttempt,
    awardPostBonus = false,
  } = params;
  const codePath = `studentCodes/${code}`;
  const effectiveWeakStrandIds = sanitizeWeakStrandIds(weakStrandIds ?? preserveStats?.weakStrandIds);
  const effectiveDisabledActivities = sanitizeDisabledActivities(preserveStats?.disabledActivities);
  const effectiveDisabledWorksheetStrands = sanitizeDisabledWorksheetStrands(
    preserveStats?.disabledWorksheetStrands,
  );

  const alreadyBonusAwarded = preserveStats?.postBonusAwarded === true;
  const shouldGrantBonus = Boolean(
    awardPostBonus && postAttempt && postAttempt.percentage >= POST_REVISION_PASS_PERCENT && !alreadyBonusAwarded,
  );

  const postPatch: Record<string, unknown> = {};
  if (postAttempt) {
    postPatch.postScore = postAttempt.score;
    postPatch.postTotal = postAttempt.totalQuestions;
    postPatch.postPercentage = postAttempt.percentage;
    postPatch.postDurationSeconds = Math.max(1, Math.min(postAttempt.durationSeconds, 14400));
    postPatch.postCompletedAt = postAttempt.completedAt.slice(0, 40);
    postPatch.postAnswersMap = buildAnswersMap(postAttempt, gradeLevel);
  } else if (
    preserveStats &&
    typeof preserveStats.postScore === 'number' &&
    typeof preserveStats.postTotal === 'number' &&
    typeof preserveStats.postPercentage === 'number' &&
    typeof preserveStats.postDurationSeconds === 'number' &&
    preserveStats.postCompletedAt
  ) {
    postPatch.postScore = preserveStats.postScore;
    postPatch.postTotal = preserveStats.postTotal;
    postPatch.postPercentage = preserveStats.postPercentage;
    postPatch.postDurationSeconds = preserveStats.postDurationSeconds;
    postPatch.postCompletedAt = preserveStats.postCompletedAt;
    if (preserveStats.postAnswersMap && Object.keys(preserveStats.postAnswersMap).length === 18) {
      postPatch.postAnswersMap = preserveStats.postAnswersMap;
    }
  }

  if (alreadyBonusAwarded || shouldGrantBonus) {
    postPatch.postBonusAwarded = true;
  }

  const preservedCompletedActivityKey = sanitizeCompletedActivityKey(preserveStats?.lastCompletedActivityKey);
  if (preservedCompletedActivityKey) {
    postPatch.lastCompletedActivityKey = preservedCompletedActivityKey;
  }

  const initialStars = Math.min(
    100000,
    (preserveStats?.starsEarned ?? 0) + (shouldGrantBonus ? POST_REVISION_PASS_BONUS_POINTS : 0),
  );
  const initialActivityLabel =
    shouldGrantBonus && postAttempt
      ? `Passed Post-Revision Test (${postAttempt.percentage}% · +${POST_REVISION_PASS_BONUS_POINTS} stars)`.slice(0, 120)
      : (preserveStats?.lastActivityLabel ?? '');
  const initialActivityAt =
    shouldGrantBonus && postAttempt ? postAttempt.completedAt.slice(0, 40) : (preserveStats?.lastActivityAt ?? '');

  try {
    await setDoc(doc(db, 'studentCodes', code), {
      code,
      studentId,
      ownerUid: uid,
      studentFirstName: extractStudentFirstName(studentName),
      gradeLevel,
      classSection,
      active: true,
      starsEarned: initialStars,
      portalVisits: preserveStats?.portalVisits ?? 0,
      gamesCompleted: preserveStats?.gamesCompleted ?? 0,
      worksheetsCompleted: preserveStats?.worksheetsCompleted ?? 0,
      notesViewed: preserveStats?.notesViewed ?? 0,
      flashcardsReviewed: preserveStats?.flashcardsReviewed ?? 0,
      lastActivityLabel: initialActivityLabel,
      lastActivityAt: initialActivityAt,
      weakStrandIds: effectiveWeakStrandIds,
      disabledActivities: effectiveDisabledActivities,
      disabledWorksheetStrands: effectiveDisabledWorksheetStrands,
      ...postPatch,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, codePath);
  }
}

export async function createStudentInFirestore(
  uid: string,
  name: string,
  gradeLevel: GradeLevel,
  classSection: string,
  customId?: string,
): Promise<StudentRecord> {
  assertAdminSession();
  const safeId = customId && /^[a-zA-Z0-9_\-]+$/.test(customId) ? customId : `stu-${Date.now()}`;
  const safeName = sanitizeName(name);
  const safeGrade = sanitizeGradeLevel(gradeLevel, classSection);
  const safeSection = sanitizeSection(classSection, safeGrade);
  const studentCode = generateSimpleStudentCode();
  const docPath = `students/${safeId}`;

  try {
    await setDoc(doc(db, 'students', safeId), {
      ownerUid: uid,
      name: safeName,
      gradeLevel: safeGrade,
      studentCode,
      classSection: safeSection,
      checklistIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }

  await createStudentCodeDocument({
    uid,
    code: studentCode,
    studentId: safeId,
    studentName: safeName,
    gradeLevel: safeGrade,
    classSection: safeSection,
  });

  return {
    id: safeId,
    name: safeName,
    gradeLevel: safeGrade,
    classSection: safeSection,
    studentCode,
  };
}

export async function assignStudentCodeInFirestore(params: {
  uid: string;
  isAdmin: boolean;
  student: StudentRecord;
  requestedCode?: string;
  existingCodes?: Set<string>;
}): Promise<string> {
  const { uid, isAdmin, student, requestedCode, existingCodes } = params;
  const safeGrade = sanitizeGradeLevel(student.gradeLevel, student.classSection);
  const safeSection = sanitizeSection(student.classSection, safeGrade);

  let nextCode: string;
  if (requestedCode !== undefined && requestedCode.trim().length > 0) {
    nextCode = normalizeStudentCode(requestedCode);
    if (!isValidStudentCodeFormat(nextCode)) {
      throw new Error('Code must be 3 to 16 characters using letters and numbers (e.g. K7M).');
    }
    if (existingCodes && existingCodes.has(nextCode) && student.studentCode !== nextCode) {
      throw new Error(`Code ${nextCode} is already assigned to another student.`);
    }
  } else {
    nextCode = generateSimpleStudentCode(existingCodes);
  }

  const oldCode = student.studentCode;
  const weakStrandIds = computeStudentWeakStrandIds(student);
  if (oldCode === nextCode && student.portalStats) {
    if (!haveSameStrandIds(student.portalStats.weakStrandIds, weakStrandIds)) {
      const codePath = `studentCodes/${nextCode}`;
      try {
        await updateDoc(doc(db, 'studentCodes', nextCode), {
          weakStrandIds,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, codePath);
      }
    }
    return nextCode;
  }

  await createStudentCodeDocument({
    uid,
    code: nextCode,
    studentId: student.id,
    studentName: student.name,
    gradeLevel: safeGrade,
    classSection: safeSection,
    preserveStats: student.portalStats,
    weakStrandIds,
    postAttempt: student.postAttempt,
  });

  const studentPath = `students/${student.id}`;
  try {
    await updateDoc(doc(db, 'students', student.id), {
      studentCode: nextCode,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, studentPath);
  }

  if (oldCode && oldCode !== nextCode && isValidStudentCodeFormat(oldCode)) {
    const logsPath = `studentCodes/${oldCode}/activityLogs`;
    const logsQuery = isAdmin
      ? collection(db, logsPath)
      : query(collection(db, logsPath), where('ownerUid', '==', uid));
    try {
      const logsSnap = await getDocs(logsQuery);
      await Promise.all(logsSnap.docs.map((d) => deleteDoc(d.ref)));
      await deleteDoc(doc(db, 'studentCodes', oldCode));
    } catch {
      // Old code cleanup best-effort after new code is linked
    }
  }

  return nextCode;
}

export async function backfillMissingStudentCodesInFirestore(
  uid: string,
  isAdmin: boolean,
  students: StudentRecord[],
): Promise<number> {
  const usedCodes = new Set(
    students.map((s) => s.studentCode).filter((c): c is string => Boolean(c)),
  );
  const missing = students.filter((s) => !s.studentCode || !s.portalStats);
  let assignedCount = 0;

  for (const stu of missing) {
    const codeToUse = stu.studentCode && isValidStudentCodeFormat(stu.studentCode)
      ? stu.studentCode
      : generateSimpleStudentCode(usedCodes);
    usedCodes.add(codeToUse);
    await assignStudentCodeInFirestore({
      uid,
      isAdmin,
      student: stu,
      requestedCode: codeToUse,
    });
    assignedCount += 1;
  }

  return assignedCount;
}

export async function saveAttemptToFirestore(
  uid: string,
  student: StudentRecord,
  attempt: AssessmentAttempt,
): Promise<void> {
  const safeGrade = sanitizeGradeLevel(attempt.gradeLevel ?? student.gradeLevel, student.classSection);
  const safeSection = sanitizeSection(student.classSection, safeGrade);
  const studentRef = doc(db, 'students', student.id);
  const studentPath = `students/${student.id}`;

  const resolvedWeakStrandIds = computeStudentWeakStrandIds({
    ...student,
    gradeLevel: safeGrade,
    classSection: safeSection,
    preAttempt: attempt.phase === 'pre' ? attempt : student.preAttempt,
    postAttempt: attempt.phase === 'post' ? attempt : student.postAttempt,
  });

  let resolvedStudentCode = student.studentCode ?? '';
  let createdFreshCodeDoc = false;

  try {
    const existingStudent = await getDoc(studentRef);
    if (!existingStudent.exists()) {
      const code = student.studentCode && isValidStudentCodeFormat(student.studentCode)
        ? student.studentCode
        : generateSimpleStudentCode();
      resolvedStudentCode = code;
      await setDoc(studentRef, {
        ownerUid: uid,
        name: sanitizeName(student.name),
        gradeLevel: safeGrade,
        studentCode: code,
        classSection: safeSection,
        checklistIds: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await createStudentCodeDocument({
        uid,
        code,
        studentId: student.id,
        studentName: student.name,
        gradeLevel: safeGrade,
        classSection: safeSection,
        weakStrandIds: resolvedWeakStrandIds,
        postAttempt: attempt.phase === 'post' ? attempt : student.postAttempt,
        awardPostBonus: attempt.phase === 'post',
      });
      createdFreshCodeDoc = true;
    } else {
      const existingData = existingStudent.data();
      if (typeof existingData.studentCode === 'string' && isValidStudentCodeFormat(existingData.studentCode)) {
        resolvedStudentCode = existingData.studentCode;
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, studentPath);
  }

  const attemptRef = doc(db, 'students', student.id, 'attempts', attempt.phase);
  const attemptPath = `students/${student.id}/attempts/${attempt.phase}`;
  const answersMap = buildAnswersMap(attempt, safeGrade);

  try {
    const existingAttempt = await getDoc(attemptRef);
    if (existingAttempt.exists()) {
      await updateDoc(attemptRef, {
        score: attempt.score,
        totalQuestions: attempt.totalQuestions,
        percentage: attempt.percentage,
        durationSeconds: Math.max(1, Math.min(attempt.durationSeconds, 14400)),
        completedAt: attempt.completedAt.slice(0, 40),
        answersMap,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(attemptRef, {
        ownerUid: uid,
        studentId: student.id,
        gradeLevel: safeGrade,
        phase: attempt.phase,
        score: attempt.score,
        totalQuestions: attempt.totalQuestions,
        percentage: attempt.percentage,
        durationSeconds: Math.max(1, Math.min(attempt.durationSeconds, 14400)),
        completedAt: attempt.completedAt.slice(0, 40),
        answersMap,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, attemptPath);
  }

  try {
    if (attempt.phase === 'pre') {
      await updateDoc(studentRef, {
        preScore: attempt.score,
        preTotal: attempt.totalQuestions,
        prePercentage: attempt.percentage,
        preDurationSeconds: Math.max(1, Math.min(attempt.durationSeconds, 14400)),
        preCompletedAt: attempt.completedAt.slice(0, 40),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(studentRef, {
        postScore: attempt.score,
        postTotal: attempt.totalQuestions,
        postPercentage: attempt.percentage,
        postDurationSeconds: Math.max(1, Math.min(attempt.durationSeconds, 14400)),
        postCompletedAt: attempt.completedAt.slice(0, 40),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, studentPath);
  }

  if (!createdFreshCodeDoc && resolvedStudentCode && isValidStudentCodeFormat(resolvedStudentCode)) {
    const codePath = `studentCodes/${resolvedStudentCode}`;
    try {
      const codeRef = doc(db, 'studentCodes', resolvedStudentCode);
      const codeSnap = await getDoc(codeRef);
      if (codeSnap.exists()) {
        const codeData = codeSnap.data();
        const codePatch: Record<string, unknown> = {
          weakStrandIds: resolvedWeakStrandIds,
          updatedAt: serverTimestamp(),
        };
        let grantedPostBonus = false;
        if (attempt.phase === 'post') {
          codePatch.postScore = attempt.score;
          codePatch.postTotal = attempt.totalQuestions;
          codePatch.postPercentage = attempt.percentage;
          codePatch.postDurationSeconds = Math.max(1, Math.min(attempt.durationSeconds, 14400));
          codePatch.postCompletedAt = attempt.completedAt.slice(0, 40);
          codePatch.postAnswersMap = answersMap;
          if (attempt.percentage >= POST_REVISION_PASS_PERCENT && codeData?.postBonusAwarded !== true) {
            codePatch.starsEarned = increment(POST_REVISION_PASS_BONUS_POINTS);
            codePatch.postBonusAwarded = true;
            codePatch.lastActivityLabel =
              `Passed Post-Revision Test (${attempt.percentage}% · +${POST_REVISION_PASS_BONUS_POINTS} stars)`.slice(0, 120);
            codePatch.lastActivityAt = attempt.completedAt.slice(0, 40);
            grantedPostBonus = true;
          }
        }
        await updateDoc(codeRef, codePatch);
        if (grantedPostBonus && isUserAdmin(auth.currentUser?.email, auth.currentUser?.emailVerified)) {
          void syncAllPortalSpotlightFromFirestore();
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, codePath);
    }
  }
}

export async function syncWeakStrandIdsToCodesInFirestore(
  students: StudentRecord[],
): Promise<number> {
  let syncedCount = 0;

  for (const stu of students) {
    if (!stu.preAttempt && !stu.postAttempt) continue;
    const code = stu.portalStats?.code ?? stu.studentCode;
    if (!code || !isValidStudentCodeFormat(code) || !stu.portalStats) continue;

    const desiredWeak = computeStudentWeakStrandIds(stu);
    if (haveSameStrandIds(stu.portalStats.weakStrandIds, desiredWeak)) continue;

    const codePath = `studentCodes/${code}`;
    try {
      await updateDoc(doc(db, 'studentCodes', code), {
        weakStrandIds: desiredWeak,
        updatedAt: serverTimestamp(),
      });
      syncedCount += 1;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, codePath);
    }
  }

  return syncedCount;
}

export async function updateStudentStarsInFirestore(params: {
  uid: string;
  isAdmin: boolean;
  student: StudentRecord;
  starsEarned: number;
  existingCodes?: Set<string>;
  skipSpotlightSync?: boolean;
}): Promise<number> {
  const { uid, isAdmin, student, starsEarned, existingCodes, skipSpotlightSync = false } = params;
  const safeStars = Math.max(0, Math.min(100000, Math.round(Number.isFinite(starsEarned) ? starsEarned : 0)));

  let resolvedCode = student.portalStats?.code ?? student.studentCode;
  if (!resolvedCode || !isValidStudentCodeFormat(resolvedCode) || !student.portalStats) {
    resolvedCode = await assignStudentCodeInFirestore({
      uid,
      isAdmin,
      student,
      requestedCode: resolvedCode && isValidStudentCodeFormat(resolvedCode) ? resolvedCode : undefined,
      existingCodes,
    });
    if (existingCodes) {
      existingCodes.add(resolvedCode);
    }
  }

  const codePath = `studentCodes/${resolvedCode}`;
  try {
    await updateDoc(doc(db, 'studentCodes', resolvedCode), {
      active: true,
      starsEarned: safeStars,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, codePath);
  }

  if (isAdmin && !skipSpotlightSync) {
    await syncAllPortalSpotlightFromFirestore();
  }

  return safeStars;
}

export async function updateStudentAccessControlsInFirestore(params: {
  uid: string;
  isAdmin: boolean;
  students: StudentRecord[];
  disabledActivities: PortalControlActivityId[];
  disabledWorksheetStrands: StrandId[];
  gradeStrandIds: StrandId[];
  existingCodes?: Set<string>;
}): Promise<number> {
  const {
    uid,
    isAdmin,
    students,
    disabledActivities,
    disabledWorksheetStrands,
    gradeStrandIds,
    existingCodes,
  } = params;

  const usedCodes = new Set(existingCodes ?? []);
  const cleanActivities = sanitizeDisabledActivities(disabledActivities);
  const activeGradeStrandSet = new Set<StrandId>(gradeStrandIds);
  const cleanGradeStrands = sanitizeDisabledWorksheetStrands(disabledWorksheetStrands).filter((id) =>
    activeGradeStrandSet.has(id),
  );

  let updatedCount = 0;

  for (const stu of students) {
    let resolvedCode = stu.portalStats?.code ?? stu.studentCode;
    if (!resolvedCode || !isValidStudentCodeFormat(resolvedCode) || !stu.portalStats) {
      resolvedCode = await assignStudentCodeInFirestore({
        uid,
        isAdmin,
        student: stu,
        requestedCode: resolvedCode && isValidStudentCodeFormat(resolvedCode) ? resolvedCode : undefined,
        existingCodes: usedCodes,
      });
      usedCodes.add(resolvedCode);
    }

    const otherGradeStrands = (stu.portalStats?.disabledWorksheetStrands ?? []).filter(
      (id) => !activeGradeStrandSet.has(id),
    );
    const mergedStrands = sanitizeDisabledWorksheetStrands([...otherGradeStrands, ...cleanGradeStrands]);

    const codePath = `studentCodes/${resolvedCode}`;
    try {
      await updateDoc(doc(db, 'studentCodes', resolvedCode), {
        disabledActivities: cleanActivities,
        disabledWorksheetStrands: mergedStrands,
        updatedAt: serverTimestamp(),
      });
      updatedCount += 1;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, codePath);
    }
  }

  return updatedCount;
}

export interface BulkStarUpdateEntry {
  student?: StudentRecord;
  newStudentName?: string;
  classSection?: string;
  starsEarned: number;
}

export async function bulkUpdateStudentStarsInFirestore(params: {
  uid: string;
  isAdmin: boolean;
  gradeLevel: GradeLevel;
  entries: BulkStarUpdateEntry[];
  existingCodes?: Set<string>;
}): Promise<number> {
  const { uid, isAdmin, gradeLevel, entries, existingCodes } = params;
  const usedCodes = new Set(existingCodes ?? []);
  let updatedCount = 0;

  for (const entry of entries) {
    const safeStars = Math.max(
      0,
      Math.min(100000, Math.round(Number.isFinite(entry.starsEarned) ? entry.starsEarned : 0)),
    );

    let targetStudent = entry.student;
    if (!targetStudent && entry.newStudentName) {
      const safeSection = sanitizeSection(entry.classSection ?? '', gradeLevel);
      const customId = `stu-${Date.now()}-${updatedCount}-${Math.random().toString(36).slice(2, 6)}`;
      targetStudent = await createStudentInFirestore(uid, entry.newStudentName, gradeLevel, safeSection, customId);
      if (targetStudent.studentCode) {
        usedCodes.add(targetStudent.studentCode);
      }
      targetStudent = {
        ...targetStudent,
        portalStats: {
          code: targetStudent.studentCode ?? '',
          studentId: targetStudent.id,
          ownerUid: uid,
          studentFirstName: extractStudentFirstName(targetStudent.name),
          gradeLevel,
          classSection: safeSection,
          active: true,
          starsEarned: 0,
          portalVisits: 0,
          gamesCompleted: 0,
          worksheetsCompleted: 0,
          notesViewed: 0,
          flashcardsReviewed: 0,
          lastActivityLabel: '',
          lastActivityAt: '',
        },
      };
    }

    if (!targetStudent) continue;

    await updateStudentStarsInFirestore({
      uid,
      isAdmin,
      student: targetStudent,
      starsEarned: safeStars,
      existingCodes: usedCodes,
      skipSpotlightSync: true,
    });
    updatedCount += 1;
  }

  if (isAdmin && updatedCount > 0) {
    await syncAllPortalSpotlightFromFirestore();
  }

  return updatedCount;
}

export async function updateChecklistInFirestore(studentId: string, checklistIds: string[]): Promise<void> {
  const bounded = checklistIds.slice(0, 45);
  const studentPath = `students/${studentId}`;
  try {
    await updateDoc(doc(db, 'students', studentId), {
      checklistIds: bounded,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, studentPath);
  }
}

export async function deleteStudentFromFirestore(
  uid: string,
  isAdmin: boolean,
  studentId: string,
): Promise<void> {
  if (!/^[a-zA-Z0-9_\-]+$/.test(studentId)) {
    throw new Error('Invalid student identifier.');
  }

  // Delete linked studentCodes & their activity logs
  const codesQuery = isAdmin
    ? query(collection(db, 'studentCodes'), where('studentId', '==', studentId))
    : query(
        collection(db, 'studentCodes'),
        where('ownerUid', '==', uid),
        where('studentId', '==', studentId),
      );
  try {
    const codesSnap = await getDocs(codesQuery);
    await Promise.all(
      codesSnap.docs.map(async (codeDoc) => {
        const logsPath = `studentCodes/${codeDoc.id}/activityLogs`;
        const logsQuery = isAdmin
          ? collection(db, logsPath)
          : query(collection(db, logsPath), where('ownerUid', '==', uid));
        const logsSnap = await getDocs(logsQuery);
        await Promise.all(logsSnap.docs.map((logDoc) => deleteDoc(logDoc.ref)));
        await deleteDoc(codeDoc.ref);
      }),
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'studentCodes');
  }

  const attemptsPath = `students/${studentId}/attempts`;
  const attemptsQuery = isAdmin
    ? collection(db, attemptsPath)
    : query(collection(db, attemptsPath), where('ownerUid', '==', uid));

  try {
    const attemptsSnap = await getDocs(attemptsQuery);
    await Promise.all(attemptsSnap.docs.map((attemptDoc) => deleteDoc(attemptDoc.ref)));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, attemptsPath);
  }

  const studentPath = `students/${studentId}`;
  try {
    await deleteDoc(doc(db, 'students', studentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, studentPath);
  }
}

export async function seedSampleCohortToFirestore(uid: string, gradeLevel: GradeLevel): Promise<void> {
  const sampleStudents = GRADE_CONFIGS[gradeLevel].sampleStudents;
  for (const stu of sampleStudents) {
    const studentRef = doc(db, 'students', stu.id);
    const existing = await getDoc(studentRef);
    if (!existing.exists()) {
      await createStudentInFirestore(uid, stu.name, gradeLevel, stu.classSection, stu.id);
    }
    if (stu.preAttempt) {
      await saveAttemptToFirestore(uid, stu, stu.preAttempt);
    }
    if (stu.postAttempt) {
      await saveAttemptToFirestore(uid, stu, stu.postAttempt);
    }
  }
}

export function subscribeTeacherPortalCode(
  uid: string,
  onUpdate: (record: TeacherPortalCodeRecord | null) => void,
  onError?: (error: Error) => void,
): () => void {
  if (!isUserAdmin(auth.currentUser?.email, auth.currentUser?.emailVerified)) {
    onUpdate(null);
    return () => {};
  }
  const teacherCodesPath = 'teacherPortalCodes';
  const teacherCodesQuery = query(collection(db, teacherCodesPath), where('ownerUid', '==', uid));

  return onSnapshot(
    teacherCodesQuery,
    (snapshot) => {
      if (snapshot.empty) {
        onUpdate(null);
        return;
      }

      const records: TeacherPortalCodeRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        const updatedAtIso = data.updatedAt instanceof Timestamp ? data.updatedAt.toDate().toISOString() : '';
        return {
          code: typeof data.code === 'string' ? data.code : d.id,
          ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : uid,
          teacherName:
            typeof data.teacherName === 'string' && data.teacherName.trim().length >= 2
              ? data.teacherName.trim()
              : 'Teacher',
          active: data.active === true,
          excludeFromLeaderboard: true,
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

export async function createOrUpdateTeacherPortalCode(params: {
  uid: string;
  teacherName: string;
  requestedCode?: string;
  currentCode?: string;
  existingStudentCodes?: Set<string>;
}): Promise<TeacherPortalCodeRecord> {
  assertAdminSession();
  const { uid, teacherName, requestedCode, currentCode, existingStudentCodes } = params;

  let nextCode: string;
  if (requestedCode !== undefined && requestedCode.trim().length > 0) {
    nextCode = normalizeStudentCode(requestedCode);
    if (!isValidStudentCodeFormat(nextCode)) {
      throw new Error('Teacher code must be 3 to 16 characters using letters, numbers, or hyphens (e.g. TCH-MAJD).');
    }
  } else {
    nextCode = generateTeacherCheckCode(existingStudentCodes);
  }

  if (existingStudentCodes && existingStudentCodes.has(nextCode)) {
    throw new Error(`Code ${nextCode} is already assigned to a student. Please pick a different Teacher Check Code.`);
  }

  try {
    const studentCollision = await getDoc(doc(db, 'studentCodes', nextCode));
    if (studentCollision.exists()) {
      throw new Error(`Code ${nextCode} is already assigned to a student. Please pick a different Teacher Check Code.`);
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('already assigned to a student')) {
      throw err;
    }
  }

  if (nextCode !== currentCode) {
    try {
      const existingTeacherSnap = await getDoc(doc(db, 'teacherPortalCodes', nextCode));
      if (existingTeacherSnap.exists() && existingTeacherSnap.data()?.ownerUid !== uid) {
        throw new Error(`Code ${nextCode} is already used by another teacher. Please choose a different code.`);
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('already used by another teacher')) {
        throw err;
      }
    }
  }

  const trimmedName = teacherName.trim().slice(0, 80);
  const safeTeacherName = trimmedName.length >= 2 ? trimmedName : 'Majd Teacher';
  const codeRef = doc(db, 'teacherPortalCodes', nextCode);
  const codePath = `teacherPortalCodes/${nextCode}`;

  try {
    const existingSelfSnap = currentCode === nextCode ? await getDoc(codeRef) : null;
    if (existingSelfSnap && existingSelfSnap.exists()) {
      await updateDoc(codeRef, {
        teacherName: safeTeacherName,
        active: true,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(codeRef, {
        code: nextCode,
        ownerUid: uid,
        teacherName: safeTeacherName,
        active: true,
        excludeFromLeaderboard: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, codePath);
  }

  if (currentCode && currentCode !== nextCode && isValidStudentCodeFormat(currentCode)) {
    try {
      await deleteDoc(doc(db, 'teacherPortalCodes', currentCode));
    } catch {
      // Best-effort cleanup of previous teacher check code
    }
  }

  return {
    code: nextCode,
    ownerUid: uid,
    teacherName: safeTeacherName,
    active: true,
    excludeFromLeaderboard: true,
    updatedAtIso: new Date().toISOString(),
  };
}

export async function toggleTeacherPortalCodeActive(code: string, active: boolean): Promise<void> {
  assertAdminSession();
  if (!isValidStudentCodeFormat(code)) {
    throw new Error('Invalid teacher code format.');
  }
  const codePath = `teacherPortalCodes/${code}`;
  try {
    await updateDoc(doc(db, 'teacherPortalCodes', code), {
      active,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, codePath);
  }
}
