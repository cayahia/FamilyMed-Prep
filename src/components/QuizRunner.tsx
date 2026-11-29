import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flag,
  Lightbulb,
  Loader2,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { ObjectiveQuestion, QuizAnswerRecord, QuizAttempt } from '../types';
import { getModuleById } from '../data/curriculum';
import { formatReadableError } from '../lib/firebase';

interface QuizRunnerProps {
  title: string;
  breadcrumbs: string[];
  mode: 'practice' | 'topic';
  moduleId?: string;
  subtopic?: string;
  questions: ObjectiveQuestion[];
  durationMinutes?: number; // 0 = untimed, max 120 (2 hours)
  instantFeedback?: boolean;
  onChangeQuestion?: (
    currentQuestion: ObjectiveQuestion,
    currentIndex: number,
    activeQuestionIds: string[]
  ) => Promise<ObjectiveQuestion | null>;
  onComplete: (attempt: QuizAttempt) => Promise<void> | void;
  onExit: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export const QuizRunner: React.FC<QuizRunnerProps> = ({
  title,
  breadcrumbs,
  mode,
  moduleId,
  subtopic,
  questions: initialQuestions,
  durationMinutes = 30,
  instantFeedback = true,
  onChangeQuestion,
  onComplete,
  onExit,
}) => {
  const cappedMinutes = durationMinutes > 0 ? Math.min(durationMinutes, 120) : 0;
  const [questions, setQuestions] = useState<ObjectiveQuestion[]>(initialQuestions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [reviewWrongOnly, setReviewWrongOnly] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(cappedMinutes > 0 ? cappedMinutes * 60 : 0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [swapping, setSwapping] = useState(false);
  const [swapError, setSwapError] = useState<string | null>(null);

  useEffect(() => {
    setQuestions(initialQuestions);
    setCurrentIndex(0);
    setAnswers({});
    setFlagged({});
    setSubmitted(false);
    setSecondsLeft(cappedMinutes > 0 ? cappedMinutes * 60 : 0);
    setElapsedSeconds(0);
  }, [initialQuestions, cappedMinutes]);

  useEffect(() => {
    if (submitted) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      if (cappedMinutes > 0) {
        setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [cappedMinutes, submitted]);

  // Auto-submit when timer hits 0
  useEffect(() => {
    if (cappedMinutes > 0 && secondsLeft === 0 && !submitted) {
      void handleSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, cappedMinutes, submitted]);

  const currentQ = questions[currentIndex];

  const handleSelectOption = (optionIdx: number) => {
    if (submitted || !currentQ) return;
    if (instantFeedback && answers[currentQ.id] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [currentQ.id]: optionIdx }));
  };

  const toggleFlag = () => {
    if (!currentQ) return;
    setFlagged((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }));
  };

  const handleSwapCurrentQuestion = async () => {
    if (!currentQ || !onChangeQuestion || swapping || submitted) return;
    setSwapping(true);
    setSwapError(null);
    try {
      const replacement = await onChangeQuestion(
        currentQ,
        currentIndex,
        questions.map((q) => q.id)
      );
      if (!replacement) {
        setSwapError('No additional replacement question could be loaded.');
        return;
      }
      setQuestions((prev) =>
        prev.map((q, idx) => (idx === currentIndex ? replacement : q))
      );
      // Clear any previous selection on the replaced question ID
      setAnswers((prev) => {
        const next = { ...prev };
        delete next[currentQ.id];
        delete next[replacement.id];
        return next;
      });
    } catch (err) {
      setSwapError(formatReadableError(err, 'Could not change question.'));
    } finally {
      setSwapping(false);
    }
  };

  const results = useMemo(() => {
    let correctCount = 0;
    const wrongItems: QuizAnswerRecord[] = [];
    const moduleBreakdown: Record<string, { attempted: number; correct: number }> = {};

    for (const q of questions) {
      const sel = answers[q.id] ?? null;
      const isCorrect = sel === q.correctIndex;
      const modEntry = moduleBreakdown[q.moduleId] || { attempted: 0, correct: 0 };
      modEntry.attempted += 1;
      if (isCorrect) {
        correctCount += 1;
        modEntry.correct += 1;
      } else {
        const whyWrong =
          sel === null
            ? 'No answer was selected before submitting.'
            : q.wrongExplanations[sel] ||
              `Option ${LETTERS[sel]} (${q.options[sel]}) is not the best answer for this presentation.`;
        wrongItems.push({
          questionId: q.id,
          moduleId: q.moduleId,
          selectedIndex: sel,
          correctIndex: q.correctIndex,
          isCorrect: false,
          stem: q.stem,
          options: q.options,
          whyWrong,
          correctExplanation: q.correctExplanation,
        });
      }
      moduleBreakdown[q.moduleId] = modEntry;
    }
    const total = questions.length || 1;
    const percentage = Math.round((correctCount / total) * 100);
    return {
      score: correctCount,
      total,
      percentage,
      passed: percentage >= 50,
      wrongItems,
      moduleBreakdown,
    };
  }, [answers, questions]);

  const handleSubmit = async () => {
    if (submitted) return;
    setSubmitted(true);
    const attempt: QuizAttempt = {
      id: `quiz-${Date.now()}`,
      mode,
      title,
      moduleId,
      subtopic,
      score: results.score,
      total: results.total,
      percentage: results.percentage,
      passed: results.passed,
      durationSeconds: elapsedSeconds,
      completedAt: new Date().toISOString(),
      wrongItems: results.wrongItems,
      moduleBreakdown: results.moduleBreakdown,
    };
    await onComplete(attempt);
  };

  const formatTimer = (sec: number) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const rem = sec % 60;
    if (hrs > 0) {
      return `${hrs}:${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  if (!currentQ) {
    return (
      <div className="max-w-3xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-8 text-center">
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
          No questions available for this selection yet.
        </p>
        <button
          onClick={onExit}
          className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back
        </button>
      </div>
    );
  }

  // Results Summary View
  if (submitted) {
    const itemsToDisplay = reviewWrongOnly
      ? results.wrongItems
      : questions.map((q) => {
          const sel = answers[q.id] ?? null;
          const isCorrect = sel === q.correctIndex;
          return {
            questionId: q.id,
            moduleId: q.moduleId,
            selectedIndex: sel,
            correctIndex: q.correctIndex,
            isCorrect,
            stem: q.stem,
            options: q.options,
            whyWrong:
              sel !== null && !isCorrect
                ? q.wrongExplanations[sel] || `Option ${LETTERS[sel]} does not address the primary clinical priority.`
                : sel === null
                ? 'Unanswered question.'
                : undefined,
            correctExplanation: q.correctExplanation,
          } as QuizAnswerRecord;
        });

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
                Automatic Marking Complete
              </span>
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Time taken: {formatTimer(elapsedSeconds)} · Pass threshold: 50%
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {results.percentage}%
                </div>
                <div className={`text-xs font-bold ${results.passed ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {results.passed ? 'PASSED' : 'NEEDS REVISION'} ({results.score}/{results.total})
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setReviewWrongOnly(false)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  !reviewWrongOnly
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                All Questions ({results.total})
              </button>
              <button
                onClick={() => setReviewWrongOnly(true)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  reviewWrongOnly
                    ? 'bg-rose-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Wrong Answers ({results.wrongItems.length})
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={onExit}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                New Session
              </button>
            </div>
          </div>
        </div>

        {itemsToDisplay.length === 0 ? (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8 text-center">
            <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto mb-2" />
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Perfect Score — Zero Wrong Answers!
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Every question in this assessment was answered correctly.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {itemsToDisplay.map((item, idx) => {
              const mod = getModuleById(item.moduleId);
              return (
                <div
                  key={item.questionId}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6"
                >
                  <div className="flex items-center justify-between gap-2 text-xs mb-2">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      Item {idx + 1} · {mod.code} {mod.shortTitle}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-bold ${
                        item.isCorrect ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {item.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" /> Incorrect
                        </>
                      )}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed mb-4">
                    {item.stem}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mb-4">
                    {item.options.map((opt, oIdx) => {
                      const isCorrectOpt = oIdx === item.correctIndex;
                      const isSelectedOpt = oIdx === item.selectedIndex;
                      let cls =
                        'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] text-slate-700 dark:text-slate-300';
                      if (isCorrectOpt) {
                        cls =
                          'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-semibold';
                      } else if (isSelectedOpt && !isCorrectOpt) {
                        cls =
                          'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200 font-semibold';
                      }
                      return (
                        <div key={oIdx} className={`rounded-xl border px-3.5 py-2.5 text-xs ${cls}`}>
                          <span className="font-bold mr-2">{LETTERS[oIdx]}.</span>
                          <span>{opt}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="rounded-xl border border-blue-500/40 bg-blue-500/8 dark:bg-[#102347] p-4 space-y-2">
                    {!item.isCorrect && item.whyWrong && (
                      <div className="text-xs text-rose-700 dark:text-rose-300">
                        <span className="font-bold">Why your choice was wrong: </span>
                        {item.whyWrong}
                      </div>
                    )}
                    <div className="text-xs text-slate-700 dark:text-blue-100 leading-relaxed">
                      <span className="font-bold text-blue-600 dark:text-blue-300">
                        Correct Answer ({LETTERS[item.correctIndex]}):{' '}
                      </span>
                      {item.correctExplanation}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Active Quiz Interface
  const selectedOpt = answers[currentQ.id];
  const hasAnsweredCurrent = selectedOpt !== undefined;
  const showExplanation = instantFeedback && hasAnsweredCurrent;
  const isCurrentWrong = hasAnsweredCurrent && selectedOpt !== currentQ.correctIndex;
  const answeredCount = Object.keys(answers).length;
  const mod = getModuleById(currentQ.moduleId);

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Top Quiz Header + Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <button
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-emerald-500 mb-1.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Change Quiz Settings / Exit
          </button>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {title}
          </h1>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1">
            {breadcrumbs.map((b, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span aria-hidden="true">›</span>}
                <span className={i === breadcrumbs.length - 1 ? 'text-slate-800 dark:text-slate-200 font-medium' : 'text-blue-500 dark:text-blue-400'}>
                  {b}
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Question Progress + Countdown Timer Row */}
      <div className="flex items-center justify-between gap-4">
        <div className="text-sm font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
          Question {currentIndex + 1} of {questions.length}
          <span className="ml-3 text-xs font-normal text-slate-500 dark:text-slate-400">
            ({answeredCount} answered)
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm font-bold text-amber-500 tabular-nums">
          <Clock className="h-4 w-4" />
          <span>
            {cappedMinutes > 0 ? `Time left: ${formatTimer(secondsLeft)}` : `Elapsed: ${formatTimer(elapsedSeconds)}`}
          </span>
        </div>
      </div>

      {/* Main Question Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Question {currentIndex + 1} · {mod.code} {mod.shortTitle} · {currentQ.difficulty}
          </div>

          <div className="flex items-center gap-2">
            {onChangeQuestion && (
              <button
                type="button"
                onClick={() => void handleSwapCurrentQuestion()}
                disabled={swapping}
                title="Swap this question for a fresh verified clinical question"
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-600 dark:text-blue-300 hover:bg-blue-500/20 transition-colors disabled:opacity-50"
              >
                {swapping ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                <span>{swapping ? 'Changing...' : 'Change Question'}</span>
              </button>
            )}

            <button
              onClick={toggleFlag}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-semibold transition-colors ${
                flagged[currentQ.id]
                  ? 'border-amber-500 bg-amber-500/15 text-amber-500'
                  : 'border-rose-500/40 bg-rose-500/8 text-rose-500 hover:bg-rose-500/15'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              <span>{flagged[currentQ.id] ? 'Flagged' : 'Flag'}</span>
            </button>
          </div>
        </div>

        {swapError && (
          <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-500 break-words [overflow-wrap:anywhere] overflow-hidden">
            {swapError}
          </div>
        )}

        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed mb-6">
          {currentQ.stem}
        </h2>

        {/* 2x2 Answer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {currentQ.options.map((opt, idx) => {
            const isSelected = selectedOpt === idx;
            const isCorrect = idx === currentQ.correctIndex;

            let cardStyle =
              'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#141B29] text-slate-800 dark:text-slate-200 hover:border-emerald-500/60';

            if (showExplanation) {
              if (isCorrect) {
                cardStyle =
                  'border-emerald-400 bg-emerald-100 dark:bg-emerald-950/70 dark:border-emerald-500 text-emerald-950 dark:text-emerald-100 font-semibold';
              } else if (isSelected && !isCorrect) {
                cardStyle =
                  'border-rose-400 bg-rose-100 dark:bg-rose-950/70 dark:border-rose-500 text-rose-950 dark:text-rose-100 font-semibold';
              } else {
                cardStyle =
                  'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-[#111724] text-slate-500 dark:text-slate-500 opacity-75';
              }
            } else if (isSelected) {
              cardStyle =
                'border-blue-500 bg-blue-500/12 text-blue-900 dark:text-blue-100 font-semibold';
            }

            return (
              <button
                key={idx}
                onClick={() => handleSelectOption(idx)}
                disabled={showExplanation}
                className={`text-left rounded-xl border px-4 py-3.5 text-sm transition-all flex items-start justify-between gap-3 ${cardStyle}`}
              >
                <div className="flex items-start gap-2.5">
                  <span className="font-bold shrink-0">{LETTERS[idx]}.</span>
                  <span className="leading-snug">{opt}</span>
                </div>
                {showExplanation && isCorrect && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                    <CheckCircle2 className="h-4 w-4" />
                    Correct
                  </span>
                )}
                {showExplanation && isSelected && !isCorrect && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 dark:text-rose-300 shrink-0">
                    <XCircle className="h-4 w-4" />
                    Incorrect
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Immediate Wrong/Correct Explanation Box */}
        {showExplanation && (
          <div className="mt-6 rounded-xl border border-blue-500/50 bg-blue-50 dark:bg-[#102347] p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Lightbulb className="h-5 w-5 text-blue-500 dark:text-blue-300" />
              <span>Explanation:</span>
            </div>

            {isCurrentWrong && (
              <div className="rounded-lg bg-rose-500/10 border border-rose-500/25 px-3.5 py-2.5 text-xs sm:text-sm text-rose-800 dark:text-rose-200">
                <span className="font-bold">Why option {LETTERS[selectedOpt]} is wrong: </span>
                {currentQ.wrongExplanations[selectedOpt] ||
                  'This option does not reflect the optimal diagnosis or first-line management.'}
              </div>
            )}

            <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
              <span className="font-bold text-emerald-700 dark:text-emerald-300">
                Correct Answer ({LETTERS[currentQ.correctIndex]}):{' '}
              </span>
              {currentQ.correctExplanation}
            </p>

            <div className="pt-1 flex items-start gap-2 text-xs text-blue-700 dark:text-blue-200">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                <strong>Board Pearl ({currentQ.subtopic}):</strong> {currentQ.clinicalPearl}
              </span>
            </div>
          </div>
        )}

        {/* Navigation Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
              className="rounded-xl bg-slate-200 dark:bg-slate-600/70 px-5 py-2.5 text-xs font-bold text-slate-800 dark:text-white hover:bg-slate-300 dark:hover:bg-slate-600 disabled:opacity-40 transition-colors"
            >
              Previous
            </button>
            {currentIndex < questions.length - 1 ? (
              <button
                onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                className="rounded-xl bg-emerald-500 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-600 transition-colors"
              >
                Next
              </button>
            ) : null}
          </div>

          <button
            onClick={() => void handleSubmit()}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition-colors"
          >
            Finish & Mark Assessment ({answeredCount}/{questions.length})
          </button>
        </div>

        {/* Question Navigator Grid */}
        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap gap-2">
            {questions.map((q, idx) => {
              const ans = answers[q.id];
              const isCurrent = idx === currentIndex;
              const isAnswered = ans !== undefined;
              const isWrong = instantFeedback && isAnswered && ans !== q.correctIndex;
              const isRight = instantFeedback && isAnswered && ans === q.correctIndex;

              let btnCls =
                'bg-slate-200 dark:bg-slate-600/60 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600';
              if (isCurrent) {
                btnCls = 'bg-blue-600 text-white ring-2 ring-blue-400/50';
              } else if (isWrong) {
                btnCls = 'bg-rose-500 text-white';
              } else if (isRight || isAnswered) {
                btnCls = 'bg-emerald-500 text-white';
              }

              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`relative h-8 min-w-[32px] px-2 rounded-md text-xs font-bold tabular-nums transition-colors ${btnCls}`}
                >
                  {idx + 1}
                  {flagged[q.id] && (
                    <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-amber-400 border border-slate-900" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
