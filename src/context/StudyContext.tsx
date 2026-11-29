import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  AssignmentSubmission,
  DailyActivityLog,
  ExamAttempt,
  Flashcard,
  FlashcardProgress,
  ModuleStat,
  ObjectiveQuestion,
  QuizAttempt,
  StudyRecommendation,
  SubjectiveAssignment,
  UserStudyProfile,
} from '../types';
import { CURRICULUM_MODULES, getModuleById } from '../data/curriculum';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isOfflineFirestoreError,
  OperationType,
  stripUndefinedDeep,
} from '../lib/firebase';
import { isStandaloneApp } from '../hooks/usePWAInstall';
import { generateRecommendationsOffline } from '../lib/offlineEngine';

const LOCAL_STORAGE_KEY_PREFIX = 'familymed_prep_profile_v2_';
const APP_OFFLINE_MODE_KEY = 'familymed_app_offline_mode_v1';

function todayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function defaultTargetExamDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 180);
  return d.toISOString().slice(0, 10);
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120) || `id_${Date.now()}`;
}

function createEmptyProfile(): UserStudyProfile {
  return {
    syncId: '',
    name: '',
    email: '',
    trainingLevel: '',
    institution: '',
    onboardingCompleted: false,
    targetExamDate: defaultTargetExamDate(),
    weeklyTestGoal: 15,
    weeklyStudyHoursGoal: 7,
    updatedAt: new Date().toISOString(),
    quizAttempts: [],
    assignmentSubmissions: [],
    examAttempts: [],
    flashcardProgress: {},
    moduleStats: {},
    completedSkills: [],
    dailyLogs: {},
    customQuestions: [],
    customFlashcards: [],
    customAssignments: [],
    aiRecommendations: [],
  };
}

function computeLocalRecommendations(profile: UserStudyProfile): StudyRecommendation[] {
  const recs: StudyRecommendation[] = [];

  const weakModules = CURRICULUM_MODULES.map((m) => {
    const st = profile.moduleStats[m.id];
    const pct = st && st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : null;
    return { mod: m, st, pct };
  })
    .filter((x) => x.pct !== null && x.pct < 70)
    .sort((a, b) => (a.pct ?? 100) - (b.pct ?? 100));

  for (const w of weakModules.slice(0, 2)) {
    recs.push({
      id: `local-weak-${w.mod.id}`,
      priority: 'high',
      moduleId: w.mod.id,
      title: `Strengthen ${w.mod.code} ${w.mod.shortTitle}`,
      reason: `Current accuracy is ${w.pct}% (${w.st?.correct}/${w.st?.attempted}). Targeted objective drills & wrong-answer review will close this gap.`,
      recommendedAction: 'topic-quiz',
      actionLabel: `Drill ${w.mod.shortTitle}`,
    });
  }

  const untouched = CURRICULUM_MODULES.filter((m) => !profile.moduleStats[m.id]?.attempted);
  for (const u of untouched.slice(0, Math.max(0, 3 - recs.length))) {
    recs.push({
      id: `local-new-${u.id}`,
      priority: 'medium',
      moduleId: u.id,
      title: `Start ${u.code} ${u.shortTitle}`,
      reason: `Not yet attempted. Official Membership syllabus allocates ${u.rotationWeeks} rotation weeks to ${u.title}.`,
      recommendedAction: 'topic-quiz',
      actionLabel: 'Take Baseline Quiz',
    });
  }

  if (profile.assignmentSubmissions.length === 0) {
    recs.push({
      id: 'local-assign',
      priority: 'medium',
      moduleId: 'fm-1',
      title: 'Complete a Subjective Case / Genogram Assignment',
      reason: 'Theory Paper 2 (25% of board marks) tests Modified Essay Questions and Family Genograms with structured rubric marking.',
      recommendedAction: 'assignment',
      actionLabel: 'Open Assignments',
    });
  } else if (profile.examAttempts.length === 0) {
    recs.push({
      id: 'local-exam',
      priority: 'medium',
      moduleId: 'adult-med',
      title: 'Attempt a Combined Past Board Mock Exam',
      reason: 'Simulate official exam conditions with both Objective Paper 1 and Subjective Paper 2.',
      recommendedAction: 'exam',
      actionLabel: 'Open The Exams',
    });
  }

  const dueCount = Object.values(profile.flashcardProgress).filter(
    (fp) => new Date(fp.nextReviewAt) <= new Date()
  ).length;
  if (dueCount > 0 || Object.keys(profile.flashcardProgress).length < 5) {
    recs.push({
      id: 'local-fc',
      priority: 'maintain',
      moduleId: 'emergency-trauma',
      title: dueCount > 0 ? `Review ${dueCount} Due Flashcard${dueCount === 1 ? '' : 's'}` : 'Build Spaced-Repetition Flashcard Streak',
      reason: 'Active recall across drug doses, emergency protocols, and red-flag differentials locks in exam retention.',
      recommendedAction: 'flashcards',
      actionLabel: 'Study Flashcards',
    });
  }

  return recs.slice(0, 4);
}

export interface OnboardingDetails {
  name: string;
  trainingLevel: string;
  institution: string;
  targetExamDate: string;
  weeklyTestGoal: number;
  weeklyStudyHoursGoal: number;
}

