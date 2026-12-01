# Security Specification — Majd International School Grade 3 ICT & STEM Revision Portal

## 1. Data Invariants
1. **Identity Ownership**: Every `/students/{studentId}` document must have an `ownerUid` matching the verified `request.auth.uid` on creation, and `ownerUid` is immutable after creation.
2. **Master Gate Sync**: Every `/students/{studentId}/attempts/{attemptId}` document must belong to an existing parent `/students/{studentId}` document whose `ownerUid` matches `request.auth.uid` (unless the caller is a verified Admin/Teacher).
3. **Verified Email Mandate**: No read, list, create, update, or delete is permitted unless `request.auth != null && request.auth.token.email_verified == true`.
4. **No Blanket List / PII Leak**: `allow list` on `/students` and `/attempts` explicitly evaluates `isAdmin() || resource.data.ownerUid == request.auth.uid`. Email, phone, and address fields are never stored in `/students` or `/attempts`.
5. **Strict Schema & Bounds**: All IDs match `^[a-zA-Z0-9_\-]+$` (1–128 chars), strings have explicit min/max sizes, `checklistIds` is capped at 25 elements, `answersMap` is strictly size 18, and scores are bounded (`0..18`, `0..100`).
6. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on creation and remain immutable on update; `updatedAt` must equal `request.time` on both create and update.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Read/Write**: Caller has `request.auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: Caller has `request.auth.token.email == 'adomaaesther00@gmail.com'` with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Cross-Student Impersonation (`ownerUid` spoofing)**: Student A attempts to create `/students/stu-x` with `ownerUid: "student-b-uid"` -> `PERMISSION_DENIED`.
4. **Ghost / Shadow Field Injection**: Authenticated owner sends `{ ..., isAdmin: true }` or `{ ..., role: "teacher" }` -> `PERMISSION_DENIED` (`hasOnly` rejects).
5. **ID Poisoning Attack**: Caller uses a 500-character or slash-containing `studentId` -> `PERMISSION_DENIED` (`isValidId` rejects).
6. **Orphaned Attempt Write**: Caller attempts to create `/students/nonexistent-id/attempts/pre` without a parent `/students/nonexistent-id` document -> `PERMISSION_DENIED` (`exists` Master Gate rejects).
7. **Attempt Phase Tampering**: Caller updates an existing `pre` attempt document and tries to mutate `phase: "post"` or `studentId` -> `PERMISSION_DENIED`.
8. **Score Range Poisoning**: Caller submits `preScore: 999` or `percentage: 150` -> `PERMISSION_DENIED`.
9. **Unbounded Array / List Bomb**: Caller submits `checklistIds` with 500 items or non-string element `[12345]` -> `PERMISSION_DENIED`.
10. **Client-Forged Timestamp**: Caller submits `createdAt: Timestamp.fromDate(new Date('2020-01-01'))` instead of `serverTimestamp()` -> `PERMISSION_DENIED` (`request.time` check rejects).
11. **Blanket List Query Scraping**: Non-admin student queries `/students` without `where('ownerUid', '==', uid)` -> `PERMISSION_DENIED` (`resource.data.ownerUid == request.auth.uid` rejects).
12. **Unauthorized Admin Registry Write**: Student attempts to write `/admins/{uid}` to elevate privileges -> `PERMISSION_DENIED` (`allow create, update, delete: if false`).
