export interface Milestone {
  id: string;
  year: number;
  title: string;
  particle: string;
  particleId?: string;
  category: 'Fermion' | 'Boson' | 'Theory' | 'Hadron';
  nobelPrizeYear?: number;
  nobelLaureates?: string;
  facility: string;
  summary: string;
  impact: string;
}

export const TIMELINE_DATA: Milestone[] = [
  {
    id: 't-1897',
    year: 1897,
    title: 'Discovery of the Electron',
    particle: 'Electron (e⁻)',
    particleId: 'electron',
    category: 'Fermion',
    nobelPrizeYear: 1906,
    nobelLaureates: 'J. J. Thomson',
    facility: 'Cavendish Laboratory (Cambridge)',
    summary: 'J. J. Thomson measured the charge-to-mass ratio of cathode rays, proving they were subatomic particles ~1,836 times lighter than hydrogen.',
    impact: 'First direct evidence that atoms are divisible and possess internal elementary constituents.'
  },
  {
    id: 't-1905',
    year: 1905,
    title: 'Light Quanta (Photon Hypothesis)',
    particle: 'Photon (γ)',
    particleId: 'photon',
    category: 'Boson',
    nobelPrizeYear: 1921,
    nobelLaureates: 'Albert Einstein',
    facility: 'University of Bern / Zurich',
    summary: 'Einstein explained the photoelectric effect by positing that electromagnetic radiation is emitted and absorbed in discrete energy packets E = hf.',
    impact: 'Birth of quantum mechanics and wave-particle duality.'
  },
  {
    id: 't-1932-p',
    year: 1932,
    title: 'Discovery of the Positron (Antimatter)',
    particle: 'Positron (e⁺)',
    particleId: 'electron',
    category: 'Fermion',
    nobelPrizeYear: 1936,
    nobelLaureates: 'Carl D. Anderson',
    facility: 'Caltech Cloud Chamber',
    summary: 'Anderson photographed tracks of positively charged particles with electron mass in cosmic rays, validating Paul Dirac’s relativistic equation.',
    impact: 'First experimental discovery of antimatter in history.'
  },
  {
    id: 't-1932-n',
    year: 1932,
    title: 'Discovery of the Neutron',
    particle: 'Neutron (n⁰)',
    category: 'Hadron',
    nobelPrizeYear: 1935,
    nobelLaureates: 'James Chadwick',
    facility: 'Cavendish Laboratory',
    summary: 'Chadwick bombarded beryllium with alpha particles to eject neutral radiation capable of knocking protons out of paraffin wax.',
    impact: 'Resolved the missing mass of atomic nuclei and launched nuclear physics.'
  },
  {
    id: 't-1936',
    year: 1936,
    title: 'Discovery of the Muon',
    particle: 'Muon (μ⁻)',
    particleId: 'muon',
    category: 'Fermion',
    facility: 'Caltech Cosmic Ray Cloud Chamber',
    summary: 'Carl Anderson and Seth Neddermeyer observed penetrating cosmic-ray tracks with mass intermediate between electrons and protons, prompting Rabi’s famous "Who ordered that?"',
    impact: 'First empirical evidence for multiple generations of fundamental fermions.'
  },
  {
    id: 't-1956',
    year: 1956,
    title: 'First Direct Detection of Neutrinos',
    particle: 'Electron Neutrino (νₑ)',
    particleId: 'electron-neutrino',
    category: 'Fermion',
    nobelPrizeYear: 1995,
    nobelLaureates: 'Frederick Reines & Clyde Cowan',
    facility: 'Savannah River Nuclear Plant',
    summary: 'Detected reactor antineutrinos through inverse beta decay (ν̄ₑ + p → n + e⁺) inside a 200-liter cadmium-loaded water scintillator.',
    impact: 'Confirmed Wolfgang Pauli’s 1930 conservation hypothesis for nuclear beta decay.'
  },
  {
    id: 't-1962',
    year: 1962,
    title: 'Discovery of the Muon Neutrino',
    particle: 'Muon Neutrino (ν_μ)',
    particleId: 'muon-neutrino',
    category: 'Fermion',
    nobelPrizeYear: 1988,
    nobelLaureates: 'Leon Lederman, Melvin Schwartz & Jack Steinberger',
    facility: 'Brookhaven National Lab (AGS)',
    summary: 'Using the first accelerator neutrino beam, demonstrated that neutrinos from pion decay produce muons rather than electrons.',
    impact: 'Proved that leptons are organized into distinct conserved flavor generations.'
  },
  {
    id: 't-1964-q',
    year: 1964,
    title: 'The Quark Model Formulation',
    particle: 'Up, Down, Strange Quarks (u, d, s)',
    particleId: 'up-quark',
    category: 'Theory',
    nobelPrizeYear: 1969,
    nobelLaureates: 'Murray Gell-Mann',
    facility: 'Caltech & CERN',
    summary: 'Murray Gell-Mann and George Zweig independently proposed that all hadrons are composites of fractional-charge spin-½ constituents.',
    impact: 'Unified the chaotic "particle zoo" of hundreds of mesons and baryons under SU(3) flavor symmetry.'
  },
  {
    id: 't-1968',
    year: 1968,
    title: 'Experimental Proof of Quarks (DIS)',
    particle: 'Up & Down Quarks (Partons)',
    particleId: 'down-quark',
    category: 'Fermion',
    nobelPrizeYear: 1990,
    nobelLaureates: 'Jerome Friedman, Henry Kendall & Richard Taylor',
    facility: 'SLAC-MIT Linear Accelerator',
    summary: 'Deep inelastic scattering of high-energy electrons off protons revealed hard, point-like scattering centers inside the nucleon.',
    impact: 'Transformed quarks from mathematical classification tools into physical point-like particles.'
  },
  {
    id: 't-1974',
    year: 1974,
    title: 'The "November Revolution" (Charm Quark)',
    particle: 'Charm Quark (c) / J/ψ Meson',
    particleId: 'charm-quark',
    category: 'Fermion',
    nobelPrizeYear: 1976,
    nobelLaureates: 'Burton Richter & Samuel Ting',
    facility: 'SLAC (SPEAR) & Brookhaven (AGS)',
    summary: 'Simultaneous discovery of an extraordinarily narrow 3.1 GeV resonance (J/ψ), proving the existence of the fourth quark predicted by the GIM mechanism.',
    impact: 'Cemented the quark model and electroweak gauge theory as the Standard Model.'
  },
  {
    id: 't-1975',
    year: 1975,
    title: 'Discovery of the Tau Lepton',
    particle: 'Tau Lepton (τ⁻)',
    particleId: 'tau-lepton',
    category: 'Fermion',
    nobelPrizeYear: 1995,
    nobelLaureates: 'Martin Lewis Perl',
    facility: 'SLAC (SPEAR)',
    summary: 'Discovered anomalous e-μ events in e⁺e⁻ collisions, confirming a heavy third-generation charged lepton at 1.777 GeV/c².',
    impact: 'Opened the third generation of elementary matter.'
  },
  {
    id: 't-1977',
    year: 1977,
    title: 'Discovery of the Bottom Quark',
    particle: 'Bottom Quark (b) / Upsilon (ϒ)',
    particleId: 'bottom-quark',
    category: 'Fermion',
    facility: 'Fermilab (E288 Experiment)',
    summary: 'Leon Lederman’s collaboration observed the Upsilon (b b̄) resonance at 9.46 GeV, confirming the fifth quark.',
    impact: 'Validated the Kobayashi-Maskawa 3-generation quark mixing framework for CP violation.'
  },
  {
    id: 't-1979',
    year: 1979,
    title: 'Discovery of the Gluon (3-Jet Events)',
    particle: 'Gluon (g)',
    particleId: 'gluon',
    category: 'Boson',
    facility: 'PETRA Collider (DESY, Hamburg)',
    summary: 'TASSO, JADE, MARK-J, and PLUTO collaborations observed planar 3-jet events (e⁺e⁻ → q q̄ g), demonstrating hard gluon bremsstrahlung.',
    impact: 'Direct empirical confirmation of the SU(3)_C gauge boson of Quantum Chromodynamics.'
  },
  {
    id: 't-1983',
    year: 1983,
    title: 'Discovery of the W and Z Bosons',
    particle: 'W⁺, W⁻, Z⁰ Vector Bosons',
    particleId: 'w-boson',
    category: 'Boson',
    nobelPrizeYear: 1984,
    nobelLaureates: 'Carlo Rubbia & Simon van der Meer',
    facility: 'CERN SPS (UA1 & UA2 Experiments)',
    summary: 'Observed the massive weak gauge bosons at 80.4 GeV (W±) and 91.2 GeV (Z⁰) in proton-antiproton collisions.',
    impact: 'Definitively confirmed the Glashow-Weinberg-Salam Electroweak unification theory.'
  },
  {
    id: 't-1995',
    year: 1995,
    title: 'Discovery of the Top Quark',
    particle: 'Top Quark (t)',
    particleId: 'top-quark',
    category: 'Fermion',
    facility: 'Fermilab Tevatron (CDF & DØ)',
    summary: 'Discovered the sixth and heaviest elementary quark at ~173 GeV/c² in proton-antiproton collisions at √s = 1.8 TeV.',
    impact: 'Completed the three-generation quark sector of the Standard Model.'
  },
  {
    id: 't-1998',
    year: 1998,
    title: 'Neutrino Mass & Oscillation Confirmed',
    particle: 'Neutrinos (νₑ, ν_μ, ν_τ)',
    particleId: 'muon-neutrino',
    category: 'Fermion',
    nobelPrizeYear: 2015,
    nobelLaureates: 'Takaaki Kajita & Arthur B. McDonald',
    facility: 'Super-Kamiokande & SNO',
    summary: 'Proved that atmospheric and solar neutrinos oscillate between flavors in flight, requiring non-zero neutrino mass eigenstates.',
    impact: 'First laboratory phenomenon pointing beyond the original massless-neutrino Standard Model.'
  },
  {
    id: 't-2000',
    year: 2000,
    title: 'Direct Detection of the Tau Neutrino',
    particle: 'Tau Neutrino (ν_τ)',
    particleId: 'tau-neutrino',
    category: 'Fermion',
    facility: 'Fermilab (DONUT Experiment)',
    summary: 'Observed charged-current interactions in nuclear emulsion plates producing distinct short-lived tau lepton kink tracks.',
    impact: 'Completed the direct observation of all 12 elementary fermions.'
  },
  {
    id: 't-2012',
    year: 2012,
    title: 'Discovery of the Higgs Boson',
    particle: 'Higgs Boson (H⁰)',
    particleId: 'higgs-boson',
    category: 'Boson',
    nobelPrizeYear: 2013,
    nobelLaureates: 'François Englert & Peter W. Higgs',
    facility: 'CERN LHC (ATLAS & CMS)',
    summary: 'Observed a 125.25 GeV scalar boson decaying into diphoton (γγ) and four-lepton (ZZ*) channels at 5σ significance.',
    impact: 'Confirmed electroweak symmetry breaking and completed the Standard Model particle spectrum.'
  },
  {
    id: 't-2019',
    year: 2019,
    title: 'Precision Discovery of Pentaquark States',
    particle: 'Pentaquark P_c(4312)⁺',
    category: 'Hadron',
    facility: 'CERN LHC (LHCb Experiment)',
    summary: 'Resolved narrow 5-quark bound-state resonances (u u d c c̄) in Λ_b⁰ baryon decays with high statistical significance.',
    impact: 'Expanded QCD spectroscopy beyond conventional 2-quark mesons and 3-quark baryons.'
  }
];
