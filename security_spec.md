# Security Specification & Payload-First TDD (`firestore.rules`)

## 1. Data Invariants
1. **Strict Ownership & Identity Binding**: Every user document (`/users/{userId}`) and every subcollection document (`/users/{userId}/private/...`, `quizAttempts`, `assignmentSubmissions`, `examAttempts`, `flashcardProgress`, `customContent`) MUST belong to `request.auth.uid == userId`, with `uid == request.auth.uid` verified in the payload and immutable after creation.
2. **Verified Email Mandate**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **PII Isolation**: Student email is isolated inside `/users/{userId}/private/info` and readable/writable solely by the owning user.
4. **Master Gate & Relational Sync**: All subcollection writes verify the parent `/users/{userId}` exists (`exists(/databases/$(database)/documents/users/$(userId))`).
5. **Strict Key Allowlisting & Type/Size Bounds**: No shadow fields allowed on create (`hasOnly`/`hasAll`) or update (`affectedKeys().hasOnly(...)`). All strings enforce explicit `.size()` caps, IDs match `^[a-zA-Z0-9_\\-]+$`, and bounded arrays cap length (`completedSkills.size() <= 250`, `aiRecommendations.size() <= 10`, `wrongItems.size() <= 150`, `uploadedFileNames.size() <= 5`).
6. **Temporal Integrity**: `createdAt == request.time` on create and immutable thereafter; `updatedAt == request.time` on create/update where present.
7. **Terminal State Locking**: Immutable historical records (`quizAttempts`, `assignmentSubmissions`, `examAttempts`, `customContent`) disallow client updates once created.

## 2. The "Dirty Dozen" Attack Payloads (All Expected: PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: `request.auth == null` reading `/users/alice`.
2. **Cross-User Profile Hijack**: Authenticated `bob` reading or writing `/users/alice`.
3. **Unverified Email Write**: Authenticated user with `email_verified: false` creating `/users/bob`.
4. **UID Spoofing on Create**: `bob` creating `/users/bob` with `{ uid: "alice" }`.
5. **Shadow Field Injection on Create**: Creating `/users/bob` with extra `{ isAdmin: true }` or `{ role: "superadmin" }`.
6. **Shadow Field Injection on Update**: Updating `/users/bob` with `{ affectedKeys: ["displayName", "isAdmin"] }`.
7. **ID Poisoning (1.5KB ID)**: Creating `/users/bob/quizAttempts/<1500-char-id>` or invalid characters `../admin`.
8. **Type Poisoning**: Updating `weeklyTestGoal` to a string `"unlimited"` or `displayName` to a 5,000-char string.
9. **Timestamp Forgery**: Creating `/users/bob` with backdated `createdAt` instead of `request.time`.
10. **Immutable Field Mutation**: Updating `/users/bob` to mutate `uid` or `createdAt`.
11. **Array Exhaustion**: Updating `completedSkills` with >250 elements or `wrongItems` with >150 elements.
12. **Mutating Terminal Quiz/Exam Records**: Attempting `update` on `/users/bob/quizAttempts/{attemptId}` to inflate `score` after submission.
