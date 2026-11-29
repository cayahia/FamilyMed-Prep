import React, { useMemo } from 'react';
import {
  ArrowRight,
  BarChart2,
  Bookmark,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Crown,
  Flame,
  History,
  Info,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { AppRoute } from '../types';
import { useStudy } from '../context/StudyContext';
import { CURRICULUM_MODULES, getModuleById } from '../data/curriculum';

interface DashboardViewProps {
  onNavigate: (route: AppRoute, moduleId?: string) => void;
  onOpenSyncModal: () => void;
}

const WEEK_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getLast7DaysData(dailyLogs: Record<string, { testsCompleted: number; bestScorePercent: number; studyMinutes: number }>) {
  const result: Array<{ label: string; tests: number; score: number; hours: number; active: boolean }> = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const jsDay = d.getDay(); // 0=Sun..6=Sat
    const label = WEEK_LABELS[jsDay === 0 ? 6 : jsDay - 1];
    const log = dailyLogs[key];
    result.push({
      label,
      tests: log?.testsCompleted ?? 0,
      score: log?.bestScorePercent ?? 0,
      hours: Number(((log?.studyMinutes ?? 0) / 60).toFixed(1)),
      active: (log?.testsCompleted ?? 0) > 0 || (log?.studyMinutes ?? 0) > 0,
    });
  }
  return result;
}

const CircularRing: React.FC<{
  percent: number;
  title: string;
  subtitle: string;
  shape?: 'circle' | 'squircle';
}> = ({ percent, title, subtitle, shape = 'circle' }) => {
  const clamped = Math.min(Math.max(percent, 0), 100);
  const r = 34;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
      {shape === 'circle' ? (
        <svg className="h-24 w-24 -rotate-90" viewBox="0 0 84 84">
          <circle
            cx="42"
            cy="42"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth="7"
            className="text-slate-200 dark:text-slate-700/60"
          />
          <circle
            cx="42"
            cy="42"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            className={clamped > 0 ? 'text-emerald-500 transition-all duration-500' : 'text-slate-300 dark:text-slate-600'}
          />
        </svg>
      ) : (
        <svg className="h-24 w-24" viewBox="0 0 84 84">
          <rect
            x="7"
            y="7"
            width="70"
            height="70"
            rx="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className="text-slate-200 dark:text-slate-700/60"
          />
          <rect
            x="7"
            y="7"
            width="70"
            height="70"
            rx="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeDasharray={260}
            strokeDashoffset={260 - (clamped / 100) * 260}
            strokeLinecap="round"
            className="text-emerald-500 transition-all duration-500"
          />
        </svg>
      )}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
        <span className="text-[9px] font-semibold tracking-wider uppercase text-slate-400 dark:text-slate-400">
          {title}
        </span>
        <span className="text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
          {subtitle}
        </span>
      </div>
    </div>
  );
};

