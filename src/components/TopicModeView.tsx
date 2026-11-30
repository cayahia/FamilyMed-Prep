import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Loader2, RefreshCw, Sparkles, Timer } from 'lucide-react';
import { CURRICULUM_MODULES, getModuleById } from '../data/curriculum';
import { getQuestionsByModule } from '../data/questions';
import { useStudy } from '../context/StudyContext';
import { CurriculumModule, ObjectiveQuestion } from '../types';
import { QuizRunner } from './QuizRunner';
import {
  ApiValidationError,
  generateStudyItemsOffline,
  parseApiJsonResponse,
  scrambleQuestionOptions,
} from '../lib/offlineEngine';
import { formatReadableError } from '../lib/firebase';

interface TopicModeViewProps {
  initialModuleId?: string | null;
}

const CATEGORIES = [
  'All',
  'Foundations',
  'Core Medicine',
  'Surgical & Acute',
  'Population & Life-Stage',
  'Specialties & Diagnostics',
] as const;

const QUESTION_PRESETS = [5, 10, 15, 25] as const;
const TIMER_PRESETS = [
  { label: 'Untimed', minutes: 0 },
  { label: '15m', minutes: 15 },
  { label: '30m', minutes: 30 },
  { label: '60m', minutes: 60 },
  { label: '120m (2h Max)', minutes: 120 },
] as const;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const TopicModeView: React.FC<TopicModeViewProps> = ({ initialModuleId }) => {
  const { profile, recordQuizAttempt, addCustomQuestions, isAppOfflineMode } = useStudy();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [selectedModuleId, setSelectedModuleId] = useState<string>(initialModuleId || 'adult-med');
  const [selectedSubtopic, setSelectedSubtopic] = useState<string>('ALL');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [durationMinutes, setDurationMinutes] = useState<number>(20);
  const [autoGenerateFresh, setAutoGenerateFresh] = useState<boolean>(false);
  const [activeQuiz, setActiveQuiz] = useState<{
    module: CurriculumModule;
    questions: ObjectiveQuestion[];
    subtopicLabel?: string;
    durationMinutes: number;
  } | null>(null);
  const [starting, setStarting] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  useEffect(() => {
    if (initialModuleId) {
      setSelectedModuleId(initialModuleId);
      setSelectedSubtopic('ALL');
    }
  }, [initialModuleId]);

  const filteredModules = useMemo(() => {
    if (category === 'All') return CURRICULUM_MODULES;
    return CURRICULUM_MODULES.filter((m) => m.category === category);
  }, [category]);

  const activeModule = useMemo(() => getModuleById(selectedModuleId), [selectedModuleId]);

  const moduleQuestions = useMemo(
    () => getQuestionsByModule(activeModule.id, profile.customQuestions),
    [activeModule.id, profile.customQuestions]
  );

  const subtopicQuestions = useMemo(() => {
    if (selectedSubtopic === 'ALL') return moduleQuestions;
    return moduleQuestions.filter((q) =>
      q.subtopic.toLowerCase().includes(selectedSubtopic.toLowerCase().slice(0, 12))
    );
  }, [moduleQuestions, selectedSubtopic]);

  const fetchVerifiedModuleQuestions = async (countNeeded: number): Promise<ObjectiveQuestion[]> => {
    const generated: ObjectiveQuestion[] = [];
    let remaining = countNeeded;
    const subtopicVal = selectedSubtopic === 'ALL' ? '' : selectedSubtopic;

    while (remaining > 0) {
      const batch = Math.min(remaining, 25);

      if (isAppOfflineMode) {
        const offline = generateStudyItemsOffline({
          moduleId: activeModule.id,
          moduleTitle: `${activeModule.code} ${activeModule.title}`,
          subtopic: subtopicVal,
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
            moduleId: activeModule.id,
            moduleTitle: `${activeModule.code} ${activeModule.title}`,
            subtopic: subtopicVal,
            kind: 'question',
            count: batch,
          }),
        });
        const data = await parseApiJsonResponse(
          res,
          'Failed to generate clinically verified board questions.'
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
          moduleId: activeModule.id,
          moduleTitle: `${activeModule.code} ${activeModule.title}`,
          subtopic: subtopicVal,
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
    setQuestionCount(Math.min(Math.max(parsed, 1), 60));
  };

  const handleTimerInput = (raw: string) => {
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed)) {
      setDurationMinutes(0);
      return;
    }
    setDurationMinutes(Math.min(Math.max(parsed, 0), 120));
  };

  const handleStartTopicQuiz = async () => {
    setStarting(true);
    setGenError(null);
    try {
      const targetCount = Math.min(Math.max(questionCount, 1), 60);
      const basePool = subtopicQuestions.length > 0 ? subtopicQuestions : moduleQuestions;
      let selected: ObjectiveQuestion[] = [];

      if (autoGenerateFresh) {
        const freshCount = Math.min(targetCount, 25);
        const fresh = await fetchVerifiedModuleQuestions(freshCount);
        selected.push(...fresh);
      }

      if (selected.length < targetCount) {
        const usedIds = new Set(selected.map((q) => q.id));
        const availablePool = shuffle(basePool.filter((q) => !usedIds.has(q.id)));
        selected.push(...availablePool.slice(0, targetCount - selected.length));
      }

      if (selected.length < targetCount) {
        const shortfall = targetCount - selected.length;
        const extra = await fetchVerifiedModuleQuestions(shortfall);
        selected.push(...extra);
      }

      if (selected.length === 0) {
        throw new Error('No questions could be loaded for this module.');
      }

      setActiveQuiz({
        module: activeModule,
        questions: selected.slice(0, targetCount).map((q) => scrambleQuestionOptions(q)),
        subtopicLabel: selectedSubtopic === 'ALL' ? undefined : selectedSubtopic,
        durationMinutes: Math.min(Math.max(durationMinutes, 0), 120),
      });
    } catch (err) {
      setGenError(formatReadableError(err, 'Unable to start topic quiz.'));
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
    const pool = subtopicQuestions.length > 0 ? subtopicQuestions : moduleQuestions;
    const unusedInPool = shuffle(
      pool.filter((q) => !excluded.has(q.id) && q.id !== currentQuestion.id)
    );
    if (unusedInPool.length > 0 && !autoGenerateFresh) {
      return scrambleQuestionOptions(unusedInPool[0]);
    }

    const fresh = await fetchVerifiedModuleQuestions(1);
    if (fresh.length > 0) return scrambleQuestionOptions(fresh[0]);
    return unusedInPool[0] ? scrambleQuestionOptions(unusedInPool[0]) : null;
  };

  if (activeQuiz) {
    return (
      <QuizRunner
        title={`${activeQuiz.module.code} ${activeQuiz.module.title}`}
        breadcrumbs={[
          'Curriculum',
          `${activeQuiz.module.code} ${activeQuiz.module.shortTitle}`,
          activeQuiz.subtopicLabel || 'Objective Topic Quiz',
        ]}
        mode="topic"
        moduleId={activeQuiz.module.id}
        subtopic={activeQuiz.subtopicLabel}
        questions={activeQuiz.questions}
        durationMinutes={activeQuiz.durationMinutes}
        instantFeedback={true}
        onChangeQuestion={handleChangeQuestion}
        onComplete={recordQuizAttempt}
        onExit={() => setActiveQuiz(null)}
      />
    );
  }

  const modStat = profile.moduleStats[activeModule.id];
  const modAccuracy =
    modStat && modStat.attempted > 0 ? Math.round((modStat.correct / modStat.attempted) * 100) : null;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header + Category Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-500">
            100% Objective · Curriculum-Mapped
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            Topic Mode — Choose Your Family Medicine Domain
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-slate-200/70 dark:bg-[#161E2E] p-1 rounded-xl border border-slate-200 dark:border-slate-800">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-white dark:bg-emerald-500 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Two-Column Split: Module Selector + Selected Module Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List: All 19 Modules */}
        <div className="lg:col-span-5 space-y-2.5 max-h-[70vh] overflow-y-auto pr-1">
          {filteredModules.map((mod) => {
            const st = profile.moduleStats[mod.id];
            const acc = st && st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : null;
            const qCount = getQuestionsByModule(mod.id, profile.customQuestions).length;
            const isSelected = mod.id === activeModule.id;

            return (
              <button
                key={mod.id}
                onClick={() => {
                  setSelectedModuleId(mod.id);
                  setSelectedSubtopic('ALL');
                  setGenError(null);
                }}
                className={`w-full text-left rounded-xl border p-4 transition-all flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-500/10 dark:bg-[#16232D]'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <span>{mod.code}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-400 font-medium">{mod.category}</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug mt-0.5">
                    {mod.title}
                  </div>
                </div>
                <div className="text-right shrink-0 tabular-nums">
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {qCount} Qs
                  </div>
                  <div
                    className={`text-[11px] font-semibold ${
                      acc !== null ? (acc >= 50 ? 'text-emerald-500' : 'text-rose-500') : 'text-slate-400'
                    }`}
                  >
                    {acc !== null ? `${acc}%` : 'Untested'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Panel: Selected Module Subtopics & Custom Quiz Controls */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <Bookmark className="h-3.5 w-3.5" />
                <span>Curriculum Section {activeModule.code} · {activeModule.rotationWeeks} Weeks Rotation</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {activeModule.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                {activeModule.description}
              </p>
            </div>
            {modAccuracy !== null && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] px-4 py-3 text-center shrink-0">
                <div className="text-[11px] text-slate-400 uppercase font-semibold">Mastery</div>
                <div className="text-2xl font-extrabold text-emerald-500 tabular-nums">{modAccuracy}%</div>
              </div>
            )}
          </div>

          {/* Subtopic Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Choose Subtopic Focus (or All Subtopics)
            </label>
            <select
              value={selectedSubtopic}
              onChange={(e) => setSelectedSubtopic(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B101B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
            >
              <option value="ALL">
                All Subtopics in {activeModule.code} {activeModule.shortTitle} ({moduleQuestions.length} saved Qs)
              </option>
              {activeModule.subtopics.map((sub, i) => (
                <option key={i} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          {/* Number of Questions & 2h Max Timer Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Number of Questions (1–60)
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                {QUESTION_PRESETS.map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionCount(cnt)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-bold tabular-nums transition-colors ${
                      questionCount === cnt
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={questionCount}
                  onChange={(e) => handleQuestionCountInput(e.target.value)}
                  aria-label="Custom topic question count"
                  className="w-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B101B] px-2 py-1.5 text-xs font-bold text-slate-900 dark:text-white tabular-nums focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1">
                <Timer className="h-3.5 w-3.5 text-amber-500" />
                Timer (Max 2 Hours / 120m)
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                {TIMER_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setDurationMinutes(p.minutes)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold tabular-nums transition-colors ${
                      durationMinutes === p.minutes
                        ? 'border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={durationMinutes}
                  onChange={(e) => handleTimerInput(e.target.value)}
                  aria-label="Custom topic timer minutes up to 120"
                  className="w-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B101B] px-2 py-1.5 text-xs font-bold text-slate-900 dark:text-white tabular-nums focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Verified Auto-Generation Toggle */}
          <button
            type="button"
            onClick={() => setAutoGenerateFresh((v) => !v)}
            className={`w-full text-left rounded-xl border p-3.5 flex items-center justify-between gap-3 transition-colors ${
              autoGenerateFresh
                ? 'border-blue-500/50 bg-blue-500/8'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Sparkles className={`h-4 w-4 shrink-0 ${autoGenerateFresh ? 'text-blue-500' : 'text-slate-400'}`} />
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Auto-Generate Verified Fresh Questions for This Topic
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Audited with two-pass clinical review. Automatically tops up if requested count exceeds saved bank.
                </div>
              </div>
            </div>
            <span className={`text-xs font-bold shrink-0 ${autoGenerateFresh ? 'text-blue-500' : 'text-slate-400'}`}>
              {autoGenerateFresh ? 'ON' : 'AUTO TOP-UP'}
            </span>
          </button>

          {/* Subtopics Overview List */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Official Membership Topics Covered
            </h3>
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {activeModule.subtopics.map((s, idx) => (
                <div
                  key={idx}
                  className="text-xs text-slate-700 dark:text-slate-300 rounded-lg bg-slate-50 dark:bg-[#111724] px-3 py-2 border border-slate-200/70 dark:border-slate-800/80"
                >
                  {s}
                </div>
              ))}
            </div>
          </div>

          {genError && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-500 break-words [overflow-wrap:anywhere] overflow-hidden">
              {genError}
            </div>
          )}

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <RefreshCw className="h-3.5 w-3.5 text-blue-500" />
              Swap any question live during quiz
            </span>

            <button
              type="button"
              onClick={() => void handleStartTopicQuiz()}
              disabled={starting}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-600 transition-colors shadow-sm disabled:opacity-50"
            >
              {starting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Preparing Verified Quiz...</span>
                </>
              ) : (
                <>
                  <span>Start Topic Quiz ({questionCount} Qs)</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
