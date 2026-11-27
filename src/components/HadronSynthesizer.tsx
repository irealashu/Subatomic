import React, { useState, useMemo, useEffect } from 'react';
import {
  PRESET_HADRONS,
  PresetHadron,
  QUARK_METADATA,
  HADRON_CHALLENGES,
} from '../data/hadronsData';
import { PARTICLES, Particle } from '../data/particlesData';
import { ParticleSymbol } from './ParticleSymbol';
import { RotateCcw, CheckCircle2, AlertTriangle, Trash2, Eye, Award } from 'lucide-react';

type QuarkType = 'u' | 'd' | 's' | 'c' | 'b' | 'ū' | 'd̄' | 's̄' | 'c̄' | 'b̄';

interface HadronSynthesizerProps {
  onSelectParticle?: (particleId: string) => void;
  initialHadronId?: string | null;
}

const QUARK_TO_PARTICLE_ID: Record<string, string> = {
  u: 'up-quark',
  d: 'down-quark',
  s: 'strange-quark',
  c: 'charm-quark',
  b: 'bottom-quark',
  'ū': 'up-quark',
  'd̄': 'down-quark',
  's̄': 'strange-quark',
  'c̄': 'charm-quark',
  'b̄': 'bottom-quark',
};

const QCD_COLORS = [
  { name: 'Red', hex: '#DC2626', anti: '#0891B2' },
  { name: 'Green', hex: '#059669', anti: '#C026D3' },
  { name: 'Blue', hex: '#2563EB', anti: '#D97706' },
];

