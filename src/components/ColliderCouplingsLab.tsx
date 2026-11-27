import React, { useState, useMemo, useRef } from 'react';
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
// Anchored at m_Z = 91.1876 GeV (PDG 2024):
// alpha_1^{-1}(m_Z) = 59.01 (GUT-normalized U(1)_Y)
// alpha_2^{-1}(m_Z) = 29.57 (SU(2)_L)
// alpha_3^{-1}(m_Z) = 8.48  (SU(3)_C, alpha_s(m_Z) ≈ 0.1179)
const MZ_LOG10 = Math.log10(91.1876);
const MSUSY_LOG10 = 3.0; // 1 TeV benchmark for MSSM comparison

function computeInverseCouplings(log10Q: number, includeSusy = false) {
  const twoPi = 2 * Math.PI;
  // Standard Model 1-loop beta coefficients: b1 = 41/10, b2 = -19/6, b3 = -7
  // MSSM 1-loop beta coefficients above M_SUSY: b1 = 33/5, b2 = 1, b3 = -3
  let invA1: number;
  let invA2: number;
  let invA3: number;

  if (!includeSusy || log10Q <= MSUSY_LOG10) {
    const lnRatio = (log10Q - MZ_LOG10) * Math.LN10;
    invA1 = 59.01 - ((41 / 10) / twoPi) * lnRatio;
    invA2 = 29.57 - ((-19 / 6) / twoPi) * lnRatio;
    invA3 = Math.max(0.8, 8.48 - (-7 / twoPi) * lnRatio);
  } else {
    const lnToSusy = (MSUSY_LOG10 - MZ_LOG10) * Math.LN10;
    const lnAboveSusy = (log10Q - MSUSY_LOG10) * Math.LN10;
    const a1Susy = 59.01 - ((41 / 10) / twoPi) * lnToSusy;
    const a2Susy = 29.57 - ((-19 / 6) / twoPi) * lnToSusy;
    const a3Susy = 8.48 - (-7 / twoPi) * lnToSusy;
    invA1 = a1Susy - ((33 / 5) / twoPi) * lnAboveSusy;
    invA2 = a2Susy - (1 / twoPi) * lnAboveSusy;
    invA3 = Math.max(0.8, a3Susy - (-3 / twoPi) * lnAboveSusy);
  }

  return {
    invA1,
    invA2,
    invA3,
    alphaS: 1 / invA3,
    alphaEm: 1 / ((5 / 3) * invA1 + invA2),
    alphaW: 1 / invA2,
  };
}

