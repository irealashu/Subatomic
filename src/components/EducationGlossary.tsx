import React, { useState, useMemo, useEffect } from 'react';
import {
  GLOSSARY_TERMS,
  GLOSSARY_CATEGORIES,
  GlossaryCategory,
  GlossaryLevel,
  GlossaryEntry,
} from '../data/glossaryData';
import { PARTICLES } from '../data/particlesData';
import { ParticleSymbol } from './ParticleSymbol';
import { AppTab } from './Header';
import { BookOpen, Search, ArrowUpRight, Lightbulb, Compass, X } from 'lucide-react';

interface EducationGlossaryProps {
  onSelectParticle: (particleId: string) => void;
  onNavigateTab: (tab: AppTab) => void;
  initialTermId?: string | null;
}

const LEVELS: ('All' | GlossaryLevel)[] = ['All', 'Beginner', 'Intermediate', 'Advanced'];

const LEVEL_COLOR: Record<GlossaryLevel, string> = {
  Beginner: 'text-emerald-700',
  Intermediate: 'text-blue-700',
  Advanced: 'text-violet-700',
};

export const EducationGlossary: React.FC<EducationGlossaryProps> = ({
  onSelectParticle,
  onNavigateTab,
  initialTermId,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<'All' | GlossaryCategory>('All');
  const [activeLevel, setActiveLevel] = useState<'All' | GlossaryLevel>('All');
  const [activeLetter, setActiveLetter] = useState<string | null>(null);
  const [selectedTermId, setSelectedTermId] = useState<string>(
    initialTermId || GLOSSARY_TERMS[0].id
  );

  // Sync deep-link selection from global search
  useEffect(() => {
    if (initialTermId && GLOSSARY_TERMS.some((t) => t.id === initialTermId)) {
      setSelectedTermId(initialTermId);
      setActiveCategory('All');
      setActiveLevel('All');
      setActiveLetter(null);
      setSearchQuery('');
    }
  }, [initialTermId]);

  // Quick particle lookup map by ID
  const particleMap = useMemo(() => {
    const map = new Map<string, (typeof PARTICLES)[number]>();
    PARTICLES.forEach((p) => map.set(p.id, p));
    return map;
  }, []);

  // Available starting letters across all glossary terms
  const availableLetters = useMemo(() => {
    const letters = new Set<string>();
    GLOSSARY_TERMS.forEach((entry) => letters.add(entry.term[0].toUpperCase()));
    return Array.from(letters).sort();
  }, []);

  // Filtered glossary terms sorted alphabetically
  const filteredTerms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...GLOSSARY_TERMS]
      .filter((entry) => {
        if (activeCategory !== 'All' && entry.category !== activeCategory) return false;
        if (activeLevel !== 'All' && entry.level !== activeLevel) return false;
        if (activeLetter && entry.term[0].toUpperCase() !== activeLetter) return false;
        if (!q) return true;

        const linkedParticleMatch = entry.relatedParticleIds.some((pid) => {
          const p = particleMap.get(pid);
          return p && (p.name.toLowerCase().includes(q) || p.symbol.toLowerCase().includes(q));
        });

        return (
          entry.term.toLowerCase().includes(q) ||
          entry.shortDefinition.toLowerCase().includes(q) ||
          entry.explanation.toLowerCase().includes(q) ||
          entry.category.toLowerCase().includes(q) ||
          linkedParticleMatch
        );
      })
      .sort((a, b) => a.term.localeCompare(b.term));
  }, [searchQuery, activeCategory, activeLevel, activeLetter, particleMap]);

  const activeEntry: GlossaryEntry = useMemo(() => {
    const exact = GLOSSARY_TERMS.find((t) => t.id === selectedTermId);
    if (exact) return exact;
    return filteredTerms[0] || GLOSSARY_TERMS[0];
  }, [selectedTermId, filteredTerms]);

  const clearFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
    setActiveLevel('All');
    setActiveLetter(null);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    activeCategory !== 'All' ||
    activeLevel !== 'All' ||
    activeLetter !== null;

  return (
    <section className="space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
            <BookOpen className="h-3.5 w-3.5 text-blue-600" />
            <span className="font-semibold text-blue-700">Quantum Foundations</span>
            <span aria-hidden="true">·</span>
            <span>{GLOSSARY_TERMS.length} Core Concepts Linked to Particles</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
            Education Glossary
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Plain-language definitions, intuitive analogies, and direct particle links to help newcomers navigate the vocabulary of quantum mechanics and the Standard Model.
          </p>
        </div>

        {/* Search Input */}
        <div className="w-full lg:w-80">
          <div className="neu-input flex items-center gap-2.5 rounded-2xl px-4 py-2.5">
            <Search className="h-4 w-4 text-blue-600 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter terms or particles (e.g. spin, quark)..."
              aria-label="Filter glossary terms"
              className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none font-mono"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Category, Level & A–Z Controls */}
      <div className="neu-raised rounded-3xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          {/* Category Filters */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', ...GLOSSARY_CATEGORIES] as const).map((cat) => {
              const isSelected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-all ${
                    isSelected
                      ? 'neu-btn-active text-blue-700'
                      : 'neu-btn text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Difficulty Segmented Filter */}
          <div className="neu-inset-sm rounded-2xl p-1 flex flex-wrap items-center gap-1 self-start xl:self-auto">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                onClick={() => setActiveLevel(lvl)}
                className={`rounded-xl px-3 py-1 text-[11px] font-semibold cursor-pointer transition-all ${
                  activeLevel === lvl
                    ? 'neu-raised-sm text-blue-700'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {lvl === 'All' ? 'All Levels' : lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Alphabet Quick-Jump Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-300/60">
          <div className="flex flex-wrap items-center gap-1">
            <button
              onClick={() => setActiveLetter(null)}
              className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold cursor-pointer transition-all ${
                activeLetter === null
                  ? 'neu-btn-active text-blue-700'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              A–Z
            </button>
            {availableLetters.map((letter) => (
              <button
                key={letter}
                onClick={() => setActiveLetter((prev) => (prev === letter ? null : letter))}
                className={`h-7 w-7 rounded-lg font-mono text-[11px] font-bold cursor-pointer transition-all ${
                  activeLetter === letter
                    ? 'neu-btn-active text-blue-700'
                    : 'text-slate-600 hover:text-blue-700 hover:bg-white/40'
                }`}
              >
                {letter}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-[11px] font-mono text-slate-500">
            <span>
              Showing <strong className="text-slate-700">{filteredTerms.length}</strong> of{' '}
              {GLOSSARY_TERMS.length}
            </span>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-blue-700 hover:underline font-semibold cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main 12-Column Master-Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Term Cards Grid (7 Cols) */}
        <div className="lg:col-span-7">
          {filteredTerms.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredTerms.map((entry) => {
                const isSelected = activeEntry.id === entry.id;
                const linkedParticles = entry.relatedParticleIds
                  .map((id) => particleMap.get(id))
                  .filter((p): p is NonNullable<typeof p> => Boolean(p));

                return (
                  <article
                    key={entry.id}
                    onClick={() => setSelectedTermId(entry.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedTermId(entry.id);
                      }
                    }}
                    className={`rounded-3xl p-4 sm:p-5 text-left cursor-pointer transition-all flex flex-col justify-between gap-3.5 ${
                      isSelected
                        ? 'neu-btn-active ring-2 ring-blue-600/35'
                        : 'neu-raised hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-sm font-extrabold text-slate-800 leading-snug">
                          {entry.term}
                        </h2>
                        {entry.notation && (
                          <span className="neu-inset-sm rounded-lg px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-700 shrink-0">
                            {entry.notation}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[10px] font-mono">
                        <span className="text-slate-500">{entry.category}</span>
                        <span aria-hidden="true" className="text-slate-400">
                          ·
                        </span>
                        <span className={`font-semibold ${LEVEL_COLOR[entry.level]}`}>
                          {entry.level}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {entry.shortDefinition}
                      </p>
                    </div>

                    {/* Direct Quick-Links to Related Particles */}
                    <div className="pt-2.5 border-t border-slate-300/60 flex flex-wrap items-center gap-1.5">
                      {linkedParticles.slice(0, 4).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectParticle(p.id);
                          }}
                          title={`Inspect ${p.name}`}
                          className="neu-btn rounded-lg px-2 py-1 flex items-center gap-1 text-[11px] font-mono font-semibold text-slate-700 hover:text-blue-700 cursor-pointer"
                        >
                          <ParticleSymbol symbol={p.symbol} />
                          <span className="hidden sm:inline text-[10px] font-sans font-medium">
                            {p.name.split(' ')[0]}
                          </span>
                        </button>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="neu-inset rounded-3xl p-10 text-center space-y-3">
              <p className="font-mono text-xs text-slate-500">
                No glossary concepts match your current filter.
              </p>
              <button
                onClick={clearFilters}
                className="neu-btn rounded-xl px-4 py-2 text-xs font-semibold text-blue-700 cursor-pointer"
              >
                Show All {GLOSSARY_TERMS.length} Terms
              </button>
            </div>
          )}
        </div>

        {/* Right: Sticky Concept Deep-Dive Reader (5 Cols) */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="neu-raised rounded-3xl p-5 sm:p-6 space-y-5">
            {/* Title & Metadata */}
            <div className="border-b border-slate-300/60 pb-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[11px] font-mono">
                  <span className="font-semibold text-slate-500">{activeEntry.category}</span>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span className={`font-bold ${LEVEL_COLOR[activeEntry.level]}`}>
                    {activeEntry.level}
                  </span>
                </div>
                {activeEntry.notation && (
                  <span className="neu-inset-sm rounded-xl px-2.5 py-1 font-mono text-xs font-bold text-blue-700">
                    {activeEntry.notation}
                  </span>
                )}
              </div>
              <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">
                {activeEntry.term}
              </h2>
              <p className="text-xs font-medium text-slate-700 leading-relaxed">
                {activeEntry.shortDefinition}
              </p>
            </div>

            {/* Full Explanation */}
            <div className="space-y-1.5">
              <h3 className="text-[11px] font-mono font-semibold text-slate-500 uppercase tracking-wider">
                How It Works
              </h3>
              <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                {activeEntry.explanation}
              </p>
            </div>

            {/* Beginner Analogy Callout */}
            <div className="neu-inset rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700">
                <Lightbulb className="h-3.5 w-3.5 shrink-0" />
                <span>Intuitive Analogy</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{activeEntry.analogy}</p>
            </div>

            {/* Related Particles (Opens ParticleDetailModal) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[11px] font-mono font-semibold text-slate-500 uppercase tracking-wider">
                  Related Particles
                </h3>
                <span className="text-[10px] font-mono text-slate-400">Click to inspect</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeEntry.relatedParticleIds.map((pid) => {
                  const p = particleMap.get(pid);
                  if (!p) return null;
                  return (
                    <button
                      key={p.id}
                      onClick={() => onSelectParticle(p.id)}
                      className="neu-btn rounded-2xl p-2.5 flex items-center gap-3 text-left cursor-pointer group"
                    >
                      <span className="neu-inset-sm flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-blue-700">
                        <ParticleSymbol symbol={p.symbol} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-bold text-slate-800 group-hover:text-blue-700 block truncate">
                          {p.name}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500 block truncate">
                          {p.mass} · {p.charge}
                        </span>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-700 shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Connected Glossary Concepts */}
            {activeEntry.relatedTermIds.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-[11px] font-mono font-semibold text-slate-500 uppercase tracking-wider">
                  See Also
                </h3>
                <div className="flex flex-wrap gap-2">
                  {activeEntry.relatedTermIds.map((tid) => {
                    const target = GLOSSARY_TERMS.find((t) => t.id === tid);
                    if (!target) return null;
                    return (
                      <button
                        key={target.id}
                        onClick={() => setSelectedTermId(target.id)}
                        className="neu-btn rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700 cursor-pointer"
                      >
                        {target.term}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Direct Jump to Hands-On Interactive Module */}
            {activeEntry.relatedLab && (
              <div className="pt-2 border-t border-slate-300/60">
                <button
                  onClick={() => onNavigateTab(activeEntry.relatedLab!.tab)}
                  className="neu-btn-primary w-full rounded-2xl px-4 py-3 flex items-center justify-center gap-2 text-xs font-bold cursor-pointer"
                >
                  <Compass className="h-4 w-4" />
                  <span>{activeEntry.relatedLab.label}</span>
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
};