export const HadronSynthesizer: React.FC<HadronSynthesizerProps> = ({
  onSelectParticle,
  initialHadronId,
}) => {
  const [selectedPreset, setSelectedPreset] = useState<PresetHadron | null>(PRESET_HADRONS[0]);
  const [activeQuarks, setActiveQuarks] = useState<QuarkType[]>(['u', 'u', 'd']);
  const [selectedQuarkIndex, setSelectedQuarkIndex] = useState<number>(0);
  const [activeChallengeIdx, setActiveChallengeIdx] = useState<number>(0);
  const [showHint, setShowHint] = useState<boolean>(false);

  const findMatchingPreset = (quarks: QuarkType[]) => {
    const sorted = [...quarks].sort().join('|');
    return (
      PRESET_HADRONS.find((p) => {
        if (p.quarks.length !== quarks.length) return false;
        return [...p.quarks].sort().join('|') === sorted;
      }) || null
    );
  };

  useEffect(() => {
    if (initialHadronId) {
      const found = PRESET_HADRONS.find((h) => h.id === initialHadronId);
      if (found) {
        setSelectedPreset(found);
        setActiveQuarks(found.quarks as QuarkType[]);
        setSelectedQuarkIndex(0);
      }
    }
  }, [initialHadronId]);

  const availableQuarks: { symbol: QuarkType; name: string; charge: string; isAnti: boolean }[] = [
    { symbol: 'u', name: 'Up', charge: '+⅔', isAnti: false },
    { symbol: 'd', name: 'Down', charge: '-⅓', isAnti: false },
    { symbol: 's', name: 'Strange', charge: '-⅓', isAnti: false },
    { symbol: 'c', name: 'Charm', charge: '+⅔', isAnti: false },
    { symbol: 'b', name: 'Bottom', charge: '-⅓', isAnti: false },
    { symbol: 'ū', name: 'Anti-Up', charge: '-⅔', isAnti: true },
    { symbol: 'd̄', name: 'Anti-Down', charge: '+⅓', isAnti: true },
    { symbol: 's̄', name: 'Anti-Strange', charge: '+⅓', isAnti: true },
    { symbol: 'c̄', name: 'Anti-Charm', charge: '-⅔', isAnti: true },
    { symbol: 'b̄', name: 'Anti-Bottom', charge: '+⅓', isAnti: true },
  ];

  const selectedQuark: QuarkType | null = activeQuarks[selectedQuarkIndex] || null;

  const selectedQuarkParticle: Particle | undefined = useMemo(() => {
    if (!selectedQuark) return undefined;
    const particleId = QUARK_TO_PARTICLE_ID[selectedQuark];
    return PARTICLES.find((p) => p.id === particleId);
  }, [selectedQuark]);

  const handleSelectPreset = (preset: PresetHadron) => {
    setSelectedPreset(preset);
    setActiveQuarks(preset.quarks as QuarkType[]);
    setSelectedQuarkIndex(0);
  };

  const handleAddQuark = (quark: QuarkType) => {
    if (activeQuarks.length >= 5) return;
    const next = [...activeQuarks, quark];
    setActiveQuarks(next);
    setSelectedQuarkIndex(next.length - 1);
    setSelectedPreset(findMatchingPreset(next));
  };

  const handleRemoveQuark = (index: number) => {
    const next = activeQuarks.filter((_, i) => i !== index);
    setActiveQuarks(next);
    setSelectedPreset(findMatchingPreset(next));
    if (next.length === 0) {
      setSelectedQuarkIndex(-1);
    } else if (selectedQuarkIndex >= next.length) {
      setSelectedQuarkIndex(next.length - 1);
    }
  };

  const handleClear = () => {
    setActiveQuarks([]);
    setSelectedPreset(null);
    setSelectedQuarkIndex(-1);
  };

  const computedStats = useMemo(() => {
    let totalCharge = 0;
    let totalBareMass = 0;
    let netQuarks = 0;
    let netStrangeness = 0;
    let netCharm = 0;
    let netBottomness = 0;

    activeQuarks.forEach((q) => {
      const meta = QUARK_METADATA[q];
      if (meta) {
        totalCharge += meta.charge;
        totalBareMass += meta.mass;
        netStrangeness += meta.strangeness;
        netCharm += meta.charm;
        netBottomness += meta.bottomness;
        netQuarks += q.includes('̄') ? -1 : 1;
      }
    });

    const count = activeQuarks.length;
    const baryonNumber = netQuarks / 3;
    const isMeson =
      count === 2 && activeQuarks.some((q) => !q.includes('̄')) && activeQuarks.some((q) => q.includes('̄'));
    const isBaryon = count === 3 && activeQuarks.every((q) => !q.includes('̄'));
    const isAntibaryon = count === 3 && activeQuarks.every((q) => q.includes('̄'));
    const isTetraquark = count === 4 && netQuarks === 0;
    const isPentaquark = count === 5 && Math.abs(netQuarks) === 3;

    // Exact SU(3)_C color singlet rule: at least 2 constituents AND (n_q - n_qbar) ≡ 0 (mod 3)
    const isColorSinglet = count >= 2 && netQuarks % 3 === 0;

    let estimatedMass = count === 0 ? 0 : totalBareMass + count * 310;
    if (selectedPreset) {
      estimatedMass = selectedPreset.massMeV;
    }

    const roundedThirds = Math.round(totalCharge * 3);
    let chargeFormatted = '0 e';
    if (roundedThirds === 3) chargeFormatted = '+1 e';
    else if (roundedThirds === -3) chargeFormatted = '-1 e';
    else if (roundedThirds === 6) chargeFormatted = '+2 e';
    else if (roundedThirds === -6) chargeFormatted = '-2 e';
    else if (roundedThirds === 2) chargeFormatted = '+⅔ e';
    else if (roundedThirds === -2) chargeFormatted = '-⅔ e';
    else if (roundedThirds === 1) chargeFormatted = '+⅓ e';
    else if (roundedThirds === -1) chargeFormatted = '-⅓ e';
    else if (roundedThirds === 4) chargeFormatted = '+4/3 e';
    else if (roundedThirds === -4) chargeFormatted = '-4/3 e';
    else if (roundedThirds !== 0)
      chargeFormatted = `${totalCharge > 0 ? '+' : ''}${roundedThirds}/3 e`;

    const baryonNumberFormatted =
      Math.abs(baryonNumber - 1) < 0.01
        ? '+1'
        : Math.abs(baryonNumber + 1) < 0.01
        ? '-1'
        : Math.abs(baryonNumber) < 0.01
        ? '0'
        : `${baryonNumber > 0 ? '+' : ''}${baryonNumber.toFixed(2)}`;

    return {
      count,
      totalCharge,
      roundedThirds,
      chargeFormatted,
      totalBareMass,
      baryonNumber,
      baryonNumberFormatted,
      netStrangeness,
      netCharm,
      netBottomness,
      isColorSinglet,
      isMeson,
      isBaryon,
      isAntibaryon,
      isTetraquark,
      isPentaquark,
      estimatedMass,
    };
  }, [activeQuarks, selectedPreset]);

  const activeChallenge = HADRON_CHALLENGES[activeChallengeIdx];
  const challengePassed = useMemo(
    () => activeChallenge.validate(computedStats),
    [activeChallenge, computedStats]
  );

  // Compute SVG positions for the gluon flux-tube diagram inside the confinement well
  const wellNodes = useMemo(() => {
    const cx = 170;
    const cy = 78;
    const n = activeQuarks.length;
    if (n === 0) return [];
    const radius = n === 1 ? 0 : n === 2 ? 58 : 54;
    return activeQuarks.map((q, idx) => {
      const angle = (idx / n) * 2 * Math.PI - Math.PI / 2;
      const isAnti = q.includes('̄');
      const colorObj = QCD_COLORS[idx % 3];
      return {
        q,
        idx,
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius,
        colorHex: isAnti ? colorObj.anti : colorObj.hex,
        colorLabel: isAnti ? `Anti-${colorObj.name}` : colorObj.name,
      };
    });
  }, [activeQuarks]);

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
          <span className="font-semibold text-blue-700">Quantum Chromodynamics</span>
          <span aria-hidden="true">·</span>
          <span>Color Confinement &amp; Hadron Spectroscopy</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
          Hadron Builder &amp; QCD Confinement Lab
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Synthesize baryons, mesons, antibaryons, and exotic multiquarks. Inspect QCD gluon flux-tube confinement and complete guided spectroscopy challenges.
        </p>
      </div>

      {/* Preset Picker Strip */}
      <div className="neu-raised rounded-3xl p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <span className="font-semibold text-slate-700">Verified Standard &amp; Exotic Hadrons</span>
          <span className="font-mono">{PRESET_HADRONS.length} States</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {PRESET_HADRONS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => handleSelectPreset(preset)}
              className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-mono transition-all cursor-pointer ${
                selectedPreset?.id === preset.id
                  ? 'neu-btn-active text-blue-700 font-bold'
                  : 'neu-btn text-slate-700'
              }`}
            >
              <ParticleSymbol symbol={preset.symbol} className="text-slate-800" />
              <span className="text-[11px] text-slate-500">[{preset.quarks.join('')}]</span>
            </button>
          ))}
        </div>
      </div>

      {/* Guided Synthesis Challenge Banner */}
      <div className="neu-raised rounded-3xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs">
            <Award className="h-4 w-4 text-amber-600" />
            <span className="font-semibold text-slate-800">
              Synthesis Challenge {activeChallengeIdx + 1}/{HADRON_CHALLENGES.length}: {activeChallenge.title}
            </span>
            {challengePassed && (
              <span className="font-mono font-bold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> Solved
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600">{activeChallenge.prompt}</p>
          {showHint && (
            <p className="text-xs font-mono text-blue-700 pt-0.5">Hint: {activeChallenge.hint}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setShowHint((h) => !h)}
            className="neu-btn rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            {showHint ? 'Hide Hint' : 'Show Hint'}
          </button>
          <button
            onClick={() => {
              setActiveChallengeIdx((idx) => (idx + 1) % HADRON_CHALLENGES.length);
              setShowHint(false);
            }}
            className="neu-btn-primary rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
          >
            Next Challenge
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Confinement Well + Flux Tube SVG + Quark Palette (7 Cols) */}
        <div className="lg:col-span-7 neu-raised rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-300/60 pb-3.5">
            <h2 className="text-base font-bold text-slate-800">
              QCD Confinement Well{' '}
              <span className="font-mono text-xs text-blue-700 ml-1">
                ({activeQuarks.length}/5 Quarks)
              </span>
            </h2>
            <button
              onClick={handleClear}
              className="neu-btn flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-rose-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {/* Inset Confinement Well with Live Color Flux-Tube Visualizer */}
          <div className="neu-inset rounded-2xl p-5 flex flex-col items-center justify-center min-h-[200px] space-y-4">
            {activeQuarks.length === 0 ? (
              <p className="text-xs font-mono text-slate-500 text-center max-w-sm">
                Confinement well is empty. Select constituent quarks or antiquarks below to assemble a color-neutral bound state.
              </p>
            ) : (
              <>
                {/* Live Gluon Flux-Tube SVG */}
                <svg viewBox="0 0 340 156" className="w-full max-w-[340px] h-auto select-none">
                  {/* Confinement Bag Aura */}
                  <ellipse
                    cx="170"
                    cy="78"
                    rx="116"
                    ry="66"
                    fill={computedStats.isColorSinglet ? 'rgba(5, 150, 105, 0.06)' : 'rgba(217, 119, 6, 0.07)'}
                    stroke={computedStats.isColorSinglet ? '#059669' : '#D97706'}
                    strokeWidth="1.5"
                    strokeDasharray="5,4"
                  />

                  {/* Gluon Flux Lines connecting all constituents */}
                  {wellNodes.map((n1, i) =>
                    wellNodes.slice(i + 1).map((n2) => (
                      <line
                        key={`${n1.idx}-${n2.idx}`}
                        x1={n1.x}
                        y1={n1.y}
                        x2={n2.x}
                        y2={n2.y}
                        stroke="#94A3B8"
                        strokeWidth="2"
                        strokeDasharray="4,4"
                        className="animate-dash-flow"
                      />
                    ))
                  )}

                  {/* Clickable Quark Orbs */}
                  {wellNodes.map((node) => {
                    const isSelected = selectedQuarkIndex === node.idx;
                    return (
                      <g
                        key={node.idx}
                        onClick={() => setSelectedQuarkIndex(node.idx)}
                        className="cursor-pointer"
                      >
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={isSelected ? 22 : 19}
                          fill="#ECF0F7"
                          stroke={node.colorHex}
                          strokeWidth={isSelected ? 3.2 : 2.2}
                        />
                        <text
                          x={node.x}
                          y={node.y + 5}
                          textAnchor="middle"
                          fill={node.colorHex}
                          fontSize="14"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight="800"
                        >
                          {node.q}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Constituent Removable Chips */}
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {activeQuarks.map((q, idx) => {
                    const meta = QUARK_METADATA[q];
                    const isSelected = selectedQuarkIndex === idx;
                    return (
                      <div
                        key={idx}
                        onClick={() => setSelectedQuarkIndex(idx)}
                        className={`group relative flex items-center gap-2 rounded-xl px-3 py-1.5 cursor-pointer select-none transition-all ${
                          isSelected ? 'neu-btn-active text-blue-700' : 'neu-raised-sm text-slate-800'
                        }`}
                      >
                        <ParticleSymbol symbol={q} className="text-sm text-violet-800" />
                        <span className="font-mono text-[11px] text-slate-500">
                          {meta.charge > 0
                            ? meta.charge > 0.5
                              ? '+⅔'
                              : '+⅓'
                            : meta.charge < -0.5
                            ? '-⅔'
                            : '-⅓'}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveQuark(idx);
                          }}
                          className="ml-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Remove quark"
                          aria-label={`Remove ${q}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Embedded Selected Constituent Inspector */}
          {selectedQuark && selectedQuarkParticle && (
            <div className="neu-raised-sm rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-300/60 pb-3">
                <div className="flex items-center gap-3">
                  <div className="neu-inset-sm flex h-11 w-11 items-center justify-center rounded-xl text-xl text-violet-800">
                    <ParticleSymbol symbol={selectedQuark} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-800">
                        {selectedQuark.includes('̄')
                          ? `Anti-${selectedQuarkParticle.name}`
                          : selectedQuarkParticle.name}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 block">
                      {selectedQuarkParticle.forceOrRole.split(';')[0]}
                    </span>
                  </div>
                </div>

                {onSelectParticle && (
                  <button
                    onClick={() => onSelectParticle(selectedQuarkParticle.id)}
                    className="neu-btn flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-blue-700 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Inspect Quark</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
                <div className="neu-inset-sm rounded-xl p-2.5">
                  <span className="text-[10px] text-slate-500 block">Bare Mass</span>
                  <span className="font-bold text-slate-800 tabular-nums">
                    {selectedQuarkParticle.mass}
                  </span>
                </div>
                <div className="neu-inset-sm rounded-xl p-2.5">
                  <span className="text-[10px] text-slate-500 block">Charge</span>
                  <span className="font-bold text-blue-700">
                    {selectedQuark.includes('̄')
                      ? selectedQuarkParticle.charge.startsWith('+')
                        ? selectedQuarkParticle.charge.replace('+', '-')
                        : selectedQuarkParticle.charge.replace('-', '+')
                      : selectedQuarkParticle.charge}
                  </span>
                </div>
                <div className="neu-inset-sm rounded-xl p-2.5">
                  <span className="text-[10px] text-slate-500 block">Spin</span>
                  <span className="font-bold text-slate-800">{selectedQuarkParticle.spin}</span>
                </div>
                <div className="neu-inset-sm rounded-xl p-2.5">
                  <span className="text-[10px] text-slate-500 block">Color</span>
                  <span className="font-semibold text-violet-700">
                    {selectedQuark.includes('̄') ? 'Anti-R/G/B' : 'R, G, or B'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Quark Palette */}
          <div className="space-y-2.5">
            <span className="text-xs font-semibold text-slate-600 block">
              Add Constituent Quarks &amp; Antiquarks
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {availableQuarks.map((q) => (
                <button
                  key={q.symbol}
                  onClick={() => handleAddQuark(q.symbol)}
                  disabled={activeQuarks.length >= 5}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all cursor-pointer ${
                    activeQuarks.length >= 5
                      ? 'neu-inset-sm opacity-40 cursor-not-allowed'
                      : 'neu-btn'
                  }`}
                >
                  <ParticleSymbol
                    symbol={q.symbol}
                    className={`text-base ${q.isAnti ? 'text-rose-700' : 'text-violet-800'}`}
                  />
                  <span className="text-[10px] font-medium text-slate-600 mt-0.5">{q.name}</span>
                  <span className="text-[10px] font-mono font-semibold text-blue-700 mt-0.5">
                    {q.charge} e
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Quantum Invariants & Mass Synthesis (5 Cols) */}
        <div className="lg:col-span-5 neu-raised rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="border-b border-slate-300/60 pb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-800">
                {selectedPreset
                  ? selectedPreset.name
                  : activeQuarks.length === 0
                  ? 'Vacuum State'
                  : 'Custom Bound State'}
              </h3>
              <span className="text-xs font-mono text-blue-700">
                {selectedPreset
                  ? selectedPreset.type.toUpperCase()
                  : activeQuarks.length === 0
                  ? 'NO QUARKS'
                  : computedStats.isMeson
                  ? 'MESON CANDIDATE'
                  : computedStats.isBaryon
                  ? 'BARYON CANDIDATE'
                  : computedStats.isAntibaryon
                  ? 'ANTIBARYON CANDIDATE'
                  : 'EXOTIC / UNCONFINED'}
              </span>
            </div>

            {activeQuarks.length === 0 ? (
              <span className="font-mono text-xs font-semibold text-slate-500">Empty Well</span>
            ) : computedStats.isColorSinglet ? (
              <span className="flex items-center gap-1.5 font-mono text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Color Singlet
              </span>
            ) : (
              <span className="flex items-center gap-1.5 font-mono text-xs font-bold text-amber-700">
                <AlertTriangle className="h-4 w-4" /> Unconfined (Non-Singlet)
              </span>
            )}
          </div>

          <div className="space-y-3 text-xs">
            <div className="neu-inset-sm rounded-2xl p-3.5 flex justify-between items-center">
              <span className="font-medium text-slate-600">Net Electric Charge (Q)</span>
              <span className="font-mono font-bold text-blue-700 text-sm tabular-nums">
                {computedStats.chargeFormatted}
              </span>
            </div>

            <div className="neu-inset-sm rounded-2xl p-3.5 flex justify-between items-center">
              <span className="font-medium text-slate-600">Baryon Number (B)</span>
              <span className="font-mono font-bold text-slate-800 text-sm tabular-nums">
                {computedStats.baryonNumberFormatted}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="neu-inset-sm rounded-2xl p-3 text-center">
                <span className="text-[10px] font-medium text-slate-500 block">Strangeness</span>
                <span className="font-mono font-bold text-slate-800 text-sm tabular-nums mt-0.5 block">
                  {computedStats.netStrangeness}
                </span>
              </div>
              <div className="neu-inset-sm rounded-2xl p-3 text-center">
                <span className="text-[10px] font-medium text-slate-500 block">Charm</span>
                <span className="font-mono font-bold text-slate-800 text-sm tabular-nums mt-0.5 block">
                  {computedStats.netCharm}
                </span>
              </div>
              <div className="neu-inset-sm rounded-2xl p-3 text-center">
                <span className="text-[10px] font-medium text-slate-500 block">Bottomness</span>
                <span className="font-mono font-bold text-slate-800 text-sm tabular-nums mt-0.5 block">
                  {computedStats.netBottomness}
                </span>
              </div>
            </div>

            {/* Mass Breakdown */}
            <div className="neu-inset rounded-2xl p-4 space-y-2.5">
              <span className="text-xs font-semibold text-slate-700 block">
                Mass Origin (Bare Higgs vs. Dynamic QCD)
              </span>

              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Bare Quark Rest Masses:</span>
                <span className="font-mono font-semibold text-slate-800 tabular-nums">
                  {computedStats.totalBareMass.toFixed(2)} MeV/c²
                </span>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-slate-500">QCD Gluon Field &amp; Kinetic Energy:</span>
                <span className="font-mono font-semibold text-blue-700 tabular-nums">
                  ~{Math.max(0, computedStats.estimatedMass - computedStats.totalBareMass).toFixed(1)} MeV/c²
                </span>
              </div>

              <div className="pt-2.5 border-t border-slate-300/70 flex justify-between text-sm font-bold">
                <span className="text-slate-800">Total Hadron Mass:</span>
                <span className="font-mono text-emerald-700 tabular-nums">
                  {computedStats.estimatedMass.toFixed(1)} MeV/c²
                </span>
              </div>
            </div>

            {selectedPreset && (
              <div className="neu-raised-sm rounded-2xl p-4 text-xs text-slate-600 leading-relaxed space-y-1">
                <span className="font-semibold text-blue-700 block">Physical Context</span>
                <p>{selectedPreset.description}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
