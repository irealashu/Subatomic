import React, { useState, useMemo } from 'react';
import {
  COLLIDER_EVENTS,
  DetectorTrack,
  CKM_MATRIX,
  CKM_ROWS,
  CKM_COLS,
  PMNS_MATRIX,
  PMNS_ROWS,
  PMNS_COLS,
  MixingCell,
} from '../data/physicsLabData';
import { RefreshCw, Sliders, Activity, Grid } from 'lucide-react';

type LabModule = 'detector' | 'couplings' | 'mixing';

// 1-loop Standard Model RGE inverse couplings alpha_i^{-1}(Q)
// Anchored at m_Z = 91.1876 GeV:
// alpha_1^{-1}(m_Z) = 59.01 (GUT-normalized U(1)_Y)
// alpha_2^{-1}(m_Z) = 29.57 (SU(2)_L)
// alpha_3^{-1}(m_Z) = 8.48  (SU(3)_C, alpha_s(m_Z) ≈ 0.1179)
const MZ_LOG10 = Math.log10(91.1876);

function computeInverseCouplings(log10Q: number) {
  const lnRatio = (log10Q - MZ_LOG10) * Math.LN10;
  const twoPi = 2 * Math.PI;
  // Standard Model 1-loop beta coefficients: b1 = 41/10, b2 = -19/6, b3 = -7
  const invA1 = 59.01 - ((41 / 10) / twoPi) * lnRatio;
  const invA2 = 29.57 - ((-19 / 6) / twoPi) * lnRatio;
  const invA3 = Math.max(0.5, 8.48 - (-7 / twoPi) * lnRatio);
  return {
    invA1,
    invA2,
    invA3,
    alphaS: 1 / invA3,
    alphaEm: 1 / ((5 / 3) * invA1 + invA2),
    alphaW: 1 / invA2,
  };
}

