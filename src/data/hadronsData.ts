export type HadronType = 'baryon' | 'antibaryon' | 'meson' | 'tetraquark' | 'pentaquark';

export interface QuarkConstituent {
  quark: 'u' | 'd' | 'c' | 's' | 't' | 'b' | 'ū' | 'd̄' | 'c̄' | 's̄' | 't̄' | 'b̄';
  isAnti: boolean;
  charge: number;
  strangeness: number;
  charm: number;
  bottomness: number;
  topness: number;
  bareMassMeV: number;
}

export interface PresetHadron {
  id: string;
  name: string;
  symbol: string;
  type: HadronType;
  quarks: string[];
  charge: string;
  chargeNumeric: number;
  mass: string;
  massMeV: number;
  spin: string;
  lifetime: string;
  quarkContentExplanation: string;
  description: string;
}

export interface HadronChallenge {
  id: string;
  title: string;
  prompt: string;
  hint: string;
  validate: (stats: {
    count: number;
    isColorSinglet: boolean;
    roundedThirds: number;
    baryonNumber: number;
    netStrangeness: number;
    netCharm: number;
    netBottomness: number;
    isMeson: boolean;
    isBaryon: boolean;
    isAntibaryon: boolean;
    isTetraquark: boolean;
    isPentaquark: boolean;
  }) => boolean;
}

