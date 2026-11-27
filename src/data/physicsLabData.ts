// Scientific Data for Collider Event Display, Running Couplings, CKM/PMNS Matrices, and Conservation Evaluator

export interface DetectorTrack {
  id: string;
  label: string;
  shortLabel: string;
  particleType: 'electron' | 'muon' | 'photon' | 'jet' | 'met';
  charge: number; // +1, -1, 0
  ptGeV: number; // Transverse momentum in GeV
  angleDeg: number; // Azimuthal emission angle phi in degrees
  eta: number; // Pseudorapidity
  color: string;
  energyDeposit: 'ECAL' | 'HCAL' | 'MUON' | 'NONE';
}

export interface ColliderEventPreset {
  id: string;
  name: string;
  channel: string;
  sqrtS: string;
  invariantMass: string;
  signatureSummary: string;
  explanation: string;
  tracks: DetectorTrack[];
}

export const COLLIDER_EVENTS: ColliderEventPreset[] = [
  {
    id: 'higgs-gg',
    name: 'Higgs Diphoton Discovery',
    channel: 'pp → H⁰ → γ + γ',
    sqrtS: '13.6 TeV',
    invariantMass: '125.2 GeV',
    signatureSummary: '2 Isolated High-pT ECAL Clusters · Zero Tracker Tracks',
    explanation:
      'Electrically neutral photons leave no curved tracks in the inner silicon tracker (dashed line of flight) and deposit 100% of their energy in sharp electromagnetic calorimeter (ECAL) towers nearly back-to-back.',
    tracks: [
      { id: 'g1', label: 'γ₁ (63.2 GeV)', shortLabel: 'γ₁', particleType: 'photon', charge: 0, ptGeV: 63.2, angleDeg: 34, eta: 0.25, color: '#2563EB', energyDeposit: 'ECAL' },
      { id: 'g2', label: 'γ₂ (58.4 GeV)', shortLabel: 'γ₂', particleType: 'photon', charge: 0, ptGeV: 58.4, angleDeg: 212, eta: -0.25, color: '#2563EB', energyDeposit: 'ECAL' }
    ]
  },
  {
    id: 'higgs-4l',
    name: 'Higgs Golden Channel (4ℓ)',
    channel: 'pp → H⁰ → Z Z* → e⁺e⁻ μ⁺μ⁻',
    sqrtS: '13.6 TeV',
    invariantMass: '125.1 GeV',
    signatureSummary: '2 Penetrating Muons + 2 ECAL Electrons',
    explanation:
      'The cleanest Higgs discovery signature: one real Z⁰ decays to a penetrating μ⁺μ⁻ pair reaching the outer muon chambers, while an off-shell Z* decays to an e⁺e⁻ pair stopping in the ECAL.',
    tracks: [
      { id: 'mu1', label: 'μ⁻ (48.2 GeV)', shortLabel: 'μ⁻', particleType: 'muon', charge: -1, ptGeV: 48.2, angleDeg: 52, eta: 0.65, color: '#BE123C', energyDeposit: 'MUON' },
      { id: 'mu2', label: 'μ⁺ (42.9 GeV)', shortLabel: 'μ⁺', particleType: 'muon', charge: 1, ptGeV: 42.9, angleDeg: 238, eta: -0.51, color: '#E11D48', energyDeposit: 'MUON' },
      { id: 'e1', label: 'e⁻ (19.6 GeV)', shortLabel: 'e⁻', particleType: 'electron', charge: -1, ptGeV: 19.6, angleDeg: 142, eta: 0.21, color: '#047857', energyDeposit: 'ECAL' },
      { id: 'e2', label: 'e⁺ (14.4 GeV)', shortLabel: 'e⁺', particleType: 'electron', charge: 1, ptGeV: 14.4, angleDeg: 325, eta: -0.19, color: '#059669', energyDeposit: 'ECAL' }
    ]
  },
  {
    id: 'z-dimuon',
    name: 'Z⁰ Boson Dimuon Resonance',
    channel: 'pp → Z⁰ → μ⁺ + μ⁻',
    sqrtS: '13.6 TeV',
    invariantMass: '91.2 GeV',
    signatureSummary: '2 Opposite-Curvature High-pT Muon Tracks',
    explanation:
      'Muons (~207× heavier than electrons) lose minimal bremsstrahlung energy in both calorimeters, penetrating the solenoid coil all the way into the outer muon spectrometer with opposite magnetic curvature.',
    tracks: [
      { id: 'zmu1', label: 'μ⁻ (45.5 GeV)', shortLabel: 'μ⁻', particleType: 'muon', charge: -1, ptGeV: 45.5, angleDeg: 118, eta: 0.14, color: '#BE123C', energyDeposit: 'MUON' },
      { id: 'zmu2', label: 'μ⁺ (45.0 GeV)', shortLabel: 'μ⁺', particleType: 'muon', charge: 1, ptGeV: 45.0, angleDeg: 298, eta: -0.11, color: '#E11D48', energyDeposit: 'MUON' }
    ]
  },
  {
    id: 'ttbar-semi',
    name: 'Top-Antitop Semileptonic Event',
    channel: 'pp → t t̄ → b b̄ + 2 jets + e⁻ + ν̄ₑ',
    sqrtS: '13.6 TeV',
    invariantMass: '368.4 GeV',
    signatureSummary: '4 Hadronic Jets (HCAL) + 1 Electron + Missing E_T',
    explanation:
      'One W boson decays hadronically into two light-quark jets while the second decays into e⁻ + ν̄ₑ. Quarks hadronize into broad HCAL jet cones with multi-track sprays, and the invisible antineutrino appears as Missing Transverse Energy (MET).',
    tracks: [
      { id: 'j1', label: 'b-jet 1 (74.0 GeV)', shortLabel: 'b₁', particleType: 'jet', charge: 0, ptGeV: 74.0, angleDeg: 18, eta: 0.85, color: '#B45309', energyDeposit: 'HCAL' },
      { id: 'j2', label: 'b-jet 2 (68.5 GeV)', shortLabel: 'b₂', particleType: 'jet', charge: 0, ptGeV: 68.5, angleDeg: 156, eta: -0.72, color: '#B45309', energyDeposit: 'HCAL' },
      { id: 'j3', label: 'q-jet 3 (52.1 GeV)', shortLabel: 'j₃', particleType: 'jet', charge: 0, ptGeV: 52.1, angleDeg: 215, eta: 0.34, color: '#D97706', energyDeposit: 'HCAL' },
      { id: 'j4', label: 'q-jet 4 (44.8 GeV)', shortLabel: 'j₄', particleType: 'jet', charge: 0, ptGeV: 44.8, angleDeg: 268, eta: -0.18, color: '#D97706', energyDeposit: 'HCAL' },
      { id: 'te1', label: 'e⁻ (41.3 GeV)', shortLabel: 'e⁻', particleType: 'electron', charge: -1, ptGeV: 41.3, angleDeg: 322, eta: -0.44, color: '#047857', energyDeposit: 'ECAL' },
      { id: 'met1', label: 'MET ν̄ₑ (49.2 GeV)', shortLabel: 'MET', particleType: 'met', charge: 0, ptGeV: 49.2, angleDeg: 98, eta: 0.0, color: '#6D28D9', energyDeposit: 'NONE' }
    ]
  },
  {
    id: 'w-enu',
    name: 'W⁺ Boson Leptonic Signature',
    channel: 'pp → W⁺ → e⁺ + νₑ',
    sqrtS: '13.6 TeV',
    invariantMass: '80.4 GeV (m_T)',
    signatureSummary: '1 Isolated Positron (ECAL) + Recoiling MET Vector',
    explanation:
      'The classic UA1/UA2 discovery signature at CERN SPS: a single high-momentum positron bending in the magnetic field balanced directly opposite by missing transverse momentum carried away by an undetected neutrino.',
    tracks: [
      { id: 'we1', label: 'e⁺ (39.8 GeV)', shortLabel: 'e⁺', particleType: 'electron', charge: 1, ptGeV: 39.8, angleDeg: 204, eta: 0.28, color: '#047857', energyDeposit: 'ECAL' },
      { id: 'wmet', label: 'MET νₑ (40.6 GeV)', shortLabel: 'MET', particleType: 'met', charge: 0, ptGeV: 40.6, angleDeg: 24, eta: 0.0, color: '#6D28D9', energyDeposit: 'NONE' }
    ]
  }
];

