import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Timer,
} from 'lucide-react';
import { ALL_QUESTIONS } from '../data/questions';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { useStudy } from '../context/StudyContext';
import { ObjectiveQuestion } from '../types';
import { QuizRunner } from './QuizRunner';
import {
  ApiValidationError,
  generateStudyItemsOffline,
  parseApiJsonResponse,
  scrambleQuestionOptions,
} from '../lib/offlineEngine';
import { formatReadableError } from '../lib/firebase';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const QUESTION_PRESETS = [5, 10, 20, 30, 50] as const;
const TIMER_PRESETS = [
  { label: 'Untimed', minutes: 0 },
  { label: '15m', minutes: 15 },
  { label: '30m', minutes: 30 },
  { label: '60m', minutes: 60 },
  { label: '90m', minutes: 90 },
  { label: '120m (2h Max)', minutes: 120 },
] as const;

export const PracticeModeView: React.FC = () => {
  const { profile, recordQuizAttempt, addCustomQuestions, isAppOfflineMode } = useStudy();
  const [questionCount, setQuestionCount] = useState<number>(20);
  const [durationMinutes, setDurationMinutes] = useState<number>(30);
  const [instantFeedback, setInstantFeedback] = useState<boolean>(true);
  const [autoGenerateFresh, setAutoGenerateFresh] = useState<boolean>(false);
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Core' | 'Intermediate' | 'Board-Hard'>('All');
  const [activeQuestions, setActiveQuestions] = useState<ObjectiveQuestion[] | null>(null);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  const combinedPool = useMemo(
    () => [...ALL_QUESTIONS, ...profile.customQuestions],
    [profile.customQuestions]
  );

  const filteredPool = useMemo(() => {
    if (difficultyFilter === 'All') return combinedPool;
    return combinedPool.filter((q) => q.difficulty === difficultyFilter);
  }, [combinedPool, difficultyFilter]);

  const fetchVerifiedMixedQuestions = async (countNeeded: number): Promise<ObjectiveQuestion[]> => {
    const generated: ObjectiveQuestion[] = [];
    let remaining = countNeeded;
    const subtopicParam = difficultyFilter !== 'All' ? `${difficultyFilter} clinical vignettes` : '';

    while (remaining > 0) {
      const batch = Math.min(remaining, 25);

      if (isAppOfflineMode) {
        const offline = generateStudyItemsOffline({
          moduleId: 'mixed',
          moduleTitle: 'All 19 Family Medicine Curriculum Modules',
          subtopic: subtopicParam,
          kind: 'question',
          count: batch,
        });
        generated.push(...(offline.items as ObjectiveQuestion[]));
        remaining -= batch;
        continue;
      }

      try {
        const res = await fetch('/api/generate-study-items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            moduleId: 'mixed',
            moduleTitle: 'All 19 Family Medicine Curriculum Modules',
            subtopic: subtopicParam,
            kind: 'question',
            count: batch,
          }),
        });
        const data = await parseApiJsonResponse(
          res,
          'Could not auto-generate verified practice questions.'
        );
        const items: ObjectiveQuestion[] = Array.isArray(data.items)
          ? (data.items as ObjectiveQuestion[])
          : [];
        if (items.length === 0) break;
        generated.push(...items);
        remaining -= batch;
      } catch (err) {
        if (err instanceof ApiValidationError) {
          throw err;
        }
        const offline = generateStudyItemsOffline({
          moduleId: 'mixed',
          moduleTitle: 'All 19 Family Medicine Curriculum Modules',
          subtopic: subtopicParam,
          kind: 'question',
          count: batch,
        });
        generated.push(...(offline.items as ObjectiveQuestion[]));
        remaining -= batch;
      }
    }
    if (generated.length > 0) {
      await addCustomQuestions(generated);
    }
    return generated;
  };

  const handleQuestionCountInput = (raw: string) => {
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed)) {
      setQuestionCount(1);
      return;
    }
    setQuestionCount(Math.min(Math.max(parsed, 1), 100));
  };

  const handleTimerInput = (raw: string) => {
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed)) {
      setDurationMinutes(0);
      return;
    }
    setDurationMinutes(Math.min(Math.max(parsed, 0), 120));
  };

  const startPractice = async () => {
    setStarting(true);
    setStartError(null);
    try {
      const targetCount = Math.min(Math.max(questionCount, 1), 100);
      let selected: ObjectiveQuestion[] = [];

      if (autoGenerateFresh) {
        const freshCount = Math.min(targetCount, 25);
        const fresh = await fetchVerifiedMixedQuestions(freshCount);
        selected.push(...fresh);
      }

      if (selected.length < targetCount) {
        const usedIds = new Set(selected.map((q) => q.id));
        const poolRemaining = shuffle(filteredPool.filter((q) => !usedIds.has(q.id)));
        const neededFromPool = targetCount - selected.length;
        selected.push(...poolRemaining.slice(0, neededFromPool));
      }

      if (selected.length < targetCount) {
        const shortfall = targetCount - selected.length;
        const extra = await fetchVerifiedMixedQuestions(shortfall);
        selected.push(...extra);
      }

      if (selected.length === 0) {
        throw new Error('No questions could be loaded for this selection.');
      }

      setActiveQuestions(
        selected.slice(0, targetCount).map((q) => scrambleQuestionOptions(q))
      );
    } catch (err) {
      setStartError(formatReadableError(err, 'Unable to start practice session.'));
    } finally {
      setStarting(false);
    }
  };

  const handleChangeQuestion = async (
    currentQuestion: ObjectiveQuestion,
    _currentIndex: number,
    activeQuestionIds: string[]
  ): Promise<ObjectiveQuestion | null> => {
    const excluded = new Set(activeQuestionIds);
    const unusedInPool = shuffle(
      filteredPool.filter((q) => !excluded.has(q.id) && q.id !== currentQuestion.id)
    );
    if (unusedInPool.length > 0 && !autoGenerateFresh) {
      return scrambleQuestionOptions(unusedInPool[0]);
    }

    // Generate 1 clinically verified fresh replacement MCQ
    const fresh = await fetchVerifiedMixedQuestions(1);
    if (fresh.length > 0) return scrambleQuestionOptions(fresh[0]);
    return unusedInPool[0] ? scrambleQuestionOptions(unusedInPool[0]) : null;
  };

  if (activeQuestions) {
    return (
      <QuizRunner
        title={`Family Medicine Mixed Practice (${activeQuestions.length} Objective MCQs)`}
        breadcrumbs={['Family Medicine', 'Practice Mode', 'All 19 Curriculum Modules']}
        mode="practice"
        questions={activeQuestions}
        durationMinutes={Math.min(Math.max(durationMinutes, 0), 120)}
        instantFeedback={instantFeedback}
        onChangeQuestion={handleChangeQuestion}
        onComplete={recordQuizAttempt}
        onExit={() => setActiveQuestions(null)}
      />
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-500">
              100% Objective Single-Best-Answer MCQs
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
              Practice Mode — Custom All-Topics Drill
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl">
              Choose how many questions you want, set a timer up to 2 hours max, swap any question live during your quiz, and get two-pass verified board MCQs across all {CURRICULUM_MODULES.length} curriculum modules.
            </p>
          </div>
          <div className="rounded-xl bg-emerald-500/12 px-4 py-3 text-right shrink-0">
            <div className="text-xs text-slate-500 dark:text-slate-400">Question Bank</div>
            <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {filteredPool.length} MCQs
            </div>
          </div>
        </div>

        {/* Question Count + Difficulty */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Number of Questions (Choose Any Count · 1–100)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {QUESTION_PRESETS.map((cnt) => {
                const selected = questionCount === cnt;
                return (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionCount(cnt)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-bold tabular-nums transition-colors ${
                      selected
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] text-slate-700 dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {cnt}
                  </button>
                );
              })}
              <div className="flex items-center gap-1.5 ml-1">
                <span className="text-xs text-slate-500 dark:text-slate-400">Custom:</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={questionCount}
                  onChange={(e) => handleQuestionCountInput(e.target.value)}
                  aria-label="Custom number of practice questions"
                  className="w-20 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B101B] px-2.5 py-2 text-xs font-bold text-slate-900 dark:text-white tabular-nums focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Difficulty Tier
            </label>
            <div className="flex flex-wrap gap-2">
              {(['All', 'Core', 'Intermediate', 'Board-Hard'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setDifficultyFilter(tier)}
                  className={`rounded-xl border py-2 px-3.5 text-xs font-bold whitespace-nowrap transition-colors ${
                    difficultyFilter === tier
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Quiz Timer (2 hours max) */}
        <div className="mt-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Timer className="h-3.5 w-3.5 text-amber-500" />
              Quiz Timer (2 Hours / 120 Min Maximum)
            </label>
            <span className="text-xs font-semibold text-amber-500 tabular-nums">
              {durationMinutes === 0 ? 'Untimed' : `${durationMinutes} minutes`}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {TIMER_PRESETS.map((preset) => {
              const selected = durationMinutes === preset.minutes;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setDurationMinutes(preset.minutes)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-bold tabular-nums transition-colors ${
                    selected
                      ? 'border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] text-slate-700 dark:text-slate-300 hover:border-slate-400'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
            <div className="flex items-center gap-1.5 ml-1">
              <span className="text-xs text-slate-500 dark:text-slate-400">Min:</span>
              <input
                type="number"
                min={0}
                max={120}
                value={durationMinutes}
                onChange={(e) => handleTimerInput(e.target.value)}
                aria-label="Custom timer minutes up to 120"
                className="w-20 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B101B] px-2.5 py-2 text-xs font-bold text-slate-900 dark:text-white tabular-nums focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Mode Toggles */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setAutoGenerateFresh((a) => !a)}
            className={`text-left rounded-xl border p-4 flex items-center justify-between gap-3 transition-colors ${
              autoGenerateFresh
                ? 'border-emerald-500/50 bg-emerald-500/8'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Sparkles className={`h-5 w-5 ${autoGenerateFresh ? 'text-emerald-500' : 'text-slate-400'}`} />
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  Auto-Generate Verified Fresh Questions
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Two-pass clinically audited MCQs (or auto tops up if count exceeds bank)
                </div>
              </div>
            </div>
            <span className={`text-xs font-bold ${autoGenerateFresh ? 'text-emerald-500' : 'text-slate-400'}`}>
              {autoGenerateFresh ? 'ON' : 'AUTO'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setInstantFeedback((f) => !f)}
            className={`text-left rounded-xl border p-4 flex items-center justify-between gap-3 transition-colors ${
              instantFeedback
                ? 'border-blue-500/50 bg-blue-500/8'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724]'
            }`}
          >
            <div className="flex items-center gap-3">
              <ShieldCheck className={`h-5 w-5 ${instantFeedback ? 'text-blue-500' : 'text-slate-400'}`} />
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {instantFeedback ? 'Instant Wrong-Answer Summary' : 'End-of-Quiz Summary Only'}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Immediately explains why wrong choices fail & clinical pearls
                </div>
              </div>
            </div>
            <span className={`text-xs font-bold ${instantFeedback ? 'text-blue-500' : 'text-slate-400'}`}>
              {instantFeedback ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>

        {startError && (
          <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-500 flex items-start gap-2 overflow-hidden">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">{startError}</span>
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-emerald-500" />
              All 19 Domains Included
            </span>
            <span className="inline-flex items-center gap-1.5">
              <RefreshCw className="h-4 w-4 text-blue-500" />
              Live Question Swapping Enabled
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-amber-500" />
              Max 2 Hours Timer
            </span>
          </div>

          <button
            type="button"
            onClick={() => void startPractice()}
            disabled={starting}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-600 transition-colors shadow-sm disabled:opacity-50"
          >
            {starting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Preparing Verified Quiz...</span>
              </>
            ) : (
              <>
                <span>Start Mixed Practice ({questionCount} Qs)</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Coverage Preview Grid */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white mb-4">
          Included Curriculum Blueprint Coverage
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {CURRICULUM_MODULES.map((m) => {
            const count = combinedPool.filter((q) => q.moduleId === m.id).length;
            const st = profile.moduleStats[m.id];
            const acc = st && st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : null;
            return (
              <div
                key={m.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-[#111724] px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0 leading-snug">
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 mr-1.5">
                    {m.code}
                  </span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {m.shortTitle}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 tabular-nums">
                  <span className="text-slate-500 dark:text-slate-400">{count} Qs</span>
                  {acc !== null && (
                    <span className="inline-flex items-center gap-0.5 text-emerald-500 font-semibold">
                      <CheckCircle2 className="h-3 w-3" /> {acc}%
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
