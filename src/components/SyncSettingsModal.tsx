import React, { useEffect, useState } from 'react';
import { Check, Cloud, LogIn, LogOut, Smartphone, Wifi, WifiOff, X } from 'lucide-react';
import { useStudy } from '../context/StudyContext';

interface SyncSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

const TRAINING_LEVELS = [
  'Medical Student (Clinical Rotation)',
  'House Officer / Intern',
  'Family Medicine Resident — Year 1',
  'Family Medicine Resident — Year 2',
  'Family Medicine Resident — Year 3',
  'Medical Officer / Membership Candidate',
];

export const SyncSettingsModal: React.FC<SyncSettingsModalProps> = ({ open, onClose }) => {
  const {
    profile,
    user,
    syncError,
    signInWithGoogle,
    signOutUser,
    updateProfileSettings,
    isAppEnvironment,
    isOnline,
    offlineModeEnabled,
    setOfflineModeEnabled,
    isAppOfflineMode,
  } = useStudy();
  const [name, setName] = useState(profile.name);
  const [trainingLevel, setTrainingLevel] = useState(profile.trainingLevel || TRAINING_LEVELS[2]);
  const [institution, setInstitution] = useState(profile.institution || '');
  const [targetExamDate, setTargetExamDate] = useState(profile.targetExamDate);
  const [weeklyTestGoal, setWeeklyTestGoal] = useState(String(profile.weeklyTestGoal));
  const [weeklyStudyHoursGoal, setWeeklyStudyHoursGoal] = useState(String(profile.weeklyStudyHoursGoal));
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setName(profile.name);
      setTrainingLevel(profile.trainingLevel || TRAINING_LEVELS[2]);
      setInstitution(profile.institution || '');
      setTargetExamDate(profile.targetExamDate);
      setWeeklyTestGoal(String(profile.weeklyTestGoal));
      setWeeklyStudyHoursGoal(String(profile.weeklyStudyHoursGoal));
    }
  }, [
    open,
    profile.institution,
    profile.name,
    profile.targetExamDate,
    profile.trainingLevel,
    profile.weeklyStudyHoursGoal,
    profile.weeklyTestGoal,
  ]);

  if (!open) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfileSettings({
        name,
        trainingLevel,
        institution,
        targetExamDate,
        weeklyTestGoal: Number(weeklyTestGoal) || 15,
        weeklyStudyHoursGoal: Number(weeklyStudyHoursGoal) || 7,
      });
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    try {
      await signInWithGoogle();
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Profile, Device Sync & Study Goals
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your session stays saved on this device until you sign out
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cloud Account Section */}
        <div className="mb-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] p-4">
          {user ? (
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                  <Cloud className="h-4 w-4 shrink-0" />
                  <span>Cloud Sync Active · Device Saved</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 break-all mt-0.5">
                  Signed in as {user.email || user.displayName}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-500 mt-1">
                  You will remain signed in on this browser until you click Sign Out.
                </p>
              </div>
              <button
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-rose-500/10 hover:text-rose-500 whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Sign in to Sync Across Devices
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Keep quizzes, flashcards, assignments, and progress synced seamlessly.
                </p>
              </div>
              <button
                onClick={() => void handleGoogleSignIn()}
                disabled={authLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" />
                {authLoading ? 'Connecting...' : 'Sign In with Google'}
              </button>
            </div>
          )}
          {syncError && <p className="mt-2 text-xs text-rose-500">{syncError}</p>}
        </div>

        {/* App-Only Offline Mode Section */}
        {isAppEnvironment && (
          <div className="mb-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] p-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                {isAppOfflineMode ? (
                  <WifiOff className="h-4 w-4 text-amber-500 shrink-0" />
                ) : (
                  <Wifi className="h-4 w-4 text-emerald-500 shrink-0" />
                )}
                <span>App Offline Mode</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {!isOnline
                  ? 'No internet connection detected. Quizzes, automarking, and autogeneration are running locally.'
                  : 'Use on-device automarking, autogeneration, and cached progress without internet.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOfflineModeEnabled(!offlineModeEnabled)}
              disabled={!isOnline}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 ${
                isAppOfflineMode
                  ? 'bg-amber-500 text-white hover:bg-amber-600'
                  : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500'
              }`}
            >
              {!isOnline ? 'Auto-Active' : offlineModeEnabled ? 'Enabled' : 'Enable'}
            </button>
          </div>
        )}

        {/* Profile & Goals Form */}
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Candidate Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B101B] px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Training Stage
              </label>
              <select
                value={trainingLevel}
                onChange={(e) => setTrainingLevel(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B101B] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
              >
                {TRAINING_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Hospital / Medical School
              </label>
              <input
                type="text"
                maxLength={120}
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B101B] px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Target Membership Exam Date
              </label>
              <input
                type="date"
                value={targetExamDate}
                onChange={(e) => setTargetExamDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B101B] px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Weekly Tests Goal
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={weeklyTestGoal}
                onChange={(e) => setWeeklyTestGoal(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B101B] px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Weekly Study Hours Goal
              </label>
              <input
                type="number"
                min={1}
                max={168}
                value={weeklyStudyHoursGoal}
                onChange={(e) => setWeeklyStudyHoursGoal(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B101B] px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            {savedMsg && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-500">
                <Check className="h-4 w-4" />
                Settings Saved
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-500 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-600 transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