// CKM & PMNS Mixing Matrix Data (PDG 2024 Central Magnitudes)
export interface MixingCell {
  label: string;
  rowLabel: string;
  colLabel: string;
  magnitude: number;
  uncertainty: string;
  note: string;
}

export const CKM_ROWS = ['u', 'c', 't'];
export const CKM_COLS = ['d', 's', 'b'];

export const CKM_MATRIX: MixingCell[][] = [
  [
    { label: '|V_ud|', rowLabel: 'u', colLabel: 'd', magnitude: 0.97373, uncertainty: '± 0.00031', note: 'Dominant nuclear beta-decay coupling (Cabibbo-favored, cos θ_c).' },
    { label: '|V_us|', rowLabel: 'u', colLabel: 's', magnitude: 0.2243, uncertainty: '± 0.0008', note: 'Cabibbo-suppressed transition governing kaon and hyperon decays (sin θ_c).' },
    { label: '|V_ub|', rowLabel: 'u', colLabel: 'b', magnitude: 0.00382, uncertainty: '± 0.00020', note: 'Heavily suppressed 3rd-to-1st generation coupling carrying the CP-violating phase δ.' }
  ],
  [
    { label: '|V_cd|', rowLabel: 'c', colLabel: 'd', magnitude: 0.221, uncertainty: '± 0.004', note: 'Cabibbo-suppressed charm-to-down transition measured in D-meson decays.' },
    { label: '|V_cs|', rowLabel: 'c', colLabel: 's', magnitude: 0.975, uncertainty: '± 0.006', note: 'Dominant diagonal transition of the second generation (~95% of charm decays).' },
    { label: '|V_cb|', rowLabel: 'c', colLabel: 'b', magnitude: 0.0408, uncertainty: '± 0.0014', note: 'Small coupling responsible for the surprisingly long ~1.5 ps lifetime of B mesons.' }
  ],
  [
    { label: '|V_td|', rowLabel: 't', colLabel: 'd', magnitude: 0.0086, uncertainty: '± 0.0002', note: 'Probed via B⁰-B̄⁰ neutral meson box-diagram oscillations.' },
    { label: '|V_ts|', rowLabel: 't', colLabel: 's', magnitude: 0.0415, uncertainty: '± 0.0009', note: 'Governs rapid B_s⁰-B̄_s⁰ mixing and rare b → s γ penguin decays.' },
    { label: '|V_tb|', rowLabel: 't', colLabel: 'b', magnitude: 0.99914, uncertainty: '± 0.00005', note: 'Nearly unity! Causes 99.8% of top quarks to decay directly into W⁺ + b.' }
  ]
];

