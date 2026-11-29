import React from 'react';
import {
  Activity,
  Award,
  BookOpen,
  Bookmark,
  Brain,
  ClipboardList,
  Layers,
  Library,
  LogIn,
  LogOut,
  Timer,
  X,
} from 'lucide-react';
import { AppRoute } from '../types';
import { useStudy } from '../context/StudyContext';

interface SidebarProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenSyncModal: () => void;
}

const NAV_ITEMS: Array<{ id: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: Activity },
  { id: 'practice', label: 'Practice Mode', icon: Timer },
  { id: 'topic', label: 'Topic Mode', icon: Bookmark },
  { id: 'assignments', label: 'Assignments', icon: ClipboardList },
  { id: 'exams', label: 'The Exams', icon: Award },
  { id: 'flashcards', label: 'Flashcards', icon: Layers },
  { id: 'brain-teasers', label: 'Brain Teasers', icon: Brain },
  { id: 'progress', label: 'Progress', icon: BookOpen },
  { id: 'curriculum', label: 'Curriculum', icon: Library },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  onOpenSyncModal,
}) => {
  const { user, signOutUser } = useStudy();

  const handleNav = (id: AppRoute) => {
    onNavigate(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-white dark:bg-[#111724] border-r border-slate-200 dark:border-slate-800/80">
      {/* Brand Lockup using uploaded Family Medicine Preparation logo */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-200/70 dark:border-slate-800/70">
        <button
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg"
        >
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-white p-0.5 border border-slate-200 dark:border-slate-700 shadow-sm">
            <img
              src={`${import.meta.env.BASE_URL}assets/aistudio/image_381292d7.png`}
              alt="Family Medicine Preparation Logo"
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              FamilyMed
            </div>
            <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
              Membership Prep
            </div>
          </div>
        </button>
        <button
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeRoute === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-emerald-500/12 text-emerald-600 dark:bg-slate-800/90 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon
                className={`h-[18px] w-[18px] shrink-0 ${
                  active ? 'text-emerald-500' : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Auth / Multi-Device Sync Control */}
      <div className="border-t border-slate-200/80 dark:border-slate-800/80 p-3">
        {user ? (
          <button
            onClick={() => void signOutUser()}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 transition-colors whitespace-nowrap"
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            <span>Sign Out</span>
          </button>
        ) : (
          <button
            onClick={() => {
              onCloseMobile();
              onOpenSyncModal();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors whitespace-nowrap"
          >
            <LogIn className="h-[18px] w-[18px] shrink-0" />
            <span>Sync Devices</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 z-30">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">{navContent}</aside>
        </div>
      )}
    </>
  );
};
