import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  Calendar,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Library,
  Square,
  Stethoscope,
} from 'lucide-react';
import {
  COURSE_ROTATIONS,
  CURRICULUM_MODULES,
  RECOMMENDED_TEXTBOOKS,
} from '../data/curriculum';
import { useStudy } from '../context/StudyContext';
import { AppRoute } from '../types';

interface CurriculumViewProps {
  onNavigate: (route: AppRoute, moduleId?: string) => void;
}

export const CurriculumView: React.FC<CurriculumViewProps> = ({ onNavigate }) => {
  const { profile, toggleSkill } = useStudy();
  const [tab, setTab] = useState<'syllabus' | 'skills' | 'rotations'>('syllabus');
  const [expandedModule, setExpandedModule] = useState<string>('fm-1');
  const [rotationYear, setRotationYear] = useState<1 | 2 | 3>(1);

  const totalSkillsCount = useMemo(
    () => CURRICULUM_MODULES.reduce((acc, m) => acc + m.clinicalSkills.length, 0),
    []
  );

  const completedSkillsCount = profile.completedSkills.length;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-500">
            Faculty of Family Medicine · Official 3-Year Membership Programme
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            Official Curriculum, Clinical Skills & Rotations
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            All 19 syllabus modules (Topics 1–240), 156 weeks of clinical rotations, Section 8.0 practical competencies, and board reading list.
          </p>
        </div>

        <a
          href={`${import.meta.env.BASE_URL}assets/aistudio/Family_Medicine_Membership_Curriculum_08bbbe95.pdf`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white transition-colors shrink-0"
        >
          <ExternalLink className="h-4 w-4" />
          <span>View Official Curriculum PDF</span>
        </a>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 bg-slate-200/70 dark:bg-[#161E2E] p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 w-fit">
        <button
          onClick={() => setTab('syllabus')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
            tab === 'syllabus'
              ? 'bg-white dark:bg-emerald-500 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Library className="h-3.5 w-3.5" />
          <span>19 Modules & Topics (1–240)</span>
        </button>
        <button
          onClick={() => setTab('skills')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
            tab === 'skills'
              ? 'bg-white dark:bg-emerald-500 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Stethoscope className="h-3.5 w-3.5" />
          <span>Clinical Skills Checklist ({completedSkillsCount}/{totalSkillsCount})</span>
        </button>
        <button
          onClick={() => setTab('rotations')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
            tab === 'rotations'
              ? 'bg-white dark:bg-emerald-500 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Calendar className="h-3.5 w-3.5" />
          <span>3-Year Rotations & Textbooks</span>
        </button>
      </div>

      {/* TAB 1: Syllabus Modules */}
      {tab === 'syllabus' && (
        <div className="space-y-3">
          {CURRICULUM_MODULES.map((mod) => {
            const isOpen = expandedModule === mod.id;
            return (
              <div
                key={mod.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] overflow-hidden"
              >
                <button
                  onClick={() => setExpandedModule(isOpen ? '' : mod.id)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <span>Section {mod.code}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-400">{mod.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-400">{mod.rotationWeeks} Weeks Rotation</span>
                    </div>
                    <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                      {mod.title}
                    </h2>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-5 w-5 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-slate-400 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="border-t border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4 bg-slate-50/50 dark:bg-[#111724]">
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {mod.description}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {mod.subtopics.map((sub, i) => (
                        <div
                          key={i}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-200"
                        >
                          {sub}
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        onClick={() => onNavigate('topic', mod.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600 transition-colors"
                      >
                        <span>Practice {mod.shortTitle} MCQs</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: Interactive Section 8.0 Clinical Skills Checklist */}
      {tab === 'skills' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CURRICULUM_MODULES.map((mod) => (
            <div
              key={mod.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-[11px] font-bold text-emerald-500">Section {mod.code}</div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{mod.title}</h3>
                </div>
              </div>

              <div className="space-y-2">
                {mod.clinicalSkills.map((skill, idx) => {
                  const key = `${mod.id}::${idx}`;
                  const checked = profile.completedSkills.includes(key);
                  return (
                    <button
                      key={key}
                      onClick={() => void toggleSkill(key)}
                      className={`w-full text-left flex items-start gap-2.5 rounded-xl border p-3 text-xs transition-colors ${
                        checked
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#111724] text-slate-700 dark:text-slate-300 hover:border-emerald-500/40'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span className={checked ? 'line-through opacity-80' : ''}>{skill}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: 3-Year Rotations & Textbooks */}
      {tab === 'rotations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  3-Year Clinical Posting Schedule (156 Weeks)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Section 7.0 Official Residency Rotations
                </p>
              </div>

              <div className="flex rounded-xl bg-slate-100 dark:bg-[#111724] p-1 border border-slate-200 dark:border-slate-800">
                {([1, 2, 3] as const).map((yr) => (
                  <button
                    key={yr}
                    onClick={() => setRotationYear(yr)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      rotationYear === yr
                        ? 'bg-emerald-500 text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Year {yr} (52w)
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              {COURSE_ROTATIONS.filter((r) => r.year === rotationYear).map((rot) => (
                <div
                  key={`${rot.year}-${rot.order}`}
                  className="px-4 py-3 flex items-center justify-between gap-4 text-xs bg-slate-50/50 dark:bg-[#111724]"
                >
                  <div className="flex items-center gap-3">
                    <span className="h-6 w-6 rounded-md bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 font-bold flex items-center justify-center tabular-nums">
                      {rot.order}
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {rot.department}
                    </span>
                  </div>
                  <span className="font-bold text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                    {rot.weeks} weeks
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <BookMarked className="h-5 w-5 text-emerald-500" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Core Board Textbooks & References
              </h2>
            </div>

            <div className="space-y-3">
              {RECOMMENDED_TEXTBOOKS.map((book, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111724] p-3.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
                >
                  {book}
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-blue-500/30 bg-blue-500/8 p-4 text-xs text-slate-700 dark:text-blue-100 space-y-1.5">
              <div className="font-bold text-blue-600 dark:text-blue-300">
                Section 18 Summative Exam Weighting
              </div>
              <p>
                Membership written theory combines Paper I Objective MCQs (75% weight) and Paper II Subjective Modified Essay Questions (25% weight), requiring ≥50% pass mark before Clinical OSCE & Logbook Oral defence.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