interface StudyContextValue {
  profile: UserStudyProfile;
  user: User | null;
  authReady: boolean;
  profileReady: boolean;
  needsOnboarding: boolean;
  isSyncing: boolean;
  syncError: string | null;
  recommendations: StudyRecommendation[];
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  completeOnboarding: (details: OnboardingDetails) => Promise<void>;
  signOutUser: () => Promise<void>;
  recordQuizAttempt: (attempt: QuizAttempt) => Promise<void>;
  recordAssignmentSubmission: (submission: AssignmentSubmission) => Promise<void>;
  recordExamAttempt: (attempt: ExamAttempt) => Promise<void>;
  rateFlashcard: (cardId: string, moduleId: string, rating: 'again' | 'hard' | 'good' | 'easy') => Promise<void>;
  toggleSkill: (skillKey: string) => Promise<void>;
  addCustomQuestions: (questions: ObjectiveQuestion[]) => Promise<void>;
  addCustomFlashcards: (cards: Flashcard[]) => Promise<void>;
  addCustomAssignments: (assignments: SubjectiveAssignment[]) => Promise<void>;
  updateProfileSettings: (updates: {
    name?: string;
    trainingLevel?: string;
    institution?: string;
    targetExamDate?: string;
    weeklyTestGoal?: number;
    weeklyStudyHoursGoal?: number;
  }) => Promise<void>;
  refreshAiRecommendations: () => Promise<void>;
  isRefreshingRecs: boolean;
  isAppEnvironment: boolean;
  isOnline: boolean;
  offlineModeEnabled: boolean;
  setOfflineModeEnabled: (enabled: boolean) => void;
  isAppOfflineMode: boolean;
}

const StudyContext = createContext<StudyContextValue | null>(null);

