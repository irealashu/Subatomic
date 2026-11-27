import React, { useState, useEffect, useMemo } from 'react';
import { Particle, PARTICLES } from '../data/particlesData';
import { ParticleSymbol } from './ParticleSymbol';
import { X, ArrowRight, Copy, Check } from 'lucide-react';

interface ParticleDetailModalProps {
  particle: Particle | null;
  onClose: () => void;
  onSelectRelated?: (particleId: string) => void;
}

export const ParticleDetailModal: React.FC<ParticleDetailModalProps> = ({
  particle,
  onClose,
  onSelectRelated,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'decays' | 'couplings' | 'history'>('overview');
  const [copied, setCopied] = useState(false);

  // Reset tab when switching particles
  useEffect(() => {
    setActiveTab('overview');
    setCopied(false);
  }, [particle?.id]);

  // Close on Escape key
  useEffect(() => {
    if (!particle) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [particle, onClose]);

  // Compute physically related particles (generation partners, force mediators, same category)
  const relatedParticles = useMemo(() => {
    if (!particle) return [];
    const results: Particle[] = [];
    const addById = (id: string) => {
      if (id === particle.id) return;
      const found = PARTICLES.find((p) => p.id === id);
      if (found && !results.some((r) => r.id === found.id)) {
        results.push(found);
      }
    };

    if (particle.category === 'quark') {
      // Same generation quark partner + gluon + W boson
      PARTICLES.filter(
        (p) => p.category === 'quark' && p.generation === particle.generation && p.id !== particle.id
      ).forEach((p) => addById(p.id));
      addById('gluon');
      addById('w-boson');
      if (particle.id === 'top-quark') addById('higgs-boson');
    } else if (particle.category === 'lepton') {
      // Same generation lepton partner + W/Z/Photon
      PARTICLES.filter(
        (p) => p.category === 'lepton' && p.generation === particle.generation && p.id !== particle.id
      ).forEach((p) => addById(p.id));
      addById('w-boson');
      addById('z-boson');
      if (particle.subtype === 'charged_lepton') addById('photon');
    } else if (particle.category === 'gauge_boson') {
      if (particle.id === 'gluon') {
        addById('up-quark');
        addById('down-quark');
        addById('top-quark');
      } else if (particle.id === 'photon') {
        addById('electron');
        addById('z-boson');
        addById('higgs-boson');
      } else {
        addById('higgs-boson');
        addById('w-boson');
        addById('z-boson');
        addById('top-quark');
      }
    } else if (particle.category === 'scalar_boson') {
      addById('top-quark');
      addById('bottom-quark');
      addById('w-boson');
      addById('z-boson');
    } else {
      // BSM candidates
      PARTICLES.filter((p) => p.category === 'hypothetical' && p.id !== particle.id)
        .slice(0, 3)
        .forEach((p) => addById(p.id));
      addById('higgs-boson');
    }

    return results.slice(0, 4);
  }, [particle]);

  if (!particle) return null;

  // Consistent color scheme matching StandardModelGrid
  const getCategoryAccent = (cat: Particle['category']) => {
    switch (cat) {
      case 'quark':
        return { text: 'text-violet-700', label: 'Quark' };
      case 'lepton':
        return { text: 'text-emerald-700', label: 'Lepton' };
      case 'gauge_boson':
        return { text: 'text-rose-700', label: 'Gauge Boson' };
      case 'scalar_boson':
        return { text: 'text-amber-700', label: 'Scalar Boson' };
      case 'hypothetical':
        return { text: 'text-sky-700', label: 'Beyond Standard Model' };
    }
  };

  const accent = getCategoryAccent(particle.category);

  const handleCopySummary = () => {
    const text = `${particle.name} (${particle.symbol}) | Mass: ${particle.mass} | Charge: ${particle.charge} | Spin: ${particle.spin} | Isospin: ${particle.weakIsospin} | Lifetime: ${particle.lifetime} | Discovered: ${particle.discoveredYear === 0 ? 'Hypothesized' : particle.discoveredYear}`;
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/25 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${particle.name} details`}
    >
      <div
        className="neu-raised-lg relative w-full max-w-3xl overflow-hidden rounded-3xl flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-slate-300/60">
          <div className="flex items-center gap-4 min-w-0">
            <div
              className={`neu-inset flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl font-black ${accent.text}`}
            >
              <ParticleSymbol symbol={particle.symbol} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className={`font-semibold ${accent.text}`}>{accent.label}</span>
                {particle.generation && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Generation {particle.generation}</span>
                  </>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight truncate">
                {particle.name}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5 truncate">{particle.forceOrRole}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="neu-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 hover:text-slate-900 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Segmented Tab Bar */}
        <div className="px-6 pt-4 pb-2">
          <div className="neu-inset-sm rounded-2xl p-1.5 flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                { id: 'overview', label: 'Quantum Profile' },
                { id: 'decays', label: `Decay Modes (${particle.decayModes?.length || 0})` },
                { id: 'couplings', label: 'Gauge Couplings' },
                { id: 'history', label: 'Discovery' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  activeTab === tab.id
                    ? 'neu-raised-sm text-blue-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto px-6 py-4 space-y-6 flex-1 text-slate-700 text-sm">
          {activeTab === 'overview' && (
            <>
              <div className="neu-inset rounded-2xl p-4">
                <p className="leading-relaxed text-slate-700 text-sm">{particle.description}</p>
              </div>

              {/* Quantum Numbers Grid */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-slate-500">
                  Fundamental Quantum Numbers
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  <div className="neu-raised-sm rounded-2xl p-3.5">
                    <span className="text-[11px] font-medium text-slate-500 block">Rest Mass (m₀)</span>
                    <span className="text-sm font-mono font-bold text-slate-800 tabular-nums mt-1 block">
                      {particle.mass}
                    </span>
                  </div>

                  <div className="neu-raised-sm rounded-2xl p-3.5">
                    <span className="text-[11px] font-medium text-slate-500 block">Electric Charge (Q)</span>
                    <span className="text-sm font-mono font-bold text-blue-700 tabular-nums mt-1 block">
                      {particle.charge}
                    </span>
                  </div>

                  <div className="neu-raised-sm rounded-2xl p-3.5">
                    <span className="text-[11px] font-medium text-slate-500 block">Spin (J)</span>
                    <span className="text-sm font-mono font-bold text-emerald-700 tabular-nums mt-1 block">
                      {particle.spin}
                    </span>
                  </div>

                  <div className="neu-raised-sm rounded-2xl p-3.5">
                    <span className="text-[11px] font-medium text-slate-500 block">Mean Lifetime (τ)</span>
                    <span
                      className="text-xs font-mono font-semibold text-amber-700 mt-1 block truncate"
                      title={particle.lifetime}
                    >
                      {particle.lifetime}
                    </span>
                  </div>

                  <div className="neu-raised-sm rounded-2xl p-3.5">
                    <span className="text-[11px] font-medium text-slate-500 block">Weak Isospin (I₃)</span>
                    <span className="text-xs font-mono font-semibold text-slate-800 tabular-nums mt-1 block">
                      {particle.weakIsospin}
                    </span>
                  </div>

                  <div className="neu-raised-sm rounded-2xl p-3.5">
                    <span className="text-[11px] font-medium text-slate-500 block">
                      Hypercharge (Y<sub>W</sub>)
                    </span>
                    <span className="text-xs font-mono font-semibold text-slate-800 tabular-nums mt-1 block">
                      {particle.weakHypercharge}
                    </span>
                  </div>

                  <div className="neu-raised-sm rounded-2xl p-3.5">
                    <span className="text-[11px] font-medium text-slate-500 block">Color Charge</span>
                    <span
                      className="text-xs font-mono font-semibold text-violet-700 mt-1 block truncate"
                      title={particle.colorCharge}
                    >
                      {particle.colorCharge}
                    </span>
                  </div>

                  <div className="neu-raised-sm rounded-2xl p-3.5">
                    <span className="text-[11px] font-medium text-slate-500 block">Antiparticle</span>
                    <span
                      className="text-xs font-mono font-semibold text-rose-700 mt-1 block truncate"
                      title={particle.antiparticle}
                    >
                      {particle.antiparticle}
                    </span>
                  </div>
                </div>
              </div>

              {/* Key Physical Properties */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold text-slate-500">Key Physical Properties</h3>
                <ul className="space-y-2">
                  {particle.keyProperties.map((prop, i) => (
                    <li key={i} className="text-xs text-slate-700 leading-relaxed pl-3 border-l border-slate-300">
                      {prop}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Related Particles (Wired onSelectRelated) */}
              {onSelectRelated && relatedParticles.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-slate-300/60">
                  <h3 className="text-xs font-semibold text-slate-500">
                    Related & Interacting Particles
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {relatedParticles.map((rel) => (
                      <button
                        key={rel.id}
                        onClick={() => onSelectRelated(rel.id)}
                        className="neu-btn rounded-xl px-3 py-2.5 flex items-center gap-2.5 text-left cursor-pointer"
                      >
                        <span className="neu-inset-sm flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm text-slate-800">
                          <ParticleSymbol symbol={rel.symbol} />
                        </span>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-slate-800 block truncate">
                            {rel.name.replace(' (Hypothetical)', '')}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500 block truncate">
                            {rel.charge}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'decays' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600">
                Branching fractions and primary decay channels governed by conservation laws and phase space.
              </p>

              {particle.decayModes && particle.decayModes.length > 0 ? (
                <div className="space-y-3">
                  {particle.decayModes.map((decay, i) => (
                    <div key={i} className="neu-raised-sm rounded-2xl p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 font-mono font-bold text-slate-800">
                          <ParticleSymbol symbol={particle.symbol} />
                          <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                          <span className="text-blue-700">{decay.products.join(' + ')}</span>
                        </div>
                        <span className="text-xs font-mono font-bold text-amber-700 tabular-nums">
                          {decay.branchingRatio}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        Mechanism: <span className="text-slate-700 font-medium">{decay.type}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="neu-inset rounded-2xl p-4 text-xs text-slate-500">
                  No decay channels recorded (strictly stable particle or gauge mediator).
                </div>
              )}
            </div>
          )}

          {activeTab === 'couplings' && (
            <div className="space-y-4">
              <div className="neu-inset rounded-2xl p-4 space-y-1.5">
                <span className="text-xs font-medium text-slate-500 block">Gauge Symmetry Representation</span>
                <p className="font-mono text-sm font-bold text-blue-700">
                  {particle.gaugeGroup || (
                    <span>
                      SU(3)<sub>C</sub> × SU(2)<sub>L</sub> × U(1)<sub>Y</sub>
                    </span>
                  )}
                </p>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold text-slate-500">Permitted Interaction Vertices</h3>
                <div className="space-y-2.5">
                  {particle.feynmanInteractions.map((coupling, i) => (
                    <div
                      key={i}
                      className="neu-raised-sm rounded-2xl px-4 py-3 flex items-center gap-3 text-xs"
                    >
                      <span className="neu-inset-sm flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono font-bold text-blue-700">
                        {i + 1}
                      </span>
                      <span className="font-mono text-slate-800">{coupling}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="neu-raised-sm rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-300/60 pb-4">
                <div>
                  <span className="text-xs font-medium text-slate-500 block">Discovery Year</span>
                  <span className="text-xl font-mono font-bold text-slate-800 tabular-nums">
                    {particle.discoveredYear === 0 ? 'Hypothesized (Unobserved)' : particle.discoveredYear}
                  </span>
                </div>
                <div className="sm:text-right">
                  <span className="text-xs font-medium text-slate-500 block">Experimental Facility</span>
                  <span className="text-xs font-mono font-semibold text-blue-700">
                    {particle.discoveryFacility}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-xs font-medium text-slate-500 block">Discoverers & Theorists</span>
                <p className="text-sm font-semibold text-slate-800 mt-1">{particle.discoveredBy}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-300/60 px-6 py-4">
          <button
            onClick={handleCopySummary}
            className="neu-btn flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-slate-700 hover:text-blue-700 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied Summary</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Data</span>
              </>
            )}
          </button>

          <button
            onClick={onClose}
            className="neu-btn-primary rounded-xl px-5 py-2 text-xs font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