export const PMNS_ROWS = ['νₑ', 'ν_μ', 'ν_τ'];
export const PMNS_COLS = ['ν₁', 'ν₂', 'ν₃'];

export const PMNS_MATRIX: MixingCell[][] = [
  [
    { label: '|U_e1|', rowLabel: 'νₑ', colLabel: 'ν₁', magnitude: 0.821, uncertainty: '± 0.011', note: 'Primary ν₁ mass-eigenstate component inside solar electron neutrinos.' },
    { label: '|U_e2|', rowLabel: 'νₑ', colLabel: 'ν₂', magnitude: 0.550, uncertainty: '± 0.015', note: 'Large solar mixing angle (θ₁₂ ≈ 33.4°), responsible for the MSW solar neutrino effect.' },
    { label: '|U_e3|', rowLabel: 'νₑ', colLabel: 'ν₃', magnitude: 0.149, uncertainty: '± 0.003', note: 'Non-zero reactor angle (θ₁₃ ≈ 8.5°), measured by Daya Bay, RENO, and Double Chooz.' }
  ],
  [
    { label: '|U_μ1|', rowLabel: 'ν_μ', colLabel: 'ν₁', magnitude: 0.356, uncertainty: '± 0.065', note: 'First-mass-state overlap of atmospheric and accelerator muon neutrinos.' },
    { label: '|U_μ2|', rowLabel: 'ν_μ', colLabel: 'ν₂', magnitude: 0.589, uncertainty: '± 0.042', note: 'Large off-diagonal mixing contrast starkly with the nearly diagonal CKM quark matrix.' },
    { label: '|U_μ3|', rowLabel: 'ν_μ', colLabel: 'ν₃', magnitude: 0.725, uncertainty: '± 0.025', note: 'Near-maximal atmospheric mixing angle (θ₂₃ ≈ 45°), discovered by Super-Kamiokande.' }
  ],
  [
    { label: '|U_τ1|', rowLabel: 'ν_τ', colLabel: 'ν₁', magnitude: 0.446, uncertainty: '± 0.060', note: 'Mass eigenstate ν₁ projection of the tau neutrino.' },
    { label: '|U_τ2|', rowLabel: 'ν_τ', colLabel: 'ν₂', magnitude: 0.592, uncertainty: '± 0.045', note: 'Large democratic mixing enabling ν_μ → ν_τ appearance observed by OPERA.' },
    { label: '|U_τ3|', rowLabel: 'ν_τ', colLabel: 'ν₃', magnitude: 0.671, uncertainty: '± 0.028', note: 'Nearly equal ν_μ–ν_τ coupling to the third mass eigenstate ν₃.' }
  ]
];

