import React, { useState, useEffect, useMemo } from 'react';
import { PARTICLES, Particle } from '../data/particlesData';
import { PRESET_HADRONS } from '../data/hadronsData';
import { REACTION_PROCESSES } from '../data/reactionsData';
import { TIMELINE_DATA } from '../data/timelineData';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import { ParticleSymbol } from './ParticleSymbol';
import { Search, X, ArrowRight, BookOpen } from 'lucide-react';
import { AppTab } from './Header';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectParticle: (particle: Particle) => void;
  onNavigateTab: (tab: AppTab) => void;
  onSelectHadron?: (hadronId: string) => void;
  onSelectReaction?: (reactionId: string) => void;
  onSelectGlossaryTerm?: (termId: string) => void;
}

type SearchResultItem =
  | { kind: 'particle'; id: string; title: string; subtitle: string; symbol: string; meta: string; payload: Particle }
  | { kind: 'hadron'; id: string; title: string; subtitle: string; symbol: string; meta: string; hadronId: string }
  | { kind: 'reaction'; id: string; title: string; subtitle: string; meta: string; reactionId: string }
  | { kind: 'milestone'; id: string; title: string; subtitle: string; year: number; meta: string }
  | { kind: 'glossary'; id: string; title: string; subtitle: string; meta: string; termId: string };

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectParticle,
  onNavigateTab,
  onSelectHadron,
  onSelectReaction,
  onSelectGlossaryTerm,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  // Reset search query & cursor whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [isOpen]);

  const items = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    const list: SearchResultItem[] = [];

    PARTICLES.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.symbol.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.forceOrRole.toLowerCase().includes(q)
    )
      .slice(0, 5)
      .forEach((p) => {
        list.push({
          kind: 'particle',
          id: `p-${p.id}`,
          title: p.name,
          subtitle: `${p.mass} · ${p.charge}`,
          symbol: p.symbol,
          meta: p.category.replace('_', ' '),
          payload: p,
        });
      });

    PRESET_HADRONS.filter(
      (h) =>
        !q ||
        h.name.toLowerCase().includes(q) ||
        h.symbol.toLowerCase().includes(q) ||
        h.quarks.join('').toLowerCase().includes(q)
    )
      .slice(0, 3)
      .forEach((h) => {
        list.push({
          kind: 'hadron',
          id: `h-${h.id}`,
          title: h.name,
          subtitle: `[${h.quarks.join(' ')}] · ${h.mass}`,
          symbol: h.symbol,
          meta: 'Hadron',
          hadronId: h.id,
        });
      });

    REACTION_PROCESSES.filter(
      (r) =>
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.equation.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
    )
      .slice(0, 3)
      .forEach((r) => {
        list.push({
          kind: 'reaction',
          id: `r-${r.id}`,
          title: r.name,
          subtitle: r.equation,
          meta: 'Feynman',
          reactionId: r.id,
        });
      });

    TIMELINE_DATA.filter(
      (m) =>
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.particle.toLowerCase().includes(q) ||
        m.year.toString().includes(q) ||
        (m.nobelLaureates && m.nobelLaureates.toLowerCase().includes(q))
    )
      .slice(0, 3)
      .forEach((m) => {
        list.push({
          kind: 'milestone',
          id: `m-${m.id}`,
          title: m.title,
          subtitle: `${m.particle} · ${m.facility}`,
          year: m.year,
          meta: 'Milestone',
        });
      });

    GLOSSARY_TERMS.filter(
      (g) =>
        !q ||
        g.term.toLowerCase().includes(q) ||
        g.shortDefinition.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
    )
      .slice(0, 4)
      .forEach((g) => {
        list.push({
          kind: 'glossary',
          id: `g-${g.id}`,
          title: g.term,
          subtitle: g.shortDefinition,
          meta: 'Glossary',
          termId: g.id,
        });
      });

    return list;
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const executeItem = (item: SearchResultItem) => {
    if (item.kind === 'particle') {
      onSelectParticle(item.payload);
      onClose();
    } else if (item.kind === 'hadron') {
      if (onSelectHadron) onSelectHadron(item.hadronId);
      onNavigateTab('hadron');
      onClose();
    } else if (item.kind === 'reaction') {
      if (onSelectReaction) onSelectReaction(item.reactionId);
      onNavigateTab('feynman');
      onClose();
    } else if (item.kind === 'milestone') {
      onNavigateTab('timeline');
      onClose();
    } else if (item.kind === 'glossary') {
      if (onSelectGlossaryTerm) onSelectGlossaryTerm(item.termId);
      onNavigateTab('glossary');
      onClose();
    }
  };

  // Keyboard navigation: Escape, ArrowDown, ArrowUp, Enter (Cmd+K handled solely by App.tsx to prevent double toggle)
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (items.length > 0 ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (items.length > 0 ? (prev - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[activeIndex]) {
        e.preventDefault();
        executeItem(items[activeIndex]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, items, activeIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-20 bg-slate-900/25 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Global search palette"
    >
      <div
        className="neu-raised-lg w-full max-w-2xl rounded-3xl overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="p-4 border-b border-slate-300/60">
          <div className="neu-input flex items-center gap-3 rounded-2xl px-4 py-3">
            <Search className="h-4 w-4 text-blue-600 shrink-0" />
            <input
              type="text"
              autoFocus
              placeholder="Search particles, hadrons, Feynman diagrams, or milestones..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none font-mono"
            />
            <button
              onClick={onClose}
              className="neu-btn flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 cursor-pointer"
              aria-label="Close search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="overflow-y-auto p-4 space-y-2 text-xs">
          {items.length > 0 ? (
            items.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => executeItem(item)}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-left transition-all cursor-pointer ${
                    isSelected ? 'neu-btn-active' : 'hover:bg-white/40'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {item.kind === 'particle' && (
                      <span className="neu-raised-sm flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm text-blue-700">
                        <ParticleSymbol symbol={item.symbol} />
                      </span>
                    )}
                    {item.kind === 'hadron' && (
                      <span className="neu-raised-sm flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs text-violet-700">
                        <ParticleSymbol symbol={item.symbol} />
                      </span>
                    )}
                    {item.kind === 'milestone' && (
                      <span className="neu-raised-sm flex h-9 w-11 shrink-0 items-center justify-center rounded-xl font-mono text-[11px] font-bold text-amber-700 tabular-nums">
                        {item.year}
                      </span>
                    )}
                    {item.kind === 'reaction' && (
                      <span className="neu-raised-sm flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold text-emerald-700">
                        f(x)
                      </span>
                    )}
                    {item.kind === 'glossary' && (
                      <span className="neu-raised-sm flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-blue-700">
                        <BookOpen className="h-4 w-4" />
                      </span>
                    )}

                    <div className="min-w-0">
                      <span className="font-bold text-slate-800 block truncate">{item.title}</span>
                      <span className="text-[11px] text-slate-500 font-mono block truncate">
                        {item.subtitle}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 text-[11px] font-mono text-slate-500 capitalize">
                    <span>{item.meta}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                </button>
              );
            })
          ) : (
            <div className="neu-inset rounded-2xl py-10 px-4 text-center text-slate-500 font-mono">
              No matching particle, hadron, Feynman process, or milestone found for "{query}".
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div className="flex items-center justify-between border-t border-slate-300/60 px-5 py-3 text-[11px] font-mono text-slate-500">
          <span>↑ ↓ to navigate · Enter to open</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
};
