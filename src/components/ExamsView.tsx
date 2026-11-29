import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  FileText,
  Flag,
  Loader2,
  RotateCcw,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { BOARD_EXAMS } from '../data/exams';
import { getModuleById } from '../data/curriculum';
import { useStudy } from '../context/StudyContext';
import {
  AssignmentGradingResult,
  ExamAttempt,
  ExamPaper,
  ExamSubjectiveResult,
  QuizAnswerRecord,
} from '../types';
import {
  ApiValidationError,
  gradeSubjectiveOffline,
  parseApiJsonResponse,
} from '../lib/offlineEngine';
import { formatReadableError } from '../lib/firebase';

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const ACCEPTED_MIME_EXT = '.jpg,.jpeg,.png,.webp,.pdf,.doc,.docx,.txt,.md';

export const ExamsView: React.FC = () => {
  const { profile, recordExamAttempt, isAppOfflineMode } = useStudy();
  const [activeExam, setActiveExam] = useState<ExamPaper | null>(null);
  const [stage, setStage] = useState<'objective' | 'subjective' | 'results'>('objective');

  // Paper 1 state
  const [objIndex, setObjIndex] = useState(0);
  const [objAnswers, setObjAnswers] = useState<Record<string, number>>({});
  const [objFlagged, setObjFlagged] = useState<Record<string, boolean>>({});

  // Paper 2 state
  const [subjAnswers, setSubjAnswers] = useState<Record<string, string>>({});
  const [subjFiles, setSubjFiles] = useState<Record<string, File[]>>({});

  // Timer & Submission
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [completedAttempt, setCompletedAttempt] = useState<ExamAttempt | null>(null);

  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const autoSubmittedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!activeExam || stage === 'results') return;
    const id = window.setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeExam, stage]);

  const startExam = (exam: ExamPaper) => {
    autoSubmittedRef.current = false;
    setActiveExam(exam);
    setStage('objective');
    setObjIndex(0);
    setObjAnswers({});
    setObjFlagged({});
    setSubjAnswers({});
    setSubjFiles({});
    setSecondsLeft(exam.durationMinutes * 60);
    setElapsedSeconds(0);
    setSubmitError(null);
    setCompletedAttempt(null);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleAddFiles = (qId: string, incoming: FileList | null) => {
    if (!incoming) return;
    setSubmitError(null);
    setSubjFiles((prev) => {
      const existing = prev[qId] || [];
      const next = [...existing];
      for (const f of Array.from(incoming)) {
        if (next.length >= 5) break;
        if (f.size > 10 * 1024 * 1024) {
          setSubmitError(`"${f.name}" exceeds 10 MB max size.`);
          continue;
        }
        if (!next.some((x) => x.name === f.name && x.size === f.size)) {
          next.push(f);
        }
      }
      return { ...prev, [qId]: next };
    });
  };

  const removeSubjFile = (qId: string, idx: number) => {
    setSubjFiles((prev) => ({
      ...prev,
      [qId]: (prev[qId] || []).filter((_, i) => i !== idx),
    }));
  };

  const handleGradeFullExam = async () => {
    if (!activeExam) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      // 1. Auto-mark Objective Paper 1
      let objectiveScore = 0;
      const wrongObjectiveItems: QuizAnswerRecord[] = [];
      const moduleBreakdown: Record<string, { attempted: number; correct: number }> = {};

      for (const q of activeExam.objectiveQuestions) {
        const sel = objAnswers[q.id] ?? null;
        const modEntry = moduleBreakdown[q.moduleId] || { attempted: 0, correct: 0 };
        modEntry.attempted += 1;

        if (sel === q.correctIndex) {
          objectiveScore += 1;
          modEntry.correct += 1;
        } else {
          wrongObjectiveItems.push({
            questionId: q.id,
            moduleId: q.moduleId,
            selectedIndex: sel,
            correctIndex: q.correctIndex,
            isCorrect: false,
            stem: q.stem,
            options: q.options,
            whyWrong:
              sel === null
                ? 'Unanswered before submission.'
                : q.wrongExplanations[sel] ||
                  `Option ${LETTERS[sel]} (${q.options[sel]}) is not the single best answer.`,
            correctExplanation: q.correctExplanation,
          });
        }
        moduleBreakdown[q.moduleId] = modEntry;
      }
      const objectiveTotal = activeExam.objectiveQuestions.length || 1;
      const objectivePercent = Math.round((objectiveScore / objectiveTotal) * 100);

      // 2. Auto-mark Subjective Paper 2 MEQs
      const subjectiveResults: ExamSubjectiveResult[] = [];
      let subjectiveScore = 0;
      let subjectiveTotal = 0;

      for (const sq of activeExam.subjectiveQuestions) {
        subjectiveTotal += sq.maxMarks;
        const typed = (subjAnswers[sq.id] || '').trim();
        const attached = subjFiles[sq.id] || [];

        if (!typed && attached.length === 0) {
          subjectiveResults.push({
            questionId: sq.id,
            title: sq.title,
            typedAnswer: '',
            uploadedFileNames: [],
            grading: {
              score: 0,
              maxMarks: sq.maxMarks,
              percentage: 0,
              passed: false,
              overallFeedback: 'No written answer or attachment was submitted for this MEQ.',
              criteriaBreakdown: sq.rubric.map((r) => ({
                criterion: r.criterion,
                marksAwarded: 0,
                maxMarks: r.maxMarks,
                comment: 'Not attempted.',
              })),
              strengths: [],
              missedPoints: ['Question left blank.'],
              modelAnswerSummary: sq.modelAnswer,
            },
          });
          continue;
        }

        let grading: AssignmentGradingResult;
        let uploadedFileNames: string[] = attached.map((f) => f.name);

        if (isAppOfflineMode) {
          const offlineRes = await gradeSubjectiveOffline({
            typedAnswer: typed,
            questionTitle: sq.title,
            clinicalScenario: sq.scenario,
            questionPrompt: sq.prompt,
            modelAnswer: sq.modelAnswer,
            maxMarks: sq.maxMarks,
            rubric: sq.rubric,
            files: attached,
          });
          uploadedFileNames = offlineRes.uploadedFileNames;
          grading = offlineRes;
        } else {
          const fd = new FormData();
          fd.append('typedAnswer', typed);
          fd.append('questionTitle', sq.title);
          fd.append('clinicalScenario', sq.scenario);
          fd.append('questionPrompt', sq.prompt);
          fd.append('modelAnswer', sq.modelAnswer);
          fd.append('maxMarks', String(sq.maxMarks));
          fd.append('rubric', JSON.stringify(sq.rubric));
          for (const f of attached) fd.append('files', f);

          try {
            const res = await fetch('/api/grade-subjective', {
              method: 'POST',
              body: fd,
            });
            const data = await parseApiJsonResponse(res, `Failed marking ${sq.title}`);

            uploadedFileNames = Array.isArray(data.uploadedFileNames)
              ? (data.uploadedFileNames as string[])
              : attached.map((f) => f.name);
            grading = {
              score: Number(data.score) || 0,
              maxMarks: Number(data.maxMarks) || sq.maxMarks,
              percentage: Number(data.percentage) || 0,
              passed: Boolean(data.passed),
              overallFeedback: typeof data.overallFeedback === 'string' ? data.overallFeedback : '',
              criteriaBreakdown: Array.isArray(data.criteriaBreakdown) ? data.criteriaBreakdown : [],
              strengths: Array.isArray(data.strengths) ? data.strengths : [],
              missedPoints: Array.isArray(data.missedPoints) ? data.missedPoints : [],
              modelAnswerSummary:
                typeof data.modelAnswerSummary === 'string' && data.modelAnswerSummary
                  ? data.modelAnswerSummary
                  : sq.modelAnswer,
              ...(data.extractedAttachmentSummary
                ? { extractedAttachmentSummary: String(data.extractedAttachmentSummary) }
                : {}),
            };
          } catch (err) {
            if (err instanceof ApiValidationError) {
              throw err;
            }
            const offlineRes = await gradeSubjectiveOffline({
              typedAnswer: typed,
              questionTitle: sq.title,
              clinicalScenario: sq.scenario,
              questionPrompt: sq.prompt,
              modelAnswer: sq.modelAnswer,
              maxMarks: sq.maxMarks,
              rubric: sq.rubric,
              files: attached,
            });
            uploadedFileNames = offlineRes.uploadedFileNames;
            grading = offlineRes;
          }
        }

        subjectiveScore += grading.score;
        subjectiveResults.push({
          questionId: sq.id,
          title: sq.title,
          typedAnswer: typed,
          uploadedFileNames,
          grading,
        });
      }

      const subjectivePercent =
        subjectiveTotal > 0 ? Math.round((subjectiveScore / subjectiveTotal) * 100) : 0;
      // Official GCPS Section 18 weighting: Paper 1 Objective = 75%, Paper 2 Subjective = 25%
      const combinedPercent = Math.round(objectivePercent * 0.75 + subjectivePercent * 0.25);

      const attempt: ExamAttempt = {
        id: `exam-${Date.now()}`,
        examId: activeExam.id,
        examTitle: activeExam.title,
        completedAt: new Date().toISOString(),
        durationSeconds: elapsedSeconds,
        objectiveScore,
        objectiveTotal,
        objectivePercent,
        subjectiveScore,
        subjectiveTotal,
        subjectivePercent,
        combinedPercent,
        passed: combinedPercent >= activeExam.passMarkPercent,
        wrongObjectiveItems,
        subjectiveResults,
        moduleBreakdown,
      };

      await recordExamAttempt(attempt);
      setCompletedAttempt(attempt);
      setStage('results');
    } catch (err) {
      setSubmitError(formatReadableError(err, 'Unable to complete exam marking.'));
    } finally {
      setSubmitting(false);
    }
  };

  // Auto-submit exam once when countdown reaches 0
  useEffect(() => {
    if (
      activeExam &&
      stage !== 'results' &&
      secondsLeft === 0 &&
      !submitting &&
      !autoSubmittedRef.current
    ) {
      autoSubmittedRef.current = true;
      void handleGradeFullExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeExam, stage, secondsLeft, submitting]);

  const recentExamMap = useMemo(() => {
    const map: Record<string, ExamAttempt> = {};
    for (const ex of profile.examAttempts) {
      if (!map[ex.examId]) map[ex.examId] = ex;
    }
    return map;
  }, [profile.examAttempts]);

  // Combined Official Results Screen (live or reviewing a saved attempt)
  if (stage === 'results' && completedAttempt) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div>
              <button
                onClick={() => {
                  setActiveExam(null);
                  setCompletedAttempt(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-emerald-500 mb-2"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Board Exams
              </button>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-500">
                Official Combined Board Result (75% Paper I · 25% Paper II)
              </div>
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {completedAttempt.examTitle}
              </h1>
            </div>

            <div className="text-left sm:text-right shrink-0 tabular-nums">
              <div className="text-4xl font-extrabold text-slate-900 dark:text-white">
                {completedAttempt.combinedPercent}%
              </div>
              <div
                className={`text-xs font-bold mt-1 ${
                  completedAttempt.passed ? 'text-emerald-500' : 'text-rose-500'
                }`}
              >
                {completedAttempt.passed ? 'BOARD PASS (≥50%)' : 'BELOW PASS MARK (<50%)'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Paper I (Objective MCQs · 75%)
              </div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                {completedAttempt.objectivePercent}%
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {completedAttempt.objectiveScore} / {completedAttempt.objectiveTotal} correct
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Paper II (Subjective MEQs · 25%)
              </div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                {completedAttempt.subjectivePercent}%
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {completedAttempt.subjectiveScore} / {completedAttempt.subjectiveTotal} marks
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Exam Duration
              </div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                {formatTimer(completedAttempt.durationSeconds)}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {new Date(completedAttempt.completedAt).toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>

        {/* Wrong Objective Questions Review */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 sm:p-7 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Paper I — Wrong-Answer Review ({completedAttempt.wrongObjectiveItems.length} missed)
          </h2>

          {completedAttempt.wrongObjectiveItems.length === 0 ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-sm text-emerald-700 dark:text-emerald-300 flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>100% on Objective Paper I — zero missed questions!</span>
            </div>
          ) : (
            <div className="space-y-4">
              {completedAttempt.wrongObjectiveItems.map((w, idx) => {
                const mod = getModuleById(w.moduleId);
                return (
                  <div
                    key={`${w.questionId}-${idx}`}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-bold">
                        {mod.code} {mod.shortTitle}
                      </span>
                      <span className="text-rose-500 font-bold inline-flex items-center gap-1">
                        <XCircle className="h-3.5 w-3.5" /> Incorrect
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                      {w.stem}
                    </p>
                    <div className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-800 dark:text-rose-200">
                      <strong>
                        Your Answer ({w.selectedIndex !== null ? LETTERS[w.selectedIndex] : 'None'}):{' '}
                      </strong>
                      {w.whyWrong}
                    </div>
                    <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-900 dark:text-emerald-200">
                      <strong>
                        Correct Answer ({LETTERS[w.correctIndex]} — {w.options[w.correctIndex]}):{' '}
                      </strong>
                      {w.correctExplanation}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Paper II Subjective Grading */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 sm:p-7 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Paper II — Subjective MEQ Examiner Feedback
          </h2>

          <div className="space-y-4">
            {completedAttempt.subjectiveResults.map((sr, idx) => (
              <div
                key={`${sr.questionId}-${idx}`}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{sr.title}</h3>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {sr.grading.score} / {sr.grading.maxMarks} Marks ({sr.grading.percentage}%)
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {sr.grading.overallFeedback}
                </p>
                <div className="rounded-lg border border-blue-500/25 bg-blue-500/8 p-3 text-xs text-slate-700 dark:text-blue-100">
                  <strong>Model Answer: </strong>
                  {sr.grading.modelAnswerSummary}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Active Exam Workspace
  if (activeExam) {
    const currentQ = activeExam.objectiveQuestions[objIndex];

    return (
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Exam Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-5">
          <div>
            <button
              onClick={() => setActiveExam(null)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-emerald-500 mb-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Cancel Exam
            </button>
            <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {activeExam.title}
            </h1>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {stage === 'objective'
                ? `Paper I: Objective MCQs (${Object.keys(objAnswers).length}/${activeExam.objectiveQuestions.length} answered)`
                : `Paper II: Subjective MEQs (${activeExam.subjectiveQuestions.length} clinical problems)`}
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="flex items-center gap-1.5 text-sm font-bold text-amber-500 tabular-nums">
              <Clock className="h-4 w-4" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>

            <div className="flex rounded-xl bg-slate-100 dark:bg-[#111724] p-1 border border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setStage('objective')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  stage === 'objective'
                    ? 'bg-emerald-500 text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Paper I (Obj)
              </button>
              <button
                onClick={() => setStage('subjective')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  stage === 'subjective'
                    ? 'bg-emerald-500 text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Paper II (Subj)
              </button>
            </div>
          </div>
        </div>

        {/* STAGE 1: Objective Paper I */}
        {stage === 'objective' && currentQ && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Paper I · Question {objIndex + 1} of {activeExam.objectiveQuestions.length} ·{' '}
                {getModuleById(currentQ.moduleId).shortTitle}
              </div>
              <button
                onClick={() =>
                  setObjFlagged((p) => ({ ...p, [currentQ.id]: !p[currentQ.id] }))
                }
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-semibold ${
                  objFlagged[currentQ.id]
                    ? 'border-amber-500 bg-amber-500/15 text-amber-500'
                    : 'border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{objFlagged[currentQ.id] ? 'Flagged' : 'Flag'}</span>
              </button>
            </div>

            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
              {currentQ.stem}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {currentQ.options.map((opt, idx) => {
                const isSelected = objAnswers[currentQ.id] === idx;
                return (
                  <button
                    key={idx}
                    onClick={() =>
                      setObjAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))
                    }
                    className={`text-left rounded-xl border px-4 py-3.5 text-sm transition-all flex items-start gap-2.5 ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-500/12 text-emerald-950 dark:text-emerald-100 font-semibold'
                        : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#141B29] text-slate-800 dark:text-slate-200 hover:border-emerald-500/50'
                    }`}
                  >
                    <span className="font-bold shrink-0">{LETTERS[idx]}.</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setObjIndex((i) => Math.max(0, i - 1))}
                  disabled={objIndex === 0}
                  className="rounded-xl bg-slate-200 dark:bg-slate-700 px-4 py-2 text-xs font-bold text-slate-800 dark:text-white disabled:opacity-40"
                >
                  Previous
                </button>
                {objIndex < activeExam.objectiveQuestions.length - 1 && (
                  <button
                    onClick={() =>
                      setObjIndex((i) =>
                        Math.min(activeExam.objectiveQuestions.length - 1, i + 1)
                      )
                    }
                    className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-600"
                  >
                    Next Question
                  </button>
                )}
              </div>

              <button
                onClick={() => setStage('subjective')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                <span>Proceed to Paper II (Subjective MEQs)</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Navigator */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
              {activeExam.objectiveQuestions.map((q, idx) => {
                const isCurr = idx === objIndex;
                const answered = objAnswers[q.id] !== undefined;
                return (
                  <button
                    key={q.id}
                    onClick={() => setObjIndex(idx)}
                    className={`relative h-8 min-w-[32px] px-2 rounded-md text-xs font-bold tabular-nums ${
                      isCurr
                        ? 'bg-blue-600 text-white'
                        : answered
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {idx + 1}
                    {objFlagged[q.id] && (
                      <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-amber-400 border border-slate-900" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STAGE 2: Subjective Paper II */}
        {stage === 'subjective' && (
          <div className="space-y-5">
            {activeExam.subjectiveQuestions.map((sq, idx) => {
              const attached = subjFiles[sq.id] || [];
              return (
                <div
                  key={sq.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      Paper II · Problem {idx + 1} · {getModuleById(sq.moduleId).shortTitle}
                    </div>
                    <span className="rounded-lg bg-emerald-500/12 px-2.5 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {sq.maxMarks} Marks
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {sq.title}
                  </h3>

                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] p-4 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {sq.scenario}
                  </div>

                  <div className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                    {sq.prompt}
                  </div>

                  <textarea
                    rows={5}
                    value={subjAnswers[sq.id] || ''}
                    onChange={(e) =>
                      setSubjAnswers((p) => ({ ...p, [sq.id]: e.target.value }))
                    }
                    placeholder="Type your clinical answer or upload handwritten/PDF/Word files below..."
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B101B] px-4 py-3 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      ref={(el) => {
                        fileInputRefs.current[sq.id] = el;
                      }}
                      type="file"
                      multiple
                      accept={ACCEPTED_MIME_EXT}
                      onChange={(e) => handleAddFiles(sq.id, e.target.files)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRefs.current[sq.id]?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#111724] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500"
                    >
                      <Upload className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Upload JPG / PNG / PDF / Word</span>
                    </button>

                    {attached.map((f, fIdx) => (
                      <span
                        key={`${f.name}-${fIdx}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-200"
                      >
                        <FileText className="h-3.5 w-3.5 text-emerald-500" />
                        <span className="max-w-[160px] truncate">{f.name}</span>
                        <button
                          type="button"
                          onClick={() => removeSubjFile(sq.id, fIdx)}
                          className="text-slate-400 hover:text-rose-500"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}

            {submitError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-500 flex items-start gap-2 overflow-hidden">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">{submitError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-5">
              <button
                type="button"
                onClick={() => setStage('objective')}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                ← Review Paper I (Objective)
              </button>

              <button
                type="button"
                onClick={() => void handleGradeFullExam()}
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-600 transition-colors shadow-sm disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Marking Paper I & Paper II...</span>
                  </>
                ) : (
                  <>
                    <Award className="h-4 w-4" />
                    <span>Submit Full Board Exam for Marking</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Exam Lobby
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-emerald-500">
          Combined Objective (75%) + Subjective (25%) · Official Certification Format
        </div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
          The Exams — Past Family Medicine Board Simulations
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Modeled after Faculty of Family Medicine Membership & board certification exams. Every missed objective question includes a full wrong-answer summary.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {BOARD_EXAMS.map((exam) => {
          const lastAttempt = recentExamMap[exam.id];
          const subjTotal = exam.subjectiveQuestions.reduce((a, b) => a + b.maxMarks, 0);

          return (
            <div
              key={exam.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 flex flex-col justify-between space-y-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="text-emerald-600 dark:text-emerald-400">{exam.yearLabel}</span>
                  <span className="text-slate-400">{exam.boardBody}</span>
                </div>

                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-2">
                  {exam.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  {exam.description}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl bg-slate-50 dark:bg-[#111724] border border-slate-200/70 dark:border-slate-800 p-2.5">
                    <div className="text-[10px] uppercase text-slate-400 font-semibold">Paper I Obj</div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {exam.objectiveQuestions.length} MCQs
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-[#111724] border border-slate-200/70 dark:border-slate-800 p-2.5">
                    <div className="text-[10px] uppercase text-slate-400 font-semibold">Paper II Subj</div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {exam.subjectiveQuestions.length} MEQs ({subjTotal}m)
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-[#111724] border border-slate-200/70 dark:border-slate-800 p-2.5">
                    <div className="text-[10px] uppercase text-slate-400 font-semibold">Duration</div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {exam.durationMinutes} min
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                {lastAttempt ? (
                  <button
                    onClick={() => {
                      setCompletedAttempt(lastAttempt);
                      setStage('results');
                    }}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline tabular-nums"
                  >
                    Last attempt: {lastAttempt.combinedPercent}% ({lastAttempt.passed ? 'Passed' : 'Review'}) →
                  </button>
                ) : (
                  <span className="text-xs text-slate-400">Pass mark: {exam.passMarkPercent}% combined</span>
                )}

                <button
                  onClick={() => startExam(exam)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-600 transition-colors"
                >
                  {lastAttempt ? <RotateCcw className="h-3.5 w-3.5" /> : <Award className="h-3.5 w-3.5" />}
                  <span>{lastAttempt ? 'Retake Board Exam' : 'Start Board Exam'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
