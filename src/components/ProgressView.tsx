import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Loader2,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { CURRICULUM_MODULES, getModuleById } from '../data/curriculum';
import { useStudy } from '../context/StudyContext';
import { AppRoute } from '../types';

interface ProgressViewProps {
  onNavigate: (route: AppRoute, moduleId?: string) => void;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export const ProgressView: React.FC<ProgressViewProps> = ({ onNavigate }) => {
  const { profile, recommendations, refreshAiRecommendations, isRefreshingRecs } = useStudy();
  const [historyTab, setHistoryTab] = useState<'quizzes' | 'assignments' | 'exams'>('quizzes');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [recError, setRecError] = useState<string | null>(null);

  const summary = useMemo(() => {
    const totalQuizzes = profile.quizAttempts.length;
    const totalAssignments = profile.assignmentSubmissions.length;
    const totalExams = profile.examAttempts.length;
    const allScores = [
      ...profile.quizAttempts.map((q) => q.percentage),
      ...profile.assignmentSubmissions.map((a) => a.grading.percentage),
      ...profile.examAttempts.map((e) => e.combinedPercent),
    ];
    const avgScore =
      allScores.length > 0
        ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length)
        : 0;
    const coveredCount = CURRICULUM_MODULES.filter(
      (m) => (profile.moduleStats[m.id]?.attempted ?? 0) > 0
    ).length;

    return { totalQuizzes, totalAssignments, totalExams, avgScore, coveredCount };
  }, [
    profile.assignmentSubmissions,
    profile.examAttempts,
    profile.moduleStats,
    profile.quizAttempts,
  ]);

