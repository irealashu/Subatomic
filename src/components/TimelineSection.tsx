import React, { useState, useMemo } from 'react';
import { TIMELINE_DATA } from '../data/timelineData';
import { Award, Building, Search, ArrowUpRight } from 'lucide-react';

interface TimelineSectionProps {
  onSelectParticle?: (particleId: string) => void;
}

export const TimelineSection: React.FC<TimelineSectionProps> = ({ onSelectParticle }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredMilestones = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TIMELINE_DATA.filter((m) => {
      const matchesCat = selectedCategory === 'all' || m.category === selectedCategory;
      const matchesSearch =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.particle.toLowerCase().includes(q) ||
        m.year.toString().includes(q) ||
        (m.nobelLaureates && m.nobelLaureates.toLowerCase().includes(q)) ||
        m.facility.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
          <span className="font-semibold text-blue-700">Chronology of Discovery</span>
          <span aria-hidden="true">·</span>
          <span>1897 Electron to 2019 Pentaquark</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
          Nobel Milestones &amp; Experimental Timeline
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Trace the landmark experiments, accelerator discoveries, and Nobel Prize breakthroughs that shaped modern particle physics.
        </p>
      </div>

      {/* Filter & Search Deck */}
      <div className="neu-raised rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['all', 'Fermion', 'Boson', 'Theory', 'Hadron'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'neu-btn-active text-blue-700'
                  : 'neu-btn text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat === 'all' ? 'All Milestones' : cat}
            </button>
          ))}
        </div>

        <div className="neu-input flex items-center rounded-xl px-3.5 py-2 w-full sm:w-72">
          <Search className="h-3.5 w-3.5 text-slate-400 mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Filter by particle, year, laureate..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none font-mono"
          />
        </div>
      </div>

      {/* Milestone Cards Grid */}
      {filteredMilestones.length === 0 ? (
        <div className="neu-inset rounded-3xl py-12 px-6 text-center text-sm font-mono text-slate-500">
          No discovery milestones match "{searchQuery}".
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredMilestones.map((m) => (
            <article key={m.id} className="neu-raised rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                      <span className="text-base font-extrabold text-blue-700 tabular-nums">
                        {m.year}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{m.category}</span>
                    </div>
                    <h2 className="text-base font-extrabold text-slate-800">{m.title}</h2>
                  </div>

                  {m.nobelPrizeYear && (
                    <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-amber-700 shrink-0">
                      <Award className="h-3.5 w-3.5 text-amber-600" />
                      <span>Nobel {m.nobelPrizeYear}</span>
                    </div>
                  )}
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">{m.summary}</p>

                <div className="neu-inset-sm rounded-2xl p-3 text-xs text-slate-600 leading-relaxed">
                  <span className="font-semibold text-slate-700">Impact: </span>
                  {m.impact}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-300/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 text-slate-600 font-mono text-[11px]">
                    <Building className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{m.facility}</span>
                  </div>
                  {m.nobelLaureates && (
                    <div className="text-[11px] font-mono text-slate-500 truncate">
                      Laureates: <strong className="text-slate-700">{m.nobelLaureates}</strong>
                    </div>
                  )}
                </div>

                {m.particleId && onSelectParticle && (
                  <button
                    onClick={() => onSelectParticle(m.particleId!)}
                    className="neu-btn flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold text-blue-700 shrink-0 cursor-pointer"
                  >
                    <span>{m.particle}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
