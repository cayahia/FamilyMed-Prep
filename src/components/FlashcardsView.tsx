import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  Loader2,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import { FLASHCARDS } from '../data/flashcardsAndTeasers';
import { CURRICULUM_MODULES, getModuleById } from '../data/curriculum';
import { useStudy } from '../context/StudyContext';
import { Flashcard } from '../types';
import {
  ApiValidationError,
  generateStudyItemsOffline,
  parseApiJsonResponse,
} from '../lib/offlineEngine';
import { formatReadableError } from '../lib/firebase';

export const FlashcardsView: React.FC = () => {
  const { profile, rateFlashcard, addCustomFlashcards, isAppOfflineMode } = useStudy();
  const [moduleFilter, setModuleFilter] = useState<string>('ALL');
  const [dueOnly, setDueOnly] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const allCards = useMemo(
    () => [...FLASHCARDS, ...profile.customFlashcards],
    [profile.customFlashcards]
  );

  const filteredCards = useMemo(() => {
    const now = new Date();
    return allCards.filter((card) => {
      if (moduleFilter !== 'ALL' && card.moduleId !== moduleFilter) return false;
      if (dueOnly) {
        const prog = profile.flashcardProgress[card.id];
        if (prog && new Date(prog.nextReviewAt) > now) return false;
      }
      return true;
    });
  }, [allCards, dueOnly, moduleFilter, profile.flashcardProgress]);

  const safeIndex = filteredCards.length > 0 ? Math.min(cardIndex, filteredCards.length - 1) : 0;
  const currentCard: Flashcard | undefined = filteredCards[safeIndex];
  const currentProg = currentCard ? profile.flashcardProgress[currentCard.id] : undefined;

  const dueTotalCount = useMemo(() => {
    const now = new Date();
    return allCards.filter((c) => {
      const p = profile.flashcardProgress[c.id];
      return !p || new Date(p.nextReviewAt) <= now;
    }).length;
  }, [allCards, profile.flashcardProgress]);

  const handleRate = async (rating: 'again' | 'hard' | 'good' | 'easy') => {
    if (!currentCard) return;
    await rateFlashcard(currentCard.id, currentCard.moduleId, rating);
    setFlipped(false);
    setCardIndex((prev) => (filteredCards.length <= 1 ? 0 : (prev + 1) % filteredCards.length));
  };

  const handleGenerateFlashcards = async () => {
    const targetMod = moduleFilter === 'ALL' ? getModuleById('adult-med') : getModuleById(moduleFilter);
    setGenerating(true);
    setGenError(null);
    try {
      let items: Flashcard[] = [];
      if (isAppOfflineMode) {
        items = generateStudyItemsOffline({
          moduleId: targetMod.id,
          moduleTitle: `${targetMod.code} ${targetMod.title}`,
          kind: 'flashcard',
          count: 5,
        }).items as Flashcard[];
      } else {
        try {
          const res = await fetch('/api/generate-study-items', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              moduleId: targetMod.id,
              moduleTitle: `${targetMod.code} ${targetMod.title}`,
              kind: 'flashcard',
              count: 5,
            }),
          });
          const data = await parseApiJsonResponse(res, 'Could not generate flashcards.');
          items = Array.isArray(data.items) ? (data.items as Flashcard[]) : [];
        } catch (err) {
          if (err instanceof ApiValidationError) {
            throw err;
          }
          items = generateStudyItemsOffline({
            moduleId: targetMod.id,
            moduleTitle: `${targetMod.code} ${targetMod.title}`,
            kind: 'flashcard',
            count: 5,
          }).items as Flashcard[];
        }
      }
      if (items.length === 0) throw new Error('No flashcards returned.');
      await addCustomFlashcards(items);
      setModuleFilter(targetMod.id);
      setDueOnly(false);
      setCardIndex(0);
      setFlipped(false);
    } catch (err) {
      setGenError(formatReadableError(err, 'Generation failed.'));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-500">
            SM-2 Spaced Repetition · All 19 Modules
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            High-Yield Family Medicine Flashcards
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {allCards.length} total cards · {dueTotalCount} due for review · {Object.keys(profile.flashcardProgress).length} studied
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              setDueOnly((d) => !d);
              setCardIndex(0);
              setFlipped(false);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
              dueOnly
                ? 'border-emerald-500 bg-emerald-500 text-white'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] text-slate-700 dark:text-slate-200'
            }`}
          >
            Due Queue ({dueTotalCount})
          </button>

          <select
            value={moduleFilter}
            onChange={(e) => {
              setModuleFilter(e.target.value);
              setCardIndex(0);
              setFlipped(false);
            }}
            aria-label="Filter flashcards by module"
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="ALL">All Modules ({allCards.length})</option>
            {CURRICULUM_MODULES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.code} {m.shortTitle}
              </option>
            ))}
          </select>

          <button
            onClick={() => void handleGenerateFlashcards()}
            disabled={generating}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            <span>+5 AI Cards</span>
          </button>
        </div>
      </div>

      {genError && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-500 break-words [overflow-wrap:anywhere] overflow-hidden">
          {genError}
        </div>
      )}

      {/* Main Flashcard Stage */}
      {!currentCard ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-10 text-center space-y-3">
          <Layers className="h-10 w-10 text-emerald-500 mx-auto" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            All Caught Up in This Filter!
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No cards match the current Due / Module filter. Switch to All Modules or generate 5 fresh AI cards.
          </p>
          <button
            onClick={() => {
              setDueOnly(false);
              setModuleFilter('ALL');
            }}
            className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-white"
          >
            Show All Flashcards
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Card Counter & Navigation */}
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              Card {safeIndex + 1} of {filteredCards.length} ·{' '}
              <strong className="text-emerald-600 dark:text-emerald-400">
                {getModuleById(currentCard.moduleId).code} {getModuleById(currentCard.moduleId).shortTitle}
              </strong>
            </span>
            {currentProg && (
              <span>
                Interval: {currentProg.intervalDays}d · Last rated: {currentProg.lastRating}
              </span>
            )}
          </div>

          {/* 3D Flip Surface */}
          <div
            onClick={() => setFlipped((f) => !f)}
            className="perspective-1000 cursor-pointer select-none"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
          >
            <div
              className={`relative min-h-[310px] w-full transition-transform duration-500 preserve-3d ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front */}
              <div className="absolute inset-0 backface-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] p-7 sm:p-10 flex flex-col justify-between shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-400">
                  <span>{currentCard.subtopic}</span>
                  <span>{currentCard.curriculumRef}</span>
                </div>

                <div className="my-auto py-4 text-center">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                    {currentCard.front}
                  </h2>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>Click or press Space to reveal board answer</span>
                </div>
              </div>

              {/* Back */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border border-emerald-500/50 bg-slate-50 dark:bg-[#13202E] p-7 sm:p-10 flex flex-col justify-between shadow-sm overflow-y-auto">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <span>Answer · {currentCard.subtopic}</span>
                  <span>{currentCard.curriculumRef}</span>
                </div>

                <div className="my-auto py-4 space-y-4">
                  <div className="text-sm sm:text-base font-medium text-slate-900 dark:text-white whitespace-pre-line leading-relaxed">
                    {currentCard.back}
                  </div>
                  <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-xs text-blue-900 dark:text-blue-200">
                    <strong>Clinical Pearl: </strong>
                    {currentCard.clinicalPearl}
                  </div>
                </div>

                <div className="text-center text-[11px] text-slate-400">
                  Rate your recall below to schedule next review
                </div>
              </div>
            </div>
          </div>

          {/* SM-2 Rating Controls + Prev/Next */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setFlipped(false);
                  setCardIndex((i) => (i - 1 + filteredCards.length) % filteredCards.length);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <button
                onClick={() => {
                  setFlipped(false);
                  setCardIndex((i) => (i + 1) % filteredCards.length);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161E2E] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 w-full sm:w-auto">
              <button
                onClick={() => void handleRate('again')}
                className="rounded-xl bg-rose-500/15 border border-rose-500/30 px-3.5 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white transition-colors"
              >
                Again (10m)
              </button>
              <button
                onClick={() => void handleRate('hard')}
                className="rounded-xl bg-amber-500/15 border border-amber-500/30 px-3.5 py-2 text-xs font-bold text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-white transition-colors"
              >
                Hard (1d)
              </button>
              <button
                onClick={() => void handleRate('good')}
                className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white transition-colors"
              >
                Good (1–4d)
              </button>
              <button
                onClick={() => void handleRate('easy')}
                className="rounded-xl bg-blue-500/15 border border-blue-500/30 px-3.5 py-2 text-xs font-bold text-blue-600 dark:text-blue-400 hover:bg-blue-500 hover:text-white transition-colors"
              >
                Easy (3d+)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
