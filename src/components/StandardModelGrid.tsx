import React, { useState, useMemo } from 'react';
import { Particle, PARTICLES } from '../data/particlesData';
import { ParticleSymbol } from './ParticleSymbol';
import { Search, ChevronDown, Grid, Activity } from 'lucide-react';

interface StandardModelGridProps {
  onSelectParticle: (particle: Particle) => void;
}

type DisplayMetric = 'mass' | 'charge' | 'spin' | 'isospin' | 'year' | 'lifetime';
type ForceHighlight = 'all' | 'strong' | 'electromagnetic' | 'weak' | 'higgs';
type ViewMode = 'matrix' | 'spectrum';
type SpectrumYAxis = 'charge' | 'spin' | 'year';

export const StandardModelGrid: React.FC<StandardModelGridProps> = ({ onSelectParticle }) => {
  const [displayMetric, setDisplayMetric] = useState<DisplayMetric>('mass');
  const [forceFilter, setForceFilter] = useState<ForceHighlight>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('matrix');
  const [spectrumYAxis, setSpectrumYAxis] = useState<SpectrumYAxis>('charge');
  const [showHypothetical, setShowHypothetical] = useState(false);
  const [matrixSearch, setMatrixSearch] = useState('');
  const [hoveredParticle, setHoveredParticle] = useState<Particle | null>(null);

  const byId = useMemo(() => {
    const map = new Map<string, Particle>();
    PARTICLES.forEach((p) => map.set(p.id, p));
    return map;
  }, []);

  const hypotheticalParticles = useMemo(
    () => PARTICLES.filter((p) => p.category === 'hypothetical'),
    []
  );

  const standardParticles = useMemo(
    () => PARTICLES.filter((p) => p.category !== 'hypothetical'),
    []
  );

  // Accurate force interaction matching
  const matchesForce = (p: Particle): boolean => {
    if (forceFilter === 'all') return true;
    if (forceFilter === 'strong') {
      return p.category === 'quark' || p.id === 'gluon' || p.id === 'gluino';
    }
    if (forceFilter === 'electromagnetic') {
      return p.chargeNumeric !== 0 || p.id === 'photon';
    }
    if (forceFilter === 'weak') {
      return (
        p.category === 'quark' ||
        p.category === 'lepton' ||
        p.id === 'w-boson' ||
        p.id === 'z-boson' ||
        p.id === 'higgs-boson'
      );
    }
    if (forceFilter === 'higgs') {
      return p.category !== 'hypothetical' && p.massRawMeV > 0;
    }
    return true;
  };

  const getMetricValue = (p: Particle, metric: DisplayMetric) => {
    switch (metric) {
      case 'mass':
        return p.mass.split(' ')[0] + (p.mass.includes('GeV') ? ' GeV' : p.mass.includes('MeV') ? ' MeV' : p.mass.includes('eV') ? ' eV' : '');
      case 'charge':
        return p.charge;
      case 'spin':
        return p.spin;
      case 'isospin':
        return p.weakIsospin.split(' ')[0];
      case 'year':
        return p.discoveredYear === 0 ? 'BSM' : `${p.discoveredYear}`;
      case 'lifetime':
        return p.lifetime.split('(')[0].trim();
    }
  };

  const getParticleDisplayName = (p: Particle): string[] => {
    switch (p.id) {
      case 'up-quark':
        return ['up'];
      case 'down-quark':
        return ['down'];
      case 'charm-quark':
        return ['charm'];
      case 'strange-quark':
        return ['strange'];
      case 'top-quark':
        return ['top'];
      case 'bottom-quark':
        return ['bottom'];
      case 'electron':
        return ['electron'];
      case 'muon':
        return ['muon'];
      case 'tau-lepton':
        return ['tau'];
      case 'electron-neutrino':
        return ['electron', 'neutrino'];
      case 'muon-neutrino':
        return ['muon', 'neutrino'];
      case 'tau-neutrino':
        return ['tau', 'neutrino'];
      case 'gluon':
        return ['gluon'];
      case 'photon':
        return ['photon'];
      case 'z-boson':
        return ['Z boson'];
      case 'w-boson':
        return ['W boson'];
      case 'higgs-boson':
        return ['Higgs', 'boson'];
      case 'graviton':
        return ['graviton'];
      case 'axion':
        return ['axion'];
      case 'sterile-neutrino':
        return ['sterile', 'neutrino'];
      case 'neutralino':
        return ['neutralino'];
      case 'gluino':
        return ['gluino'];
      case 'magnetic-monopole':
        return ['magnetic', 'monopole'];
      default:
        return [p.name.toLowerCase()];
    }
  };

  const getCategoryStyle = (cat: Particle['category']) => {
    switch (cat) {
      case 'quark':
        return {
          symbolColor: 'text-violet-800',
          aura: 'radial-gradient(circle, rgba(124, 58, 237, 0.16) 0%, rgba(124, 58, 237, 0) 72%)',
          dotColor: '#7C3AED',
          tintBg: 'linear-gradient(145deg, #F1EEF9, #E5E2F3)',
          label: 'Quark',
        };
      case 'lepton':
        return {
          symbolColor: 'text-emerald-800',
          aura: 'radial-gradient(circle, rgba(5, 150, 105, 0.16) 0%, rgba(5, 150, 105, 0) 72%)',
          dotColor: '#059669',
          tintBg: 'linear-gradient(145deg, #ECF6F2, #E0EFEA)',
          label: 'Lepton',
        };
      case 'gauge_boson':
        return {
          symbolColor: 'text-rose-800',
          aura: 'radial-gradient(circle, rgba(225, 29, 72, 0.15) 0%, rgba(225, 29, 72, 0) 72%)',
          dotColor: '#E11D48',
          tintBg: 'linear-gradient(145deg, #F8EEF2, #F0E1E7)',
          label: 'Gauge Boson',
        };
      case 'scalar_boson':
        return {
          symbolColor: 'text-amber-800',
          aura: 'radial-gradient(circle, rgba(217, 119, 6, 0.18) 0%, rgba(217, 119, 6, 0) 72%)',
          dotColor: '#D97706',
          tintBg: 'linear-gradient(145deg, #F8F3E8, #EFE8D9)',
          label: 'Scalar Boson',
        };
      case 'hypothetical':
        return {
          symbolColor: 'text-sky-800',
          aura: 'radial-gradient(circle, rgba(2, 132, 199, 0.16) 0%, rgba(2, 132, 199, 0) 72%)',
          dotColor: '#0284C7',
          tintBg: 'linear-gradient(145deg, #ECF3F9, #E0EAF4)',
          label: 'BSM Candidate',
        };
    }
  };

  const renderParticleCard = (idOrParticle: string | Particle | undefined) => {
    const p = typeof idOrParticle === 'string' ? byId.get(idOrParticle) : idOrParticle;
    if (!p) return null;

    const isHighlighted = matchesForce(p);
    const isSearchMatched =
      !matrixSearch.trim() ||
      p.name.toLowerCase().includes(matrixSearch.toLowerCase()) ||
      p.symbol.toLowerCase().includes(matrixSearch.toLowerCase()) ||
      p.forceOrRole.toLowerCase().includes(matrixSearch.toLowerCase());

    const isDimmed = !isHighlighted || !isSearchMatched;
    const style = getCategoryStyle(p.category);

    return (
      <button
        key={p.id}
        onClick={() => onSelectParticle(p)}
        onMouseEnter={() => setHoveredParticle(p)}
        onFocus={() => setHoveredParticle(p)}
        style={{ background: style.tintBg }}
        className={`group relative flex flex-col justify-between rounded-2xl p-2.5 sm:p-3 text-left transition-all duration-150 cursor-pointer overflow-hidden aspect-square w-full select-none ${
          isDimmed
            ? 'neu-inset-sm opacity-35 grayscale-[65%] scale-[0.97]'
            : 'neu-raised-sm hover:-translate-y-0.5 active:translate-y-0'
        }`}
        aria-label={`${p.name}, ${p.mass}, charge ${p.charge}`}
      >
        {/* Subtle Soft Core Sphere */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 sm:w-16 sm:h-16 rounded-full pointer-events-none transition-transform duration-200 group-hover:scale-110"
          style={{ background: style.aura }}
        />

        {/* Top Metric Readout */}
        <div className="relative z-10 w-full font-mono text-[9px] sm:text-[10px] leading-tight text-slate-600 font-semibold truncate tabular-nums">
          {getMetricValue(p, displayMetric)}
        </div>

        {/* Center Particle Symbol */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span
            className={`text-2xl sm:text-3xl font-black font-mono tracking-tight leading-none ${style.symbolColor} transition-transform duration-150 group-hover:scale-105`}
          >
            <ParticleSymbol symbol={p.symbol} />
          </span>
        </div>

        {/* Bottom Particle Name */}
        <div className="relative z-10 w-full text-center mt-auto flex flex-col items-center justify-end min-h-[22px]">
          {getParticleDisplayName(p).map((line, i) => (
            <span
              key={i}
              className="text-[10px] sm:text-[11px] font-bold text-slate-800 block leading-[1.1] tracking-tight"
            >
              {line}
            </span>
          ))}
        </div>
      </button>
    );
  };

  // Spectrum plot data (Log10 Mass in eV/c² from 0.001 eV up to 10^12 eV)
  const spectrumPoints = useMemo(() => {
    const source = showHypothetical ? PARTICLES.filter((p) => p.id !== 'magnetic-monopole') : standardParticles;
    return source.map((p) => {
      // Convert MeV to eV; massless particles placed at 10^-2 eV anchor on left axis
      const massEv = p.massRawMeV > 0 ? p.massRawMeV * 1e6 : 0.01;
      const logMass = Math.log10(massEv); // range approx -2 to 11.24 (top quark = 1.72e11 eV)
      return {
        particle: p,
        logMass,
        isMassless: p.massRawMeV === 0,
      };
    });
  }, [showHypothetical, standardParticles]);

  const activePreview = hoveredParticle || byId.get('higgs-boson') || PARTICLES[0];
  const previewStyle = getCategoryStyle(activePreview.category);

  return (
    <section className="space-y-6">
      {/* Compact Editorial Intro + 4-Metric Quantitative Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
        <div className="lg:col-span-6 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500">
            <span className="font-semibold text-blue-700">Gauge Group SU(3)c × SU(2)L × U(1)Y</span>
            <span aria-hidden="true">·</span>
            <span>PDG Reference Explorer</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight [text-wrap:balance]">
            Elementary Particles &amp; Standard Model
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
            Inspect all 17 confirmed elementary particles, filter by fundamental gauge couplings, or switch to the logarithmic mass spectrum.
          </p>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="neu-raised-sm rounded-2xl p-3.5">
            <span className="text-[11px] font-medium text-slate-500 block">Confirmed</span>
            <span className="text-lg font-mono font-bold text-slate-800 tabular-nums mt-0.5 block">17</span>
            <span className="text-[10px] font-mono text-slate-500 block">12 Fermions · 5 Bosons</span>
          </div>
          <div className="neu-raised-sm rounded-2xl p-3.5">
            <span className="text-[11px] font-medium text-slate-500 block">Forces</span>
            <span className="text-lg font-mono font-bold text-blue-700 tabular-nums mt-0.5 block">4</span>
            <span className="text-[10px] font-mono text-slate-500 block">QCD · QED · Weak · G</span>
          </div>
          <div className="neu-raised-sm rounded-2xl p-3.5">
            <span className="text-[11px] font-medium text-slate-500 block">Point Limit</span>
            <span className="text-lg font-mono font-bold text-emerald-700 tabular-nums mt-0.5 block">&lt;10⁻¹⁹ m</span>
            <span className="text-[10px] font-mono text-slate-500 block">LHC 13.6 TeV scale</span>
          </div>
          <div className="neu-raised-sm rounded-2xl p-3.5">
            <span className="text-[11px] font-medium text-slate-500 block">Higgs VEV</span>
            <span className="text-lg font-mono font-bold text-amber-700 tabular-nums mt-0.5 block">246.2 GeV</span>
            <span className="text-[10px] font-mono text-slate-500 block">m_H = 125.25 GeV</span>
          </div>
        </div>
      </div>

      {/* Controls Toolbar (Neumorphic Tactile Deck) */}
      <div className="neu-raised rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        {/* View Switcher + Force Interaction Filter */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Matrix vs Spectrum Switch */}
          <div className="neu-inset-sm rounded-xl p-1 flex items-center gap-1">
            <button
              onClick={() => setViewMode('matrix')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap transition-all ${
                viewMode === 'matrix' ? 'neu-raised-sm text-blue-700' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Grid className="h-3.5 w-3.5" />
              <span>Periodic Matrix</span>
            </button>
            <button
              onClick={() => setViewMode('spectrum')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap transition-all ${
                viewMode === 'spectrum' ? 'neu-raised-sm text-blue-700' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              <span>Mass Spectrum</span>
            </button>
          </div>

          {/* Force Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All Forces' },
              { id: 'strong', label: 'Strong' },
              { id: 'electromagnetic', label: 'EM' },
              { id: 'weak', label: 'Weak' },
              { id: 'higgs', label: 'Higgs' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setForceFilter(f.id as ForceHighlight)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap transition-all ${
                  forceFilter === f.id
                    ? 'neu-btn-active text-blue-700'
                    : 'neu-btn text-slate-600 hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right Controls: Metric Switcher + Local Filter */}
        <div className="flex flex-wrap items-center gap-2.5">
          {viewMode === 'matrix' ? (
            <div className="neu-inset-sm rounded-xl p-1 flex flex-wrap items-center gap-1">
              {(['mass', 'charge', 'spin', 'isospin', 'year', 'lifetime'] as const).map((metric) => (
                <button
                  key={metric}
                  onClick={() => setDisplayMetric(metric)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-mono font-semibold capitalize cursor-pointer whitespace-nowrap transition-all ${
                    displayMetric === metric
                      ? 'neu-raised-sm text-blue-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {metric}
                </button>
              ))}
            </div>
          ) : (
            <div className="neu-inset-sm rounded-xl p-1 flex items-center gap-1">
              <span className="text-[11px] font-mono text-slate-500 px-2">Y-Axis:</span>
              {(['charge', 'spin', 'year'] as const).map((axis) => (
                <button
                  key={axis}
                  onClick={() => setSpectrumYAxis(axis)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-mono font-semibold capitalize cursor-pointer whitespace-nowrap transition-all ${
                    spectrumYAxis === axis
                      ? 'neu-raised-sm text-blue-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {axis}
                </button>
              ))}
            </div>
          )}

          <div className="neu-input relative flex items-center rounded-xl px-3 py-1.5 w-40 sm:w-44">
            <Search className="h-3.5 w-3.5 text-slate-400 shrink-0 mr-2" />
            <input
              type="text"
              placeholder="Filter grid..."
              value={matrixSearch}
              onChange={(e) => setMatrixSearch(e.target.value)}
              className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none font-mono"
            />
          </div>
        </div>
      </div>

      {/* Main Content Split: Matrix / Spectrum Stage (8 cols) + Live Quantum Readout Deck (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Stage (8 Cols) */}
        <div className="xl:col-span-8 neu-raised rounded-3xl p-4 sm:p-6">
          {viewMode === 'matrix' ? (
            <div className="overflow-x-auto pb-1">
              <div className="min-w-[540px] max-w-[740px] mx-auto space-y-2.5 select-none">
                {/* Macro Sector Headers */}
                <div className="grid grid-cols-[46px_repeat(5,1fr)] gap-2.5 text-center text-xs font-semibold">
                  <div />
                  <div className="col-span-3 neu-inset-sm rounded-xl py-1.5 px-2 text-slate-700">
                    Three generations of matter (fermions)
                  </div>
                  <div className="col-span-2 neu-inset-sm rounded-xl py-1.5 px-2 text-rose-800">
                    Force carriers (bosons)
                  </div>
                </div>

                {/* Column Headers */}
                <div className="grid grid-cols-[46px_repeat(5,1fr)] gap-2.5 text-center font-mono text-[11px] font-bold text-slate-600">
                  <div className="flex items-center justify-end pr-1 text-[10px] text-blue-700 capitalize">
                    {displayMetric}
                  </div>
                  <div className="neu-raised-sm py-1.5 rounded-xl text-blue-700">I</div>
                  <div className="neu-raised-sm py-1.5 rounded-xl text-blue-700">II</div>
                  <div className="neu-raised-sm py-1.5 rounded-xl text-blue-700">III</div>
                  <div className="neu-raised-sm py-1.5 rounded-xl text-rose-700 text-[10px] truncate px-1">
                    Gauge
                  </div>
                  <div className="neu-raised-sm py-1.5 rounded-xl text-amber-700 text-[10px] truncate px-1">
                    Scalar
                  </div>
                </div>

                {/* QUARKS ROWS (1 & 2) */}
                <div className="grid grid-cols-[46px_1fr] gap-2.5 items-stretch">
                  <div className="neu-inset-sm rounded-2xl flex items-center justify-center p-1">
                    <span className="text-[11px] font-mono font-extrabold tracking-widest text-violet-700 [writing-mode:vertical-lr] rotate-180">
                      QUARKS
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {/* Row 1: u, c, t, g, H */}
                    <div className="grid grid-cols-5 gap-2.5">
                      {renderParticleCard('up-quark')}
                      {renderParticleCard('charm-quark')}
                      {renderParticleCard('top-quark')}
                      {renderParticleCard('gluon')}
                      {renderParticleCard('higgs-boson')}
                    </div>

                    {/* Row 2: d, s, b, gamma, empty */}
                    <div className="grid grid-cols-5 gap-2.5">
                      {renderParticleCard('down-quark')}
                      {renderParticleCard('strange-quark')}
                      {renderParticleCard('bottom-quark')}
                      {renderParticleCard('photon')}
                      <div className="neu-inset-sm rounded-2xl aspect-square w-full flex items-center justify-center text-slate-400 font-mono text-xs opacity-60">
                        —
                      </div>
                    </div>
                  </div>
                </div>

                {/* LEPTONS ROWS (3 & 4) */}
                <div className="grid grid-cols-[46px_1fr] gap-2.5 items-stretch pt-1">
                  <div className="neu-inset-sm rounded-2xl flex items-center justify-center p-1">
                    <span className="text-[11px] font-mono font-extrabold tracking-widest text-emerald-700 [writing-mode:vertical-lr] rotate-180">
                      LEPTONS
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {/* Row 3: e, mu, tau, Z, empty */}
                    <div className="grid grid-cols-5 gap-2.5">
                      {renderParticleCard('electron')}
                      {renderParticleCard('muon')}
                      {renderParticleCard('tau-lepton')}
                      {renderParticleCard('z-boson')}
                      <div className="neu-inset-sm rounded-2xl aspect-square w-full flex items-center justify-center text-slate-400 font-mono text-xs opacity-60">
                        —
                      </div>
                    </div>

                    {/* Row 4: ve, vmu, vtau, W, empty */}
                    <div className="grid grid-cols-5 gap-2.5">
                      {renderParticleCard('electron-neutrino')}
                      {renderParticleCard('muon-neutrino')}
                      {renderParticleCard('tau-neutrino')}
                      {renderParticleCard('w-boson')}
                      <div className="neu-inset-sm rounded-2xl aspect-square w-full flex items-center justify-center text-slate-400 font-mono text-xs opacity-60">
                        —
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* NEW FEATURE: Logarithmic Mass Spectrum Scatter Plot */
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span className="font-semibold text-slate-800">
                  Log₁₀ Rest Mass (eV/c²) vs. {spectrumYAxis === 'charge' ? 'Electric Charge (e)' : spectrumYAxis === 'spin' ? 'Spin (ℏ)' : 'Discovery Year'}
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  Click any particle node to inspect full quantum profile
                </span>
              </div>

              <div className="neu-inset rounded-2xl p-3 overflow-x-auto">
                <svg viewBox="0 0 700 380" className="w-full h-auto min-w-[520px] select-none">
                  {/* Plot Frame */}
                  <g stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3,4">
                    {[-2, 0, 3, 6, 9, 12].map((exp) => {
                      const x = 75 + ((exp + 2.5) / 15) * 590;
                      return (
                        <g key={exp}>
                          <line x1={x} y1={30} x2={x} y2={325} />
                          <text
                            x={x}
                            y={345}
                            textAnchor="middle"
                            fill="#64748B"
                            fontSize="10"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {exp === -2 ? '0 (m=0)' : exp === 0 ? '1 eV' : exp === 3 ? '1 keV' : exp === 6 ? '1 MeV' : exp === 9 ? '1 GeV' : '1 TeV'}
                          </text>
                        </g>
                      );
                    })}

                    {/* Horizontal Grid Lines */}
                    {(spectrumYAxis === 'charge'
                      ? [-1, -1 / 3, 0, 2 / 3, 1]
                      : spectrumYAxis === 'spin'
                      ? [0, 0.5, 1, 2]
                      : [1900, 1940, 1980, 2020]
                    ).map((val) => {
                      const y =
                        spectrumYAxis === 'charge'
                          ? 310 - ((val + 1.2) / 2.4) * 265
                          : spectrumYAxis === 'spin'
                          ? 310 - (val / 2.2) * 265
                          : 310 - ((val - 1890) / 135) * 265;
                      const label =
                        spectrumYAxis === 'charge'
                          ? val === 2 / 3
                            ? '+⅔'
                            : val === -1 / 3
                            ? '-⅓'
                            : val > 0
                            ? `+${val}`
                            : `${val}`
                          : spectrumYAxis === 'spin'
                          ? `${val} ℏ`
                          : `${val}`;
                      return (
                        <g key={val}>
                          <line x1={65} y1={y} x2={670} y2={y} />
                          <text
                            x={56}
                            y={y + 4}
                            textAnchor="end"
                            fill="#64748B"
                            fontSize="10"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {label}
                          </text>
                        </g>
                      );
                    })}
                  </g>

                  {/* Axes */}
                  <line x1={65} y1={325} x2={670} y2={325} stroke="#94A3B8" strokeWidth="1.5" />
                  <line x1={65} y1={30} x2={65} y2={325} stroke="#94A3B8" strokeWidth="1.5" />

                  <text x={367} y={370} textAnchor="middle" fill="#475569" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="600">
                    Rest Mass Scale (Logarithmic eV/c²) →
                  </text>

                  {/* Particle Nodes */}
                  {spectrumPoints.map(({ particle: p, logMass }, idx) => {
                    const isHighlighted = matchesForce(p);
                    const style = getCategoryStyle(p.category);
                    const x = 75 + ((Math.min(Math.max(logMass, -2.1), 12.2) + 2.5) / 15) * 590;
                    const rawYVal =
                      spectrumYAxis === 'charge'
                        ? p.chargeNumeric
                        : spectrumYAxis === 'spin'
                        ? p.spinNumeric
                        : p.discoveredYear === 0
                        ? 2022
                        : p.discoveredYear;
                    const baseY =
                      spectrumYAxis === 'charge'
                        ? 310 - ((rawYVal + 1.2) / 2.4) * 265
                        : spectrumYAxis === 'spin'
                        ? 310 - (rawYVal / 2.2) * 265
                        : 310 - ((rawYVal - 1890) / 135) * 265;
                    // Small deterministic jitter to prevent neutrino/boson overlap
                    const jitterY = ((idx % 3) - 1) * 11;
                    const y = Math.min(Math.max(baseY + (p.massRawMeV < 0.001 ? jitterY : 0), 42), 312);

                    return (
                      <g
                        key={p.id}
                        className="cursor-pointer transition-opacity duration-150"
                        opacity={isHighlighted ? 1 : 0.22}
                        onMouseEnter={() => setHoveredParticle(p)}
                        onClick={() => onSelectParticle(p)}
                      >
                        <circle
                          cx={x}
                          cy={y}
                          r={hoveredParticle?.id === p.id ? 16 : 13}
                          fill="#ECF0F7"
                          stroke={style.dotColor}
                          strokeWidth={hoveredParticle?.id === p.id ? 3 : 2}
                        />
                        <text
                          x={x}
                          y={y + 4}
                          textAnchor="middle"
                          fill={style.dotColor}
                          fontSize="11"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight="700"
                        >
                          {p.symbol}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          )}

          {/* Collapsible BSM Drawer integrated neatly below matrix/spectrum */}
          <div className="mt-5 pt-4 border-t border-slate-300/60">
            <button
              onClick={() => setShowHypothetical(!showHypothetical)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold cursor-pointer transition-all ${
                showHypothetical ? 'neu-btn-active text-blue-700' : 'neu-btn text-slate-700'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2 text-left">
                <span className="font-bold">Beyond Standard Model (BSM) Candidates</span>
                <span className="text-[11px] font-mono text-slate-500 hidden sm:inline">
                  Graviton · Axion · Sterile Neutrino · Neutralino · Gluino · Magnetic Monopole
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-blue-700 shrink-0">
                <span>{showHypothetical ? 'Hide' : 'Show (6)'}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    showHypothetical ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>

            {showHypothetical && (
              <div className="mt-4 neu-inset rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="font-semibold text-sky-800">Hypothetical &amp; Extended Gauge Sector</span>
                  <span className="font-mono text-[11px] text-slate-500">Click any candidate to inspect</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {hypotheticalParticles.map((p) => renderParticleCard(p))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Live Quantum Inspector Panel (4 Cols) */}
        <aside className="xl:col-span-4 neu-raised rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-300/60 pb-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`neu-inset flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl font-black ${previewStyle.symbolColor}`}
              >
                <ParticleSymbol symbol={activePreview.symbol} />
              </div>
              <div className="min-w-0">
                <span className={`text-xs font-semibold ${previewStyle.symbolColor}`}>
                  {previewStyle.label}
                  {activePreview.generation ? ` · Gen ${activePreview.generation}` : ''}
                </span>
                <h2 className="text-lg font-extrabold text-slate-800 truncate">{activePreview.name}</h2>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">{activePreview.description}</p>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="neu-inset-sm rounded-2xl p-3">
              <span className="text-[11px] text-slate-500 block">Rest Mass</span>
              <span className="font-mono font-bold text-slate-800 tabular-nums mt-0.5 block truncate" title={activePreview.mass}>
                {activePreview.mass}
              </span>
            </div>
            <div className="neu-inset-sm rounded-2xl p-3">
              <span className="text-[11px] text-slate-500 block">Electric Charge</span>
              <span className="font-mono font-bold text-blue-700 tabular-nums mt-0.5 block">
                {activePreview.charge}
              </span>
            </div>
            <div className="neu-inset-sm rounded-2xl p-3">
              <span className="text-[11px] text-slate-500 block">Spin (J)</span>
              <span className="font-mono font-bold text-emerald-700 tabular-nums mt-0.5 block">
                {activePreview.spin}
              </span>
            </div>
            <div className="neu-inset-sm rounded-2xl p-3">
              <span className="text-[11px] text-slate-500 block">Discovery</span>
              <span className="font-mono font-bold text-amber-700 tabular-nums mt-0.5 block">
                {activePreview.discoveredYear === 0 ? 'Hypothesized' : activePreview.discoveredYear}
              </span>
            </div>
          </div>

          <div className="neu-inset-sm rounded-2xl p-3.5 space-y-1.5">
            <span className="text-[11px] font-semibold text-slate-500 block">Primary Role</span>
            <p className="text-xs font-medium text-slate-700 leading-relaxed">
              {activePreview.forceOrRole}
            </p>
          </div>

          <button
            onClick={() => onSelectParticle(activePreview)}
            className="neu-btn-primary w-full rounded-2xl py-3 px-4 text-xs font-semibold cursor-pointer"
          >
            Open Full Particle Profile
          </button>

          {/* Sector Color Legend */}
          <div className="pt-3 border-t border-slate-300/60 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-600">
            <span className="text-violet-700 font-semibold">Quarks</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-700 font-semibold">Leptons</span>
            <span aria-hidden="true">·</span>
            <span className="text-rose-700 font-semibold">Gauge</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-700 font-semibold">Higgs</span>
            <span aria-hidden="true">·</span>
            <span className="text-sky-700 font-semibold">BSM</span>
          </div>
        </aside>
      </div>
    </section>
  );
};