export const PRESET_HADRONS: PresetHadron[] = [
  {
    id: 'proton',
    name: 'Proton',
    symbol: 'p⁺',
    type: 'baryon',
    quarks: ['u', 'u', 'd'],
    charge: '+1 e',
    chargeNumeric: 1,
    mass: '938.272 MeV/c²',
    massMeV: 938.272,
    spin: '½ ℏ',
    lifetime: 'Stable (> 1.6 × 10³⁴ years)',
    quarkContentExplanation: 'u (+⅔ e) + u (+⅔ e) + d (-⅓ e) = +1 e. Baryon number B = +1.',
    description:
      'The only strictly stable composite hadron in isolation. The sum of bare valence quark masses (~9.1 MeV) accounts for only ~1% of the proton mass; 99% arises dynamically from gluon field energy and quark kinetic energy (QCD scale Λ_QCD).'
  },
  {
    id: 'neutron',
    name: 'Neutron',
    symbol: 'n⁰',
    type: 'baryon',
    quarks: ['u', 'd', 'd'],
    charge: '0 e',
    chargeNumeric: 0,
    mass: '939.565 MeV/c²',
    massMeV: 939.565,
    spin: '½ ℏ',
    lifetime: '879.4 ± 0.6 seconds (free)',
    quarkContentExplanation: 'u (+⅔ e) + d (-⅓ e) + d (-⅓ e) = 0 e. Baryon number B = +1.',
    description:
      'Heavier than the proton by 1.29 MeV/c² due to having two down quarks rather than two up quarks. Free neutrons decay via beta-minus decay (n → p + e⁻ + ν̄ₑ) in ~14.6 minutes, while remaining stable inside atomic nuclei.'
  },
  {
    id: 'antiproton',
    name: 'Antiproton',
    symbol: 'p̄',
    type: 'antibaryon',
    quarks: ['ū', 'ū', 'd̄'],
    charge: '-1 e',
    chargeNumeric: -1,
    mass: '938.272 MeV/c²',
    massMeV: 938.272,
    spin: '½ ℏ',
    lifetime: 'Stable in vacuum',
    quarkContentExplanation: 'ū (-⅔ e) + ū (-⅔ e) + d̄ (+⅓ e) = -1 e. Baryon number B = -1.',
    description:
      'The antimatter counterpart of the proton, discovered at Berkeley Bevatron in 1955 by Emilio Segrè and Owen Chamberlain. Carries anti-color triplet (anti-red, anti-green, anti-blue) forming a color singlet.'
  },
  {
    id: 'pion-plus',
    name: 'Pion (Positive)',
    symbol: 'π⁺',
    type: 'meson',
    quarks: ['u', 'd̄'],
    charge: '+1 e',
    chargeNumeric: 1,
    mass: '139.570 MeV/c²',
    massMeV: 139.570,
    spin: '0 ℏ',
    lifetime: '26.033 ns (2.60 × 10⁻⁸ s)',
    quarkContentExplanation: 'u (+⅔ e) + d̄ (+⅓ e) = +1 e. Meson (quark + antiquark).',
    description:
      'Lightest charged meson and pseudo-Goldstone boson of broken chiral symmetry in QCD. Mediates the residual strong nuclear force binding protons and neutrons in atomic nuclei.'
  },
  {
    id: 'pion-minus',
    name: 'Pion (Negative)',
    symbol: 'π⁻',
    type: 'meson',
    quarks: ['d', 'ū'],
    charge: '-1 e',
    chargeNumeric: -1,
    mass: '139.570 MeV/c²',
    massMeV: 139.570,
    spin: '0 ℏ',
    lifetime: '26.033 ns (2.60 × 10⁻⁸ s)',
    quarkContentExplanation: 'd (-⅓ e) + ū (-⅔ e) = -1 e. Antiparticle of π⁺.',
    description:
      'Antiparticle of the positive pion. Decays 99.988% of the time into a muon and a muon antineutrino (π⁻ → μ⁻ + ν̄_μ) due to helicity suppression of the electron decay channel.'
  },
  {
    id: 'pion-zero',
    name: 'Pion (Neutral)',
    symbol: 'π⁰',
    type: 'meson',
    quarks: ['u', 'ū'],
    charge: '0 e',
    chargeNumeric: 0,
    mass: '134.977 MeV/c²',
    massMeV: 134.977,
    spin: '0 ℏ',
    lifetime: '8.52 × 10⁻¹⁷ s',
    quarkContentExplanation: 'Superposition (u ū - d d̄)/√2. Net charge 0 e. Net strangeness 0.',
    description:
      'Decays overwhelmingly into two photons (π⁰ → γ + γ) via the electromagnetic chiral anomaly, explaining why its lifetime is 8 orders of magnitude shorter than the charged pion.'
  },
  {
    id: 'kaon-plus',
    name: 'Kaon (Positive)',
    symbol: 'K⁺',
    type: 'meson',
    quarks: ['u', 's̄'],
    charge: '+1 e',
    chargeNumeric: 1,
    mass: '493.677 MeV/c²',
    massMeV: 493.677,
    spin: '0 ℏ',
    lifetime: '12.38 ns (1.24 × 10⁻⁸ s)',
    quarkContentExplanation: 'u (+⅔ e) + s̄ (+⅓ e) = +1 e. Strangeness S = +1.',
    description:
      'First observed in cosmic ray cloud chambers in 1947. Their unexpectedly long weak-decay lifetimes led to the discovery of the Strangeness quantum number and later CP violation.'
  },
  {
    id: 'lambda-zero',
    name: 'Lambda Baryon',
    symbol: 'Λ⁰',
    type: 'baryon',
    quarks: ['u', 'd', 's'],
    charge: '0 e',
    chargeNumeric: 0,
    mass: '1115.683 MeV/c²',
    massMeV: 1115.683,
    spin: '½ ℏ',
    lifetime: '2.632 × 10⁻¹⁰ s',
    quarkContentExplanation: 'u (+⅔ e) + d (-⅓ e) + s (-⅓ e) = 0 e. Strangeness S = -1.',
    description:
      'The lightest hyperon (strange baryon). Produced strongly in associated pairs alongside kaons, yet forced to decay weakly because strangeness is conserved in strong interactions.'
  },
  {
    id: 'j-psi',
    name: 'J/ψ Meson (Charmonium)',
    symbol: 'J/ψ',
    type: 'meson',
    quarks: ['c', 'c̄'],
    charge: '0 e',
    chargeNumeric: 0,
    mass: '3096.900 MeV/c²',
    massMeV: 3096.9,
    spin: '1 ℏ',
    lifetime: '7.2 × 10⁻²¹ s',
    quarkContentExplanation: 'c (+⅔ e) + c̄ (-⅔ e) = 0 e. Pure charmonium bound state.',
    description:
      'Bound state of a charm quark and charm antiquark. Discovered simultaneously in November 1974 at SLAC (ψ) and Brookhaven (J), triggering the "November Revolution" that established the fourth quark.'
  },
  {
    id: 'upsilon',
    name: 'Upsilon Meson (Bottomonium)',
    symbol: 'ϒ',
    type: 'meson',
    quarks: ['b', 'b̄'],
    charge: '0 e',
    chargeNumeric: 0,
    mass: '9460.30 MeV/c²',
    massMeV: 9460.3,
    spin: '1 ℏ',
    lifetime: '1.21 × 10⁻²⁰ s',
    quarkContentExplanation: 'b (-⅓ e) + b̄ (+⅓ e) = 0 e. Heavy bottomonium vector meson.',
    description:
      'Discovered by Leon Lederman’s E288 Collaboration at Fermilab in 1977. Its narrow 9.46 GeV resonance revealed the fifth (bottom) quark and confirmed third-generation quark physics.'
  },
  {
    id: 'delta-plus-plus',
    name: 'Delta Baryon Resonance',
    symbol: 'Δ⁺⁺',
    type: 'baryon',
    quarks: ['u', 'u', 'u'],
    charge: '+2 e',
    chargeNumeric: 2,
    mass: '1232 MeV/c²',
    massMeV: 1232,
    spin: '3/2 ℏ',
    lifetime: '5.6 × 10⁻²⁴ s',
    quarkContentExplanation: 'u (+⅔ e) + u (+⅔ e) + u (+⅔ e) = +2 e. Baryon number B = +1.',
    description:
      'An excited spin-3/2 baryon of three identical up quarks. Resolving its apparent Pauli Exclusion violation motivated Oscar Greenberg and Yoichiro Nambu to propose Color Charge (R, G, B).'
  },
  {
    id: 'omega-minus',
    name: 'Omega Baryon',
    symbol: 'Ω⁻',
    type: 'baryon',
    quarks: ['s', 's', 's'],
    charge: '-1 e',
    chargeNumeric: -1,
    mass: '1672.45 MeV/c²',
    massMeV: 1672.45,
    spin: '3/2 ℏ',
    lifetime: '8.21 × 10⁻¹¹ s',
    quarkContentExplanation: 's (-⅓ e) + s (-⅓ e) + s (-⅓ e) = -1 e. Strangeness S = -3.',
    description:
      'Predicted theoretically by Murray Gell-Mann in 1962 using the SU(3) Eightfold Way before it was ever observed. Its exact discovery in 1964 at Brookhaven cemented the quark model.'
  },
  {
    id: 'x-3872',
    name: 'Exotic Tetraquark X(3872)',
    symbol: 'X(3872)',
    type: 'tetraquark',
    quarks: ['c', 'c̄', 'u', 'ū'],
    charge: '0 e',
    chargeNumeric: 0,
    mass: '3871.69 MeV/c²',
    massMeV: 3871.69,
    spin: '1 ℏ (1⁺⁺)',
    lifetime: '5.5 × 10⁻²² s',
    quarkContentExplanation: 'Four-quark composite: c + c̄ + u + ū (charmonium-like tetraquark).',
    description:
      'Discovered by the Belle experiment in Japan in 2003. It was the first unambiguously confirmed exotic multiquark hadron beyond conventional mesons and baryons.'
  },
  {
    id: 'pentaquark',
    name: 'Pentaquark State P_c(4312)⁺',
    symbol: 'P_c⁺',
    type: 'pentaquark',
    quarks: ['u', 'u', 'd', 'c', 'c̄'],
    charge: '+1 e',
    chargeNumeric: 1,
    mass: '4311.9 MeV/c²',
    massMeV: 4311.9,
    spin: '½ ℏ or 3/2 ℏ',
    lifetime: '6.7 × 10⁻²³ s',
    quarkContentExplanation: 'Five-quark composite: 3 valence quarks (u u d) + charm-anticharm pair (c c̄).',
    description:
      'Discovered in 2019 by the LHCb experiment at CERN. Represents a resonant bound state consisting of a nucleon-like core (uud) coupled to a charmonium (c c̄) pair.'
  }
];

