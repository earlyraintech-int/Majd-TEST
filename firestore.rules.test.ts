/**
 * Dirty Dozen Security Specification Matrix for Majd International School Firestore Rules.
 * Verifies every adversarial payload expectation against the Eight Pillars.
 */

export interface SecurityTestCase {
  id: string;
  title: string;
  targetPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expectedResult: 'PERMISSION_DENIED';
  payloadPreview: Record<string, unknown>;
}

export const DIRTY_DOZEN_SECURITY_CASES: SecurityTestCase[] = [
  {
    id: 'DD-01',
    title: 'Unauthenticated create on /students',
    targetPath: '/students/stu-unauth',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payloadPreview: { ownerUid: 'anon', name: 'Test Student', classSection: 'Grade 3A' },
  },
  {
    id: 'DD-02',
    title: 'Unverified email spoofing admin email',
    targetPath: '/students',
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
    payloadPreview: { authEmail: 'adomaaesther00@gmail.com', emailVerified: false },
  },
  {
    id: 'DD-03',
    title: 'Identity spoofing ownerUid on create',
    targetPath: '/students/stu-spoof',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payloadPreview: { ownerUid: 'victim-uid', name: 'Spoofed', classSection: 'Grade 3A', checklistIds: [] },
  },
  {
    id: 'DD-04',
    title: 'Shadow field injection (isAdmin: true)',
    targetPath: '/students/stu-shadow',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payloadPreview: { ownerUid: 'caller-uid', name: 'Layla', classSection: 'Grade 3A', checklistIds: [], isAdmin: true },
  },
  {
    id: 'DD-05',
    title: 'Path variable ID poisoning (>128 chars)',
    targetPath: `/students/${'a'.repeat(200)}`,
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payloadPreview: { ownerUid: 'caller-uid', name: 'Long ID', classSection: 'Grade 3A', checklistIds: [] },
  },
  {
    id: 'DD-06',
    title: 'Orphaned attempt write without parent student doc',
    targetPath: '/students/missing-parent/attempts/pre',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payloadPreview: { ownerUid: 'caller-uid', studentId: 'missing-parent', phase: 'pre', score: 15 },
  },
  {
    id: 'DD-07',
    title: 'Immutable phase mutation on attempt update',
    targetPath: '/students/stu-1/attempts/pre',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    payloadPreview: { phase: 'post' },
  },
  {
    id: 'DD-08',
    title: 'Score out-of-bounds poisoning (preScore: 999)',
    targetPath: '/students/stu-1',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    payloadPreview: { preScore: 999, prePercentage: 250 },
  },
  {
    id: 'DD-09',
    title: 'Unbounded or wrong-type checklistIds array',
    targetPath: '/students/stu-1',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    payloadPreview: { checklistIds: [12345] },
  },
  {
    id: 'DD-10',
    title: 'Client-forged createdAt timestamp instead of request.time',
    targetPath: '/students/stu-time',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payloadPreview: { ownerUid: 'caller-uid', createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 'DD-11',
    title: 'Blanket list query by non-admin without ownerUid filter',
    targetPath: '/students',
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
    payloadPreview: { query: 'collection("students") without where("ownerUid", "==", uid)' },
  },
  {
    id: 'DD-12',
    title: 'Privilege escalation attempt on /admins',
    targetPath: '/admins/caller-uid',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payloadPreview: { role: 'teacher' },
  },
];
