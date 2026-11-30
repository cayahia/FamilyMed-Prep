import React, { useEffect, useMemo, useState } from 'react';
import {
  Brain,
  CheckCircle2,
  Clock,
  Flame,
  Lightbulb,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { BRAIN_TEASERS } from '../data/flashcardsAndTeasers';
import { getModuleById } from '../data/curriculum';
import { useStudy } from '../context/StudyContext';
import { scrambleBrainTeaserOptions } from '../lib/offlineEngine';
import { QuizAnswerRecord } from '../types';

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const CATEGORIES = [
  'All',
  '60-Sec Diagnosis',
  'Spot the Contraindication',
  'ECG & Lab Riddle',
  'Next Best Step',
] as const;

export const BrainTeasersView: React.FC = () => {
  const { recordQuizAttempt } = useStudy();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<Record<string, number | null>>({});
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [streak, setStreak] = useState(0);
  const [elapsedTotal, setElapsedTotal] = useState(0);
  const [finished, setFinished] = useState(false);
  const [sessionSeed, setSessionSeed] = useState(0);

  const teasers = useMemo(() => {
    const base =
      category === 'All'
        ? [...BRAIN_TEASERS]
        : BRAIN_TEASERS.filter((b) => b.category === category);
    for (let i = base.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [base[i], base[j]] = [base[j], base[i]];
    }
    return base.map((bt) => scrambleBrainTeaserOptions(bt));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, sessionSeed]);

  const current = teasers[index];
  const currentAnswer = current ? selected[current.id] : undefined;
  const isAnswered = currentAnswer !== undefined;

  useEffect(() => {
    if (!current || isAnswered || finished) return;
    const id = window.setInterval(() => {
      setElapsedTotal((e) => e + 1);
      setSecondsLeft((s) => {
        if (s <= 1) {
          // Time expired -> mark null (wrong)
          setSelected((prev) => ({ ...prev, [current.id]: null }));
          setStreak(0);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [current, finished, isAnswered]);

  const handleChoose = (optIdx: number) => {
    if (!current || isAnswered) return;
    setSelected((prev) => ({ ...prev, [current.id]: optIdx }));
    if (optIdx === current.correctIndex) {
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNextOrFinish = async () => {
    if (index < teasers.length - 1) {
      const nextTeaser = teasers[index + 1];
      setIndex((i) => i + 1);
      setSecondsLeft(nextTeaser?.timeLimitSec ?? 60);
    } else {
      setFinished(true);
      let score = 0;
      const wrongItems: QuizAnswerRecord[] = [];
      const moduleBreakdown: Record<string, { attempted: number; correct: number }> = {};

      for (const bt of teasers) {
        const sel = selected[bt.id] ?? null;
        const modEntry = moduleBreakdown[bt.moduleId] || { attempted: 0, correct: 0 };
        modEntry.attempted += 1;
        if (sel === bt.correctIndex) {
          score += 1;
          modEntry.correct += 1;
        } else {
          wrongItems.push({
            questionId: bt.id,
            moduleId: bt.moduleId,
            selectedIndex: sel,
            correctIndex: bt.correctIndex,
            isCorrect: false,
            stem: bt.puzzle,
            options: bt.options,
            whyWrong:
              sel === null
                ? '60-second timer expired before selecting an answer.'
                : bt.wrongExplanations[sel] ||
                  `Option ${LETTERS[sel]} is not the right clinical trap resolution.`,
            correctExplanation: bt.explanation,
          });
        }
        moduleBreakdown[bt.moduleId] = modEntry;
      }
      const total = teasers.length || 1;
      const pct = Math.round((score / total) * 100);
      await recordQuizAttempt({
        id: `bt-${Date.now()}`,
        mode: 'brain-teaser',
        title: `Clinical Brain Teasers (${category})`,
        score,
        total,
        percentage: pct,
        passed: pct >= 50,
        durationSeconds: elapsedTotal,
        completedAt: new Date().toISOString(),
        wrongItems,
        moduleBreakdown,
      });
    }
  };

  const resetSession = (nextCategory = category) => {
    setCategory(nextCategory);
    setSessionSeed((s) => s + 1);
    setIndex(0);
    setSelected({});
    setSecondsLeft(60);
    setStreak(0);
    setElapsedTotal(0);
    setFinished(false);
  };

  if (finished) {
    const score = teasers.filter((bt) => selected[bt.id] === bt.correctIndex).length;
    const pct = Math.round((score / Math.max(teasers.length, 1)) * 100);
    return (
      <div className="max-w-3xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-8 text-center space-y-4">
        <Brain className="h-12 w-12 text-emerald-500 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Brain Teaser Challenge Complete
        </h1>
        <div className="text-4xl font-extrabold text-emerald-500 tabular-nums">{pct}%</div>
        <p className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
          You solved {score} of {teasers.length} high-stakes clinical riddles.
        </p>
        <button
          onClick={() => resetSession(category)}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-600"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Play Again</span>
        </button>
      </div>
    );
  }

  if (!current) return null;

  const mod = getModuleById(current.moduleId);
  const isWrong = isAnswered && currentAnswer !== current.correctIndex;
  const pctTime = Math.round((secondsLeft / current.timeLimitSec) * 100);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-500">
            60-Second Rapid Clinical Reasoning
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            Clinical Brain Teasers
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-slate-200/70 dark:bg-[#161E2E] p-1 rounded-xl border border-slate-200 dark:border-slate-800">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => resetSession(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-white dark:bg-emerald-500 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Timer & Streak Strip */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-5 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
            Teaser {index + 1} of {teasers.length} · {current.category} · {mod.shortTitle}
          </span>
          <div className="flex items-center gap-4 tabular-nums">
            <span className="inline-flex items-center gap-1 text-emerald-500">
              <Flame className="h-4 w-4" />
              Streak: {streak}
            </span>
            <span className={`inline-flex items-center gap-1 ${secondsLeft <= 15 ? 'text-rose-500' : 'text-amber-500'}`}>
              <Clock className="h-4 w-4" />
              {secondsLeft}s
            </span>
          </div>
        </div>

        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              secondsLeft <= 15 ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${pctTime}%` }}
          />
        </div>
      </div>

      {/* Puzzle Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 sm:p-8 space-y-6">
        <div>
          <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-1">
            {current.title}
          </div>
          <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
            {current.puzzle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {current.options.map((opt, idx) => {
            const isSelected = currentAnswer === idx;
            const isCorrect = idx === current.correctIndex;

            let cls =
              'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#141B29] text-slate-800 dark:text-slate-200 hover:border-emerald-500/50';
            if (isAnswered) {
              if (isCorrect) {
                cls =
                  'border-emerald-400 bg-emerald-100 dark:bg-emerald-950/70 dark:border-emerald-500 text-emerald-950 dark:text-emerald-100 font-semibold';
              } else if (isSelected && !isCorrect) {
                cls =
                  'border-rose-400 bg-rose-100 dark:bg-rose-950/70 dark:border-rose-500 text-rose-950 dark:text-rose-100 font-semibold';
              } else {
                cls = 'border-slate-200 dark:border-slate-800 opacity-60';
              }
            }

            return (
              <button
                key={idx}
                onClick={() => handleChoose(idx)}
                disabled={isAnswered}
                className={`text-left rounded-xl border px-4 py-3.5 text-sm transition-all flex items-start justify-between gap-2 ${cls}`}
              >
                <div className="flex items-start gap-2.5">
                  <span className="font-bold shrink-0">{LETTERS[idx]}.</span>
                  <span>{opt}</span>
                </div>
                {isAnswered && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
                {isAnswered && isSelected && !isCorrect && <XCircle className="h-4 w-4 text-rose-500 shrink-0" />}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="rounded-xl border border-blue-500/40 bg-blue-50 dark:bg-[#102347] p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Lightbulb className="h-4 w-4 text-blue-500 dark:text-blue-300" />
              <span>Clinical Explanation</span>
            </div>

            {isWrong && (
              <div className="rounded-lg bg-rose-500/10 border border-rose-500/25 px-3.5 py-2 text-xs text-rose-800 dark:text-rose-200">
                <strong>
                  Why {currentAnswer === null ? 'time ran out' : `option ${LETTERS[currentAnswer]} is wrong`}:{' '}
                </strong>
                {currentAnswer === null
                  ? 'Time expired before selecting an answer.'
                  : current.wrongExplanations[currentAnswer] || 'Not the primary answer.'}
              </div>
            )}

            <p className="text-xs sm:text-sm text-slate-800 dark:text-blue-100 leading-relaxed">
              <strong className="text-emerald-700 dark:text-emerald-300">
                Correct Answer ({LETTERS[current.correctIndex]}):{' '}
              </strong>
              {current.explanation}
            </p>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => void handleNextOrFinish()}
                className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-600"
              >
                {index < teasers.length - 1 ? 'Next Brain Teaser →' : 'Finish Challenge'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
