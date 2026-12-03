import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { GRADE_CONFIGS, getQuestionsByGradeAndPhase, inferGradeFromSection } from '../data/grades';
import { ADMIN_EMAIL, OperationType, db, handleFirestoreError } from '../firebase';
import { AnswerRecord, AssessmentAttempt, AssessmentPhase, GradeLevel, StudentRecord } from '../types/assessment';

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

function sanitizeSection(section: string, gradeLevel: GradeLevel): string {
  if ((ALLOWED_SECTIONS as readonly string[]).includes(section)) return section;
  if (gradeLevel === 'grade6') return 'Grade 6A';
  if (gradeLevel === 'grade5') return 'Grade 5A';
  if (gradeLevel === 'grade4') return 'Grade 4A';
  if (gradeLevel === 'grade2') return 'Grade 2A';
  if (gradeLevel === 'grade1') return 'Grade 1A';
  return 'Grade 3A';
}

function sanitizeName(name: string): string {
  const trimmed = name.trim().slice(0, 80);
  return trimmed.length >= 2 ? trimmed : 'Majd Student';
}

function sanitizeGradeLevel(gradeLevel: unknown, section?: string): GradeLevel {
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

function buildAnswersMap(attempt: AssessmentAttempt, gradeLevel: GradeLevel): Record<string, number> {
  const map: Record<string, number> = {};
  const phaseQuestions = getQuestionsByGradeAndPhase(gradeLevel, attempt.phase);
  for (const q of phaseQuestions) {
    const found = attempt.answers.find((a) => a.questionId === q.id);
    map[q.id] = found ? found.selectedIndex : -1;
  }
  return map;
}

function reconstructAttempt(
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
  const studentsPath = 'students';
  const studentsQuery = isAdmin
    ? collection(db, studentsPath)
    : query(collection(db, studentsPath), where('ownerUid', '==', uid));

  return onSnapshot(
    studentsQuery,
    async (snapshot) => {
      try {
        const activeDocs = snapshot.docs.filter((d) => !REMOVED_MOCK_STUDENT_IDS.has(d.id));
        const staleMockDocs = snapshot.docs.filter((d) => REMOVED_MOCK_STUDENT_IDS.has(d.id));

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
            const data = studentDoc.data();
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

            return {
              id: studentId,
              name,
              gradeLevel,
              classSection,
              preAttempt,
              postAttempt,
            };
          }),
        );

        records.sort((a, b) => a.name.localeCompare(b.name));
        onUpdate({ students: records, checklistByStudent });
      } catch (err) {
        onError(err instanceof Error ? err : new Error(String(err)));
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, studentsPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function createStudentInFirestore(
  uid: string,
  name: string,
  gradeLevel: GradeLevel,
  classSection: string,
  customId?: string,
): Promise<StudentRecord> {
  const safeId = customId && /^[a-zA-Z0-9_\-]+$/.test(customId) ? customId : `stu-${Date.now()}`;
  const safeName = sanitizeName(name);
  const safeGrade = sanitizeGradeLevel(gradeLevel, classSection);
  const safeSection = sanitizeSection(classSection, safeGrade);
  const docPath = `students/${safeId}`;

  try {
    await setDoc(doc(db, 'students', safeId), {
      ownerUid: uid,
      name: safeName,
      gradeLevel: safeGrade,
      classSection: safeSection,
      checklistIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }

  return {
    id: safeId,
    name: safeName,
    gradeLevel: safeGrade,
    classSection: safeSection,
  };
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

  try {
    const existingStudent = await getDoc(studentRef);
    if (!existingStudent.exists()) {
      await setDoc(studentRef, {
        ownerUid: uid,
        name: sanitizeName(student.name),
        gradeLevel: safeGrade,
        classSection: safeSection,
        checklistIds: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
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
