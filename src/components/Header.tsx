import React from 'react';
import { Cloud, CloudOff, Menu, Moon, Sun, Wifi, WifiOff } from 'lucide-react';
import { AppRoute } from '../types';
import { useStudy } from '../context/StudyContext';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  activeRoute: AppRoute;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenMobileMenu: () => void;
  onOpenSyncModal: () => void;
}

const ROUTE_TITLES: Record<AppRoute, string> = {
  dashboard: 'Dashboard',
  practice: 'Practice Mode',
  topic: 'Topic Mode',
  assignments: 'Subjective Assignments',
  exams: 'The Exams — Past & Board Papers',
  flashcards: 'Spaced-Repetition Flashcards',
  'brain-teasers': 'Clinical Brain Teasers',
  progress: 'Progress & Recommendations',
  curriculum: 'Membership Curriculum & Skills',
};

export const Header: React.FC<HeaderProps> = ({
  activeRoute,
  darkMode,
  onToggleDarkMode,
  onOpenMobileMenu,
  onOpenSyncModal,
}) => {
  const {
    profile,
    user,
    isSyncing,
    isAppEnvironment,
    isOnline,
    offlineModeEnabled,
    setOfflineModeEnabled,
    isAppOfflineMode,
  } = useStudy();
  const initial = (profile.name || 'C').replace(/^Dr\.\s*/i, '').charAt(0).toUpperCase() || 'C';

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 lg:px-8 py-3.5 bg-white/90 dark:bg-[#0B101B]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="text-sm font-medium text-slate-500 dark:text-slate-400 truncate">
          {ROUTE_TITLES[activeRoute]}
        </span>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <PWAInstallButton variant="header" />

        {/* App-Only Offline Mode Toggle (only shown in installed desktop/mobile app) */}
        {isAppEnvironment && (
          <button
            type="button"
            onClick={() => setOfflineModeEnabled(!offlineModeEnabled)}
            title={
              !isOnline
                ? 'Device offline — App Offline Mode active'
                : offlineModeEnabled
                ? 'App Offline Mode ON (click to switch to Online)'
                : 'Switch to App Offline Mode'
            }
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
              isAppOfflineMode
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161E2E] text-slate-600 dark:text-slate-300 hover:border-emerald-500/50'
            }`}
          >
            {isAppOfflineMode ? (
              <WifiOff className="h-3.5 w-3.5 text-amber-500" />
            ) : (
              <Wifi className="h-3.5 w-3.5 text-emerald-500" />
            )}
            <span className="hidden sm:inline">
              {isAppOfflineMode ? 'Offline Mode' : 'Online'}
            </span>
          </button>
        )}

        {/* Cloud Multi-Device Sync Trigger */}
        <button
          onClick={onOpenSyncModal}
          className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161E2E] text-slate-700 dark:text-slate-300 hover:border-emerald-500/50 transition-colors whitespace-nowrap shrink-0"
          title="Manage multi-device cloud sync & study goals"
        >
          {isAppOfflineMode ? (
            <>
              <CloudOff className="h-3.5 w-3.5 text-amber-500" />
              <span className="hidden sm:inline">Saved on App</span>
            </>
          ) : user ? (
            <>
              <Cloud className={`h-3.5 w-3.5 text-emerald-500 ${isSyncing ? 'animate-pulse' : ''}`} />
              <span className="hidden sm:inline">{isSyncing ? 'Syncing...' : 'Cloud Synced'}</span>
            </>
          ) : (
            <>
              <CloudOff className="h-3.5 w-3.5 text-amber-500" />
              <span className="hidden sm:inline">Sign In to Sync</span>
            </>
          )}
        </button>

        {/* User Profile Button */}
        <button
          onClick={onOpenSyncModal}
          className="flex items-center gap-2.5 rounded-lg px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap shrink-0"
        >
          <span className="hidden sm:inline text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-200 max-w-[140px] truncate">
            {profile.name}
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white shadow-xs">
            {initial}
          </span>
        </button>

        {/* Dark / Light Toggle */}
        <button
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#161E2E] text-slate-600 dark:text-slate-300 hover:border-emerald-500/50 transition-colors shrink-0"
        >
          {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-600" />}
        </button>
      </div>
    </header>
  );
};
