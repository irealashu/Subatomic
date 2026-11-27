import { AppTab } from '../components/Header';

export type GlossaryCategory =
  | 'Fundamentals'
  | 'Forces & Symmetries'
  | 'Quantum Numbers'
  | 'Collider & Decay'
  | 'Frontiers';

export type GlossaryLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface GlossaryEntry {
  id: string;
  term: string;
  notation?: string;
  category: GlossaryCategory;
  level: GlossaryLevel;
  shortDefinition: string;
  explanation: string;
  analogy: string;
  relatedParticleIds: string[];
  relatedTermIds: string[];
  relatedLab?: {
    tab: AppTab;
    label: string;
  };
}

export const GLOSSARY_CATEGORIES: GlossaryCategory[] = [
  'Fundamentals',
  'Forces & Symmetries',
  'Quantum Numbers',
  'Collider & Decay',
  'Frontiers',
];

export const GLOSSARY_TERMS: GlossaryEntry[] = [
  {
    id: 'fermion',
    term: 'Fermion',
    notation: 's = ½, 3/2, …',
    category: 'Fundamentals',
    level: 'Beginner',
    shortDefinition:
      'Matter-building particles with half-integer spin that obey the Pauli Exclusion Principle.',
    explanation:
      'All visible matter in the universe is built from elementary fermions—six quarks and six leptons. Because no two identical fermions can occupy the same quantum state simultaneously, electrons stack into distinct atomic shells, giving chemistry and solid objects their structure.',
    analogy:
      'Think of fermions like theater seats with strict one-person-per-seat rules—particles must fill new energy levels rather than piling into the same spot.',
    relatedParticleIds: ['electron', 'up-quark', 'down-quark', 'electron-neutrino'],
    relatedTermIds: ['boson', 'spin', 'generations'],
    relatedLab: { tab: 'matrix', label: 'Explore Fermions in Standard Model' },
  },
  {
    id: 'boson',
    term: 'Boson',
    notation: 's = 0, 1, 2',
    category: 'Fundamentals',
    level: 'Beginner',
    shortDefinition:
      'Integer-spin particles that mediate fundamental forces or give particles mass, and can pile into the same quantum state.',
    explanation:
      'Unlike fermions, bosons follow Bose–Einstein statistics, meaning unlimited identical bosons can share a single quantum state—the principle behind lasers and superfluids. In the Standard Model, spin-1 gauge bosons carry forces while the spin-0 Higgs boson generates mass.',
    analogy:
      'If fermions are the bricks of matter, bosons are the mortar and messages passed between bricks that make them attract, repel, or transform.',
    relatedParticleIds: ['photon', 'gluon', 'w-boson', 'z-boson', 'higgs-boson'],
    relatedTermIds: ['fermion', 'gauge-boson', 'spin'],
    relatedLab: { tab: 'matrix', label: 'Inspect Bosons in Standard Model' },
  },
  {
    id: 'spin',
    term: 'Quantum Spin',
    notation: 'S = ℏ√s(s+1)',
    category: 'Fundamentals',
    level: 'Beginner',
    shortDefinition:
      'An intrinsic, permanent form of quantum angular momentum carried by elementary particles.',
    explanation:
      'Spin is not a literal ball rotating in space—elementary particles are point-like yet still carry quantized angular momentum and magnetic moments. A particle’s spin quantum number (half-integer vs. integer) determines whether it behaves as matter (fermion) or a force carrier (boson).',
    analogy:
      'Treat spin like an internal compass arrow built into every particle that only points in fixed quantized orientations when measured.',
    relatedParticleIds: ['electron', 'photon', 'higgs-boson', 'graviton'],
    relatedTermIds: ['fermion', 'boson', 'chirality'],
    relatedLab: { tab: 'comparator', label: 'Compare Particle Spins' },
  },
  {
    id: 'antiparticle',
    term: 'Antiparticle',
    notation: 'e⁺, ū, ν̄ₑ',
    category: 'Fundamentals',
    level: 'Beginner',
    shortDefinition:
      'A twin particle with identical mass and spin, but opposite electric charge and internal quantum numbers.',
    explanation:
      'Predicted by Paul Dirac in 1928 and confirmed by the positron’s discovery in 1932, every fermion has a corresponding antiparticle. When a particle meets its own antiparticle, they can annihilate completely into pure energy carried away by photons or other bosons.',
    analogy:
      'Like a photograph and its color-inverted negative: the exact same shape and weight, but every charge sign is flipped.',
    relatedParticleIds: ['electron', 'up-quark', 'muon', 'photon'],
    relatedTermIds: ['lepton-number', 'baryon-number', 'cp-violation'],
    relatedLab: { tab: 'comparator', label: 'Test Pair Annihilation in Conservation Lab' },
  },
  {
    id: 'quantum-field',
    term: 'Quantum Field',
    notation: 'ψ(x, t)',
    category: 'Fundamentals',
    level: 'Intermediate',
    shortDefinition:
      'A continuous physical entity spanning all of spacetime whose localized ripples are observed as particles.',
    explanation:
      'In Quantum Field Theory (QFT), particles are not tiny billiard balls flying through empty void—they are quantized excitations of underlying fields. Every electron in the universe is a ripple in the same universal electron field, which explains why all electrons are strictly identical.',
    analogy:
      'Imagine an invisible ocean filling all space: individual particles are discrete, identical ripples moving across its surface.',
    relatedParticleIds: ['electron', 'photon', 'higgs-boson', 'gluon'],
    relatedTermIds: ['virtual-particle', 'symmetry-breaking', 'gauge-boson'],
    relatedLab: { tab: 'feynman', label: 'View Field Interactions in Feynman Studio' },
  },
  {
    id: 'wave-particle-duality',
    term: 'Wave–Particle Duality',
    notation: 'λ = h / p',
    category: 'Fundamentals',
    level: 'Beginner',
    shortDefinition:
      'The quantum property by which subatomic entities exhibit both wave-like interference and particle-like discrete impacts.',
    explanation:
      'Through Louis de Broglie’s relation λ = h/p, higher-momentum particles have shorter wavelengths. This is why high-energy colliders like the LHC act as giant microscopes: accelerating protons to TeV energies shrinks their quantum wavelength enough to probe sub-femtometer quark structure.',
    analogy:
      'A ripple spreading across a pond (wave) that delivers all of its energy to a single pebble on the shore upon arrival (particle).',
    relatedParticleIds: ['photon', 'electron', 'muon'],
    relatedTermIds: ['quantum-field', 'virtual-particle'],
    relatedLab: { tab: 'collider', label: 'Explore High-Energy Probes in Collider Lab' },
  },
  {
    id: 'gauge-boson',
    term: 'Gauge Boson',
    notation: 'γ, g, W±, Z⁰',
    category: 'Forces & Symmetries',
    level: 'Beginner',
    shortDefinition:
      'Spin-1 force-carrying particles that arise naturally from local mathematical symmetries of nature.',
    explanation:
      'Requiring physical laws to stay unchanged under local phase rotations forces the existence of mediator fields: photons for electromagnetism (U(1)), W± and Z⁰ for the weak force (SU(2)), and eight gluons for the strong force (SU(3)).',
    analogy:
      'Two ice skaters tossing a heavy medicine ball back and forth push each other apart—the exchanged ball acts like a gauge boson mediating a force.',
    relatedParticleIds: ['photon', 'gluon', 'w-boson', 'z-boson'],
    relatedTermIds: ['boson', 'electroweak-unification', 'color-charge'],
    relatedLab: { tab: 'feynman', label: 'Watch Boson Exchange in Feynman Diagrams' },
  },
  {
    id: 'color-charge',
    term: 'Color Charge',
    notation: 'R, G, B · SU(3)c',
    category: 'Forces & Symmetries',
    level: 'Beginner',
    shortDefinition:
      'The three-valued charge (red, green, blue) carried by quarks and gluons that generates the strong nuclear force.',
    explanation:
      'Color charge has nothing to do with visual color—it is a three-component quantum charge governed by Quantum Chromodynamics (QCD). Unlike electrically neutral photons, gluons carry a color and an anticolor simultaneously, enabling gluons to attract one another strongly.',
    analogy:
      'Just as red, green, and blue light combine to make neutral white light, three differently colored quarks combine into a color-neutral baryon.',
    relatedParticleIds: ['gluon', 'up-quark', 'down-quark', 'strange-quark'],
    relatedTermIds: ['color-confinement', 'asymptotic-freedom', 'hadron'],
    relatedLab: { tab: 'hadron', label: 'Mix Color Charges in Hadron Synthesizer' },
  },
  {
    id: 'color-confinement',
    term: 'Color Confinement',
    notation: 'Color Singlet',
    category: 'Forces & Symmetries',
    level: 'Intermediate',
    shortDefinition:
      'The phenomenon trapping quarks and gluons permanently inside color-neutral composite hadrons.',
    explanation:
      'Pulling two quarks apart stretches the gluon flux tube between them like a rubber band whose tension stays roughly constant (~16 tons of force). Before a lone quark can escape, the stored energy snaps into a brand-new quark–antiquark pair, creating jets of hadrons instead.',
    analogy:
      'Try cutting a bar magnet in half to isolate a lone north pole—you always end up with two complete north–south magnets instead.',
    relatedParticleIds: ['gluon', 'up-quark', 'down-quark', 'bottom-quark'],
    relatedTermIds: ['color-charge', 'asymptotic-freedom', 'hadron'],
    relatedLab: { tab: 'hadron', label: 'Test Color Confinement in Hadron Lab' },
  },
  {
    id: 'asymptotic-freedom',
    term: 'Asymptotic Freedom',
    notation: 'αₛ(Q) → 0',
    category: 'Forces & Symmetries',
    level: 'Intermediate',
    shortDefinition:
      'The surprising property of the strong force becoming weaker as quarks get closer together at high energies.',
    explanation:
      'Discovered by Gross, Politzer, and Wilczek (2004 Nobel Prize), gluon self-interactions anti-screen color charge at short distances. Deep inside high-energy proton collisions, quarks behave almost like free particles, allowing physicists to calculate collision rates perturbatively.',
    analogy:
      'Like a Chinese finger trap or slack rubber band: loose and nearly free when close together, but pulling fiercely tight when stretched apart.',
    relatedParticleIds: ['gluon', 'top-quark', 'up-quark', 'charm-quark'],
    relatedTermIds: ['color-confinement', 'color-charge'],
    relatedLab: { tab: 'collider', label: 'Plot Running αₛ(Q) in Collider Lab' },
  },
  {
    id: 'symmetry-breaking',
    term: 'Higgs Mechanism & Symmetry Breaking',
    notation: 'v ≈ 246 GeV',
    category: 'Forces & Symmetries',
    level: 'Intermediate',
    shortDefinition:
      'The process by which the omnipresent Higgs field settles to a non-zero vacuum value, giving mass to W±, Z⁰, quarks, and leptons.',
    explanation:
      'At the blazing temperatures of the early universe, electroweak symmetry was unbroken and W/Z bosons were massless like the photon. As the cosmos cooled, the Higgs field rolled into the circular trough of its "Mexican hat" potential, breaking the symmetry and slowing particles that couple to it.',
    analogy:
      'A pencil balanced upright on its tip is symmetric in every direction, yet inevitably falls in one chosen direction to reach its lowest-energy resting state.',
    relatedParticleIds: ['higgs-boson', 'w-boson', 'z-boson', 'top-quark'],
    relatedTermIds: ['electroweak-unification', 'quantum-field', 'gauge-boson'],
    relatedLab: { tab: 'matrix', label: 'Highlight Higgs Couplings in Matrix' },
  },
  {
    id: 'electroweak-unification',
    term: 'Electroweak Unification',
    notation: 'SU(2)L × U(1)Y',
    category: 'Forces & Symmetries',
    level: 'Intermediate',
    shortDefinition:
      'The discovery that electromagnetism and the weak nuclear force are two faces of a single unified force above ~100 GeV.',
    explanation:
      'Formulated by Glashow, Salam, and Weinberg (1979 Nobel Prize), electromagnetism and weak interactions merge seamlessly at high energies. Below the electroweak scale, symmetry breaking separates the massless photon from the heavy W± and Z⁰ bosons.',
    analogy:
      'Electricity and magnetism once seemed separate until Maxwell unified them; similarly, light and radioactive beta decay share one deeper origin.',
    relatedParticleIds: ['photon', 'w-boson', 'z-boson', 'higgs-boson'],
    relatedTermIds: ['symmetry-breaking', 'gauge-boson', 'asymptotic-freedom'],
    relatedLab: { tab: 'collider', label: 'Track Coupling Unification in Collider Lab' },
  },
  {
    id: 'generations',
    term: 'Flavor & Generations',
    notation: 'Gen I · II · III',
    category: 'Quantum Numbers',
    level: 'Beginner',
    shortDefinition:
      'The three repeating families of quarks and leptons that share identical charges and forces but grow progressively heavier.',
    explanation:
      'Generation I (u, d, e⁻, νₑ) builds all ordinary atoms. Generations II (c, s, μ⁻, νμ) and III (t, b, τ⁻, ντ) are heavier copies created in cosmic rays and colliders that quickly decay into Generation I via the weak force. Why nature has exactly three families remains an open mystery.',
    analogy:
      'Like three musical octaves playing the exact same chord—identical harmony and rules, just pitched at dramatically higher mass energies.',
    relatedParticleIds: ['up-quark', 'charm-quark', 'top-quark', 'electron', 'muon', 'tau-lepton'],
    relatedTermIds: ['fermion', 'cp-violation', 'neutrino-oscillation'],
    relatedLab: { tab: 'matrix', label: 'Compare All 3 Generations in Matrix' },
  },
  {
    id: 'baryon-number',
    term: 'Baryon Number',
    notation: 'B = ⅓(n_q − n_q̄)',
    category: 'Quantum Numbers',
    level: 'Beginner',
    shortDefinition:
      'A conserved quantum number equal to +⅓ for each quark, −⅓ for each antiquark, and +1 for protons and neutrons.',
    explanation:
      'In every observed particle interaction, total baryon number before and after the reaction stays strictly constant. This conservation law prevents the lightest baryon—the proton—from decaying into lighter leptons and photons, keeping ordinary atomic matter stable for billions of years.',
    analogy:
      'An accounting ledger that tracks net quark count: quarks and antiquarks can be created together (+⅓ − ⅓ = 0), but net baryons never vanish.',
    relatedParticleIds: ['up-quark', 'down-quark', 'strange-quark'],
    relatedTermIds: ['lepton-number', 'hadron', 'antiparticle'],
    relatedLab: { tab: 'comparator', label: 'Verify B Conservation in Conservation Lab' },
  },
  {
    id: 'lepton-number',
    term: 'Lepton Number',
    notation: 'Lₑ, Lμ, Lτ',
    category: 'Quantum Numbers',
    level: 'Beginner',
    shortDefinition:
      'A quantum count (+1 for leptons, −1 for antileptons) conserved in all electromagnetic, strong, and standard weak decays.',
    explanation:
      'When a muon decays into an electron, it must also emit a muon neutrino (to preserve Lμ = +1) and an electron antineutrino (to cancel the new electron’s Lₑ = +1). That is why neutrinoless μ⁻ → e⁻ + γ decay is strictly forbidden in the Standard Model.',
    analogy:
      'Think of three separate currency accounts (electron, muon, tau): any withdrawal of a lepton must be balanced by depositing its matching antilepton.',
    relatedParticleIds: ['electron', 'electron-neutrino', 'muon', 'muon-neutrino', 'tau-lepton', 'tau-neutrino'],
    relatedTermIds: ['baryon-number', 'neutrino-oscillation', 'antiparticle'],
    relatedLab: { tab: 'comparator', label: 'Test Lepton Flavor Rules in Conservation Lab' },
  },
  {
    id: 'chirality',
    term: 'Chirality & Helicity',
    notation: 'ψ_L, ψ_R',
    category: 'Quantum Numbers',
    level: 'Advanced',
    shortDefinition:
      'The quantum "handedness" of a fermion, describing whether its spin aligns with or opposite to its motion.',
    explanation:
      'Remarkably, the weak nuclear force violates mirror (parity) symmetry maximally: W± bosons couple ONLY to left-handed particles and right-handed antiparticles. For massless particles, chirality and helicity coincide; for massive fermions, the Higgs field links left- and right-handed states.',
    analogy:
      'Like left-hand and right-hand screws: mirror images of each other that cannot be rotated to match, and only one thread fits the weak-force nut.',
    relatedParticleIds: ['w-boson', 'electron-neutrino', 'sterile-neutrino', 'higgs-boson'],
    relatedTermIds: ['spin', 'symmetry-breaking', 'cp-violation'],
    relatedLab: { tab: 'feynman', label: 'Inspect Weak Vertices in Feynman Studio' },
  },
  {
    id: 'hadron',
    term: 'Hadron (Baryon & Meson)',
    notation: 'qqq · qq̄',
    category: 'Collider & Decay',
    level: 'Beginner',
    shortDefinition:
      'Any composite particle bound together by the strong force, including 3-quark baryons and quark–antiquark mesons.',
    explanation:
      'Protons (uud) and neutrons (udd) are baryons, while pions (ud̄) and kaons (us̄) are mesons. Modern experiments like LHCb have also discovered exotic tetraquarks (qqq̄q̄) and pentaquarks (qqqqq̄), all obeying the strict rule of zero net color charge.',
    analogy:
      'Quarks are individual LEGO bricks, and hadrons are the only completed structures permitted to stand on their own outside a collision.',
    relatedParticleIds: ['up-quark', 'down-quark', 'strange-quark', 'charm-quark', 'gluon'],
    relatedTermIds: ['color-confinement', 'color-charge', 'baryon-number'],
    relatedLab: { tab: 'hadron', label: 'Build Hadrons in Hadron Synthesizer' },
  },
  {
    id: 'virtual-particle',
    term: 'Virtual Particle',
    notation: 'ΔE · Δt ≥ ℏ/2',
    category: 'Collider & Decay',
    level: 'Intermediate',
    shortDefinition:
      'A transient, off-shell quantum excitation exchanged inside an interaction that cannot be directly detected on its own.',
    explanation:
      'Because of the Heisenberg time–energy uncertainty principle, force carriers like W bosons can briefly mediate decays (such as neutron beta decay) even when the decaying particle has far less energy than the W boson’s 80.4 GeV rest mass. Virtual particles appear as internal lines in Feynman diagrams.',
    analogy:
      'A short-term quantum energy loan: nature allows a particle to borrow mass-energy briefly as long as it repays the debt before emerging.',
    relatedParticleIds: ['w-boson', 'photon', 'gluon', 'z-boson'],
    relatedTermIds: ['feynman-diagram', 'quantum-field', 'gauge-boson'],
    relatedLab: { tab: 'feynman', label: 'Inspect Internal Lines in Feynman Studio' },
  },
  {
    id: 'feynman-diagram',
    term: 'Feynman Diagram',
    notation: 'M(i → f)',
    category: 'Collider & Decay',
    level: 'Beginner',
    shortDefinition:
      'A spacetime schematic developed by Richard Feynman that visualizes and calculates quantum interaction probabilities.',
    explanation:
      'Each line represents a particle propagator (straight lines with arrows for fermions, wavy lines for photons/W/Z, curly coils for gluons, dashed lines for Higgs) and every vertex corresponds to a mathematical coupling constant. Summing all valid diagrams yields the scattering amplitude.',
    analogy:
      'Both a comic strip showing what particles did during a collision and an exact shorthand recipe for writing down the underlying integral.',
    relatedParticleIds: ['photon', 'electron', 'w-boson', 'gluon', 'higgs-boson'],
    relatedTermIds: ['virtual-particle', 'gauge-boson', 'cross-section'],
    relatedLab: { tab: 'feynman', label: 'Step Through Interactive Feynman Diagrams' },
  },
  {
    id: 'invariant-mass',
    term: 'Invariant Mass',
    notation: 'm²c⁴ = E² − p²c²',
    category: 'Collider & Decay',
    level: 'Intermediate',
    shortDefinition:
      'A relativistic quantity reconstructed from decay products that remains identical in every reference frame and reveals parent particles.',
    explanation:
      'Short-lived particles like the Higgs (τ ~ 10⁻²² s) decay long before reaching detector layers. By measuring the energies and momenta of the outgoing photons or leptons and computing their combined invariant mass, physicists spot sharp "resonance bumps" at 91.2 GeV (Z⁰) or 125.2 GeV (H⁰).',
    analogy:
      'Weighing all the shrapnel and measuring its recoil velocities after a firework bursts to determine the exact weight of the shell before it exploded.',
    relatedParticleIds: ['higgs-boson', 'z-boson', 'w-boson', 'top-quark'],
    relatedTermIds: ['cross-section', 'hadron', 'feynman-diagram'],
    relatedLab: { tab: 'collider', label: 'Inspect Reconstructed Events in Collider Lab' },
  },
  {
    id: 'cross-section',
    term: 'Scattering Cross-Section',
    notation: 'σ (barns, fb)',
    category: 'Collider & Decay',
    level: 'Intermediate',
    shortDefinition:
      'The effective target area quantifying how likely a specific quantum collision or production process is to occur.',
    explanation:
      'Measured in barns (1 b = 10⁻²⁸ m²), picobarns, or femtobarns, cross-sections depend on beam energy and coupling strengths. Rare processes like Higgs production have tiny cross-sections compared to ordinary QCD jet scattering, requiring billions of collisions per second at the LHC.',
    analogy:
      'Throwing darts blindfolded at a wall: the cross-section is the effective size of the bullseye for producing a particular particle.',
    relatedParticleIds: ['higgs-boson', 'top-quark', 'z-boson', 'gluon'],
    relatedTermIds: ['invariant-mass', 'feynman-diagram', 'asymptotic-freedom'],
    relatedLab: { tab: 'collider', label: 'Simulate LHC Collisions in Collider Lab' },
  },
  {
    id: 'neutrino-oscillation',
    term: 'Neutrino Oscillation',
    notation: 'P(να → νβ)',
    category: 'Frontiers',
    level: 'Intermediate',
    shortDefinition:
      'The quantum metamorphosis in which a neutrino created with one flavor (e, μ, or τ) transforms into another as it travels.',
    explanation:
      'Because neutrino flavor states are quantum superpositions of three slightly different mass states (linked by the PMNS matrix), their quantum phases drift apart over hundreds of kilometers. Observing oscillations proved neutrinos have non-zero mass (2015 Nobel Prize), the first confirmed physics beyond the original Standard Model.',
    analogy:
      'Two coupled pendulums swinging at slightly different frequencies pass energy back and forth periodically as they travel.',
    relatedParticleIds: ['electron-neutrino', 'muon-neutrino', 'tau-neutrino', 'sterile-neutrino'],
    relatedTermIds: ['lepton-number', 'generations', 'cp-violation'],
    relatedLab: { tab: 'collider', label: 'Run Oscillation Simulator in Collider Lab' },
  },
  {
    id: 'cp-violation',
    term: 'CP Violation',
    notation: 'δ_CKM, δ_PMNS',
    category: 'Frontiers',
    level: 'Advanced',
    shortDefinition:
      'A subtle asymmetry in which laws of physics behave slightly differently for matter versus mirror-reflected antimatter.',
    explanation:
      'Combining Charge Conjugation (C: particle ↔ antiparticle) and Parity (P: mirror flip) is nearly an exact symmetry, yet weak quark decays violate it via a complex phase in the CKM matrix. Discovering larger CP violation in neutrinos may help explain why the Big Bang left behind a matter-dominated universe.',
    analogy:
      'A coin that lands heads 50.001% of the time—nearly fair on one toss, yet enough over cosmic scales to tip the entire universe toward matter.',
    relatedParticleIds: ['bottom-quark', 'strange-quark', 'axion', 'electron-neutrino'],
    relatedTermIds: ['antiparticle', 'chirality', 'neutrino-oscillation'],
    relatedLab: { tab: 'collider', label: 'Inspect CKM & PMNS Matrices' },
  },
  {
    id: 'dark-matter',
    term: 'Dark Matter & BSM Candidates',
    notation: 'Ω_DM ≈ 26.8%',
    category: 'Frontiers',
    level: 'Beginner',
    shortDefinition:
      'Invisible, non-luminous matter making up ~85% of the cosmos’s mass, inferred from galaxy rotation and gravitational lensing.',
    explanation:
      'Ordinary Standard Model atoms account for barely 5% of the universe’s energy budget. Leading particle physics candidates for dark matter include ultra-light Axions (which also solve the Strong CP problem), Neutralinos from Supersymmetry, and keV-scale Sterile Neutrinos.',
    analogy:
      'Like wind shaking the leaves of a forest: you cannot see the air directly, yet its gravitational pull clearly shapes every swirling galaxy.',
    relatedParticleIds: ['axion', 'neutralino', 'sterile-neutrino', 'graviton', 'gluino'],
    relatedTermIds: ['cp-violation', 'neutrino-oscillation', 'symmetry-breaking'],
    relatedLab: { tab: 'matrix', label: 'Toggle BSM Extensions in Standard Model' },
  },
];