const MiniLineSparkline: React.FC<{ values: number[]; labels: string[] }> = ({ values, labels }) => {
  const max = Math.max(...values, 1);
  const w = 260;
  const h = 44;
  const step = w / Math.max(values.length - 1, 1);
  const pts = values.map((v, i) => ({
    x: i * step + 8,
    y: h - 10 - (v / max) * (h - 18),
  }));
  const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return (
    <div className="mt-4">
      <svg viewBox={`0 0 ${w + 16} ${h}`} className="w-full h-11 overflow-visible">
        <path
          d={d}
          fill="none"
          stroke="#10B981"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {pts.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="3.5"
            className="fill-white dark:fill-[#161E2E] stroke-emerald-500"
            strokeWidth="2"
          />
        ))}
      </svg>
      <div className="flex justify-between px-1 text-[11px] text-slate-400 dark:text-slate-500">
        {labels.map((l, idx) => (
          <span key={idx}>{l}</span>
        ))}
      </div>
    </div>
  );
};

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate, onOpenSyncModal }) => {
  const { profile, user, recommendations } = useStudy();

  const weekData = useMemo(() => getLast7DaysData(profile.dailyLogs), [profile.dailyLogs]);

  const weeklyTestsCount = useMemo(
    () => weekData.reduce((acc, d) => acc + d.tests, 0),
    [weekData]
  );

  const weeklyStudyHours = useMemo(
    () => Number(weekData.reduce((acc, d) => acc + d.hours, 0).toFixed(1)),
    [weekData]
  );

  const allScores = useMemo(() => {
    const qScores = profile.quizAttempts.map((q) => q.percentage);
    const aScores = profile.assignmentSubmissions.map((a) => a.grading.percentage);
    const eScores = profile.examAttempts.map((e) => e.combinedPercent);
    return [...qScores, ...aScores, ...eScores];
  }, [profile.assignmentSubmissions, profile.examAttempts, profile.quizAttempts]);

  const bestScore = useMemo(() => {
    const weekBest = Math.max(...weekData.map((d) => d.score), 0);
    if (weekBest > 0) return weekBest;
    return allScores.length > 0 ? Math.max(...allScores) : 0;
  }, [allScores, weekData]);

  const activeDaysCount = useMemo(
    () => weekData.filter((d) => d.active).length,
    [weekData]
  );

  const daysUntilExam = useMemo(() => {
    const target = new Date(profile.targetExamDate);
    const now = new Date();
    const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  }, [profile.targetExamDate]);

  const formattedExamDate = useMemo(() => {
    const d = new Date(profile.targetExamDate);
    if (Number.isNaN(d.getTime())) return profile.targetExamDate;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }, [profile.targetExamDate]);

  const recentActivity = useMemo(() => {
    const items: Array<{
      id: string;
      title: string;
      kind: string;
      date: string;
      status: string;
      scoreText: string;
      passed: boolean;
      route: AppRoute;
    }> = [];

    for (const q of profile.quizAttempts.slice(0, 4)) {
      items.push({
        id: q.id,
        title: q.title,
        kind: q.mode === 'topic' ? 'Topic Quiz' : q.mode === 'brain-teaser' ? 'Brain Teaser' : 'Practice Quiz',
        date: q.completedAt,
        status: q.passed ? 'Passed' : 'Needs Review',
        scoreText: `${q.percentage}%`,
        passed: q.passed,
        route: 'progress',
      });
    }
    for (const a of profile.assignmentSubmissions.slice(0, 3)) {
      items.push({
        id: a.id,
        title: a.assignmentTitle,
        kind: 'Assignment',
        date: a.submittedAt,
        status: 'Marked',
        scoreText: `${a.grading.percentage}%`,
        passed: a.grading.passed,
        route: 'assignments',
      });
    }
    for (const ex of profile.examAttempts.slice(0, 3)) {
      items.push({
        id: ex.id,
        title: ex.examTitle,
        kind: 'Board Exam',
        date: ex.completedAt,
        status: ex.passed ? 'Passed' : 'Review',
        scoreText: `${ex.combinedPercent}%`,
        passed: ex.passed,
        route: 'exams',
      });
    }

    return items
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 4);
  }, [profile.assignmentSubmissions, profile.examAttempts, profile.quizAttempts]);

  const weeklyTargetPct = Math.min(100, Math.round((weeklyTestsCount / Math.max(profile.weeklyTestGoal, 1)) * 100));
  const coveredModules = CURRICULUM_MODULES.filter((m) => (profile.moduleStats[m.id]?.attempted ?? 0) > 0).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Row: Emerald Hero Welcome + Membership Programme Card (matching image_c337bd53) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Welcome Hero Card */}
        <div className="lg:col-span-8 relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-500 to-teal-600 p-7 text-white shadow-lg flex flex-col justify-between">
          <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 pointer-events-none" />
          <div className="absolute right-20 -bottom-16 h-36 w-36 rounded-full bg-white/5 pointer-events-none" />

          <div>
            <div className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-emerald-50/90 mb-3">
              <Sparkles className="h-4 w-4" />
              <span>Welcome Back</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              {profile.name}!
            </h1>

            <p className="mt-2.5 text-sm sm:text-base text-emerald-50/95 max-w-xl leading-relaxed">
              {weeklyTestsCount >= 5
                ? 'Your Family Medicine preparation this week is outstanding. Keep sharpening clinical reasoning across all 19 syllabus modules.'
                : 'Ready to master the Family Medicine Membership Curriculum? Start an objective drill or subjective case today.'}
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white tabular-nums">
              <span>{weeklyTestsCount} tests this week</span>
              <span aria-hidden="true">·</span>
              <span>{coveredModules}/19 modules covered</span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('practice')}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-emerald-700 hover:bg-emerald-50 transition-colors shadow-sm whitespace-nowrap shrink-0"
            >
              <span>Start Practice</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => onNavigate('progress')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
            >
              <span>View Progress</span>
              <BarChart2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Programme & Sync Status Card */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Membership Track
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Curriculum & Multi-Device Status
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500 shrink-0">
                <Crown className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/8 p-4 flex items-center gap-3.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-500 shrink-0">
                <Crown className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  Family Medicine Board
                </div>
                <div className="text-[11px] font-semibold tracking-wide uppercase text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {user ? 'Cloud Sync Active' : 'Local Mode · Sign In to Sync'}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 flex items-end justify-between gap-4">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Target Exam Date
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {formattedExamDate}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Days Left
              </div>
              <button
                onClick={onOpenSyncModal}
                className="text-sm font-bold text-emerald-600 dark:text-emerald-400 hover:underline mt-0.5 tabular-nums"
              >
                {daysUntilExam} days
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Six Metric & Activity Cards Grid (matching image_15ab7bef) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* 1. TESTS DONE */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <ClipboardCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold tracking-wider uppercase text-slate-900 dark:text-white">
                  Tests Done
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Completed this week</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {weeklyTestsCount}/{profile.weeklyTestGoal} goal
            </span>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {weeklyTestsCount}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Tests
                </span>
              </div>
              <button
                onClick={() => onNavigate('progress')}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-emerald-500"
              >
                <Info className="h-3.5 w-3.5" />
                <span>View Breakdown</span>
              </button>
            </div>
            <CircularRing
              percent={weeklyTargetPct}
              title="Goal"
              subtitle={String(profile.weeklyTestGoal)}
            />
          </div>

          <MiniLineSparkline
            values={weekData.map((d) => d.tests)}
            labels={weekData.map((d) => d.label)}
          />
        </div>

        {/* 2. SCORE PERFORMANCE */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold tracking-wider uppercase text-slate-900 dark:text-white">
                  Score Performance
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Best score this week</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
              Pass mark 50%
            </span>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {bestScore}
                </span>
                <span className="text-lg font-bold text-slate-400">%</span>
              </div>
              <div className="mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {bestScore >= 75 ? 'Board Distinction' : bestScore >= 50 ? 'Passing Standard' : allScores.length === 0 ? 'Take first quiz' : 'Needs Review'}
              </div>
            </div>
            <CircularRing
              percent={bestScore}
              title="Target"
              subtitle="100%"
              shape="squircle"
            />
          </div>

          {/* 7-day bar chart */}
          <div className="mt-4">
            <div className="flex items-end justify-between gap-2 h-11 px-1">
              {weekData.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
                  <div
                    style={{ height: `${Math.max(d.score > 0 ? Math.round((d.score / 100) * 100) : 10, 10)}%` }}
                    className={`w-full max-w-[20px] rounded-t-md transition-all ${
                      d.score > 0 ? 'bg-emerald-500/80' : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                    title={`${d.label}: ${d.score}%`}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-between px-1 mt-1 text-[11px] text-slate-400 dark:text-slate-500">
              {weekData.map((d, i) => (
                <span key={i}>{d.label}</span>
              ))}
            </div>
          </div>
        </div>

        {/* 3. STUDY TIME */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold tracking-wider uppercase text-slate-900 dark:text-white">
                  Study Time
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Logged this week</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {profile.weeklyStudyHoursGoal}h target
            </span>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {weeklyStudyHours}
                </span>
                <span className="text-base font-bold text-slate-400">hrs</span>
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Quizzes, exams & assignments
              </p>
            </div>
            <CircularRing
              percent={Math.round((weeklyStudyHours / Math.max(profile.weeklyStudyHoursGoal, 1)) * 100)}
              title="Goal"
              subtitle={`${profile.weeklyStudyHoursGoal}h`}
            />
          </div>

          <MiniLineSparkline
            values={weekData.map((d) => d.hours)}
            labels={weekData.map((d) => d.label)}
          />
        </div>

        {/* 4. WEEKLY TARGET */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <Target className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold tracking-wider uppercase text-slate-900 dark:text-white">
                  Weekly Target
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {profile.weeklyTestGoal} tests target
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {weeklyTargetPct >= 100 ? 'Completed' : 'In Progress'}
            </span>
          </div>

          <div className="mt-6 flex items-center justify-between gap-4">
            <div>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {weeklyTestsCount}
                <span className="text-lg font-bold text-slate-400"> / {profile.weeklyTestGoal}</span>
              </div>
              <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                <span>{weeklyTargetPct >= 100 ? 'Goal achieved!' : `${Math.max(0, profile.weeklyTestGoal - weeklyTestsCount)} tests remaining`}</span>
              </div>
            </div>
            <CircularRing
              percent={weeklyTargetPct}
              title="Progress"
              subtitle={`${weeklyTargetPct}%`}
            />
          </div>
        </div>

        {/* 5. STUDY ACTIVITY */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold tracking-wider uppercase text-slate-900 dark:text-white">
                  Study Activity
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Weekly active cadence</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {activeDaysCount > 0 ? 'Streak Active' : 'Start Today'}
            </span>
          </div>

          <div className="mt-6 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {activeDaysCount}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Days
                </span>
              </div>
              <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {Object.keys(profile.flashcardProgress).length} flashcards reviewed
              </div>
            </div>
            <CircularRing
              percent={Math.round((activeDaysCount / 7) * 100)}
              title="Active"
              subtitle={`${activeDaysCount}/7`}
            />
          </div>
        </div>

        {/* 6. RECENT ACTIVITY */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <History className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold tracking-wider uppercase text-slate-900 dark:text-white">
                  Recent Activity
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Latest submissions & tests</p>
              </div>
            </div>
          </div>

          {recentActivity.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-4">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                No completed tests or assignments yet.
              </p>
              <button
                onClick={() => onNavigate('topic')}
                className="rounded-lg bg-emerald-500/12 px-3.5 py-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors"
              >
                Choose a Family Medicine Topic
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentActivity.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.route)}
                  className="w-full text-left rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-[#111724] px-3.5 py-2.5 flex items-center justify-between gap-3 hover:border-emerald-500/40 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Bookmark className="h-4 w-4 text-emerald-500 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.kind} · {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={`text-[11px] font-semibold ${item.passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'}`}>
                      {item.status}
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                      {item.scoreText}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Personalized Study Recommendations Strip */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Personalized Study Recommendations
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tailored next steps based on your Family Medicine curriculum coverage and assessment scores
            </p>
          </div>
          <button
            onClick={() => onNavigate('progress')}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
          >
            Full Analytics & AI Coach →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {recommendations.slice(0, 4).map((rec) => {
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
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#111724] p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold mb-1.5">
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
                      {rec.priority === 'high' ? 'High Priority' : rec.priority === 'medium' ? 'Recommended' : 'Maintain'}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {rec.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {rec.reason}
                  </p>
                </div>

                <button
                  onClick={() => onNavigate(targetRoute, rec.moduleId)}
                  className="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500/12 px-3 py-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white transition-colors"
                >
                  <span>{rec.actionLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