export const HADRON_CHALLENGES: HadronChallenge[] = [
  {
    id: 'ch-strange-neutral-baryon',
    title: 'Strange Neutral Hyperon',
    prompt: 'Synthesize a color-singlet baryon (B = +1) with electric charge Q = 0 and Strangeness S = -1.',
    hint: 'Combine one up, one down, and one strange quark (Λ⁰ / Σ⁰).',
    validate: (s) => s.isColorSinglet && s.isBaryon && s.roundedThirds === 0 && s.netStrangeness === -1
  },
  {
    id: 'ch-double-charge',
    title: 'Doubly Charged Baryon',
    prompt: 'Assemble a color-singlet baryon with net electric charge Q = +2 e.',
    hint: 'Use three up-type quarks (+⅔ e each), such as uuu (Δ⁺⁺) or uuc (Σ_c⁺⁺).',
    validate: (s) => s.isColorSinglet && s.isBaryon && s.roundedThirds === 6
  },
  {
    id: 'ch-antimatter-baryon',
    title: 'Antimatter Nucleon',
    prompt: 'Construct a color-singlet antibaryon (B = -1) with electric charge Q = -1 e and zero strangeness.',
    hint: 'Combine two anti-up quarks and one anti-down quark (Antiproton p̄).',
    validate: (s) => s.isColorSinglet && s.isAntibaryon && s.roundedThirds === -3 && s.netStrangeness === 0
  },
  {
    id: 'ch-charmed-meson',
    title: 'Open-Charm Meson',
    prompt: 'Create a color-singlet meson (B = 0) with Charm C = +1 and electric charge Q = +1 e.',
    hint: 'Pair a charm quark (+⅔) with an anti-down (+⅓) or anti-strange (+⅓) quark (D⁺ or D_s⁺).',
    validate: (s) => s.isColorSinglet && s.isMeson && s.netCharm === 1 && s.roundedThirds === 3
  },
  {
    id: 'ch-exotic-penta',
    title: 'Hidden-Charm Pentaquark',
    prompt: 'Build a color-singlet 5-quark state (B = +1) with Q = +1 e and zero net charm (hidden charm pair).',
    hint: 'Combine u, u, d with a c and c̄ pair — LHCb’s P_c(4312)⁺.',
    validate: (s) => s.isColorSinglet && s.isPentaquark && Math.abs(s.baryonNumber - 1) < 0.01 && s.roundedThirds === 3 && s.netCharm === 0
  }
];