// Conservation Lab Reaction Species Catalog (including Antiparticles & W+/W- distinctly!)
export interface ReactionSpecies {
  id: string;
  name: string;
  symbol: string;
  group: 'lepton' | 'antilepton' | 'quark' | 'antiquark' | 'boson';
  charge: number; // in units of e
  baryon: number; // 0, +1/3, -1/3
  le: number;
  lmu: number;
  ltau: number;
  strangeness: number;
  massMeV: number;
}

export const REACTION_SPECIES: ReactionSpecies[] = [
  // Leptons
  { id: 'e-', name: 'Electron', symbol: 'e⁻', group: 'lepton', charge: -1, baryon: 0, le: 1, lmu: 0, ltau: 0, strangeness: 0, massMeV: 0.511 },
  { id: 've', name: 'Electron Neutrino', symbol: 'νₑ', group: 'lepton', charge: 0, baryon: 0, le: 1, lmu: 0, ltau: 0, strangeness: 0, massMeV: 0.0000008 },
  { id: 'mu-', name: 'Muon', symbol: 'μ⁻', group: 'lepton', charge: -1, baryon: 0, le: 0, lmu: 1, ltau: 0, strangeness: 0, massMeV: 105.658 },
  { id: 'vmu', name: 'Muon Neutrino', symbol: 'ν_μ', group: 'lepton', charge: 0, baryon: 0, le: 0, lmu: 1, ltau: 0, strangeness: 0, massMeV: 0.000001 },
  { id: 'tau-', name: 'Tau', symbol: 'τ⁻', group: 'lepton', charge: -1, baryon: 0, le: 0, lmu: 0, ltau: 1, strangeness: 0, massMeV: 1776.86 },
  { id: 'vtau', name: 'Tau Neutrino', symbol: 'ν_τ', group: 'lepton', charge: 0, baryon: 0, le: 0, lmu: 0, ltau: 1, strangeness: 0, massMeV: 0.000001 },

  // Antileptons
  { id: 'e+', name: 'Positron', symbol: 'e⁺', group: 'antilepton', charge: 1, baryon: 0, le: -1, lmu: 0, ltau: 0, strangeness: 0, massMeV: 0.511 },
  { id: 'ave', name: 'Electron Antineutrino', symbol: 'ν̄ₑ', group: 'antilepton', charge: 0, baryon: 0, le: -1, lmu: 0, ltau: 0, strangeness: 0, massMeV: 0.0000008 },
  { id: 'mu+', name: 'Antimuon', symbol: 'μ⁺', group: 'antilepton', charge: 1, baryon: 0, le: 0, lmu: -1, ltau: 0, strangeness: 0, massMeV: 105.658 },
  { id: 'avmu', name: 'Muon Antineutrino', symbol: 'ν̄_μ', group: 'antilepton', charge: 0, baryon: 0, le: 0, lmu: -1, ltau: 0, strangeness: 0, massMeV: 0.000001 },
  { id: 'tau+', name: 'Antitau', symbol: 'τ⁺', group: 'antilepton', charge: 1, baryon: 0, le: 0, lmu: 0, ltau: -1, strangeness: 0, massMeV: 1776.86 },
  { id: 'avtau', name: 'Tau Antineutrino', symbol: 'ν̄_τ', group: 'antilepton', charge: 0, baryon: 0, le: 0, lmu: 0, ltau: -1, strangeness: 0, massMeV: 0.000001 },

  // Quarks
  { id: 'u', name: 'Up Quark', symbol: 'u', group: 'quark', charge: 2 / 3, baryon: 1 / 3, le: 0, lmu: 0, ltau: 0, strangeness: 0, massMeV: 2.16 },
  { id: 'd', name: 'Down Quark', symbol: 'd', group: 'quark', charge: -1 / 3, baryon: 1 / 3, le: 0, lmu: 0, ltau: 0, strangeness: 0, massMeV: 4.67 },
  { id: 's', name: 'Strange Quark', symbol: 's', group: 'quark', charge: -1 / 3, baryon: 1 / 3, le: 0, lmu: 0, ltau: 0, strangeness: -1, massMeV: 93.4 },
  { id: 'b', name: 'Bottom Quark', symbol: 'b', group: 'quark', charge: -1 / 3, baryon: 1 / 3, le: 0, lmu: 0, ltau: 0, strangeness: 0, massMeV: 4180 },
  { id: 't', name: 'Top Quark', symbol: 't', group: 'quark', charge: 2 / 3, baryon: 1 / 3, le: 0, lmu: 0, ltau: 0, strangeness: 0, massMeV: 172690 },

  // Antiquarks
  { id: 'au', name: 'Anti-Up Quark', symbol: 'ū', group: 'antiquark', charge: -2 / 3, baryon: -1 / 3, le: 0, lmu: 0, ltau: 0, strangeness: 0, massMeV: 2.16 },
  { id: 'ad', name: 'Anti-Down Quark', symbol: 'd̄', group: 'antiquark', charge: 1 / 3, baryon: -1 / 3, le: 0, lmu: 0, ltau: 0, strangeness: 0, massMeV: 4.67 },
  { id: 'ab', name: 'Anti-Bottom Quark', symbol: 'b̄', group: 'antiquark', charge: 1 / 3, baryon: -1 / 3, le: 0, lmu: 0, ltau: 0, strangeness: 0, massMeV: 4180 },

  // Bosons
  { id: 'gamma', name: 'Photon', symbol: 'γ', group: 'boson', charge: 0, baryon: 0, le: 0, lmu: 0, ltau: 0, strangeness: 0, massMeV: 0 },
  { id: 'g', name: 'Gluon', symbol: 'g', group: 'boson', charge: 0, baryon: 0, le: 0, lmu: 0, ltau: 0, strangeness: 0, massMeV: 0 },
  { id: 'W+', name: 'W⁺ Boson', symbol: 'W⁺', group: 'boson', charge: 1, baryon: 0, le: 0, lmu: 0, ltau: 0, strangeness: 0, massMeV: 80377 },
  { id: 'W-', name: 'W⁻ Boson', symbol: 'W⁻', group: 'boson', charge: -1, baryon: 0, le: 0, lmu: 0, ltau: 0, strangeness: 0, massMeV: 80377 },
  { id: 'Z0', name: 'Z⁰ Boson', symbol: 'Z⁰', group: 'boson', charge: 0, baryon: 0, le: 0, lmu: 0, ltau: 0, strangeness: 0, massMeV: 91187.6 },
  { id: 'H0', name: 'Higgs Boson', symbol: 'H⁰', group: 'boson', charge: 0, baryon: 0, le: 0, lmu: 0, ltau: 0, strangeness: 0, massMeV: 125250 }
];

