import React, { useState, useMemo } from 'react';
import { PARTICLES, Particle } from '../data/particlesData';
import { REACTION_SPECIES, PRESET_REACTIONS, ReactionSpecies } from '../data/physicsLabData';
import { ParticleSymbol } from './ParticleSymbol';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';

function formatFractionThirds(value: number): string {
  const thirds = Math.round(value * 3);
  if (thirds === 0) return '0';
  if (thirds % 3 === 0) {
    const whole = thirds / 3;
    return whole > 0 ? `+${whole}` : `${whole}`;
  }
  const sign = thirds > 0 ? '+' : '-';
  const abs = Math.abs(thirds);
  if (abs === 1) return `${sign}⅓`;
  if (abs === 2) return `${sign}⅔`;
  return `${sign}${abs}/3`;
}

export const ConservationLab: React.FC = () => {
  // Multi-Particle Comparator State (supports all 17 SM + optional BSM)
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'electron',
    'muon',
    'top-quark',
    'higgs-boson',
  ]);
  const [includeBsm, setIncludeBsm] = useState<boolean>(false);

  // Reaction Evaluator State — defaults to physically valid Muon Decay: μ⁻ → e⁻ + ν̄ₑ + ν_μ
  const [reactants, setReactants] = useState<string[]>(['mu-']);
  const [products, setProducts] = useState<string[]>(['e-', 'ave', 'vmu']);
  const [activePresetNote, setActivePresetNote] = useState<string>(PRESET_REACTIONS[0].note);

  const speciesById = useMemo(() => {
    const map = new Map<string, ReactionSpecies>();
    REACTION_SPECIES.forEach((s) => map.set(s.id, s));
    return map;
  }, []);

  const comparatorCatalog = useMemo(
    () => (includeBsm ? PARTICLES : PARTICLES.filter((p) => p.category !== 'hypothetical')),
    [includeBsm]
  );

  const comparatorParticles = useMemo(() => {
    return selectedIds
      .map((id) => PARTICLES.find((p) => p.id === id))
      .filter(Boolean) as Particle[];
  }, [selectedIds]);

  const handleToggleComparator = (particleId: string) => {
    if (selectedIds.includes(particleId)) {
      if (selectedIds.length > 2) {
        setSelectedIds(selectedIds.filter((id) => id !== particleId));
      }
    } else if (selectedIds.length < 4) {
      setSelectedIds([...selectedIds, particleId]);
    }
  };

  const handleLoadPresetReaction = (presetId: string) => {
    const preset = PRESET_REACTIONS.find((p) => p.id === presetId);
    if (!preset) return;
    setReactants(preset.reactants);
    setProducts(preset.products);
    setActivePresetNote(preset.note);
  };

  // Exact Conservation Law Audit (Q, B, L_e, L_mu, L_tau, Strangeness, Mass Kinematics)
  const reactionAudit = useMemo(() => {
    const rList = reactants.map((id) => speciesById.get(id)).filter(Boolean) as ReactionSpecies[];
    const pList = products.map((id) => speciesById.get(id)).filter(Boolean) as ReactionSpecies[];

    const sum = (list: ReactionSpecies[], key: keyof ReactionSpecies) =>
      list.reduce((acc, item) => acc + (item[key] as number), 0);

    const initQ = sum(rList, 'charge');
    const finalQ = sum(pList, 'charge');
    const chargeConserved = Math.abs(initQ - finalQ) < 0.001;

    const initB = sum(rList, 'baryon');
    const finalB = sum(pList, 'baryon');
    const baryonConserved = Math.abs(initB - finalB) < 0.001;

    const initLe = sum(rList, 'le');
    const finalLe = sum(pList, 'le');
    const leConserved = initLe === finalLe;

    const initLmu = sum(rList, 'lmu');
    const finalLmu = sum(pList, 'lmu');
    const lmuConserved = initLmu === finalLmu;

    const initLtau = sum(rList, 'ltau');
    const finalLtau = sum(pList, 'ltau');
    const ltauConserved = initLtau === finalLtau;

    const leptonAllConserved = leConserved && lmuConserved && ltauConserved;

    const initialMassMeV = sum(rList, 'massMeV');
    const finalMassMeV = sum(pList, 'massMeV');
    const isSingleParticleDecay = rList.length === 1;
    const kinematicallyAllowed = !isSingleParticleDecay || initialMassMeV >= finalMassMeV;

    const isFullyAllowed = chargeConserved && baryonConserved && leptonAllConserved;

    return {
      initQ: formatFractionThirds(initQ),
      finalQ: formatFractionThirds(finalQ),
      chargeConserved,
      initB: formatFractionThirds(initB),
      finalB: formatFractionThirds(finalB),
      baryonConserved,
      initLe,
      finalLe,
      leConserved,
      initLmu,
      finalLmu,
      lmuConserved,
      initLtau,
      finalLtau,
      ltauConserved,
      leptonAllConserved,
      initialMassMeV,
      finalMassMeV,
      isSingleParticleDecay,
      kinematicallyAllowed,
      isFullyAllowed,
    };
  }, [reactants, products, speciesById]);

  const maxLogMass = 12; // ~1 TeV in eV scale

  return (
    <section className="space-y-8">
      {/* Section Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
          <span className="font-semibold text-blue-700">Noether Symmetries</span>
          <span aria-hidden="true">·</span>
          <span>Multi-Particle Comparator &amp; Reaction Evaluator</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
          Conservation Laws &amp; Particle Comparator
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Compare up to 4 Standard Model particles side-by-side and audit arbitrary reactions—including antiparticles and charged W bosons—against exact quantum conservation laws.
        </p>
      </div>

      {/* Part 1: Custom Reaction Conservation Evaluator */}
      <div className="neu-raised rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-300/60 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-800">
              Decay &amp; Scattering Conservation Evaluator
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Load a canonical reaction or assemble custom initial and final states with particles and antiparticles.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {reactionAudit.isFullyAllowed ? (
              <span className="flex items-center gap-1.5 font-mono text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Quantum Numbers Conserved
              </span>
            ) : (
              <span className="flex items-center gap-1.5 font-mono text-xs font-bold text-rose-700">
                <XCircle className="h-4 w-4" /> Strictly Forbidden
              </span>
            )}
          </div>
        </div>

        {/* 1-Click Preset Reactions */}
        <div className="flex flex-wrap items-center gap-2">
          {PRESET_REACTIONS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => handleLoadPresetReaction(preset.id)}
              className="neu-btn rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700 cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Reactants & Products Builder */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Initial State */}
          <div className="neu-inset rounded-2xl p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Initial State (Reactants)</span>
              <button
                onClick={() => {
                  setReactants(['mu-']);
                  setActivePresetNote('Custom reaction state.');
                }}
                className="text-[11px] font-mono text-slate-500 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>

            <div className="flex flex-wrap gap-2 min-h-[42px] items-center">
              {reactants.map((id, idx) => {
                const sp = speciesById.get(id);
                if (!sp) return null;
                return (
                  <span
                    key={`${id}-${idx}`}
                    className="neu-raised-sm inline-flex items-center gap-2 rounded-xl px-3 py-1.5 font-mono text-xs font-bold text-blue-700"
                  >
                    <ParticleSymbol symbol={sp.symbol} />
                    <span className="text-slate-600 font-normal">({sp.name})</span>
                    {reactants.length > 1 && (
                      <button
                        onClick={() => {
                          setReactants(reactants.filter((_, i) => i !== idx));
                          setActivePresetNote('Custom reaction state.');
                        }}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer font-bold"
                        aria-label={`Remove ${sp.name}`}
                      >
                        ×
                      </button>
                    )}
                  </span>
                );
              })}
            </div>

            <div className="pt-2.5 border-t border-slate-300/60 flex flex-wrap gap-1.5">
              {REACTION_SPECIES.map((sp) => (
                <button
                  key={`r-${sp.id}`}
                  onClick={() => {
                    if (reactants.length < 4) {
                      setReactants([...reactants, sp.id]);
                      setActivePresetNote('Custom reaction state.');
                    }
                  }}
                  className="neu-btn rounded-lg px-2 py-1 font-mono text-[11px] text-slate-700 hover:text-blue-700 cursor-pointer"
                  title={`Add ${sp.name} to initial state`}
                >
                  +<ParticleSymbol symbol={sp.symbol} />
                </button>
              ))}
            </div>
          </div>

          {/* Final State */}
          <div className="neu-inset rounded-2xl p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Final State (Products)</span>
              <button
                onClick={() => {
                  setProducts(['e-', 'ave', 'vmu']);
                  setActivePresetNote('Custom reaction state.');
                }}
                className="text-[11px] font-mono text-slate-500 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>

            <div className="flex flex-wrap gap-2 min-h-[42px] items-center">
              {products.map((id, idx) => {
                const sp = speciesById.get(id);
                if (!sp) return null;
                return (
                  <span
                    key={`${id}-${idx}`}
                    className="neu-raised-sm inline-flex items-center gap-2 rounded-xl px-3 py-1.5 font-mono text-xs font-bold text-emerald-700"
                  >
                    <ParticleSymbol symbol={sp.symbol} />
                    <span className="text-slate-600 font-normal">({sp.name})</span>
                    {products.length > 1 && (
                      <button
                        onClick={() => {
                          setProducts(products.filter((_, i) => i !== idx));
                          setActivePresetNote('Custom reaction state.');
                        }}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer font-bold"
                        aria-label={`Remove ${sp.name}`}
                      >
                        ×
                      </button>
                    )}
                  </span>
                );
              })}
            </div>

            <div className="pt-2.5 border-t border-slate-300/60 flex flex-wrap gap-1.5">
              {REACTION_SPECIES.map((sp) => (
                <button
                  key={`p-${sp.id}`}
                  onClick={() => {
                    if (products.length < 5) {
                      setProducts([...products, sp.id]);
                      setActivePresetNote('Custom reaction state.');
                    }
                  }}
                  className="neu-btn rounded-lg px-2 py-1 font-mono text-[11px] text-slate-700 hover:text-emerald-700 cursor-pointer"
                  title={`Add ${sp.name} to final state`}
                >
                  +<ParticleSymbol symbol={sp.symbol} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Exact Conservation Audit Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
          <div className="neu-inset-sm rounded-2xl p-3.5 space-y-1">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-slate-600">Electric Charge (Q)</span>
              <span
                className={`font-mono font-bold ${
                  reactionAudit.chargeConserved ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {reactionAudit.chargeConserved ? '✓ Conserved' : '✗ Violated'}
              </span>
            </div>
            <span className="font-mono text-slate-800 block tabular-nums">
              {reactionAudit.initQ} e → {reactionAudit.finalQ} e
            </span>
          </div>

          <div className="neu-inset-sm rounded-2xl p-3.5 space-y-1">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-slate-600">Baryon Number (B)</span>
              <span
                className={`font-mono font-bold ${
                  reactionAudit.baryonConserved ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {reactionAudit.baryonConserved ? '✓ Conserved' : '✗ Violated'}
              </span>
            </div>
            <span className="font-mono text-slate-800 block tabular-nums">
              B: {reactionAudit.initB} → {reactionAudit.finalB}
            </span>
          </div>

          <div className="neu-inset-sm rounded-2xl p-3.5 space-y-1">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-slate-600">Lepton Flavors</span>
              <span
                className={`font-mono font-bold ${
                  reactionAudit.leptonAllConserved ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {reactionAudit.leptonAllConserved ? '✓ Conserved' : '✗ Violated'}
              </span>
            </div>
            <span className="font-mono text-[11px] text-slate-700 block tabular-nums">
              Lₑ: {reactionAudit.initLe}→{reactionAudit.finalLe} · L_μ: {reactionAudit.initLmu}→
              {reactionAudit.finalLmu} · L_τ: {reactionAudit.initLtau}→{reactionAudit.finalLtau}
            </span>
          </div>

          <div className="neu-inset-sm rounded-2xl p-3.5 space-y-1">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-slate-600">Mass Kinematics</span>
              <span
                className={`font-mono font-bold ${
                  reactionAudit.kinematicallyAllowed ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {reactionAudit.kinematicallyAllowed
                  ? reactionAudit.isSingleParticleDecay
                    ? '✓ Spontaneous'
                    : '✓ Collision'
                  : '▲ Needs Energy'}
              </span>
            </div>
            <span className="font-mono text-slate-800 block tabular-nums">
              {reactionAudit.initialMassMeV.toFixed(1)} → {reactionAudit.finalMassMeV.toFixed(1)} MeV
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-600 font-mono">{activePresetNote}</p>
      </div>

      {/* Part 2: Side-by-Side Multi-Particle Comparator */}
      <div className="neu-raised rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-300/60 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-800">Multi-Particle Comparison Matrix</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select 2 to 4 particles from the complete Standard Model (or toggle BSM candidates) to compare invariants.
            </p>
          </div>

          <button
            onClick={() => setIncludeBsm((v) => !v)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              includeBsm ? 'neu-btn-active text-blue-700' : 'neu-btn text-slate-700'
            }`}
          >
            {includeBsm ? 'Showing SM + BSM (23)' : 'Include BSM Candidates'}
          </button>
        </div>

        {/* Toggle Selector Strip (All 17 SM Particles!) */}
        <div className="flex flex-wrap gap-2">
          {comparatorCatalog.map((p) => {
            const active = selectedIds.includes(p.id);
            return (
              <button
                key={p.id}
                onClick={() => handleToggleComparator(p.id)}
                className={`rounded-xl px-3 py-1.5 font-mono text-xs cursor-pointer transition-all ${
                  active ? 'neu-btn-active text-blue-700 font-bold' : 'neu-btn text-slate-700'
                }`}
                title={p.name}
              >
                <ParticleSymbol symbol={p.symbol} />
              </button>
            );
          })}
        </div>

        {/* Comparison Table */}
        <div className="neu-inset rounded-2xl p-2 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-300/70 text-slate-500 font-mono">
                <th className="py-3 px-4 font-semibold">Parameter</th>
                {comparatorParticles.map((p) => (
                  <th key={p.id} className="py-3 px-4 min-w-[165px]">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-blue-700">
                        <ParticleSymbol symbol={p.symbol} />
                      </span>
                      <span className="text-slate-800 font-bold">{p.name}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300/50 font-mono text-slate-700">
              <tr>
                <td className="py-3 px-4 font-sans font-semibold text-slate-500">Category</td>
                {comparatorParticles.map((p) => (
                  <td key={p.id} className="py-3 px-4 capitalize">
                    {p.category.replace('_', ' ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-sans font-semibold text-slate-500">Rest Mass</td>
                {comparatorParticles.map((p) => (
                  <td key={p.id} className="py-3 px-4 font-bold text-slate-900 tabular-nums">
                    {p.mass}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-sans font-semibold text-slate-500">Log Mass Scale</td>
                {comparatorParticles.map((p) => {
                  const pct =
                    p.massRawMeV <= 0
                      ? 4
                      : Math.min(100, Math.max(8, ((Math.log10(p.massRawMeV * 1e6) + 2) / (maxLogMass + 2)) * 100));
                  return (
                    <td key={p.id} className="py-3 px-4">
                      <div className="h-2 w-full rounded-full bg-slate-300/70 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-blue-600"
                          style={{ width: `${pct.toFixed(0)}%` }}
                        />
                      </div>
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="py-3 px-4 font-sans font-semibold text-slate-500">Electric Charge (Q)</td>
                {comparatorParticles.map((p) => (
                  <td key={p.id} className="py-3 px-4 text-blue-700 font-bold tabular-nums">
                    {p.charge}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-sans font-semibold text-slate-500">Spin (J)</td>
                {comparatorParticles.map((p) => (
                  <td key={p.id} className="py-3 px-4 text-emerald-700 font-bold tabular-nums">
                    {p.spin}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-sans font-semibold text-slate-500">Weak Isospin (I₃)</td>
                {comparatorParticles.map((p) => (
                  <td key={p.id} className="py-3 px-4 tabular-nums">
                    {p.weakIsospin}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-sans font-semibold text-slate-500">Color Charge</td>
                {comparatorParticles.map((p) => (
                  <td key={p.id} className="py-3 px-4 text-violet-700">
                    {p.colorCharge}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-sans font-semibold text-slate-500">Mean Lifetime (τ)</td>
                {comparatorParticles.map((p) => (
                  <td key={p.id} className="py-3 px-4 text-amber-700">
                    {p.lifetime}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-sans font-semibold text-slate-500">Discovery</td>
                {comparatorParticles.map((p) => (
                  <td key={p.id} className="py-3 px-4">
                    {p.discoveredYear === 0
                      ? 'Hypothesized'
                      : `${p.discoveredYear} · ${p.discoveryFacility}`}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