  const handleRefreshAi = async () => {
    setRecError(null);
    try {
      await refreshAiRecommendations();
    } catch (err) {
      setRecError(err instanceof Error ? err.message : 'Unable to refresh study plan.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-500">
            Performance Analytics & Personalized Study Coach
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            Progress Tracking & Curriculum Mastery
          </h1>
        </div>

        <button
          onClick={() => void handleRefreshAi()}
          disabled={isRefreshingRecs}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-600 transition-colors shadow-sm disabled:opacity-50 shrink-0"
        >
          {isRefreshingRecs ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          <span>{isRefreshingRecs ? 'Analyzing Scores...' : 'Refresh AI Study Coach Plan'}</span>
        </button>
      </div>

      {recError && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-500 break-words [overflow-wrap:anywhere] overflow-hidden">
          {recError}
        </div>
      )}

      {/* Top KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-5">
          <div className="text-xs font-semibold text-slate-400">Overall Average</div>
          <div className="text-3xl font-extrabold text-emerald-500 mt-1 tabular-nums">
            {summary.avgScore}%
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-5">
          <div className="text-xs font-semibold text-slate-400">Quizzes & Teasers</div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
            {summary.totalQuizzes}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-5">
          <div className="text-xs font-semibold text-slate-400">Assignments Marked</div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
            {summary.totalAssignments}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-5">
          <div className="text-xs font-semibold text-slate-400">Board Exams</div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
            {summary.totalExams}
          </div>
        </div>
        <div className="col-span-2 lg:col-span-1 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-5">
          <div className="text-xs font-semibold text-slate-400">Syllabus Coverage</div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
            {summary.coveredCount}/19
          </div>
        </div>
      </div>

      {/* Personalized Study Recommendations */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Personalized Study Recommendations
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Prioritized action plan calibrated to your weakest modules and untested syllabus areas
            </p>
          </div>
          {profile.aiRecommendationsUpdatedAt && (
            <span className="text-[11px] text-slate-400">
              Updated {new Date(profile.aiRecommendationsUpdatedAt).toLocaleDateString()}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {recommendations.map((rec) => {
            const mod = getModuleById(rec.moduleId);
            const targetRoute: AppRoute =
              rec.recommendedAction === 'flashcards'
                ? 'flashcards'
                : rec.recommendedAction === 'assignment'
                ? 'assignments'
                : rec.recommendedAction === 'exam'
                ? 'exams'
                : 'topic';

            return (
              <div
                key={rec.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold mb-1.5">
                    <span className="text-slate-500 dark:text-slate-400">
                      {mod.code} {mod.shortTitle}
                    </span>
                    <span
                      className={
                        rec.priority === 'high'
                          ? 'text-rose-500'
                          : rec.priority === 'medium'
                          ? 'text-amber-500'
                          : 'text-emerald-500'
                      }
                    >
                      {rec.priority === 'high'
                        ? 'High Priority'
                        : rec.priority === 'medium'
                        ? 'Recommended'
                        : 'Maintain'}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{rec.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {rec.reason}
                  </p>
                </div>

                <button
                  onClick={() => onNavigate(targetRoute, rec.moduleId)}
                  className="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500/12 px-3 py-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white transition-colors"
                >
                  <span>{rec.actionLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* All 19 Modules Mastery Matrix */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-emerald-500" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            All 19 Curriculum Modules — Mastery Breakdown
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {CURRICULUM_MODULES.map((mod) => {
            const st = profile.moduleStats[mod.id];
            const attempted = st?.attempted ?? 0;
            const correct = st?.correct ?? 0;
            const pct = attempted > 0 ? Math.round((correct / attempted) * 100) : null;

            return (
              <div
                key={mod.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#111724] p-4 flex flex-col justify-between space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      {mod.code} · {mod.category}
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug mt-0.5">
                      {mod.title}
                    </div>
                  </div>
                  <span
                    className={`text-xs font-extrabold tabular-nums shrink-0 ${
                      pct === null
                        ? 'text-slate-400'
                        : pct >= 70
                        ? 'text-emerald-500'
                        : pct >= 50
                        ? 'text-amber-500'
                        : 'text-rose-500'
                    }`}
                  >
                    {pct !== null ? `${pct}%` : 'Untested'}
                  </span>
                </div>

                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      pct === null
                        ? 'bg-slate-300 dark:bg-slate-700'
                        : pct >= 70
                        ? 'bg-emerald-500'
                        : pct >= 50
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${pct ?? 0}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="tabular-nums">
                    {attempted > 0 ? `${correct}/${attempted} points` : `${mod.rotationWeeks}w syllabus`}
                  </span>
                  <button
                    onClick={() => onNavigate('topic', mod.id)}
                    className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    Drill Topic →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Assessment History & Wrong-Answer Archive */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Assessment History & Wrong-Answer Review
          </h2>

          <div className="flex rounded-xl bg-slate-100 dark:bg-[#111724] p-1 border border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setHistoryTab('quizzes')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                historyTab === 'quizzes'
                  ? 'bg-emerald-500 text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Objective Quizzes ({profile.quizAttempts.length})
            </button>
            <button
              onClick={() => setHistoryTab('assignments')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                historyTab === 'assignments'
                  ? 'bg-emerald-500 text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Assignments ({profile.assignmentSubmissions.length})
            </button>
            <button
              onClick={() => setHistoryTab('exams')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                historyTab === 'exams'
                  ? 'bg-emerald-500 text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Board Exams ({profile.examAttempts.length})
            </button>
          </div>
        </div>

        {/* Tab 1: Quizzes */}
        {historyTab === 'quizzes' && (
          <div className="space-y-3">
            {profile.quizAttempts.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500 dark:text-slate-400">
                No completed objective quizzes yet. Start Practice Mode or Topic Mode!
              </div>
            ) : (
              profile.quizAttempts.map((q) => {
                const isOpen = expandedId === q.id;
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#111724] overflow-hidden"
                  >
                    <button
                      onClick={() => setExpandedId(isOpen ? null : q.id)}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <BookOpen className="h-4 w-4 text-emerald-500 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                            {q.title}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {q.mode.toUpperCase()} · {new Date(q.completedAt).toLocaleString()} ·{' '}
                            {q.wrongItems.length} wrong answer{q.wrongItems.length === 1 ? '' : 's'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span
                          className={`text-sm font-extrabold tabular-nums ${
                            q.passed ? 'text-emerald-500' : 'text-rose-500'
                          }`}
                        >
                          {q.percentage}% ({q.score}/{q.total})
                        </span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-slate-400" />
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="border-t border-slate-200 dark:border-slate-800 p-4 space-y-3">
                        {q.wrongItems.length === 0 ? (
                          <div className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4" />
                            All questions in this session were answered correctly.
                          </div>
                        ) : (
                          q.wrongItems.map((w, idx) => (
                            <div
                              key={`${w.questionId}-${idx}`}
                              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-3.5 space-y-2 text-xs"
                            >
                              <div className="font-bold text-slate-900 dark:text-white flex items-start gap-2">
                                <XCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                                <span>{w.stem}</span>
                              </div>
                              <div className="text-rose-600 dark:text-rose-300">
                                <strong>
                                  Why your choice (
                                  {w.selectedIndex !== null ? LETTERS[w.selectedIndex] : 'None'}) was wrong:{' '}
                                </strong>
                                {w.whyWrong}
                              </div>
                              <div className="text-emerald-700 dark:text-emerald-300">
                                <strong>
                                  Correct Answer ({LETTERS[w.correctIndex]} — {w.options[w.correctIndex]}):{' '}
                                </strong>
                                {w.correctExplanation}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 2: Assignments */}
        {historyTab === 'assignments' && (
          <div className="space-y-3">
            {profile.assignmentSubmissions.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500 dark:text-slate-400">
                No graded subjective assignments yet.
              </div>
            ) : (
              profile.assignmentSubmissions.map((a) => (
                <div
                  key={a.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#111724] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ClipboardList className="h-4 w-4 text-emerald-500 shrink-0" />
                      <span className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        {a.assignmentTitle}
                      </span>
                    </div>
                    <span
                      className={`text-sm font-extrabold tabular-nums shrink-0 ${
                        a.grading.passed ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {a.grading.percentage}% ({a.grading.score}/{a.grading.maxMarks})
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {a.grading.overallFeedback}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Exams */}
        {historyTab === 'exams' && (
          <div className="space-y-3">
            {profile.examAttempts.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500 dark:text-slate-400">
                No completed Board Exams yet.
              </div>
            ) : (
              profile.examAttempts.map((ex) => (
                <div
                  key={ex.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#111724] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Award className="h-5 w-5 text-emerald-500 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        {ex.examTitle}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        Paper I Obj: {ex.objectivePercent}% · Paper II Subj: {ex.subjectivePercent}% ·{' '}
                        {new Date(ex.completedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <span
                      className={`text-lg font-extrabold ${
                        ex.passed ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {ex.combinedPercent}% Combined
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
