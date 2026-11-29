/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AppRoute } from './types';
import { StudyProvider, useStudy } from './context/StudyContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { SyncSettingsModal } from './components/SyncSettingsModal';
import { DashboardView } from './components/DashboardView';
import { PracticeModeView } from './components/PracticeModeView';
import { TopicModeView } from './components/TopicModeView';
import { AssignmentsView } from './components/AssignmentsView';
import { ExamsView } from './components/ExamsView';
import { FlashcardsView } from './components/FlashcardsView';
import { BrainTeasersView } from './components/BrainTeasersView';
import { ProgressView } from './components/ProgressView';
import { CurriculumView } from './components/CurriculumView';
import { AuthScreen } from './components/AuthScreen';
import { VerifyEmailScreen } from './components/VerifyEmailScreen';
import { ProfileOnboardingScreen } from './components/ProfileOnboardingScreen';
import { OfflineIndicator } from './components/PWAInstallButton';

interface AppShellProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const AuthenticatedAppShell: React.FC<AppShellProps> = ({ darkMode, onToggleDarkMode }) => {
  const { user, authReady, profileReady, needsOnboarding } = useStudy();
  const [activeRoute, setActiveRoute] = useState<AppRoute>('dashboard');
  const [topicPreselectModuleId, setTopicPreselectModuleId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [syncModalOpen, setSyncModalOpen] = useState(false);

  const handleNavigate = (route: AppRoute, moduleId?: string) => {
    if (route === 'topic' && moduleId) {
      setTopicPreselectModuleId(moduleId);
    } else if (route !== 'topic') {
      setTopicPreselectModuleId(null);
    }
    setActiveRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-[#0B101B] text-slate-700 dark:text-slate-200 gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Restoring your saved session...
        </p>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  if (!user.emailVerified) {
    return <VerifyEmailScreen />;
  }

  if (!profileReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-[#0B101B] text-slate-700 dark:text-slate-200 gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Syncing your Family Medicine profile...
        </p>
      </div>
    );
  }

  if (needsOnboarding) {
    return <ProfileOnboardingScreen />;
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0B101B] text-slate-900 dark:text-slate-100 transition-colors">
      <Sidebar
        activeRoute={activeRoute}
        onNavigate={(route) => handleNavigate(route)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onOpenSyncModal={() => setSyncModalOpen(true)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          activeRoute={activeRoute}
          darkMode={darkMode}
          onToggleDarkMode={onToggleDarkMode}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenSyncModal={() => setSyncModalOpen(true)}
        />

        <main className="flex-1 p-5 lg:p-8">
          {activeRoute === 'dashboard' && (
            <DashboardView
              onNavigate={handleNavigate}
              onOpenSyncModal={() => setSyncModalOpen(true)}
            />
          )}
          {activeRoute === 'practice' && <PracticeModeView />}
          {activeRoute === 'topic' && (
            <TopicModeView initialModuleId={topicPreselectModuleId} />
          )}
          {activeRoute === 'assignments' && <AssignmentsView />}
          {activeRoute === 'exams' && <ExamsView />}
          {activeRoute === 'flashcards' && <FlashcardsView />}
          {activeRoute === 'brain-teasers' && <BrainTeasersView />}
          {activeRoute === 'progress' && <ProgressView onNavigate={handleNavigate} />}
          {activeRoute === 'curriculum' && <CurriculumView onNavigate={handleNavigate} />}
        </main>
      </div>

      <SyncSettingsModal
        open={syncModalOpen}
        onClose={() => setSyncModalOpen(false)}
      />
    </div>
  );
};

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('familymed_dark_mode');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('familymed_dark_mode', String(darkMode));
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  return (
    <ErrorBoundary>
      <StudyProvider>
        <AuthenticatedAppShell
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
        />
        <OfflineIndicator />
      </StudyProvider>
    </ErrorBoundary>
  );
}
