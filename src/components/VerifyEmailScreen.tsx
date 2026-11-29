import React, { useState } from 'react';
import { CheckCircle2, Loader2, LogOut, MailCheck, RefreshCw } from 'lucide-react';
import { useStudy } from '../context/StudyContext';

export const VerifyEmailScreen: React.FC = () => {
  const { user, resendVerificationEmail, refreshVerificationStatus, signOutUser } = useStudy();
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleCheck = async () => {
    setChecking(true);
    setStatusMsg(null);
    try {
      const verified = await refreshVerificationStatus();
      if (!verified) {
        setStatusMsg('Email not yet verified. Please click the verification link sent to your inbox, then try again.');
      }
    } finally {
      setChecking(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setStatusMsg(null);
    try {
      await resendVerificationEmail();
      setStatusMsg('A fresh verification link has been sent to your email.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to resend verification email right now.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B101B] p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-8 text-center space-y-5 shadow-xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
          <MailCheck className="h-7 w-7" />
        </div>

        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Verify Your Email Address
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
            We sent a verification link to{' '}
            <strong className="text-slate-900 dark:text-white">{user?.email}</strong>. Open the link to secure and sync your FamilyMed Prep account across devices.
          </p>
        </div>

        {statusMsg && (
          <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-2.5 text-xs text-blue-600 dark:text-blue-300">
            {statusMsg}
          </div>
        )}

        <div className="space-y-2.5">
          <button
            onClick={() => void handleCheck()}
            disabled={checking}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-600 transition-colors disabled:opacity-60"
          >
            {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            <span>I&apos;ve Verified — Continue</span>
          </button>

          <button
            onClick={() => void handleResend()}
            disabled={resending}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
            <span>Resend Verification Email</span>
          </button>

          <button
            onClick={() => void signOutUser()}
            className="w-full inline-flex items-center justify-center gap-1.5 pt-2 text-xs font-medium text-slate-500 hover:text-rose-500"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out / Switch Account</span>
          </button>
        </div>
      </div>
    </div>
  );
};