export const StudyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<UserStudyProfile>(createEmptyProfile);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileReady, setProfileReady] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isRefreshingRecs, setIsRefreshingRecs] = useState(false);
  const [isAppEnvironment, setIsAppEnvironment] = useState<boolean>(() => isStandaloneApp());
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [offlineModeEnabled, setOfflineModeEnabledState] = useState<boolean>(() => {
    try {
      return localStorage.getItem(APP_OFFLINE_MODE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const mq = window.matchMedia('(display-mode: standalone)');
    const updateAppEnv = () => setIsAppEnvironment(isStandaloneApp());
    const handleOnline = () => {
      setIsOnline(true);
      setSyncError(null);
    };
    const handleOffline = () => setIsOnline(false);

    updateAppEnv();
    mq.addEventListener?.('change', updateAppEnv);
    window.addEventListener('appinstalled', updateAppEnv);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      mq.removeEventListener?.('change', updateAppEnv);
      window.removeEventListener('appinstalled', updateAppEnv);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const setOfflineModeEnabled = useCallback((enabled: boolean) => {
    setOfflineModeEnabledState(enabled);
    try {
      localStorage.setItem(APP_OFFLINE_MODE_KEY, String(enabled));
    } catch {
      // ignore storage errors
    }
  }, []);

  // Offline Mode is strictly scoped to installed PWA apps
  const isAppOfflineMode = isAppEnvironment && (!isOnline || offlineModeEnabled);

  // Cache per-UID locally so returning sessions load instantaneously
  useEffect(() => {
    if (!user?.uid) return;
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}${user.uid}`, JSON.stringify(profile));
    } catch {
      // Ignore storage quota issues
    }
  }, [profile, user?.uid]);

  // Listen to Firebase Auth state (browserLocalPersistence preserves login across sessions until signOut)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setProfile(createEmptyProfile());
        setNeedsOnboarding(false);
        setProfileReady(true);
        setIsSyncing(false);
      } else {
        setProfileReady(false);
        try {
          const cached = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}${firebaseUser.uid}`);
          if (cached) {
            setProfile({ ...createEmptyProfile(), ...JSON.parse(cached) });
          } else {
            setProfile({
              ...createEmptyProfile(),
              syncId: firebaseUser.uid,
              email: firebaseUser.email || '',
              name: firebaseUser.displayName || '',
            });
          }
        } catch {
          // ignore
        }
      }
    });
    return () => unsub();
  }, []);

  // Check onboarding status and subscribe to Firestore when verified user is signed in
  useEffect(() => {
    if (!authReady || !user) return;
    if (!user.emailVerified) {
      setProfileReady(true);
      setNeedsOnboarding(false);
      return;
    }

    const uid = user.uid;
    let active = true;
    setIsSyncing(true);
    setSyncError(null);

    const userDocRef = doc(db, 'users', uid);
    const unsubscribers: Array<() => void> = [];

    const checkProfileAndSubscribe = async () => {
      try {
        const snap = await getDoc(userDocRef);
        if (!active) return;

        if (!snap.exists()) {
          // New user: require explicit onboarding (name selection + details) before entering Dashboard
          setNeedsOnboarding(true);
          setProfileReady(true);
          setIsSyncing(false);
          return;
        }

        const existingData = snap.data();
        if (existingData.onboardingCompleted === false || !existingData.displayName) {
          setNeedsOnboarding(true);
        } else {
          setNeedsOnboarding(false);
        }
      } catch (err) {
        if (isOfflineFirestoreError(err)) {
          // Offline in installed app: trust cached profile and attach resilient listeners
          setNeedsOnboarding((prev) => prev && !profile.name);
          setProfileReady(true);
          setIsSyncing(false);
          if (isAppEnvironment) {
            setSyncError('Offline Mode — Using cached app profile; changes sync when back online.');
          }
        } else {
          handleFirestoreError(err, OperationType.GET, `users/${uid}`);
        }
      }

      if (!active) return;

      unsubscribers.push(
        onSnapshot(
          userDocRef,
          (docSnap) => {
            if (docSnap.exists()) {
              const d = docSnap.data();
              setProfile((prev) => ({
                ...prev,
                syncId: uid,
                name: d.displayName || prev.name,
                email: user.email || prev.email,
                trainingLevel: d.trainingLevel || prev.trainingLevel,
                institution: d.institution || prev.institution,
                onboardingCompleted: d.onboardingCompleted ?? true,
                targetExamDate: d.targetExamDate || prev.targetExamDate,
                weeklyTestGoal: typeof d.weeklyTestGoal === 'number' ? d.weeklyTestGoal : prev.weeklyTestGoal,
                weeklyStudyHoursGoal:
                  typeof d.weeklyStudyHoursGoal === 'number' ? d.weeklyStudyHoursGoal : prev.weeklyStudyHoursGoal,
                completedSkills: Array.isArray(d.completedSkills) ? d.completedSkills : prev.completedSkills,
                moduleStats: d.moduleStats || prev.moduleStats,
                dailyLogs: d.dailyLogs || prev.dailyLogs,
                aiRecommendations: Array.isArray(d.aiRecommendations) ? d.aiRecommendations : prev.aiRecommendations,
                aiRecommendationsUpdatedAt: d.aiRecommendationsUpdatedAt || prev.aiRecommendationsUpdatedAt,
              }));
              setNeedsOnboarding(d.onboardingCompleted === false || !d.displayName);
            }
            setProfileReady(true);
            setIsSyncing(false);
          },
          (err) => {
            if (isOfflineFirestoreError(err)) {
              setProfileReady(true);
              setIsSyncing(false);
            } else {
              handleFirestoreError(err, OperationType.GET, `users/${uid}`);
            }
          }
        )
      );

      const quizCol = query(collection(db, 'users', uid, 'quizAttempts'), orderBy('completedAt', 'desc'));
      unsubscribers.push(
        onSnapshot(
          quizCol,
          (snap) => {
            const list = snap.docs.map((docItem) => docItem.data() as QuizAttempt);
            setProfile((prev) => ({ ...prev, quizAttempts: list }));
          },
          (err) => {
            if (!isOfflineFirestoreError(err)) {
              handleFirestoreError(err, OperationType.LIST, `users/${uid}/quizAttempts`);
            }
          }
        )
      );

      const assignCol = query(collection(db, 'users', uid, 'assignmentSubmissions'), orderBy('submittedAt', 'desc'));
      unsubscribers.push(
        onSnapshot(
          assignCol,
          (snap) => {
            const list = snap.docs.map((docItem) => docItem.data() as AssignmentSubmission);
            setProfile((prev) => ({ ...prev, assignmentSubmissions: list }));
          },
          (err) => {
            if (!isOfflineFirestoreError(err)) {
              handleFirestoreError(err, OperationType.LIST, `users/${uid}/assignmentSubmissions`);
            }
          }
        )
      );

      const examCol = query(collection(db, 'users', uid, 'examAttempts'), orderBy('completedAt', 'desc'));
      unsubscribers.push(
        onSnapshot(
          examCol,
          (snap) => {
            const list = snap.docs.map((docItem) => docItem.data() as ExamAttempt);
            setProfile((prev) => ({ ...prev, examAttempts: list }));
          },
          (err) => {
            if (!isOfflineFirestoreError(err)) {
              handleFirestoreError(err, OperationType.LIST, `users/${uid}/examAttempts`);
            }
          }
        )
      );

      const fcCol = collection(db, 'users', uid, 'flashcardProgress');
      unsubscribers.push(
        onSnapshot(
          fcCol,
          (snap) => {
            const map: Record<string, FlashcardProgress> = {};
            for (const docItem of snap.docs) {
              const data = docItem.data() as FlashcardProgress;
              map[data.cardId] = data;
            }
            setProfile((prev) => ({ ...prev, flashcardProgress: map }));
          },
          (err) => {
            if (!isOfflineFirestoreError(err)) {
              handleFirestoreError(err, OperationType.LIST, `users/${uid}/flashcardProgress`);
            }
          }
        )
      );

      const customCol = collection(db, 'users', uid, 'customContent');
      unsubscribers.push(
        onSnapshot(
          customCol,
          (snap) => {
            const qs: ObjectiveQuestion[] = [];
            const fcs: Flashcard[] = [];
            const asgns: SubjectiveAssignment[] = [];
            for (const docItem of snap.docs) {
              const data = docItem.data();
              if (data.kind === 'question' && data.payload) qs.push(data.payload as ObjectiveQuestion);
              if (data.kind === 'flashcard' && data.payload) fcs.push(data.payload as Flashcard);
              if (data.kind === 'assignment' && data.payload) asgns.push(data.payload as SubjectiveAssignment);
            }
            setProfile((prev) => ({
              ...prev,
              customQuestions: qs,
              customFlashcards: fcs,
              customAssignments: asgns,
            }));
          },
          (err) => {
            if (!isOfflineFirestoreError(err)) {
              handleFirestoreError(err, OperationType.LIST, `users/${uid}/customContent`);
            }
          }
        )
      );
    };

    void checkProfileAndSubscribe();

    return () => {
      active = false;
      unsubscribers.forEach((u) => u());
    };
  }, [authReady, user, user?.emailVerified]);

  const signInWithGoogle = useCallback(async () => {
    setSyncError(null);
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    setSyncError(null);
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signUpWithEmail = useCallback(async (email: string, password: string) => {
    setSyncError(null);
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (!cred.user.emailVerified) {
      await sendEmailVerification(cred.user);
    }
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (auth.currentUser && !auth.currentUser.emailVerified) {
      await sendEmailVerification(auth.currentUser);
    }
  }, []);

  const refreshVerificationStatus = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    const reloaded = auth.currentUser;
    if (reloaded.emailVerified) {
      // Trigger state update with verified user
      setUser({ ...reloaded } as User);
      return true;
    }
    return false;
  }, []);

  const completeOnboarding = useCallback(
    async (details: OnboardingDetails) => {
      if (!user) throw new Error('Must be signed in first.');
      const cleanName = details.name.trim().slice(0, 100);
      if (!cleanName) throw new Error('Please enter your name.');
      const cleanLevel = details.trainingLevel.trim().slice(0, 80) || 'Medical Candidate';
      const cleanInst = details.institution.trim().slice(0, 120);
      const cleanDate = /^\d{4}-\d{2}-\d{2}$/.test(details.targetExamDate)
        ? details.targetExamDate
        : defaultTargetExamDate();
      const testGoal = Math.min(Math.max(Number(details.weeklyTestGoal) || 15, 1), 100);
      const hoursGoal = Math.min(Math.max(Number(details.weeklyStudyHoursGoal) || 7, 1), 168);

      await updateProfile(user, { displayName: cleanName }).catch(() => {});

      const uid = user.uid;
      const userDocRef = doc(db, 'users', uid);
      const privateDocRef = doc(db, 'users', uid, 'private', 'info');

      try {
        const snap = await getDoc(userDocRef);
        if (!snap.exists()) {
          await setDoc(userDocRef, {
            uid,
            displayName: cleanName,
            trainingLevel: cleanLevel,
            institution: cleanInst,
            onboardingCompleted: true,
            targetExamDate: cleanDate,
            weeklyTestGoal: testGoal,
            weeklyStudyHoursGoal: hoursGoal,
            completedSkills: [],
            moduleStats: {},
            dailyLogs: {},
            aiRecommendations: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(userDocRef, {
            displayName: cleanName,
            trainingLevel: cleanLevel,
            institution: cleanInst,
            onboardingCompleted: true,
            targetExamDate: cleanDate,
            weeklyTestGoal: testGoal,
            weeklyStudyHoursGoal: hoursGoal,
            updatedAt: serverTimestamp(),
          });
        }

        if (user.email) {
          const privSnap = await getDoc(privateDocRef);
          if (!privSnap.exists()) {
            await setDoc(privateDocRef, {
              uid,
              email: user.email.slice(0, 200),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }

        setProfile((prev) => ({
          ...prev,
          syncId: uid,
          name: cleanName,
          email: user.email || prev.email,
          trainingLevel: cleanLevel,
          institution: cleanInst,
          onboardingCompleted: true,
          targetExamDate: cleanDate,
          weeklyTestGoal: testGoal,
          weeklyStudyHoursGoal: hoursGoal,
        }));
        setNeedsOnboarding(false);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
      }
    },
    [user]
  );

  const signOutUser = useCallback(async () => {
    const uid = auth.currentUser?.uid;
    await signOut(auth);
    if (uid) {
      try {
        localStorage.removeItem(`${LOCAL_STORAGE_KEY_PREFIX}${uid}`);
      } catch {
        // ignore
      }
    }
    setProfile(createEmptyProfile());
    setNeedsOnboarding(false);
  }, []);

  const updateStatsAndDailyLogs = useCallback(
    async (
      nextModuleStats: Record<string, ModuleStat>,
      nextDailyLogs: Record<string, DailyActivityLog>
    ) => {
      setProfile((prev) => ({
        ...prev,
        moduleStats: nextModuleStats,
        dailyLogs: nextDailyLogs,
        updatedAt: new Date().toISOString(),
      }));

      if (user && user.emailVerified) {
        const path = `users/${user.uid}`;
        try {
          await updateDoc(
            doc(db, 'users', user.uid),
            stripUndefinedDeep({
              moduleStats: nextModuleStats,
              dailyLogs: nextDailyLogs,
              updatedAt: serverTimestamp(),
            })
          );
        } catch (err) {
          if (isOfflineFirestoreError(err)) {
            setSyncError('Offline Mode — Saved locally; will sync automatically when online.');
          } else {
            handleFirestoreError(err, OperationType.UPDATE, path);
          }
        }
      }
    },
    [user]
  );

  const recordQuizAttempt = useCallback(
    async (attempt: QuizAttempt) => {
      const nextModuleStats: Record<string, ModuleStat> = { ...profile.moduleStats };

      if (attempt.moduleId) {
        const prevMod = nextModuleStats[attempt.moduleId] || { attempted: 0, correct: 0 };
        nextModuleStats[attempt.moduleId] = {
          attempted: prevMod.attempted + attempt.total,
          correct: prevMod.correct + attempt.score,
          lastPracticedAt: attempt.completedAt,
        };
      } else if (attempt.moduleBreakdown) {
        for (const [mId, stats] of Object.entries(attempt.moduleBreakdown)) {
          const prevMod = nextModuleStats[mId] || { attempted: 0, correct: 0 };
          nextModuleStats[mId] = {
            attempted: prevMod.attempted + stats.attempted,
            correct: prevMod.correct + stats.correct,
            lastPracticedAt: attempt.completedAt,
          };
        }
      } else {
        const wrongByMod: Record<string, number> = {};
        for (const w of attempt.wrongItems) {
          wrongByMod[w.moduleId] = (wrongByMod[w.moduleId] || 0) + 1;
        }
        for (const [mId, wrongCount] of Object.entries(wrongByMod)) {
          const prevMod = nextModuleStats[mId] || { attempted: 0, correct: 0 };
          nextModuleStats[mId] = {
            attempted: prevMod.attempted + wrongCount,
            correct: prevMod.correct,
            lastPracticedAt: attempt.completedAt,
          };
        }
      }

      const dKey = todayKey();
      const prevLog = profile.dailyLogs[dKey] || {
        date: dKey,
        testsCompleted: 0,
        bestScorePercent: 0,
        studyMinutes: 0,
      };
      const addedMins = Math.max(1, Math.round(attempt.durationSeconds / 60));
      const nextDailyLogs: Record<string, DailyActivityLog> = {
        ...profile.dailyLogs,
        [dKey]: {
          date: dKey,
          testsCompleted: prevLog.testsCompleted + 1,
          bestScorePercent: Math.max(prevLog.bestScorePercent, attempt.percentage),
          studyMinutes: prevLog.studyMinutes + addedMins,
        },
      };

      setProfile((prev) => ({
        ...prev,
        quizAttempts: [attempt, ...prev.quizAttempts],
        moduleStats: nextModuleStats,
        dailyLogs: nextDailyLogs,
        updatedAt: new Date().toISOString(),
      }));

      if (user && user.emailVerified) {
        const attemptId = sanitizeId(attempt.id);
        const path = `users/${user.uid}/quizAttempts/${attemptId}`;
        try {
          await setDoc(
            doc(db, 'users', user.uid, 'quizAttempts', attemptId),
            stripUndefinedDeep({
              uid: user.uid,
              mode: attempt.mode,
              title: attempt.title.slice(0, 200),
              ...(attempt.moduleId ? { moduleId: attempt.moduleId.slice(0, 64) } : {}),
              ...(attempt.subtopic ? { subtopic: attempt.subtopic.slice(0, 200) } : {}),
              score: attempt.score,
              total: attempt.total,
              percentage: attempt.percentage,
              passed: attempt.passed,
              durationSeconds: attempt.durationSeconds,
              wrongItems: attempt.wrongItems.slice(0, 150),
              completedAt: attempt.completedAt,
              createdAt: serverTimestamp(),
            })
          );
          await updateStatsAndDailyLogs(nextModuleStats, nextDailyLogs);
        } catch (err) {
          if (isOfflineFirestoreError(err)) {
            setSyncError('Offline Mode — Quiz saved locally; will sync when online.');
          } else {
            handleFirestoreError(err, OperationType.CREATE, path);
          }
        }
      }
    },
    [profile.dailyLogs, profile.moduleStats, updateStatsAndDailyLogs, user]
  );

  const recordAssignmentSubmission = useCallback(
    async (submission: AssignmentSubmission) => {
      const prevMod = profile.moduleStats[submission.moduleId] || { attempted: 0, correct: 0 };
      const nextModuleStats: Record<string, ModuleStat> = {
        ...profile.moduleStats,
        [submission.moduleId]: {
          attempted: prevMod.attempted + submission.grading.maxMarks,
          correct: prevMod.correct + submission.grading.score,
          lastPracticedAt: submission.submittedAt,
        },
      };

      const dKey = todayKey();
      const prevLog = profile.dailyLogs[dKey] || {
        date: dKey,
        testsCompleted: 0,
        bestScorePercent: 0,
        studyMinutes: 0,
      };
      const nextDailyLogs: Record<string, DailyActivityLog> = {
        ...profile.dailyLogs,
        [dKey]: {
          date: dKey,
          testsCompleted: prevLog.testsCompleted + 1,
          bestScorePercent: Math.max(prevLog.bestScorePercent, submission.grading.percentage),
          studyMinutes: prevLog.studyMinutes + 25,
        },
      };

      setProfile((prev) => ({
        ...prev,
        assignmentSubmissions: [submission, ...prev.assignmentSubmissions],
        moduleStats: nextModuleStats,
        dailyLogs: nextDailyLogs,
        updatedAt: new Date().toISOString(),
      }));

      if (user && user.emailVerified) {
        const subId = sanitizeId(submission.id);
        const path = `users/${user.uid}/assignmentSubmissions/${subId}`;
        try {
          await setDoc(
            doc(db, 'users', user.uid, 'assignmentSubmissions', subId),
            stripUndefinedDeep({
              uid: user.uid,
              assignmentId: sanitizeId(submission.assignmentId),
              assignmentTitle: submission.assignmentTitle.slice(0, 200),
              moduleId: submission.moduleId.slice(0, 64),
              typedAnswer: submission.typedAnswer.slice(0, 20000),
              uploadedFileNames: submission.uploadedFileNames.slice(0, 5),
              grading: submission.grading,
              submittedAt: submission.submittedAt,
              createdAt: serverTimestamp(),
            })
          );
          await updateStatsAndDailyLogs(nextModuleStats, nextDailyLogs);
        } catch (err) {
          if (isOfflineFirestoreError(err)) {
            setSyncError('Offline Mode — Assignment saved locally; will sync when online.');
          } else {
            handleFirestoreError(err, OperationType.CREATE, path);
          }
        }
      }
    },
    [profile.dailyLogs, profile.moduleStats, updateStatsAndDailyLogs, user]
  );

  const recordExamAttempt = useCallback(
    async (attempt: ExamAttempt) => {
      const dKey = todayKey();
      const prevLog = profile.dailyLogs[dKey] || {
        date: dKey,
        testsCompleted: 0,
        bestScorePercent: 0,
        studyMinutes: 0,
      };
      const addedMins = Math.max(5, Math.round(attempt.durationSeconds / 60));
      const nextDailyLogs: Record<string, DailyActivityLog> = {
        ...profile.dailyLogs,
        [dKey]: {
          date: dKey,
          testsCompleted: prevLog.testsCompleted + 1,
          bestScorePercent: Math.max(prevLog.bestScorePercent, attempt.combinedPercent),
          studyMinutes: prevLog.studyMinutes + addedMins,
        },
      };

      const nextModuleStats = { ...profile.moduleStats };
      if (attempt.moduleBreakdown) {
        for (const [mId, stats] of Object.entries(attempt.moduleBreakdown)) {
          const prev = nextModuleStats[mId] || { attempted: 0, correct: 0 };
          nextModuleStats[mId] = {
            attempted: prev.attempted + stats.attempted,
            correct: prev.correct + stats.correct,
            lastPracticedAt: attempt.completedAt,
          };
        }
      } else {
        for (const w of attempt.wrongObjectiveItems) {
          const prev = nextModuleStats[w.moduleId] || { attempted: 0, correct: 0 };
          nextModuleStats[w.moduleId] = {
            attempted: prev.attempted + 1,
            correct: prev.correct,
            lastPracticedAt: attempt.completedAt,
          };
        }
      }

      setProfile((prev) => ({
        ...prev,
        examAttempts: [attempt, ...prev.examAttempts],
        moduleStats: nextModuleStats,
        dailyLogs: nextDailyLogs,
        updatedAt: new Date().toISOString(),
      }));

      if (user && user.emailVerified) {
        const exId = sanitizeId(attempt.id);
        const path = `users/${user.uid}/examAttempts/${exId}`;
        try {
          await setDoc(
            doc(db, 'users', user.uid, 'examAttempts', exId),
            stripUndefinedDeep({
              uid: user.uid,
              examId: sanitizeId(attempt.examId),
              examTitle: attempt.examTitle.slice(0, 200),
              durationSeconds: attempt.durationSeconds,
              objectiveScore: attempt.objectiveScore,
              objectiveTotal: attempt.objectiveTotal,
              objectivePercent: attempt.objectivePercent,
              subjectiveScore: attempt.subjectiveScore,
              subjectiveTotal: attempt.subjectiveTotal,
              subjectivePercent: attempt.subjectivePercent,
              combinedPercent: attempt.combinedPercent,
              passed: attempt.passed,
              wrongObjectiveItems: attempt.wrongObjectiveItems.slice(0, 150),
              subjectiveResults: attempt.subjectiveResults.slice(0, 20),
              completedAt: attempt.completedAt,
              createdAt: serverTimestamp(),
            })
          );
          await updateStatsAndDailyLogs(nextModuleStats, nextDailyLogs);
        } catch (err) {
          if (isOfflineFirestoreError(err)) {
            setSyncError('Offline Mode — Exam saved locally; will sync when online.');
          } else {
            handleFirestoreError(err, OperationType.CREATE, path);
          }
        }
      }
    },
    [profile.dailyLogs, profile.moduleStats, updateStatsAndDailyLogs, user]
  );

  const rateFlashcard = useCallback(
    async (cardId: string, moduleId: string, rating: 'again' | 'hard' | 'good' | 'easy') => {
      const existing = profile.flashcardProgress[cardId];
      let ease = existing?.ease ?? 2.5;
      let reps = existing?.repetitions ?? 0;
      let interval = existing?.intervalDays ?? 0;

      if (rating === 'again') {
        reps = 0;
        interval = 0;
        ease = Math.max(1.3, ease - 0.2);
      } else if (rating === 'hard') {
        reps += 1;
        interval = Math.max(1, Math.round((interval || 1) * 1.2));
        ease = Math.max(1.3, ease - 0.15);
      } else if (rating === 'good') {
        reps += 1;
        interval = reps === 1 ? 1 : reps === 2 ? 4 : Math.round(interval * ease);
      } else {
        reps += 1;
        interval = reps === 1 ? 3 : Math.round(Math.max(4, interval) * (ease + 0.15));
        ease = Math.min(3.2, ease + 0.1);
      }

      const nextDate = new Date();
      if (interval === 0) {
        nextDate.setMinutes(nextDate.getMinutes() + 10);
      } else {
        nextDate.setDate(nextDate.getDate() + interval);
      }

      const record: FlashcardProgress = {
        cardId,
        moduleId,
        ease: Number(ease.toFixed(2)),
        intervalDays: interval,
        repetitions: reps,
        nextReviewAt: nextDate.toISOString(),
        lastRating: rating,
      };

      setProfile((prev) => ({
        ...prev,
        flashcardProgress: {
          ...prev.flashcardProgress,
          [cardId]: record,
        },
      }));

      if (user && user.emailVerified) {
        const cleanCardId = sanitizeId(cardId);
        const path = `users/${user.uid}/flashcardProgress/${cleanCardId}`;
        try {
          await setDoc(
            doc(db, 'users', user.uid, 'flashcardProgress', cleanCardId),
            stripUndefinedDeep({
              uid: user.uid,
              cardId: cleanCardId,
              moduleId: moduleId.slice(0, 64),
              ease: record.ease,
              intervalDays: record.intervalDays,
              repetitions: record.repetitions,
              nextReviewAt: record.nextReviewAt,
              lastRating: record.lastRating,
              updatedAt: serverTimestamp(),
            })
          );
        } catch (err) {
          if (isOfflineFirestoreError(err)) {
            setSyncError('Offline Mode — Flashcard rating saved locally.');
          } else {
            handleFirestoreError(err, OperationType.WRITE, path);
          }
        }
      }
    },
    [profile.flashcardProgress, user]
  );

  const toggleSkill = useCallback(
    async (skillKey: string) => {
      const exists = profile.completedSkills.includes(skillKey);
      const nextSkills = exists
        ? profile.completedSkills.filter((s) => s !== skillKey)
        : [...profile.completedSkills, skillKey].slice(0, 250);

      setProfile((prev) => ({ ...prev, completedSkills: nextSkills }));

      if (user && user.emailVerified) {
        const path = `users/${user.uid}`;
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            completedSkills: nextSkills,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          if (isOfflineFirestoreError(err)) {
            setSyncError('Offline Mode — Clinical skill saved locally.');
          } else {
            handleFirestoreError(err, OperationType.UPDATE, path);
          }
        }
      }
    },
    [profile.completedSkills, user]
  );

  const addCustomQuestions = useCallback(
    async (questions: ObjectiveQuestion[]) => {
      setProfile((prev) => ({
        ...prev,
        customQuestions: [...questions, ...prev.customQuestions],
      }));

      if (user && user.emailVerified) {
        for (const q of questions) {
          const itemId = sanitizeId(q.id);
          const path = `users/${user.uid}/customContent/${itemId}`;
          try {
            await setDoc(
              doc(db, 'users', user.uid, 'customContent', itemId),
              stripUndefinedDeep({
                uid: user.uid,
                kind: 'question',
                moduleId: q.moduleId.slice(0, 64),
                payload: q,
                createdAt: serverTimestamp(),
              })
            );
          } catch (err) {
            if (isOfflineFirestoreError(err)) {
              setSyncError('Offline Mode — Generated questions saved locally.');
            } else {
              handleFirestoreError(err, OperationType.CREATE, path);
            }
          }
        }
      }
    },
    [user]
  );

  const addCustomFlashcards = useCallback(
    async (cards: Flashcard[]) => {
      setProfile((prev) => ({
        ...prev,
        customFlashcards: [...cards, ...prev.customFlashcards],
      }));

      if (user && user.emailVerified) {
        for (const card of cards) {
          const itemId = sanitizeId(card.id);
          const path = `users/${user.uid}/customContent/${itemId}`;
          try {
            await setDoc(
              doc(db, 'users', user.uid, 'customContent', itemId),
              stripUndefinedDeep({
                uid: user.uid,
                kind: 'flashcard',
                moduleId: card.moduleId.slice(0, 64),
                payload: card,
                createdAt: serverTimestamp(),
              })
            );
          } catch (err) {
            if (isOfflineFirestoreError(err)) {
              setSyncError('Offline Mode — Flashcards saved locally.');
            } else {
              handleFirestoreError(err, OperationType.CREATE, path);
            }
          }
        }
      }
    },
    [user]
  );

  const addCustomAssignments = useCallback(
    async (assignments: SubjectiveAssignment[]) => {
      setProfile((prev) => ({
        ...prev,
        customAssignments: [...assignments, ...prev.customAssignments],
      }));

      if (user && user.emailVerified) {
        for (const assign of assignments) {
          const itemId = sanitizeId(assign.id);
          const path = `users/${user.uid}/customContent/${itemId}`;
          try {
            await setDoc(
              doc(db, 'users', user.uid, 'customContent', itemId),
              stripUndefinedDeep({
                uid: user.uid,
                kind: 'assignment',
                moduleId: assign.moduleId.slice(0, 64),
                payload: assign,
                createdAt: serverTimestamp(),
              })
            );
          } catch (err) {
            if (isOfflineFirestoreError(err)) {
              setSyncError('Offline Mode — Generated assignment saved locally.');
            } else {
              handleFirestoreError(err, OperationType.CREATE, path);
            }
          }
        }
      }
    },
    [user]
  );

  const updateProfileSettings = useCallback(
    async (updates: {
      name?: string;
      trainingLevel?: string;
      institution?: string;
      targetExamDate?: string;
      weeklyTestGoal?: number;
      weeklyStudyHoursGoal?: number;
    }) => {
      const nextName = (updates.name ?? profile.name).trim().slice(0, 100) || profile.name || 'Candidate';
      const nextLevel = (updates.trainingLevel ?? profile.trainingLevel).trim().slice(0, 80);
      const nextInst = (updates.institution ?? profile.institution).trim().slice(0, 120);
      const nextDate = updates.targetExamDate ?? profile.targetExamDate;
      const nextTestGoal = Math.min(Math.max(Number(updates.weeklyTestGoal ?? profile.weeklyTestGoal) || 15, 1), 100);
      const nextHoursGoal = Math.min(Math.max(Number(updates.weeklyStudyHoursGoal ?? profile.weeklyStudyHoursGoal) || 7, 1), 168);

      setProfile((prev) => ({
        ...prev,
        name: nextName,
        trainingLevel: nextLevel,
        institution: nextInst,
        targetExamDate: nextDate,
        weeklyTestGoal: nextTestGoal,
        weeklyStudyHoursGoal: nextHoursGoal,
      }));

      if (user && user.emailVerified) {
        const path = `users/${user.uid}`;
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            displayName: nextName,
            trainingLevel: nextLevel,
            institution: nextInst,
            onboardingCompleted: true,
            targetExamDate: nextDate,
            weeklyTestGoal: nextTestGoal,
            weeklyStudyHoursGoal: nextHoursGoal,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          if (isOfflineFirestoreError(err)) {
            setSyncError('Offline Mode — Preferences saved locally.');
          } else {
            handleFirestoreError(err, OperationType.UPDATE, path);
          }
        }
      }
    },
    [
      profile.institution,
      profile.name,
      profile.targetExamDate,
      profile.trainingLevel,
      profile.weeklyStudyHoursGoal,
      profile.weeklyTestGoal,
      user,
    ]
  );

  const refreshAiRecommendations = useCallback(async () => {
    setIsRefreshingRecs(true);
    try {
      let recs: StudyRecommendation[] = [];

      if (isAppOfflineMode) {
        recs = generateRecommendationsOffline(profile);
      } else {
        const moduleLines = CURRICULUM_MODULES.map((m) => {
          const st = profile.moduleStats[m.id];
          if (!st || st.attempted === 0) return `- ${m.id} (${m.code} ${m.title}): Not yet tested`;
          const pct = Math.round((st.correct / st.attempted) * 100);
          return `- ${m.id} (${m.code} ${m.title}): ${pct}% accuracy (${st.correct}/${st.attempted})`;
        }).join('\n');

        const summary = `Total Quizzes: ${profile.quizAttempts.length}
Total Assignments Graded: ${profile.assignmentSubmissions.length}
Total Board Exams: ${profile.examAttempts.length}
Module Breakdown:
${moduleLines}`;

        try {
          const res = await fetch('/api/study-recommendations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ summary }),
          });
          if (!res.ok) {
            const errBody = await res.json().catch(() => ({}));
            throw new Error(errBody.error || 'Could not generate study recommendations.');
          }
          const data = await res.json();
          recs = Array.isArray(data.recommendations)
            ? data.recommendations.slice(0, 8)
            : [];
        } catch (err) {
          if (isAppEnvironment) {
            recs = generateRecommendationsOffline(profile);
          } else {
            throw err;
          }
        }
      }

      const updatedTimestamp = new Date().toISOString();

      setProfile((prev) => ({
        ...prev,
        aiRecommendations: recs,
        aiRecommendationsUpdatedAt: updatedTimestamp,
      }));

      if (user && user.emailVerified) {
        await updateDoc(
          doc(db, 'users', user.uid),
          stripUndefinedDeep({
            aiRecommendations: recs,
            aiRecommendationsUpdatedAt: updatedTimestamp,
            updatedAt: serverTimestamp(),
          })
        ).catch(() => {});
      }
    } finally {
      setIsRefreshingRecs(false);
    }
  }, [
    isAppEnvironment,
    isAppOfflineMode,
    profile,
    user,
  ]);

  const recommendations = useMemo(() => {
    if (profile.aiRecommendations && profile.aiRecommendations.length > 0) {
      return profile.aiRecommendations.map((r) => ({
        ...r,
        moduleId: getModuleById(r.moduleId).id,
      }));
    }
    return computeLocalRecommendations(profile);
  }, [profile]);

  const value: StudyContextValue = {
    profile,
    user,
    authReady,
    profileReady,
    needsOnboarding,
    isSyncing,
    syncError,
    recommendations,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
    resendVerificationEmail,
    refreshVerificationStatus,
    completeOnboarding,
    signOutUser,
    recordQuizAttempt,
    recordAssignmentSubmission,
    recordExamAttempt,
    rateFlashcard,
    toggleSkill,
    addCustomQuestions,
    addCustomFlashcards,
    addCustomAssignments,
    updateProfileSettings,
    refreshAiRecommendations,
    isRefreshingRecs,
    isAppEnvironment,
    isOnline,
    offlineModeEnabled,
    setOfflineModeEnabled,
    isAppOfflineMode,
  };

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
};

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used within StudyProvider');
  return ctx;
}