export const QUARK_METADATA: Record<
  string,
  { name: string; charge: number; spin: number; mass: number; strangeness: number; charm: number; bottomness: number }
> = {
  u: { name: 'Up', charge: 2 / 3, spin: 0.5, mass: 2.16, strangeness: 0, charm: 0, bottomness: 0 },
  d: { name: 'Down', charge: -1 / 3, spin: 0.5, mass: 4.67, strangeness: 0, charm: 0, bottomness: 0 },
  c: { name: 'Charm', charge: 2 / 3, spin: 0.5, mass: 1270, strangeness: 0, charm: 1, bottomness: 0 },
  s: { name: 'Strange', charge: -1 / 3, spin: 0.5, mass: 93.4, strangeness: -1, charm: 0, bottomness: 0 },
  t: { name: 'Top', charge: 2 / 3, spin: 0.5, mass: 172690, strangeness: 0, charm: 0, bottomness: 0 },
  b: { name: 'Bottom', charge: -1 / 3, spin: 0.5, mass: 4180, strangeness: 0, charm: 0, bottomness: -1 },
  'ū': { name: 'Anti-Up', charge: -2 / 3, spin: 0.5, mass: 2.16, strangeness: 0, charm: 0, bottomness: 0 },
  'd̄': { name: 'Anti-Down', charge: 1 / 3, spin: 0.5, mass: 4.67, strangeness: 0, charm: 0, bottomness: 0 },
  'c̄': { name: 'Anti-Charm', charge: -2 / 3, spin: 0.5, mass: 1270, strangeness: 0, charm: -1, bottomness: 0 },
  's̄': { name: 'Anti-Strange', charge: 1 / 3, spin: 0.5, mass: 93.4, strangeness: 1, charm: 0, bottomness: 0 },
  't̄': { name: 'Anti-Top', charge: -2 / 3, spin: 0.5, mass: 172690, strangeness: 0, charm: 0, bottomness: 0 },
  'b̄': { name: 'Anti-Bottom', charge: 1 / 3, spin: 0.5, mass: 4180, strangeness: 0, charm: 0, bottomness: 1 }
};