export const ColliderCouplingsLab: React.FC = () => {
  const [activeModule, setActiveModule] = useState<LabModule>('detector');

  // Module 1: LHC Detector State
  const [eventId, setEventId] = useState<string>(COLLIDER_EVENTS[0].id);
  const [magneticFieldT, setMagneticFieldT] = useState<number>(3.8); // CMS solenoid is 3.8 T
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [eventSeed, setEventSeed] = useState<number>(0);

  // Module 2: Running Couplings State
  const [log10Q, setLog10Q] = useState<number>(Math.log10(91.2)); // GeV

  // Module 3: CKM & PMNS Matrix State
  const [matrixType, setMatrixType] = useState<'ckm' | 'pmns'>('ckm');
  const [selectedCell, setSelectedCell] = useState<MixingCell>(CKM_MATRIX[0][0]);
  const [baselineKm, setBaselineKm] = useState<number>(1300); // DUNE baseline 1300 km
  const [neutrinoEnergyGeV, setNeutrinoEnergyGeV] = useState<number>(2.5);

  const activeEvent = useMemo(
    () => COLLIDER_EVENTS.find((e) => e.id === eventId) || COLLIDER_EVENTS[0],
    [eventId]
  );

  // Rotate tracks subtly when user triggers a new collision event
  const activeTracks = useMemo(() => {
    const offset = (eventSeed * 37) % 360;
    return activeEvent.tracks.map((t) => ({
      ...t,
      angleDeg: (t.angleDeg + offset) % 360,
    }));
  }, [activeEvent, eventSeed]);

  const inspectedTrack: DetectorTrack | null = useMemo(() => {
    if (!selectedTrackId) return activeTracks[0] || null;
    return activeTracks.find((t) => t.id === selectedTrackId) || activeTracks[0] || null;
  }, [selectedTrackId, activeTracks]);

  const handleSelectEvent = (id: string) => {
    setEventId(id);
    setSelectedTrackId(null);
  };

  const handleSimulateCollision = () => {
    setEventSeed((prev) => prev + 1);
  };

  // Compute curved SVG path for a particle track in transverse plane (r-phi)
  const buildTrackPath = (track: DetectorTrack) => {
    const cx = 210;
    const cy = 210;
    const rad = (track.angleDeg * Math.PI) / 180;

    // Max radius depends on where particle stops in detector
    // Tracker: 0-82, ECAL: 82-116, HCAL: 116-152, Solenoid: 152-164, Muon: 164-194
    const endRadius =
      track.particleType === 'photon' || track.particleType === 'electron'
        ? 105
        : track.particleType === 'jet'
        ? 144
        : track.particleType === 'muon'
        ? 192
        : 175;

    if (track.charge === 0) {
      const x2 = cx + Math.cos(rad) * endRadius;
      const y2 = cy + Math.sin(rad) * endRadius;
      return {
        path: `M ${cx} ${cy} L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        endX: x2,
        endY: y2,
        endAngle: rad,
      };
    }

    // Lorentz bend inside solenoid (r <= 155): curvature kappa proportional to q * B / pT
    const bendStrength = (track.charge * magneticFieldT * 18) / Math.max(track.ptGeV, 12);
    const points: string[] = [];
    const steps = 24;
    let lastX = cx;
    let lastY = cy;
    let lastAngle = rad;

    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const r = frac * endRadius;
      // Inside solenoid (r < 155) bends one way; outside solenoid return yoke reverses weakly
      const bend = r <= 155 ? bendStrength * (r / 155) : bendStrength * (1 - 0.35 * ((r - 155) / 40));
      const theta = rad + bend;
      const x = cx + Math.cos(theta) * r;
      const y = cy + Math.sin(theta) * r;
      points.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      lastX = x;
      lastY = y;
      lastAngle = theta;
    }

    return { path: points.join(' '), endX: lastX, endY: lastY, endAngle: lastAngle };
  };

  // Running Coupling curve samples from log10(Q) = 0 (1 GeV) to 16 (10^16 GeV)
  const couplingCurve = useMemo(() => {
    const pts: { logQ: number; invA1: number; invA2: number; invA3: number; alphaS: number }[] = [];
    for (let i = 0; i <= 64; i++) {
      const lq = (i / 64) * 16;
      const c = computeInverseCouplings(lq);
      pts.push({ logQ: lq, ...c });
    }
    return pts;
  }, []);

  const currentCouplings = useMemo(() => computeInverseCouplings(log10Q), [log10Q]);

  const formatEnergyQ = (lq: number) => {
    const q = Math.pow(10, lq);
    if (q < 1000) return `${q.toFixed(q < 10 ? 2 : 1)} GeV`;
    if (q < 1e6) return `${(q / 1e3).toFixed(2)} TeV`;
    return `10^${lq.toFixed(1)} GeV`;
  };

  // Neutrino oscillation probabilities (2-flavor atmospheric/long-baseline approximation for visual clarity)
  // P(v_mu -> v_e) ≈ sin^2(2 theta_13) * sin^2(theta_23) * sin^2(1.267 * dm31^2 * L / E)
  // P(v_mu -> v_mu) ≈ 1 - sin^2(2 theta_23) * sin^2(1.267 * dm32^2 * L / E)
  const oscCurve = useMemo(() => {
    const dm32 = 2.51e-3; // eV^2
    const sin2_2th23 = 0.995;
    const sin2_2th13 = 0.085;
    const pts: { eGeV: number; pSurv: number; pApp: number }[] = [];
    for (let i = 0; i <= 80; i++) {
      const e = 0.4 + (i / 80) * 5.6; // 0.4 to 6.0 GeV
      const phase = 1.267 * dm32 * (baselineKm / e);
      const s2 = Math.pow(Math.sin(phase), 2);
      const pSurv = Math.max(0, 1 - sin2_2th23 * s2);
      const pApp = sin2_2th13 * 0.55 * s2;
      pts.push({ eGeV: e, pSurv, pApp });
    }
    return pts;
  }, [baselineKm]);

  const currentOsc = useMemo(() => {
    const dm32 = 2.51e-3;
    const phase = 1.267 * dm32 * (baselineKm / neutrinoEnergyGeV);
    const s2 = Math.pow(Math.sin(phase), 2);
    return {
      pSurv: Math.max(0, 1 - 0.995 * s2),
      pApp: 0.085 * 0.55 * s2,
      pTau: Math.max(0, 0.995 * s2 - 0.085 * 0.55 * s2),
    };
  }, [baselineKm, neutrinoEnergyGeV]);

  const activeMatrix = matrixType === 'ckm' ? CKM_MATRIX : PMNS_MATRIX;
  const activeRows = matrixType === 'ckm' ? CKM_ROWS : PMNS_ROWS;
  const activeCols = matrixType === 'ckm' ? CKM_COLS : PMNS_COLS;

  return (
    <section className="space-y-6">
      {/* Header & Module Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
            <span className="font-semibold text-blue-700">Experimental &amp; Theoretical Console</span>
            <span aria-hidden="true">·</span>
            <span>Interactive Physics Simulations</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
            Collider Detector &amp; Gauge Couplings Lab
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Explore particle trajectories in a magnetized collider detector, probe asymptotic freedom across 16 orders of magnitude, and inspect CKM/PMNS flavor mixing matrices.
          </p>
        </div>

        {/* 3-Module Segmented Switcher */}
        <div className="neu-inset-sm rounded-2xl p-1.5 flex flex-wrap items-center gap-1.5 self-start lg:self-auto">
          <button
            onClick={() => setActiveModule('detector')}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap transition-all ${
              activeModule === 'detector' ? 'neu-raised-sm text-blue-700' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            <span>LHC Event Display</span>
          </button>
          <button
            onClick={() => setActiveModule('couplings')}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap transition-all ${
              activeModule === 'couplings' ? 'neu-raised-sm text-blue-700' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Running Couplings</span>
          </button>
          <button
            onClick={() => setActiveModule('mixing')}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap transition-all ${
              activeModule === 'mixing' ? 'neu-raised-sm text-blue-700' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Grid className="h-3.5 w-3.5" />
            <span>CKM &amp; PMNS Mixing</span>
          </button>
        </div>
      </div>

      {/* MODULE 1: INTERACTIVE LHC DETECTOR EVENT DISPLAY */}
      {activeModule === 'detector' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Detector Cross-Section Stage (7 Cols) */}
          <div className="lg:col-span-7 neu-raised rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-300/60 pb-3.5">
              <div>
                <h2 className="text-base font-bold text-slate-800">{activeEvent.name}</h2>
                <p className="text-xs font-mono text-blue-700 mt-0.5">{activeEvent.channel}</p>
              </div>
              <button
                onClick={handleSimulateCollision}
                className="neu-btn flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-blue-700 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Simulate Collision</span>
              </button>
            </div>

            {/* Concentric Detector SVG Viewport */}
            <div className="neu-inset rounded-2xl p-4 flex items-center justify-center">
              <svg viewBox="0 0 420 420" className="w-full max-w-[430px] h-auto select-none">
                {/* Outer Muon Spectrometer */}
                <circle cx="210" cy="210" r="196" fill="#E6ECF5" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="5,4" />
                {/* Solenoid Magnet Coil */}
                <circle cx="210" cy="210" r="162" fill="#DDE6F3" stroke="#64748B" strokeWidth="2.5" />
                {/* Hadronic Calorimeter (HCAL) */}
                <circle cx="210" cy="210" r="150" fill="#EDF1F7" stroke="#CBD5E1" strokeWidth="1.5" />
                {/* Electromagnetic Calorimeter (ECAL) */}
                <circle cx="210" cy="210" r="114" fill="#E5EDF8" stroke="#93C5FD" strokeWidth="1.5" />
                {/* Inner Silicon Tracker */}
                <circle cx="210" cy="210" r="82" fill="#F1F5FB" stroke="#CBD5E1" strokeWidth="1.5" />
                {/* Inner Silicon Concentric Pixel Layers */}
                <circle cx="210" cy="210" r="52" fill="none" stroke="#CBD5E1" strokeWidth="0.8" strokeDasharray="2,3" />
                <circle cx="210" cy="210" r="26" fill="none" stroke="#CBD5E1" strokeWidth="0.8" strokeDasharray="2,3" />

                {/* Layer Labels */}
                <text x="210" y="143" textAnchor="middle" fill="#64748B" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
                  TRACKER
                </text>
                <text x="210" y="109" textAnchor="middle" fill="#2563EB" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
                  ECAL
                </text>
                <text x="210" y="74" textAnchor="middle" fill="#B45309" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
                  HCAL
                </text>
                <text x="210" y="57" textAnchor="middle" fill="#475569" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
                  B = {magneticFieldT.toFixed(1)} T
                </text>
                <text x="210" y="29" textAnchor="middle" fill="#BE123C" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
                  MUON CHAMBERS
                </text>

                {/* Particle Tracks & Calorimeter Energy Clusters */}
                {activeTracks.map((track) => {
                  const geom = buildTrackPath(track);
                  const isSelected = inspectedTrack?.id === track.id;
                  const isDashed = track.particleType === 'photon' || track.particleType === 'met';

                  return (
                    <g
                      key={track.id}
                      onClick={() => setSelectedTrackId(track.id)}
                      className="cursor-pointer"
                    >
                      {/* Jet Cone for HCAL */}
                      {track.particleType === 'jet' && (
                        <polygon
                          points={`210,210 ${(210 + Math.cos(geom.endAngle - 0.14) * 148).toFixed(1)},${(210 + Math.sin(geom.endAngle - 0.14) * 148).toFixed(1)} ${(210 + Math.cos(geom.endAngle + 0.14) * 148).toFixed(1)},${(210 + Math.sin(geom.endAngle + 0.14) * 148).toFixed(1)}`}
                          fill="rgba(217, 119, 6, 0.16)"
                          stroke="rgba(217, 119, 6, 0.4)"
                          strokeWidth="1"
                        />
                      )}

                      {/* Track Path */}
                      <path
                        d={geom.path}
                        fill="none"
                        stroke={track.color}
                        strokeWidth={isSelected ? 3.5 : 2.3}
                        strokeDasharray={isDashed ? '5,4' : undefined}
                        className={isDashed ? 'animate-dash-flow' : undefined}
                      />

                      {/* Calorimeter Energy Deposit Cluster */}
                      {track.energyDeposit !== 'NONE' && (
                        <circle
                          cx={geom.endX}
                          cy={geom.endY}
                          r={isSelected ? 8 : 6}
                          fill={track.color}
                          fillOpacity={0.28}
                          stroke={track.color}
                          strokeWidth="2"
                        />
                      )}

                      {/* MET Arrowhead */}
                      {track.particleType === 'met' && (
                        <circle
                          cx={geom.endX}
                          cy={geom.endY}
                          r="5"
                          fill="#6D28D9"
                        />
                      )}
                    </g>
                  );
                })}

                {/* Interaction Vertex */}
                <circle cx="210" cy="210" r="4.5" fill="#1E293B" />
              </svg>
            </div>

            {/* Magnetic Field Strength Control */}
            <div className="neu-inset-sm rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="bfield-slider" className="font-semibold text-slate-700">
                  Solenoid Magnetic Field (B)
                </label>
                <span className="font-mono font-bold text-blue-700 tabular-nums">
                  {magneticFieldT.toFixed(1)} Tesla
                </span>
              </div>
              <input
                id="bfield-slider"
                type="range"
                min="0.5"
                max="4.0"
                step="0.1"
                value={magneticFieldT}
                onChange={(e) => setMagneticFieldT(parseFloat(e.target.value))}
                className="neu-slider w-full"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>0.5 T (Weak Curvature)</span>
                <span>2.0 T (ATLAS)</span>
                <span>3.8 T (CMS Solenoid)</span>
              </div>
            </div>
          </div>

          {/* Right: Event Selector & Track Inspector (5 Cols) */}
          <div className="lg:col-span-5 space-y-5">
            {/* Event Presets */}
            <div className="neu-raised rounded-3xl p-5 space-y-3">
              <h3 className="text-xs font-semibold text-slate-500">Collision Event Channels</h3>
              <div className="space-y-2">
                {COLLIDER_EVENTS.map((ev) => (
                  <button
                    key={ev.id}
                    onClick={() => handleSelectEvent(ev.id)}
                    className={`w-full text-left rounded-2xl px-4 py-3 cursor-pointer transition-all ${
                      eventId === ev.id ? 'neu-btn-active' : 'neu-btn'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800">{ev.name}</span>
                      <span className="font-mono text-[11px] font-semibold text-blue-700 tabular-nums">
                        {ev.invariantMass}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500 block mt-0.5">
                      {ev.channel}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Active Track Readout */}
            <div className="neu-raised rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-300/60 pb-3">
                <h3 className="text-sm font-bold text-slate-800">Reconstructed Objects</h3>
                <span className="font-mono text-[11px] text-slate-500">√s = {activeEvent.sqrtS}</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {activeTracks.map((tr) => (
                  <button
                    key={tr.id}
                    onClick={() => setSelectedTrackId(tr.id)}
                    className={`rounded-xl px-3 py-1.5 font-mono text-xs font-semibold cursor-pointer transition-all ${
                      inspectedTrack?.id === tr.id ? 'neu-btn-active text-blue-700' : 'neu-btn text-slate-700'
                    }`}
                  >
                    {tr.label}
                  </button>
                ))}
              </div>

              {inspectedTrack && (
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="neu-inset-sm rounded-xl p-3">
                    <span className="text-[10px] text-slate-500 block">Transverse Momentum</span>
                    <span className="font-mono font-bold text-slate-800 tabular-nums">
                      p_T = {inspectedTrack.ptGeV.toFixed(1)} GeV/c
                    </span>
                  </div>
                  <div className="neu-inset-sm rounded-xl p-3">
                    <span className="text-[10px] text-slate-500 block">Electric Charge</span>
                    <span className="font-mono font-bold text-blue-700 tabular-nums">
                      q = {inspectedTrack.charge > 0 ? '+1 e' : inspectedTrack.charge < 0 ? '-1 e' : '0 e'}
                    </span>
                  </div>
                  <div className="neu-inset-sm rounded-xl p-3">
                    <span className="text-[10px] text-slate-500 block">Pseudorapidity (η)</span>
                    <span className="font-mono font-bold text-slate-800 tabular-nums">
                      {inspectedTrack.eta.toFixed(2)}
                    </span>
                  </div>
                  <div className="neu-inset-sm rounded-xl p-3">
                    <span className="text-[10px] text-slate-500 block">Primary Detector</span>
                    <span className="font-mono font-bold text-emerald-700">
                      {inspectedTrack.energyDeposit === 'NONE' ? 'Invisible (MET)' : inspectedTrack.energyDeposit}
                    </span>
                  </div>
                </div>
              )}

              <div className="neu-inset rounded-2xl p-3.5 text-xs text-slate-600 leading-relaxed">
                {activeEvent.explanation}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 2: RUNNING COUPLING CONSTANTS */}
      {activeModule === 'couplings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: RGE Running Plot (8 Cols) */}
          <div className="lg:col-span-8 neu-raised rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300/60 pb-3.5">
              <div>
                <h2 className="text-base font-bold text-slate-800">
                  Renormalization Group Evolution of Gauge Couplings
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Inverse coupling constants α₁⁻¹ (Hypercharge), α₂⁻¹ (Weak), and α₃⁻¹ (Strong QCD) from 1 GeV to GUT scale
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-blue-700 tabular-nums">
                Q = {formatEnergyQ(log10Q)}
              </span>
            </div>

            <div className="neu-inset rounded-2xl p-4 overflow-x-auto">
              <svg viewBox="0 0 680 340" className="w-full h-auto min-w-[500px] select-none">
                {/* Grid */}
                <g stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3,4">
                  {[0, 2, 4, 8, 12, 16].map((exp) => {
                    const x = 68 + (exp / 16) * 580;
                    return (
                      <g key={exp}>
                        <line x1={x} y1={24} x2={x} y2={288} />
                        <text x={x} y={306} textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
                          10^{exp}
                        </text>
                      </g>
                    );
                  })}
                  {[0, 15, 30, 45, 60].map((val) => {
                    const y = 288 - (val / 68) * 260;
                    return (
                      <g key={val}>
                        <line x1={68} y1={y} x2={648} y2={y} />
                        <text x={58} y={y + 4} textAnchor="end" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
                          {val}
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* Axes */}
                <line x1={68} y1={288} x2={648} y2={288} stroke="#94A3B8" strokeWidth="1.5" />
                <line x1={68} y1={24} x2={68} y2={288} stroke="#94A3B8" strokeWidth="1.5" />

                {/* Curves */}
                {(['invA1', 'invA2', 'invA3'] as const).map((key) => {
                  const color = key === 'invA1' ? '#2563EB' : key === 'invA2' ? '#059669' : '#BE123C';
                  const d = couplingCurve
                    .map((pt, i) => {
                      const x = 68 + (pt.logQ / 16) * 580;
                      const y = 288 - (pt[key] / 68) * 260;
                      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                    })
                    .join(' ');
                  return <path key={key} d={d} fill="none" stroke={color} strokeWidth="2.8" />;
                })}

                {/* Active Energy Scale Crosshair */}
                {(() => {
                  const x = 68 + (log10Q / 16) * 580;
                  const y1 = 288 - (currentCouplings.invA1 / 68) * 260;
                  const y2 = 288 - (currentCouplings.invA2 / 68) * 260;
                  const y3 = 288 - (currentCouplings.invA3 / 68) * 260;
                  return (
                    <g>
                      <line x1={x} y1={24} x2={x} y2={288} stroke="#1E293B" strokeWidth="1.4" strokeDasharray="4,3" />
                      <circle cx={x} cy={y1} r="5.5" fill="#2563EB" stroke="#ECF0F7" strokeWidth="2" />
                      <circle cx={x} cy={y2} r="5.5" fill="#059669" stroke="#ECF0F7" strokeWidth="2" />
                      <circle cx={x} cy={y3} r="5.5" fill="#BE123C" stroke="#ECF0F7" strokeWidth="2" />
                    </g>
                  );
                })()}

                <text x={358} y={330} textAnchor="middle" fill="#475569" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="600">
                  Energy Scale Q (GeV) →
                </text>
              </svg>
            </div>

            {/* Energy Scale Slider + Landmarks */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="energy-slider" className="font-semibold text-slate-700">
                  Probe Energy Scale (log₁₀ Q / GeV)
                </label>
                <span className="font-mono font-bold text-blue-700 tabular-nums">
                  {formatEnergyQ(log10Q)}
                </span>
              </div>
              <input
                id="energy-slider"
                type="range"
                min="0.2"
                max="16"
                step="0.05"
                value={log10Q}
                onChange={(e) => setLog10Q(parseFloat(e.target.value))}
                className="neu-slider w-full"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  { label: 'Tau Mass (1.78 GeV)', val: Math.log10(1.777) },
                  { label: 'Z Pole (91.2 GeV)', val: Math.log10(91.1876) },
                  { label: 'LHC (13.6 TeV)', val: Math.log10(13600) },
                  { label: 'GUT Scale (10¹⁵ GeV)', val: 15.0 },
                ].map((lm) => (
                  <button
                    key={lm.label}
                    onClick={() => setLog10Q(lm.val)}
                    className="neu-btn rounded-xl px-3 py-1.5 text-[11px] font-mono font-semibold text-slate-700 hover:text-blue-700 cursor-pointer"
                  >
                    {lm.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Live Coupling Readouts (4 Cols) */}
          <div className="lg:col-span-4 neu-raised rounded-3xl p-5 sm:p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-300/60 pb-3">
              Coupling Strengths at Q = {formatEnergyQ(log10Q)}
            </h3>

            <div className="space-y-3">
              <div className="neu-inset-sm rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-rose-700">Strong Force · α_s(Q)</span>
                  <span className="font-mono text-base font-bold text-slate-800 tabular-nums">
                    {currentCouplings.alphaS.toFixed(4)}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-slate-500 block">
                  α₃⁻¹ = {currentCouplings.invA3.toFixed(2)} · Decreases at high Q (Asymptotic Freedom)
                </span>
              </div>

              <div className="neu-inset-sm rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-700">Weak Force · α_w(Q)</span>
                  <span className="font-mono text-base font-bold text-slate-800 tabular-nums">
                    {currentCouplings.alphaW.toFixed(4)}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-slate-500 block">
                  α₂⁻¹ = {currentCouplings.invA2.toFixed(2)} · SU(2)_L weak isospin coupling
                </span>
              </div>

              <div className="neu-inset-sm rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-blue-700">Electromagnetic · α_em(Q)</span>
                  <span className="font-mono text-base font-bold text-slate-800 tabular-nums">
                    1 / {(1 / currentCouplings.alphaEm).toFixed(1)}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-slate-500 block">
                  α₁⁻¹ = {currentCouplings.invA1.toFixed(2)} · Vacuum screening grows with energy
                </span>
              </div>
            </div>

            <div className="neu-inset rounded-2xl p-4 text-xs text-slate-600 leading-relaxed">
              <span className="font-semibold text-slate-800 block mb-1">Asymptotic Freedom &amp; Unification</span>
              Because gluons carry color charge themselves, quantum fluctuations anti-screen color at short distances—weakening α_s at high energies (2004 Nobel Prize: Gross, Politzer, Wilczek) and drawing all three couplings toward near-convergence near 10¹⁵ GeV.
            </div>
          </div>
        </div>
      )}

      {/* MODULE 3: CKM & PMNS MIXING MATRICES + NEUTRINO OSCILLATION */}
      {activeModule === 'mixing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Interactive 3x3 Matrix Heatmap (6 Cols) */}
          <div className="lg:col-span-6 neu-raised rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-300/60 pb-3.5">
              <div>
                <h2 className="text-base font-bold text-slate-800">
                  {matrixType === 'ckm' ? 'CKM Quark Mixing Matrix' : 'PMNS Neutrino Mixing Matrix'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Click any matrix element to inspect its coupling strength and physical role
                </p>
              </div>
              <div className="neu-inset-sm rounded-xl p-1 flex items-center gap-1">
                <button
                  onClick={() => {
                    setMatrixType('ckm');
                    setSelectedCell(CKM_MATRIX[0][0]);
                  }}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
                    matrixType === 'ckm' ? 'neu-raised-sm text-violet-700' : 'text-slate-600'
                  }`}
                >
                  CKM (Quarks)
                </button>
                <button
                  onClick={() => {
                    setMatrixType('pmns');
                    setSelectedCell(PMNS_MATRIX[0][0]);
                  }}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
                    matrixType === 'pmns' ? 'neu-raised-sm text-emerald-700' : 'text-slate-600'
                  }`}
                >
                  PMNS (Neutrinos)
                </button>
              </div>
            </div>

            {/* 3x3 Matrix Grid */}
            <div className="space-y-3">
              <div className="grid grid-cols-[44px_repeat(3,1fr)] gap-3 text-center font-mono text-xs font-bold text-slate-500">
                <div />
                {activeCols.map((col) => (
                  <div key={col} className="neu-inset-sm rounded-xl py-1.5 text-slate-700">
                    {col}
                  </div>
                ))}
              </div>

              {activeMatrix.map((row, rIdx) => (
                <div key={activeRows[rIdx]} className="grid grid-cols-[44px_repeat(3,1fr)] gap-3 items-center">
                  <div className="neu-inset-sm rounded-xl py-4 text-center font-mono text-xs font-bold text-slate-700">
                    {activeRows[rIdx]}
                  </div>
                  {row.map((cell) => {
                    const isSelected = selectedCell.label === cell.label;
                    const intensity = Math.max(0.06, Math.pow(cell.magnitude, 0.7) * 0.28);
                    const bgTint =
                      matrixType === 'ckm'
                        ? `rgba(109, 40, 217, ${intensity.toFixed(2)})`
                        : `rgba(4, 120, 87, ${intensity.toFixed(2)})`;
                    return (
                      <button
                        key={cell.label}
                        onClick={() => setSelectedCell(cell)}
                        style={{ backgroundColor: bgTint }}
                        className={`rounded-2xl p-3.5 text-center cursor-pointer transition-all ${
                          isSelected ? 'neu-btn-active ring-2 ring-blue-600/40' : 'neu-raised-sm hover:-translate-y-0.5'
                        }`}
                      >
                        <span className="font-mono text-[11px] font-semibold text-slate-600 block">
                          {cell.label}
                        </span>
                        <span className="font-mono text-lg font-extrabold text-slate-900 tabular-nums mt-0.5 block">
                          {cell.magnitude.toFixed(cell.magnitude < 0.01 ? 5 : 3)}
                        </span>
                        <span className="font-mono text-[10px] text-slate-600 block">
                          {cell.uncertainty}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Selected Matrix Cell Readout */}
            <div className="neu-inset rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-blue-700">
                  {selectedCell.label} ({selectedCell.rowLabel} ↔ {selectedCell.colLabel})
                </span>
                <span className="font-bold text-slate-800 tabular-nums">
                  P ∝ |M|² = {(selectedCell.magnitude * selectedCell.magnitude * 100).toFixed(2)}%
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{selectedCell.note}</p>
            </div>
          </div>

          {/* Right: Live Neutrino Flavor Oscillation Curve (6 Cols) */}
          <div className="lg:col-span-6 neu-raised rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="border-b border-slate-300/60 pb-3.5">
              <h2 className="text-base font-bold text-slate-800">
                Long-Baseline Neutrino Oscillation Simulator
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Survival probability P(ν_μ → ν_μ) and appearance P(ν_μ → ν_e) across baseline L and beam energy E
              </p>
            </div>

            <div className="neu-inset rounded-2xl p-4">
              <svg viewBox="0 0 500 220" className="w-full h-auto select-none">
                <g stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3,4">
                  {[0, 0.5, 1.0].map((pVal) => {
                    const y = 185 - pVal * 155;
                    return (
                      <g key={pVal}>
                        <line x1={48} y1={y} x2={475} y2={y} />
                        <text x={40} y={y + 4} textAnchor="end" fill="#64748B" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                          {(pVal * 100).toFixed(0)}%
                        </text>
                      </g>
                    );
                  })}
                  {[1, 2, 3, 4, 5, 6].map((eVal) => {
                    const x = 48 + ((eVal - 0.4) / 5.6) * 427;
                    return (
                      <g key={eVal}>
                        <line x1={x} y1={30} x2={x} y2={185} />
                        <text x={x} y={202} textAnchor="middle" fill="#64748B" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                          {eVal} GeV
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* Survival Curve P(v_mu -> v_mu) */}
                <path
                  d={oscCurve
                    .map((pt, i) => {
                      const x = 48 + ((pt.eGeV - 0.4) / 5.6) * 427;
                      const y = 185 - pt.pSurv * 155;
                      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.5"
                />

                {/* Appearance Curve P(v_mu -> v_e) */}
                <path
                  d={oscCurve
                    .map((pt, i) => {
                      const x = 48 + ((pt.eGeV - 0.4) / 5.6) * 427;
                      const y = 185 - pt.pApp * 155;
                      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2.5"
                />

                {/* Current Energy Marker */}
                {(() => {
                  const x = 48 + ((neutrinoEnergyGeV - 0.4) / 5.6) * 427;
                  return (
                    <g>
                      <line x1={x} y1={30} x2={x} y2={185} stroke="#1E293B" strokeWidth="1.2" strokeDasharray="3,3" />
                      <circle cx={x} cy={185 - currentOsc.pSurv * 155} r="5" fill="#059669" stroke="#ECF0F7" strokeWidth="2" />
                      <circle cx={x} cy={185 - currentOsc.pApp * 155} r="5" fill="#2563EB" stroke="#ECF0F7" strokeWidth="2" />
                    </g>
                  );
                })()}
              </svg>
            </div>

            {/* Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="neu-inset-sm rounded-2xl p-3.5 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-700">Baseline L</span>
                  <span className="font-mono font-bold text-blue-700 tabular-nums">{baselineKm} km</span>
                </div>
                <input
                  type="range"
                  min="295"
                  max="1500"
                  step="5"
                  value={baselineKm}
                  onChange={(e) => setBaselineKm(parseInt(e.target.value, 10))}
                  className="neu-slider w-full"
                />
                <span className="text-[10px] font-mono text-slate-500 block">T2K: 295 km · DUNE: 1300 km</span>
              </div>

              <div className="neu-inset-sm rounded-2xl p-3.5 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-700">Neutrino Energy E</span>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">
                    {neutrinoEnergyGeV.toFixed(1)} GeV
                  </span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="6.0"
                  step="0.1"
                  value={neutrinoEnergyGeV}
                  onChange={(e) => setNeutrinoEnergyGeV(parseFloat(e.target.value))}
                  className="neu-slider w-full"
                />
                <span className="text-[10px] font-mono text-slate-500 block">
                  L/E = {(baselineKm / neutrinoEnergyGeV).toFixed(0)} km/GeV
                </span>
              </div>
            </div>

            {/* Flavor Breakdown Readout */}
            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="neu-raised-sm rounded-2xl p-3">
                <span className="text-[10px] font-mono text-slate-500 block">P(ν_μ → ν_μ)</span>
                <span className="font-mono text-base font-bold text-emerald-700 tabular-nums">
                  {(currentOsc.pSurv * 100).toFixed(1)}%
                </span>
              </div>
              <div className="neu-raised-sm rounded-2xl p-3">
                <span className="text-[10px] font-mono text-slate-500 block">P(ν_μ → ν_e)</span>
                <span className="font-mono text-base font-bold text-blue-700 tabular-nums">
                  {(currentOsc.pApp * 100).toFixed(1)}%
                </span>
              </div>
              <div className="neu-raised-sm rounded-2xl p-3">
                <span className="text-[10px] font-mono text-slate-500 block">P(ν_μ → ν_τ)</span>
                <span className="font-mono text-base font-bold text-violet-700 tabular-nums">
                  {(currentOsc.pTau * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
