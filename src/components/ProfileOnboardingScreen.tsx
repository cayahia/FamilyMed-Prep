import React, { useState } from 'react';
import { ArrowRight, Calendar, GraduationCap, Loader2, LogOut, UserCheck } from 'lucide-react';
import { useStudy } from '../context/StudyContext';

const TRAINING_LEVELS = [
  'Medical Student (Clinical Rotation)',
  'House Officer / Intern',
  'Family Medicine Resident — Year 1',
  'Family Medicine Resident — Year 2',
  'Family Medicine Resident — Year 3',
  'Medical Officer / Membership Candidate',
];

function defaultExamDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 180);
  return d.toISOString().slice(0, 10);
}

export const ProfileOnboardingScreen: React.FC = () => {
  const { user, completeOnboarding, signOutUser } = useStudy();
  const [name, setName] = useState(user?.displayName || '');
  const [trainingLevel, setTrainingLevel] = useState(TRAINING_LEVELS[2]);
  const [institution, setInstitution] = useState('');
  const [targetExamDate, setTargetExamDate] = useState(defaultExamDate);
  const [weeklyTestGoal, setWeeklyTestGoal] = useState('15');
  const [weeklyStudyHoursGoal, setWeeklyStudyHoursGoal] = useState('7');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name to personalize your profile.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await completeOnboarding({
        name: name.trim(),
        trainingLevel,
        institution: institution.trim(),
        targetExamDate,
        weeklyTestGoal: Number(weeklyTestGoal) || 15,
        weeklyStudyHoursGoal: Number(weeklyStudyHoursGoal) || 7,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B101B] p-4 sm:p-6">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-7 sm:p-9 shadow-xl space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500 shrink-0">
              <UserCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-500">
                Complete Your Candidate Profile
              </div>
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Set Up Your Name & Study Goals
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Signed in as {user?.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void signOutUser()}
            className="text-xs font-medium text-slate-400 hover:text-rose-500 inline-flex items-center gap-1 shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Your Full Name / Preferred Title *
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dr. Kwame Boateng or Ama Mensah"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B101B] px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                <span className="inline-flex items-center gap-1">
                  <GraduationCap className="h-3.5 w-3.5 text-emerald-500" />
                  Training Stage
                </span>
              </label>
              <select
                value={trainingLevel}
                onChange={(e) => setTrainingLevel(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B101B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
              >
                {TRAINING_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Hospital / Medical School (Optional)
              </label>
              <input
                type="text"
                maxLength={120}
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="e.g. Korle Bu Teaching Hospital"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B101B] px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-emerald-500" />
                  Target Exam Date
                </span>
              </label>
              <input
                type="date"
                value={targetExamDate}
                onChange={(e) => setTargetExamDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B101B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Weekly Tests Goal
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={weeklyTestGoal}
                onChange={(e) => setWeeklyTestGoal(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B101B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Weekly Study Hours
              </label>
              <input
                type="number"
                min={1}
                max={168}
                value={weeklyStudyHoursGoal}
                onChange={(e) => setWeeklyStudyHoursGoal(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B101B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-500 break-words [overflow-wrap:anywhere] overflow-hidden">
              {error}
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-600 transition-colors shadow-sm disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving Profile...</span>
                </>
              ) : (
                <>
                  <span>Enter Study Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