export interface PresetReaction {
  id: string;
  label: string;
  reactants: string[];
  products: string[];
  note: string;
}

export const PRESET_REACTIONS: PresetReaction[] = [
  {
    id: 'muon-decay',
    label: 'Muon Decay (Allowed)',
    reactants: ['mu-'],
    products: ['e-', 'ave', 'vmu'],
    note: 'Standard weak leptonic decay conserving Q = -1, L_e = 0, L_μ = +1, and spontaneous mass kinematics.'
  },
  {
    id: 'beta-quark',
    label: 'Quark β⁻ Decay (Allowed)',
    reactants: ['d'],
    products: ['u', 'e-', 'ave'],
    note: 'Underlying quark transition of neutron beta decay: d → u + e⁻ + ν̄ₑ.'
  },
  {
    id: 'top-decay',
    label: 'Top Decay (Allowed)',
    reactants: ['t'],
    products: ['W+', 'b'],
    note: 'On-shell weak decay of the top quark (172.7 GeV → 84.6 GeV).'
  },
  {
    id: 'higgs-bb',
    label: 'Higgs → b b̄ (Allowed)',
    reactants: ['H0'],
    products: ['b', 'ab'],
    note: 'Dominant Higgs decay channel (58.2% branching ratio).'
  },
  {
    id: 'pair-annihilation',
    label: 'e⁺e⁻ → γγ (Allowed)',
    reactants: ['e-', 'e+'],
    products: ['gamma', 'gamma'],
    note: 'Electromagnetic matter-antimatter annihilation conserving Q = 0 and L_e = 0.'
  },
  {
    id: 'mu-egamma-forbidden',
    label: 'μ⁻ → e⁻ + γ (Forbidden)',
    reactants: ['mu-'],
    products: ['e-', 'gamma'],
    note: 'Charged Lepton Flavor Violating (cLFV) decay! Conserves electric charge but violates L_e and L_μ.'
  },
  {
    id: 'baryon-violation',
    label: 'u → e⁺ + γ (Forbidden)',
    reactants: ['u'],
    products: ['e+', 'gamma'],
    note: 'Violates electric charge (+⅔ → +1), baryon number (+⅓ → 0), and electron lepton number (0 → -1).'
  }
];