// Deterministic pseudo-random jitter per eventSeed & track index for collision simulation
function seededJitter(seed: number, index: number): number {
  const x = Math.sin((seed + 1) * 12.9898 + (index + 1) * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

// Helper to render compact radial wedge (calorimeter energy tower)
function describeArcWedge(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startRad: number,
  endRad: number
): string {
  const x1 = cx + Math.cos(startRad) * rInner;
  const y1 = cy + Math.sin(startRad) * rInner;
  const x2 = cx + Math.cos(startRad) * rOuter;
  const y2 = cy + Math.sin(startRad) * rOuter;
  const x3 = cx + Math.cos(endRad) * rOuter;
  const y3 = cy + Math.sin(endRad) * rOuter;
  const x4 = cx + Math.cos(endRad) * rInner;
  const y4 = cy + Math.sin(endRad) * rInner;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} A ${rOuter.toFixed(1)} ${rOuter.toFixed(1)} 0 0 1 ${x3.toFixed(1)} ${y3.toFixed(1)} L ${x4.toFixed(1)} ${y4.toFixed(1)} A ${rInner.toFixed(1)} ${rInner.toFixed(1)} 0 0 0 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`;
}

// Render subscripted labels like |V_ud|, |U_μ1|, ν_μ cleanly without raw underscores
function renderSubscriptText(text: string): React.ReactNode {
  if (!text.includes('_')) return text;
  const parts = text.split('_');
  return (
    <>
      {parts[0]}
      {parts.slice(1).map((seg, i) => {
        const match = seg.match(/^([a-zA-Z0-9μτe]+)(.*)$/);
        if (!match) return <sub key={i}>{seg}</sub>;
        return (
          <React.Fragment key={i}>
            <sub>{match[1]}</sub>
            {match[2]}
          </React.Fragment>
        );
      })}
    </>
  );
}

const EXP_SUPERSCRIPTS: Record<number, string> = {
  0: '⁰',
  2: '²',
  4: '⁴',
  8: '⁸',
  12: '¹²',
  16: '¹⁶',
};

const NEUTRINO_EXPERIMENTS = [
  { name: 'T2K', baselineKm: 295, energyGeV: 0.6 },
  { name: 'NOvA', baselineKm: 810, energyGeV: 2.0 },
  { name: 'DUNE', baselineKm: 1300, energyGeV: 2.5 },
];

export const ColliderCouplingsLab: React.FC = () => {
  const [activeModule, setActiveModule] = useState<LabModule>('detector');

  // Module 1: LHC Detector State
  const [eventId, setEventId] = useState<string>(COLLIDER_EVENTS[0].id);
  const [magneticFieldT, setMagneticFieldT] = useState<number>(3.8); // CMS solenoid 3.8 T
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [eventSeed, setEventSeed] = useState<number>(0);

  // Module 2: Running Couplings State
  const [log10Q, setLog10Q] = useState<number>(Math.log10(91.1876)); // Z pole
  const [showSusy, setShowSusy] = useState<boolean>(false);
  const rgeSvgRef = useRef<SVGSVGElement | null>(null);
  const isDraggingRge = useRef<boolean>(false);

  // Module 3: CKM & PMNS Matrix State
  const [matrixType, setMatrixType] = useState<'ckm' | 'pmns'>('ckm');
  const [selectedCellPos, setSelectedCellPos] = useState<{ row: number; col: number }>({
    row: 0,
    col: 0,
  });
  const [baselineKm, setBaselineKm] = useState<number>(1300); // DUNE baseline 1300 km
  const [neutrinoEnergyGeV, setNeutrinoEnergyGeV] = useState<number>(2.5);
  const oscSvgRef = useRef<SVGSVGElement | null>(null);
  const isDraggingOsc = useRef<boolean>(false);

  const activeEvent = useMemo(
    () => COLLIDER_EVENTS.find((e) => e.id === eventId) || COLLIDER_EVENTS[0],
    [eventId]
  );

  // Rotate tracks and apply realistic detector resolution smearing on simulated collisions
  const activeTracks = useMemo(() => {
    const angleOffset = (eventSeed * 43) % 360;
    return activeEvent.tracks.map((t, idx) => {
      if (eventSeed === 0) return t;
      const smear = 1 + (seededJitter(eventSeed, idx) - 0.5) * 0.08; // ±4% detector resolution
      const smearedPt = Number((t.ptGeV * smear).toFixed(1));
      const baseName = t.label.replace(/\s*\([^)]+\)/, '');
      return {
        ...t,
        ptGeV: smearedPt,
        label: `${baseName} (${smearedPt.toFixed(1)} GeV)`,
        angleDeg: (t.angleDeg + angleOffset) % 360,
      };
    });
  }, [activeEvent, eventSeed]);

  const inspectedTrack: DetectorTrack | null = useMemo(() => {
    if (!selectedTrackId) return activeTracks[0] || null;
    return activeTracks.find((t) => t.id === selectedTrackId) || activeTracks[0] || null;
  }, [selectedTrackId, activeTracks]);

  const handleSelectEvent = (id: string) => {
    setEventId(id);
    setSelectedTrackId(null);
    setEventSeed(0);
  };

  const handleSimulateCollision = () => {
    setEventSeed((prev) => prev + 1);
  };

  // Compute physically faithful transverse-plane track geometry (cx=230, cy=230)
  // Tracker: 0-80, ECAL: 80-114, HCAL: 114-150, Solenoid: 150-164, Muon: 164-196
  const buildTrackGeometry = (track: DetectorTrack) => {
    const cx = 230;
    const cy = 230;
    const rad = (track.angleDeg * Math.PI) / 180;

    const endRadius =
      track.particleType === 'photon' || track.particleType === 'electron'
        ? 82 // Track stops at inner face of ECAL (ECAL tower extends 82..114)
        : track.particleType === 'jet'
        ? 116 // Constituent tracks enter HCAL (HCAL tower extends 116..150)
        : track.particleType === 'muon'
        ? 194 // Penetrates through solenoid into outer muon chambers
        : 192; // MET arrow extends to outer boundary

    // Neutral or B = 0 T -> straight radial trajectory
    if (track.charge === 0 || magneticFieldT === 0) {
      const x2 = cx + Math.cos(rad) * endRadius;
      const y2 = cy + Math.sin(rad) * endRadius;
      return {
        path: `M ${cx} ${cy} L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        endX: x2,
        endY: y2,
        endAngle: rad,
        labelX: cx + Math.cos(rad) * 213,
        labelY: cy + Math.sin(rad) * 213,
        radiusMeters: Infinity,
      };
    }

    // Physical radius of curvature in meters: R = pT [GeV/c] / (0.3 * B [T])
    const radiusMeters = track.ptGeV / (0.3 * magneticFieldT);

    // Gentle, proportional visual curvature: kappa ~ q * B / pT, capped safely (< 32 deg at solenoid)
    // Inside solenoid (r <= 150): deltaPhi(r) = bendAtSolenoid * (r / 150)
    // Outside solenoid return yoke (r > 150): magnetic field reverses sign -> curve gently straightens/reverses
    const rawBend = (track.charge * magneticFieldT * 2.15) / Math.max(track.ptGeV, 10);
    const bendAtSolenoid = Math.max(-0.56, Math.min(0.56, rawBend));

    const points: string[] = [];
    const steps = 28;
    let lastX = cx;
    let lastY = cy;
    let lastAngle = rad;

    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const r = frac * endRadius;
      const bend =
        r <= 150
          ? bendAtSolenoid * (r / 150)
          : bendAtSolenoid * (1 - 0.38 * ((r - 150) / 44));
      const theta = rad + bend;
      const x = cx + Math.cos(theta) * r;
      const y = cy + Math.sin(theta) * r;
      points.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      lastX = x;
      lastY = y;
      lastAngle = theta;
    }

    return {
      path: points.join(' '),
      endX: lastX,
      endY: lastY,
      endAngle: lastAngle,
      labelX: cx + Math.cos(lastAngle) * 213,
      labelY: cy + Math.sin(lastAngle) * 213,
      radiusMeters,
    };
  };

  // Build 3 realistic charged constituent tracks inside a hadronic jet cone
  const buildJetConstituents = (track: DetectorTrack) => {
    const cx = 230;
    const cy = 230;
    const baseRad = (track.angleDeg * Math.PI) / 180;
    const offsets = [
      { dAngle: -0.075, q: 1, ptFrac: 0.35, maxR: 115 },
      { dAngle: 0.015, q: -1, ptFrac: 0.42, maxR: 118 },
      { dAngle: 0.08, q: 1, ptFrac: 0.28, maxR: 112 },
    ];
    return offsets.map((c) => {
      const rawBend =
        magneticFieldT === 0
          ? 0
          : (c.q * magneticFieldT * 1.4) / Math.max(track.ptGeV * c.ptFrac, 10);
      const bendMax = Math.max(-0.22, Math.min(0.22, rawBend));
      const pts: string[] = [];
      for (let i = 0; i <= 14; i++) {
        const r = (i / 14) * c.maxR;
        const theta = baseRad + c.dAngle + bendMax * (r / 150);
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r;
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return pts.join(' ');
    });
  };

  // Running Coupling curves from log10(Q) = 0 (1 GeV) to 16.5 (3×10^16 GeV)
  const MAX_LOGQ = 16.5;
  const couplingCurveSM = useMemo(() => {
    const pts: { logQ: number; invA1: number; invA2: number; invA3: number }[] = [];
    for (let i = 0; i <= 80; i++) {
      const lq = (i / 80) * MAX_LOGQ;
      const c = computeInverseCouplings(lq, false);
      pts.push({ logQ: lq, invA1: c.invA1, invA2: c.invA2, invA3: c.invA3 });
    }
    return pts;
  }, []);

  const couplingCurveSusy = useMemo(() => {
    const pts: { logQ: number; invA1: number; invA2: number; invA3: number }[] = [];
    for (let i = 0; i <= 80; i++) {
      const lq = (i / 80) * MAX_LOGQ;
      const c = computeInverseCouplings(lq, true);
      pts.push({ logQ: lq, invA1: c.invA1, invA2: c.invA2, invA3: c.invA3 });
    }
    return pts;
  }, []);

  const currentCouplings = useMemo(
    () => computeInverseCouplings(log10Q, showSusy),
    [log10Q, showSusy]
  );

  const updateRgeFromPointer = (clientX: number) => {
    const svg = rgeSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const viewX = ((clientX - rect.left) / rect.width) * 680;
    const frac = Math.max(0, Math.min(1, (viewX - 72) / 576));
    const nextLogQ = Math.max(0.2, Math.min(MAX_LOGQ, Number((frac * MAX_LOGQ).toFixed(2))));
    setLog10Q(nextLogQ);
  };

  const formatEnergyQ = (lq: number) => {
    const q = Math.pow(10, lq);
    if (q < 1000) return `${q.toFixed(q < 10 ? 2 : 1)} GeV`;
    if (q < 1e6) return `${(q / 1e3).toFixed(2)} TeV`;
    return `10^${lq.toFixed(1)} GeV`;
  };

  // Unitary 3-flavor atmospheric/long-baseline neutrino oscillation curves (320 samples = razor smooth)
  // P(νμ → νe) = sin²(2θ13) · sin²(θ23) · sin²(Δ32)
  // P(νμ → ντ) = cos⁴(θ13) · sin²(2θ23) · sin²(Δ32)
  // P(νμ → νμ) = 1 - P(νμ → νe) - P(νμ → ντ)
  const computeOscAtEnergy = (eGeV: number, Lkm: number) => {
    const dm32 = 2.51e-3; // eV² (PDG 2024 normal ordering)
    const sin2_2th13 = 0.0853;
    const sin2_th13 = 0.0218;
    const cos4_th13 = Math.pow(1 - sin2_th13, 2);
    const sin2_th23 = 0.546;
    const sin2_2th23 = 4 * sin2_th23 * (1 - sin2_th23);
    const phase = 1.267 * dm32 * (Lkm / Math.max(eGeV, 0.1));
    const s2 = Math.pow(Math.sin(phase), 2);
    const pApp = sin2_2th13 * sin2_th23 * s2;
    const pTau = cos4_th13 * sin2_2th23 * s2;
    const pSurv = Math.max(0, 1 - pApp - pTau);
    return { pSurv, pApp, pTau };
  };

  const oscCurve = useMemo(() => {
    const pts: { eGeV: number; pSurv: number; pApp: number; pTau: number }[] = [];
    const samples = 320;
    for (let i = 0; i <= samples; i++) {
      const e = 0.4 + (i / samples) * 5.6; // 0.4 to 6.0 GeV
      pts.push({ eGeV: e, ...computeOscAtEnergy(e, baselineKm) });
    }
    return pts;
  }, [baselineKm]);

  const currentOsc = useMemo(
    () => computeOscAtEnergy(neutrinoEnergyGeV, baselineKm),
    [baselineKm, neutrinoEnergyGeV]
  );

  const updateOscFromPointer = (clientX: number) => {
    const svg = oscSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const viewX = ((clientX - rect.left) / rect.width) * 520;
    const frac = Math.max(0, Math.min(1, (viewX - 54) / 440));
    const nextE = Math.max(0.5, Math.min(6.0, Number((0.4 + frac * 5.6).toFixed(1))));
    setNeutrinoEnergyGeV(nextE);
  };

  const activeMatrix = matrixType === 'ckm' ? CKM_MATRIX : PMNS_MATRIX;
  const activeRows = matrixType === 'ckm' ? CKM_ROWS : PMNS_ROWS;
  const activeCols = matrixType === 'ckm' ? CKM_COLS : PMNS_COLS;
  const selectedCell: MixingCell =
    activeMatrix[selectedCellPos.row]?.[selectedCellPos.col] || activeMatrix[0][0];

  const selectedRowUnitarity = useMemo(() => {
    const row = activeMatrix[selectedCellPos.row] || activeMatrix[0];
    return row.reduce((acc, c) => acc + c.magnitude * c.magnitude, 0);
  }, [activeMatrix, selectedCellPos.row]);

  const inspectedTrackGeom = useMemo(() => {
    if (!inspectedTrack) return null;
    return buildTrackGeometry(inspectedTrack);
  }, [inspectedTrack, magneticFieldT]);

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
            Inspect Lorentz-curved particle tracks inside a magnetized collider detector, probe asymptotic freedom across 16 orders of magnitude, and explore CKM/PMNS flavor mixing and neutrino oscillations.
          </p>
        </div>

        {/* 3-Module Segmented Switcher */}
        <div className="neu-inset-sm rounded-2xl p-1.5 flex flex-wrap items-center gap-1.5 self-start lg:self-auto">
          <button
            onClick={() => setActiveModule('detector')}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap transition-all ${
              activeModule === 'detector'
                ? 'neu-raised-sm text-blue-700'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            <span>LHC Event Display</span>
          </button>
          <button
            onClick={() => setActiveModule('couplings')}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap transition-all ${
              activeModule === 'couplings'
                ? 'neu-raised-sm text-blue-700'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Running Couplings</span>
          </button>
          <button
            onClick={() => setActiveModule('mixing')}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap transition-all ${
              activeModule === 'mixing'
                ? 'neu-raised-sm text-blue-700'
                : 'text-slate-600 hover:text-slate-900'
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
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-slate-800">{activeEvent.name}</h2>
                  <span className="font-mono text-[10px] font-semibold text-slate-500">
                    Event #{48201 + eventSeed}
                  </span>
                </div>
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

            {/* Concentric Detector Cross-Section (r-phi Transverse Plane) */}
            <div className="neu-inset rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-center">
              <svg viewBox="0 0 460 460" className="w-full max-w-[460px] h-auto select-none">
                <defs>
                  <marker
                    id="met-arrowhead"
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="6.5"
                    markerHeight="6.5"
                    orient="auto"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#6D28D9" />
                  </marker>
                </defs>

                {/* Outer Muon Spectrometer */}
                <circle
                  cx="230"
                  cy="230"
                  r="196"
                  fill="#E4EBF5"
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                  strokeDasharray="6,4"
                />
                {/* Muon Chamber Radial Segmentation */}
                {Array.from({ length: 12 }).map((_, idx) => {
                  const a = (idx * 30 * Math.PI) / 180;
                  return (
                    <line
                      key={`mu-seg-${idx}`}
                      x1={230 + Math.cos(a) * 164}
                      y1={230 + Math.sin(a) * 164}
                      x2={230 + Math.cos(a) * 196}
                      y2={230 + Math.sin(a) * 196}
                      stroke="#CBD5E1"
                      strokeWidth="0.9"
                    />
                  );
                })}

                {/* Superconducting Solenoid Magnet Coil Ring */}
                <circle
                  cx="230"
                  cy="230"
                  r="164"
                  fill="#D5E0F0"
                  stroke="#64748B"
                  strokeWidth="2"
                />

                {/* Hadronic Calorimeter (HCAL) */}
                <circle
                  cx="230"
                  cy="230"
                  r="150"
                  fill="#ECF1F8"
                  stroke="#94A3B8"
                  strokeWidth="1.2"
                />
                {/* HCAL Radial Tower Lines */}
                {Array.from({ length: 16 }).map((_, idx) => {
                  const a = (idx * 22.5 * Math.PI) / 180;
                  return (
                    <line
                      key={`hcal-seg-${idx}`}
                      x1={230 + Math.cos(a) * 114}
                      y1={230 + Math.sin(a) * 114}
                      x2={230 + Math.cos(a) * 150}
                      y2={230 + Math.sin(a) * 150}
                      stroke="#CBD5E1"
                      strokeWidth="0.7"
                    />
                  );
                })}

                {/* Electromagnetic Calorimeter (ECAL) */}
                <circle
                  cx="230"
                  cy="230"
                  r="114"
                  fill="#E3ECF9"
                  stroke="#93C5FD"
                  strokeWidth="1.3"
                />
                {/* ECAL Radial Crystal Divisions */}
                {Array.from({ length: 24 }).map((_, idx) => {
                  const a = (idx * 15 * Math.PI) / 180;
                  return (
                    <line
                      key={`ecal-seg-${idx}`}
                      x1={230 + Math.cos(a) * 80}
                      y1={230 + Math.sin(a) * 80}
                      x2={230 + Math.cos(a) * 114}
                      y2={230 + Math.sin(a) * 114}
                      stroke="#BFDBFE"
                      strokeWidth="0.65"
                    />
                  );
                })}

                {/* Inner Silicon Tracker */}
                <circle
                  cx="230"
                  cy="230"
                  r="80"
                  fill="#F1F5FB"
                  stroke="#94A3B8"
                  strokeWidth="1.2"
                />
                <circle
                  cx="230"
                  cy="230"
                  r="54"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="0.8"
                  strokeDasharray="2,3"
                />
                <circle
                  cx="230"
                  cy="230"
                  r="28"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="0.8"
                  strokeDasharray="2,3"
                />

                {/* Clean Non-Overlapping Layer Labels */}
                <text
                  x="230"
                  y="163"
                  textAnchor="middle"
                  fill="#64748B"
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  SILICON TRACKER
                </text>
                <text
                  x="230"
                  y="133"
                  textAnchor="middle"
                  fill="#2563EB"
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  ECAL
                </text>
                <text
                  x="230"
                  y="99"
                  textAnchor="middle"
                  fill="#B45309"
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  HCAL
                </text>
                <text
                  x="230"
                  y="75.5"
                  textAnchor="middle"
                  fill="#334155"
                  fontSize="7.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  SOLENOID · B = {magneticFieldT.toFixed(1)} T
                </text>
                <text
                  x="230"
                  y="51"
                  textAnchor="middle"
                  fill="#BE123C"
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  MUON SPECTROMETER
                </text>

                {/* Particle Tracks, Jet Cones, Calorimeter Towers & Perimeter Labels */}
                {activeTracks.map((track) => {
                  const geom = buildTrackGeometry(track);
                  const isSelected = inspectedTrack?.id === track.id;
                  const isDashed =
                    track.particleType === 'photon' || track.particleType === 'met';

                  // Proportional calorimeter tower height
                  const ecalHeight = Math.min(31, 11 + (track.ptGeV / 70) * 20);
                  const hcalHeight = Math.min(33, 13 + (track.ptGeV / 80) * 20);

                  return (
                    <g
                      key={track.id}
                      onClick={() => setSelectedTrackId(track.id)}
                      className="cursor-pointer"
                    >
                      {/* Hadronic Jet Cone + Constituent Curved Tracks + HCAL Energy Wedge */}
                      {track.particleType === 'jet' && (
                        <>
                          <polygon
                            points={`230,230 ${(230 + Math.cos(geom.endAngle - 0.14) * 149).toFixed(1)},${(230 + Math.sin(geom.endAngle - 0.14) * 149).toFixed(1)} ${(230 + Math.cos(geom.endAngle + 0.14) * 149).toFixed(1)},${(230 + Math.sin(geom.endAngle + 0.14) * 149).toFixed(1)}`}
                            fill={
                              isSelected
                                ? 'rgba(217, 119, 6, 0.22)'
                                : 'rgba(217, 119, 6, 0.12)'
                            }
                            stroke={track.color}
                            strokeOpacity={isSelected ? 0.85 : 0.4}
                            strokeWidth={isSelected ? 1.5 : 1}
                          />
                          {buildJetConstituents(track).map((d, ci) => (
                            <path
                              key={`${track.id}-c-${ci}`}
                              d={d}
                              fill="none"
                              stroke={track.color}
                              strokeWidth={isSelected ? 1.8 : 1.3}
                              strokeOpacity={0.85}
                            />
                          ))}
                          <path
                            d={describeArcWedge(
                              230,
                              230,
                              115,
                              115 + hcalHeight,
                              geom.endAngle - 0.13,
                              geom.endAngle + 0.13
                            )}
                            fill={track.color}
                            fillOpacity={isSelected ? 0.55 : 0.35}
                            stroke={track.color}
                            strokeWidth={isSelected ? 1.8 : 1.2}
                          />
                        </>
                      )}

                      {/* Invisible wide hit target for easy track selection */}
                      <path
                        d={geom.path}
                        fill="none"
                        stroke="transparent"
                        strokeWidth="16"
                      />

                      {/* Primary Track Path (skip central line for jet since constituent tracks + cone are rendered) */}
                      {track.particleType !== 'jet' && (
                        <path
                          d={geom.path}
                          fill="none"
                          stroke={track.color}
                          strokeWidth={isSelected ? 3.4 : 2.3}
                          strokeLinecap="round"
                          strokeDasharray={isDashed ? '5,4' : undefined}
                          className={isDashed ? 'animate-dash-flow' : undefined}
                          markerEnd={
                            track.particleType === 'met' ? 'url(#met-arrowhead)' : undefined
                          }
                        />
                      )}

                      {/* ECAL Calorimeter Energy Tower for Electrons & Photons */}
                      {(track.particleType === 'electron' ||
                        track.particleType === 'photon') && (
                        <path
                          d={describeArcWedge(
                            230,
                            230,
                            81,
                            81 + ecalHeight,
                            geom.endAngle - 0.065,
                            geom.endAngle + 0.065
                          )}
                          fill={track.color}
                          fillOpacity={isSelected ? 0.62 : 0.42}
                          stroke={track.color}
                          strokeWidth={isSelected ? 1.8 : 1.2}
                        />
                      )}

                      {/* Muon Chamber Outer Hit Segment */}
                      {track.particleType === 'muon' && (
                        <path
                          d={describeArcWedge(
                            230,
                            230,
                            172,
                            194,
                            geom.endAngle - 0.055,
                            geom.endAngle + 0.055
                          )}
                          fill={track.color}
                          fillOpacity={isSelected ? 0.52 : 0.3}
                          stroke={track.color}
                          strokeWidth={isSelected ? 1.8 : 1.2}
                        />
                      )}

                      {/* Perimeter Callout Label Badge */}
                      <g
                        transform={`translate(${geom.labelX.toFixed(1)}, ${geom.labelY.toFixed(1)})`}
                      >
                        <rect
                          x="-17"
                          y="-9.5"
                          width="34"
                          height="19"
                          rx="6"
                          fill={isSelected ? track.color : '#ECF0F7'}
                          stroke={track.color}
                          strokeWidth={isSelected ? 1.8 : 1.2}
                        />
                        <text
                          x="0"
                          y="3.5"
                          textAnchor="middle"
                          fill={isSelected ? '#FFFFFF' : track.color}
                          fontSize="9.5"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight="700"
                        >
                          {track.shortLabel}
                        </text>
                      </g>
                    </g>
                  );
                })}

                {/* Interaction Vertex (pp Collision Point) */}
                <circle
                  cx="230"
                  cy="230"
                  r="6"
                  fill="#2563EB"
                  fillOpacity="0.22"
                />
                <circle cx="230" cy="230" r="3.5" fill="#1E293B" />
              </svg>

              {/* Detector Signature Key */}
              <div className="mt-2 pt-2.5 border-t border-slate-300/60 w-full flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] font-mono text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-700" />
                  e± (Tracker+ECAL)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full border border-dashed border-blue-600 bg-blue-600/25" />
                  γ (ECAL only)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-700" />
                  μ± (Muon Ch.)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
                  Jets (HCAL)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-violet-700" />
                  MET (Invisible ν)
                </span>
              </div>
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
                min="0.0"
                max="4.0"
                step="0.1"
                value={magneticFieldT}
                onChange={(e) => setMagneticFieldT(parseFloat(e.target.value))}
                className="neu-slider w-full"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <button
                  type="button"
                  onClick={() => setMagneticFieldT(0)}
                  className="hover:text-blue-700 cursor-pointer"
                >
                  0.0 T (Magnet Off)
                </button>
                <button
                  type="button"
                  onClick={() => setMagneticFieldT(2.0)}
                  className="hover:text-blue-700 cursor-pointer"
                >
                  2.0 T (ATLAS)
                </button>
                <button
                  type="button"
                  onClick={() => setMagneticFieldT(3.8)}
                  className="hover:text-blue-700 cursor-pointer"
                >
                  3.8 T (CMS Solenoid)
                </button>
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
                        {renderSubscriptText(ev.invariantMass)}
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
                <span className="font-mono text-[11px] text-slate-500">
                  √s = {activeEvent.sqrtS}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {activeTracks.map((tr) => (
                  <button
                    key={tr.id}
                    onClick={() => setSelectedTrackId(tr.id)}
                    className={`rounded-xl px-3 py-1.5 font-mono text-xs font-semibold cursor-pointer transition-all ${
                      inspectedTrack?.id === tr.id
                        ? 'neu-btn-active text-blue-700'
                        : 'neu-btn text-slate-700'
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
                      p<sub>T</sub> = {inspectedTrack.ptGeV.toFixed(1)} GeV/c
                    </span>
                  </div>
                  <div className="neu-inset-sm rounded-xl p-3">
                    <span className="text-[10px] text-slate-500 block">Electric Charge</span>
                    <span className="font-mono font-bold text-blue-700 tabular-nums">
                      q ={' '}
                      {inspectedTrack.particleType === 'jet'
                        ? 'Hadronic Cone'
                        : inspectedTrack.charge > 0
                        ? '+1 e'
                        : inspectedTrack.charge < 0
                        ? '-1 e'
                        : '0 e (Neutral)'}
                    </span>
                  </div>
                  <div className="neu-inset-sm rounded-xl p-3">
                    <span className="text-[10px] text-slate-500 block">
                      Lorentz Radius (R = p<sub>T</sub>/0.3B)
                    </span>
                    <span className="font-mono font-bold text-slate-800 tabular-nums">
                      {inspectedTrackGeom && Number.isFinite(inspectedTrackGeom.radiusMeters)
                        ? `${inspectedTrackGeom.radiusMeters.toFixed(1)} m`
                        : '∞ (Straight)'}
                    </span>
                  </div>
                  <div className="neu-inset-sm rounded-xl p-3">
                    <span className="text-[10px] text-slate-500 block">Primary Detector</span>
                    <span className="font-mono font-bold text-emerald-700">
                      {inspectedTrack.energyDeposit === 'NONE'
                        ? 'Invisible (MET)'
                        : inspectedTrack.energyDeposit}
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
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-300/60 pb-3.5">
              <div>
                <h2 className="text-base font-bold text-slate-800">
                  Renormalization Group Evolution of Gauge Couplings
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Click or drag on the plot to probe α₁⁻¹ (Hypercharge), α₂⁻¹ (Weak), and α₃⁻¹ (Strong QCD)
                </p>
              </div>
              <div className="neu-inset-sm rounded-xl p-1 flex items-center gap-1">
                <button
                  onClick={() => setShowSusy(false)}
                  className={`rounded-lg px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                    !showSusy ? 'neu-raised-sm text-blue-700' : 'text-slate-600'
                  }`}
                >
                  Standard Model
                </button>
                <button
                  onClick={() => setShowSusy(true)}
                  className={`rounded-lg px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                    showSusy ? 'neu-raised-sm text-violet-700' : 'text-slate-600'
                  }`}
                >
                  MSSM (SUSY 1 TeV)
                </button>
              </div>
            </div>

            <div className="neu-inset rounded-2xl p-4 overflow-x-auto">
              <svg
                ref={rgeSvgRef}
                viewBox="0 0 680 350"
                className="w-full h-auto min-w-[500px] select-none cursor-ew-resize"
                onPointerDown={(e) => {
                  isDraggingRge.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  updateRgeFromPointer(e.clientX);
                }}
                onPointerMove={(e) => {
                  if (isDraggingRge.current) updateRgeFromPointer(e.clientX);
                }}
                onPointerUp={() => {
                  isDraggingRge.current = false;
                }}
                onPointerCancel={() => {
                  isDraggingRge.current = false;
                }}
              >
                {/* Grid */}
                <g stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3,4">
                  {[0, 2, 4, 8, 12, 16].map((exp) => {
                    const x = 72 + (exp / MAX_LOGQ) * 576;
                    return (
                      <g key={exp}>
                        <line x1={x} y1={28} x2={x} y2={292} />
                        <text
                          x={x}
                          y={311}
                          textAnchor="middle"
                          fill="#64748B"
                          fontSize="10.5"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          10{EXP_SUPERSCRIPTS[exp] || `^${exp}`}
                        </text>
                      </g>
                    );
                  })}
                  {[0, 15, 30, 45, 60].map((val) => {
                    const y = 292 - (val / 68) * 260;
                    return (
                      <g key={val}>
                        <line x1={72} y1={y} x2={648} y2={y} />
                        <text
                          x={62}
                          y={y + 4}
                          textAnchor="end"
                          fill="#64748B"
                          fontSize="10"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* Landmark Guides (m_Z & SUSY threshold if active) */}
                {(() => {
                  const xMz = 72 + (MZ_LOG10 / MAX_LOGQ) * 576;
                  const xSusy = 72 + (MSUSY_LOG10 / MAX_LOGQ) * 576;
                  return (
                    <g>
                      <line
                        x1={xMz}
                        y1={28}
                        x2={xMz}
                        y2={292}
                        stroke="#94A3B8"
                        strokeWidth="1"
                        strokeDasharray="2,3"
                      />
                      <text
                        x={xMz + 4}
                        y={40}
                        fill="#64748B"
                        fontSize="9"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        m_Z
                      </text>
                      {showSusy && (
                        <>
                          <line
                            x1={xSusy}
                            y1={28}
                            x2={xSusy}
                            y2={292}
                            stroke="#7C3AED"
                            strokeWidth="1"
                            strokeDasharray="3,3"
                          />
                          <text
                            x={xSusy + 4}
                            y={54}
                            fill="#7C3AED"
                            fontSize="9"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            M_SUSY
                          </text>
                        </>
                      )}
                    </g>
                  );
                })()}

                {/* Axes */}
                <line x1={72} y1={292} x2={648} y2={292} stroke="#94A3B8" strokeWidth="1.5" />
                <line x1={72} y1={28} x2={72} y2={292} stroke="#94A3B8" strokeWidth="1.5" />

                {/* Faint SM reference lines when SUSY overlay is active */}
                {showSusy &&
                  (['invA1', 'invA2', 'invA3'] as const).map((key) => {
                    const color =
                      key === 'invA1' ? '#2563EB' : key === 'invA2' ? '#059669' : '#BE123C';
                    const d = couplingCurveSM
                      .map((pt, i) => {
                        const x = 72 + (pt.logQ / MAX_LOGQ) * 576;
                        const y = 292 - (pt[key] / 68) * 260;
                        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                      })
                      .join(' ');
                    return (
                      <path
                        key={`sm-ref-${key}`}
                        d={d}
                        fill="none"
                        stroke={color}
                        strokeOpacity="0.28"
                        strokeWidth="1.8"
                        strokeDasharray="4,4"
                      />
                    );
                  })}

                {/* Active Curves */}
                {(['invA1', 'invA2', 'invA3'] as const).map((key) => {
                  const curve = showSusy ? couplingCurveSusy : couplingCurveSM;
                  const color =
                    key === 'invA1' ? '#2563EB' : key === 'invA2' ? '#059669' : '#BE123C';
                  const d = curve
                    .map((pt, i) => {
                      const x = 72 + (pt.logQ / MAX_LOGQ) * 576;
                      const y = 292 - (pt[key] / 68) * 260;
                      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                    })
                    .join(' ');
                  return (
                    <path
                      key={key}
                      d={d}
                      fill="none"
                      stroke={color}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  );
                })}

                {/* Direct On-Chart Curve Labels */}
                <text
                  x="86"
                  y="44"
                  fill="#2563EB"
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  α₁⁻¹ · U(1)
                </text>
                <text
                  x="86"
                  y="175"
                  fill="#059669"
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  α₂⁻¹ · SU(2)
                </text>
                <text
                  x="86"
                  y="258"
                  fill="#BE123C"
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  α₃⁻¹ · SU(3) QCD
                </text>

                {/* Active Energy Scale Crosshair */}
                {(() => {
                  const x = 72 + (log10Q / MAX_LOGQ) * 576;
                  const y1 = 292 - (currentCouplings.invA1 / 68) * 260;
                  const y2 = 292 - (currentCouplings.invA2 / 68) * 260;
                  const y3 = 292 - (currentCouplings.invA3 / 68) * 260;
                  return (
                    <g>
                      <line
                        x1={x}
                        y1={28}
                        x2={x}
                        y2={292}
                        stroke="#1E293B"
                        strokeWidth="1.5"
                        strokeDasharray="4,3"
                      />
                      <circle cx={x} cy={y1} r="5.5" fill="#2563EB" stroke="#ECF0F7" strokeWidth="2" />
                      <circle cx={x} cy={y2} r="5.5" fill="#059669" stroke="#ECF0F7" strokeWidth="2" />
                      <circle cx={x} cy={y3} r="5.5" fill="#BE123C" stroke="#ECF0F7" strokeWidth="2" />
                    </g>
                  );
                })()}

                {/* Axis Titles */}
                <text
                  x={18}
                  y={162}
                  textAnchor="middle"
                  fill="#475569"
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                  transform="rotate(-90 18 162)"
                >
                  Inverse Coupling αᵢ⁻¹(Q)
                </text>
                <text
                  x={360}
                  y={336}
                  textAnchor="middle"
                  fill="#475569"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  Energy Scale Q (GeV) →
                </text>
              </svg>
            </div>

            {/* Energy Scale Slider + Landmarks */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="energy-slider" className="font-semibold text-slate-700">
                  Probe Energy Scale (log<sub>10</sub> Q / GeV)
                </label>
                <span className="font-mono font-bold text-blue-700 tabular-nums">
                  Q = {formatEnergyQ(log10Q)}
                </span>
              </div>
              <input
                id="energy-slider"
                type="range"
                min="0.2"
                max={MAX_LOGQ}
                step="0.05"
                value={log10Q}
                onChange={(e) => setLog10Q(parseFloat(e.target.value))}
                className="neu-slider w-full"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  { label: 'Tau Mass (1.78 GeV)', val: Number(Math.log10(1.777).toFixed(2)) },
                  { label: 'Z Pole (91.2 GeV)', val: Number(Math.log10(91.1876).toFixed(2)) },
                  { label: 'LHC (13.6 TeV)', val: Number(Math.log10(13600).toFixed(2)) },
                  { label: 'GUT Scale (2×10¹⁶ GeV)', val: 16.3 },
                ].map((lm) => {
                  const isNear = Math.abs(log10Q - lm.val) < 0.15;
                  return (
                    <button
                      key={lm.label}
                      onClick={() => setLog10Q(lm.val)}
                      className={`rounded-xl px-3 py-1.5 text-[11px] font-mono font-semibold cursor-pointer transition-all ${
                        isNear ? 'neu-btn-active text-blue-700' : 'neu-btn text-slate-700 hover:text-blue-700'
                      }`}
                    >
                      {lm.label}
                    </button>
                  );
                })}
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
                  <span className="text-xs font-semibold text-rose-700">
                    Strong Force · α<sub>s</sub>(Q)
                  </span>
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
                  <span className="text-xs font-semibold text-emerald-700">
                    Weak Force · α<sub>w</sub>(Q)
                  </span>
                  <span className="font-mono text-base font-bold text-slate-800 tabular-nums">
                    {currentCouplings.alphaW.toFixed(4)}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-slate-500 block">
                  α₂⁻¹ = {currentCouplings.invA2.toFixed(2)} · SU(2)<sub>L</sub> weak isospin coupling
                </span>
              </div>

              <div className="neu-inset-sm rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-blue-700">
                    Electromagnetic · α<sub>em</sub>(Q)
                  </span>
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
              <span className="font-semibold text-slate-800 block mb-1">
                {showSusy ? 'MSSM Supersymmetric Unification' : 'Asymptotic Freedom & Near-Unification'}
              </span>
              {showSusy
                ? 'Adding superpartner loops above M_SUSY = 1 TeV alters the beta-function slopes (dashed SM lines for reference), bringing α₁⁻¹, α₂⁻¹, and α₃⁻¹ into a single unification point near 2 × 10¹⁶ GeV.'
                : 'Because gluons carry color charge themselves, quantum fluctuations anti-screen color at short distances—weakening α_s at high energies (2004 Nobel Prize) and drawing the three couplings close near 10¹⁵ GeV.'}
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
                  {matrixType === 'ckm'
                    ? 'CKM Quark Mixing Matrix'
                    : 'PMNS Neutrino Mixing Matrix'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Shading reflects transition amplitude |M|; click any cell to inspect
                </p>
              </div>
              <div className="neu-inset-sm rounded-xl p-1 flex items-center gap-1">
                <button
                  onClick={() => {
                    setMatrixType('ckm');
                    setSelectedCellPos({ row: 0, col: 0 });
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
                    setSelectedCellPos({ row: 0, col: 0 });
                  }}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
                    matrixType === 'pmns' ? 'neu-raised-sm text-emerald-700' : 'text-slate-600'
                  }`}
                >
                  PMNS (Neutrinos)
                </button>
              </div>
            </div>

            {/* 3x3 Matrix Grid with true visible heatmap tinting */}
            <div className="space-y-3">
              <div className="grid grid-cols-[48px_repeat(3,1fr)] gap-3 text-center font-mono text-xs font-bold text-slate-500">
                <div />
                {activeCols.map((col) => (
                  <div key={col} className="neu-inset-sm rounded-xl py-1.5 text-slate-700">
                    {renderSubscriptText(col)}
                  </div>
                ))}
              </div>

              {activeMatrix.map((row, rIdx) => (
                <div
                  key={activeRows[rIdx]}
                  className="grid grid-cols-[48px_repeat(3,1fr)] gap-3 items-center"
                >
                  <div className="neu-inset-sm rounded-xl py-4 text-center font-mono text-xs font-bold text-slate-700">
                    {renderSubscriptText(activeRows[rIdx])}
                  </div>
                  {row.map((cell, cIdx) => {
                    const isSelected =
                      selectedCellPos.row === rIdx && selectedCellPos.col === cIdx;
                    const intensity = Math.max(0.05, Math.pow(cell.magnitude, 0.72) * 0.34);
                    const tintRgb = matrixType === 'ckm' ? '109, 40, 217' : '4, 120, 87';
                    const cellBackground = `linear-gradient(145deg, rgba(${tintRgb}, ${(intensity * 1.15).toFixed(2)}), rgba(${tintRgb}, ${(intensity * 0.8).toFixed(2)})), linear-gradient(145deg, #EFF3FA, #E3E9F2)`;
                    const cellShadow = isSelected
                      ? 'inset 3px 3px 7px rgba(148, 164, 190, 0.58), inset -3px -3px 7px rgba(255, 255, 255, 0.88)'
                      : '4px 4px 10px rgba(155, 170, 194, 0.56), -4px -4px 10px rgba(255, 255, 255, 0.92)';

                    return (
                      <button
                        key={cell.label}
                        onClick={() => setSelectedCellPos({ row: rIdx, col: cIdx })}
                        style={{
                          background: cellBackground,
                          boxShadow: cellShadow,
                        }}
                        className={`rounded-2xl p-3.5 text-center cursor-pointer transition-transform duration-150 ${
                          isSelected
                            ? 'ring-2 ring-blue-600/50'
                            : 'hover:-translate-y-0.5'
                        }`}
                      >
                        <span className="font-mono text-[11px] font-semibold text-slate-700 block">
                          {renderSubscriptText(cell.label)}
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

            {/* Selected Matrix Cell Readout + Row Unitarity Check */}
            <div className="neu-inset rounded-2xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="font-bold text-blue-700">
                  {renderSubscriptText(selectedCell.label)} ({renderSubscriptText(selectedCell.rowLabel)} ↔{' '}
                  {renderSubscriptText(selectedCell.colLabel)})
                </span>
                <span className="font-bold text-slate-800 tabular-nums">
                  P ∝ |M|² = {(selectedCell.magnitude * selectedCell.magnitude * 100).toFixed(2)}%
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{selectedCell.note}</p>
              <div className="pt-2 border-t border-slate-300/60 flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>
                  Row {renderSubscriptText(selectedCell.rowLabel)} Unitarity Check (Σ |M|²)
                </span>
                <span className="font-bold text-emerald-700 tabular-nums">
                  {selectedRowUnitarity.toFixed(3)} ≈ 1.000
                </span>
              </div>
            </div>
          </div>

          {/* Right: Live Neutrino Flavor Oscillation Curve (6 Cols) */}
          <div className="lg:col-span-6 neu-raised rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-300/60 pb-3.5">
              <div>
                <h2 className="text-base font-bold text-slate-800">
                  Long-Baseline Neutrino Oscillation Simulator
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Click or drag on the chart to inspect 3-flavor probabilities across energy E
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {NEUTRINO_EXPERIMENTS.map((exp) => {
                  const isActive =
                    baselineKm === exp.baselineKm &&
                    Math.abs(neutrinoEnergyGeV - exp.energyGeV) < 0.05;
                  return (
                    <button
                      key={exp.name}
                      onClick={() => {
                        setBaselineKm(exp.baselineKm);
                        setNeutrinoEnergyGeV(exp.energyGeV);
                      }}
                      className={`rounded-xl px-2.5 py-1 text-[11px] font-mono font-semibold cursor-pointer ${
                        isActive ? 'neu-btn-active text-blue-700' : 'neu-btn text-slate-700'
                      }`}
                    >
                      {exp.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="neu-inset rounded-2xl p-4 space-y-2.5">
              {/* Inline Legend */}
              <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] font-mono text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="h-0.5 w-4 bg-emerald-600 rounded" />
                  P(ν<sub>μ</sub> → ν<sub>μ</sub>) Survival
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-0.5 w-4 border-t-2 border-dashed border-violet-600" />
                  P(ν<sub>μ</sub> → ν<sub>τ</sub>) Tau App.
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-0.5 w-4 bg-blue-600 rounded" />
                  P(ν<sub>μ</sub> → ν<sub>e</sub>) Electron App.
                </span>
              </div>

              <svg
                ref={oscSvgRef}
                viewBox="0 0 520 235"
                className="w-full h-auto select-none cursor-ew-resize"
                onPointerDown={(e) => {
                  isDraggingOsc.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  updateOscFromPointer(e.clientX);
                }}
                onPointerMove={(e) => {
                  if (isDraggingOsc.current) updateOscFromPointer(e.clientX);
                }}
                onPointerUp={() => {
                  isDraggingOsc.current = false;
                }}
                onPointerCancel={() => {
                  isDraggingOsc.current = false;
                }}
              >
                <g stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3,4">
                  {[0, 0.25, 0.5, 0.75, 1.0].map((pVal) => {
                    const y = 188 - pVal * 162;
                    return (
                      <g key={pVal}>
                        <line x1={54} y1={y} x2={494} y2={y} />
                        <text
                          x={46}
                          y={y + 3.5}
                          textAnchor="end"
                          fill="#64748B"
                          fontSize="9.5"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {(pVal * 100).toFixed(0)}%
                        </text>
                      </g>
                    );
                  })}
                  {[1, 2, 3, 4, 5, 6].map((eVal) => {
                    const x = 54 + ((eVal - 0.4) / 5.6) * 440;
                    return (
                      <g key={eVal}>
                        <line x1={x} y1={26} x2={x} y2={188} />
                        <text
                          x={x}
                          y={205}
                          textAnchor="middle"
                          fill="#64748B"
                          fontSize="9.5"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {eVal} GeV
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* Crisp Axes */}
                <line x1={54} y1={188} x2={494} y2={188} stroke="#94A3B8" strokeWidth="1.5" />
                <line x1={54} y1={26} x2={54} y2={188} stroke="#94A3B8" strokeWidth="1.5" />

                {/* Tau Appearance Curve P(v_mu -> v_tau) */}
                <path
                  d={oscCurve
                    .map((pt, i) => {
                      const x = 54 + ((pt.eGeV - 0.4) / 5.6) * 440;
                      const y = 188 - pt.pTau * 162;
                      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke="#7C3AED"
                  strokeWidth="1.9"
                  strokeDasharray="5,4"
                  strokeOpacity="0.82"
                />

                {/* Survival Curve P(v_mu -> v_mu) */}
                <path
                  d={oscCurve
                    .map((pt, i) => {
                      const x = 54 + ((pt.eGeV - 0.4) / 5.6) * 440;
                      const y = 188 - pt.pSurv * 162;
                      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.5"
                />

                {/* Electron Appearance Curve P(v_mu -> v_e) */}
                <path
                  d={oscCurve
                    .map((pt, i) => {
                      const x = 54 + ((pt.eGeV - 0.4) / 5.6) * 440;
                      const y = 188 - pt.pApp * 162;
                      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2.4"
                />

                {/* Current Energy Marker */}
                {(() => {
                  const x = 54 + ((neutrinoEnergyGeV - 0.4) / 5.6) * 440;
                  return (
                    <g>
                      <line
                        x1={x}
                        y1={26}
                        x2={x}
                        y2={188}
                        stroke="#1E293B"
                        strokeWidth="1.3"
                        strokeDasharray="3,3"
                      />
                      <circle
                        cx={x}
                        cy={188 - currentOsc.pSurv * 162}
                        r="4.8"
                        fill="#059669"
                        stroke="#ECF0F7"
                        strokeWidth="1.8"
                      />
                      <circle
                        cx={x}
                        cy={188 - currentOsc.pTau * 162}
                        r="4.8"
                        fill="#7C3AED"
                        stroke="#ECF0F7"
                        strokeWidth="1.8"
                      />
                      <circle
                        cx={x}
                        cy={188 - currentOsc.pApp * 162}
                        r="4.8"
                        fill="#2563EB"
                        stroke="#ECF0F7"
                        strokeWidth="1.8"
                      />
                    </g>
                  );
                })()}

                {/* Axis Titles */}
                <text
                  x={14}
                  y={107}
                  textAnchor="middle"
                  fill="#475569"
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                  transform="rotate(-90 14 107)"
                >
                  Probability
                </text>
                <text
                  x={274}
                  y={226}
                  textAnchor="middle"
                  fill="#475569"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  Neutrino Beam Energy E (GeV) →
                </text>
              </svg>
            </div>

            {/* Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="neu-inset-sm rounded-2xl p-3.5 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-700">Baseline L</span>
                  <span className="font-mono font-bold text-blue-700 tabular-nums">
                    {baselineKm} km
                  </span>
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
                <span className="text-[10px] font-mono text-slate-500 block">
                  T2K: 295 · NOvA: 810 · DUNE: 1300 km
                </span>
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

            {/* Flavor Breakdown Readout (strictly unitary: sums to 100.0%) */}
            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="neu-raised-sm rounded-2xl p-3">
                <span className="text-[10px] font-mono text-slate-500 block">
                  P(ν<sub>μ</sub> → ν<sub>μ</sub>)
                </span>
                <span className="font-mono text-base font-bold text-emerald-700 tabular-nums">
                  {(currentOsc.pSurv * 100).toFixed(1)}%
                </span>
              </div>
              <div className="neu-raised-sm rounded-2xl p-3">
                <span className="text-[10px] font-mono text-slate-500 block">
                  P(ν<sub>μ</sub> → ν<sub>e</sub>)
                </span>
                <span className="font-mono text-base font-bold text-blue-700 tabular-nums">
                  {(currentOsc.pApp * 100).toFixed(1)}%
                </span>
              </div>
              <div className="neu-raised-sm rounded-2xl p-3">
                <span className="text-[10px] font-mono text-slate-500 block">
                  P(ν<sub>μ</sub> → ν<sub>τ</sub>)
                </span>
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
