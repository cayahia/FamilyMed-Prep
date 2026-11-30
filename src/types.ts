export type AppRoute =
  | 'dashboard'
  | 'practice'
  | 'topic'
  | 'assignments'
  | 'exams'
  | 'flashcards'
  | 'brain-teasers'
  | 'progress'
  | 'curriculum';

export interface CurriculumModule {
  id: string;
  code: string; // e.g. '5.1', '5.3'
  title: string;
  shortTitle: string;
  category:
    | 'Foundations'
    | 'Core Medicine'
    | 'Surgical & Acute'
    | 'Population & Life-Stage'
    | 'Specialties & Diagnostics';
  description: string;
  subtopics: string[];
  clinicalSkills: string[];
  rotationWeeks: number;
}

export interface RotationEntry {
  year: 1 | 2 | 3;
  order: number;
  department: string;
  weeks: number;
}

export interface ObjectiveQuestion {
  id: string;
  moduleId: string;
  subtopic: string;
  difficulty: 'Core' | 'Intermediate' | 'Board-Hard';
  sourceTag: string; // e.g., 'GCPS Membership Past Paper', 'ABFM / WACP Style'
  stem: string;
  options: [string, string, string, string];
  correctIndex: number;
  /** Option-specific explanation for why each wrong choice is incorrect */
  wrongExplanations: Record<number, string>;
  /** Full summary explaining why the correct answer is right */
  correctExplanation: string;
  clinicalPearl: string;
}

export interface RubricCriterion {
  questionNumber?: number;
  criterion: string;
  maxMarks: number;
  guidance: string;
  keyPoints?: string[];
  avoidErrors?: string[];
}

export interface SubjectiveAssignment {
  id: string;
  moduleId: string;
  title: string;
  type: 'Modified Essay (MEQ)' | 'Longitudinal Case Study' | 'Family Genogram' | 'Referral & Care Plan' | 'Logbook Reflection';
  estimatedMinutes: number;
  maxMarks: number;
  clinicalScenario: string;
  prompt: string;
  rubric: RubricCriterion[];
  modelAnswer: string;
  curriculumRef: string;
}

export interface SubjectiveExamQuestion {
  id: string;
  moduleId: string;
  title: string;
  maxMarks: number;
  scenario: string;
  prompt: string;
  rubric: RubricCriterion[];
  modelAnswer: string;
}

export interface ExamPaper {
  id: string;
  title: string;
  yearLabel: string;
  boardBody: string;
  description: string;
  durationMinutes: number;
  passMarkPercent: number;
  objectiveQuestions: ObjectiveQuestion[];
  subjectiveQuestions: SubjectiveExamQuestion[];
}

export interface Flashcard {
  id: string;
  moduleId: string;
  subtopic: string;
  front: string;
  back: string;
  clinicalPearl: string;
  curriculumRef: string;
}

export interface BrainTeaser {
  id: string;
  moduleId: string;
  title: string;
  category: '60-Sec Diagnosis' | 'Spot the Contraindication' | 'ECG & Lab Riddle' | 'Next Best Step';
  puzzle: string;
  options: [string, string, string, string];
  correctIndex: number;
  wrongExplanations: Record<number, string>;
  explanation: string;
  timeLimitSec: number;
}

export interface QuizAnswerRecord {
  questionId: string;
  moduleId: string;
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  stem: string;
  options: [string, string, string, string];
  whyWrong?: string;
  correctExplanation: string;
}

export interface QuizAttempt {
  id: string;
  mode: 'practice' | 'topic' | 'brain-teaser';
  title: string;
  moduleId?: string;
  subtopic?: string;
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  durationSeconds: number;
  completedAt: string;
  wrongItems: QuizAnswerRecord[];
  /** Transient per-module breakdown used locally for accurate moduleStats updates */
  moduleBreakdown?: Record<string, { attempted: number; correct: number }>;
}

export interface GradedCriterionResult {
  criterion: string;
  marksAwarded: number;
  maxMarks: number;
  comment: string;
}

export interface AssignmentGradingResult {
  score: number;
  maxMarks: number;
  percentage: number;
  passed: boolean;
  overallFeedback: string;
  criteriaBreakdown: GradedCriterionResult[];
  strengths: string[];
  missedPoints: string[];
  falseClaims?: string[];
  skippedQuestions?: string[];
  modelAnswerSummary: string;
  extractedAttachmentSummary?: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  moduleId: string;
  typedAnswer: string;
  uploadedFileNames: string[];
  submittedAt: string;
  grading: AssignmentGradingResult;
}

export interface ExamSubjectiveResult {
  questionId: string;
  title: string;
  typedAnswer: string;
  uploadedFileNames: string[];
  grading: AssignmentGradingResult;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  examTitle: string;
  completedAt: string;
  durationSeconds: number;
  objectiveScore: number;
  objectiveTotal: number;
  objectivePercent: number;
  subjectiveScore: number;
  subjectiveTotal: number;
  subjectivePercent: number;
  combinedPercent: number;
  passed: boolean;
  wrongObjectiveItems: QuizAnswerRecord[];
  subjectiveResults: ExamSubjectiveResult[];
  /** Transient per-module breakdown used locally for accurate moduleStats updates */
  moduleBreakdown?: Record<string, { attempted: number; correct: number }>;
}

export interface FlashcardProgress {
  cardId: string;
  moduleId: string;
  ease: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string;
  lastRating: 'again' | 'hard' | 'good' | 'easy';
}

export interface ModuleStat {
  attempted: number;
  correct: number;
  lastPracticedAt?: string;
}

export interface StudyRecommendation {
  id: string;
  priority: 'high' | 'medium' | 'maintain';
  moduleId: string;
  title: string;
  reason: string;
  recommendedAction: 'topic-quiz' | 'flashcards' | 'assignment' | 'exam';
  actionLabel: string;
}

export interface DailyActivityLog {
  /** YYYY-MM-DD */
  date: string;
  testsCompleted: number;
  bestScorePercent: number;
  studyMinutes: number;
}

export interface UserStudyProfile {
  syncId: string;
  name: string;
  email: string;
  trainingLevel: string;
  institution: string;
  onboardingCompleted: boolean;
  targetExamDate: string;
  weeklyTestGoal: number;
  weeklyStudyHoursGoal: number;
  updatedAt: string;
  quizAttempts: QuizAttempt[];
  assignmentSubmissions: AssignmentSubmission[];
  examAttempts: ExamAttempt[];
  flashcardProgress: Record<string, FlashcardProgress>;
  moduleStats: Record<string, ModuleStat>;
  completedSkills: string[];
  dailyLogs: Record<string, DailyActivityLog>;
  customQuestions: ObjectiveQuestion[];
  customFlashcards: Flashcard[];
  customAssignments: SubjectiveAssignment[];
  aiRecommendations: StudyRecommendation[];
  aiRecommendationsUpdatedAt?: string;
}
