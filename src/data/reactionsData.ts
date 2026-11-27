export interface FeynmanVertex {
  x: number;
  y: number;
  label?: string;
}

export interface FeynmanLine {
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
  type: 'fermion' | 'antifermion' | 'boson_photon' | 'boson_w' | 'boson_gluon' | 'boson_higgs';
  label: string;
  particleName: string;
  arrowDirection?: 'forward' | 'backward' | 'none';
  color?: string;
  stepIndex: number; // 0 = incoming, 1 = vertex/propagator, 2 = outgoing
}

export interface ReactionStep {
  title: string;
  detail: string;
}

export interface ReactionProcess {
  id: string;
  name: string;
  equation: string;
  category: 'Weak Decay' | 'Electromagnetic' | 'Strong Interaction' | 'Higgs Physics';
  description: string;
  initialParticles: string[];
  intermediateBoson: string;
  finalParticles: string[];
  conservedQuantities: {
    electricCharge: string;
    baryonNumber: string;
    leptonNumberElectron: string;
    leptonNumberMuon: string;
    leptonNumberTau: string;
    colorCharge: string;
  };
  explanation: string;
  significance: string;
  steps: ReactionStep[];
  tikzCode: string;
  diagram: {
    width: number;
    height: number;
    vertices: FeynmanVertex[];
    lines: FeynmanLine[];
  };
}

export const REACTION_PROCESSES: ReactionProcess[] = [
  {
    id: 'beta-minus-decay',
    name: 'Nuclear Beta Minus (β⁻) Decay',
    equation: 'n → p + e⁻ + ν̄ₑ  (d → u + W⁻ → u + e⁻ + ν̄ₑ)',
    category: 'Weak Decay',
    description:
      'A down quark inside a neutron emits a virtual W⁻ boson and transmutes into an up quark, transforming the neutron into a proton. The W⁻ boson decays into an electron and an electron antineutrino.',
    initialParticles: ['Down Quark (d, -⅓ e)'],
    intermediateBoson: 'Virtual W⁻ Boson (-1 e)',
    finalParticles: ['Up Quark (u, +⅔ e)', 'Electron (e⁻, -1 e)', 'Electron Antineutrino (ν̄ₑ, 0 e)'],
    conservedQuantities: {
      electricCharge: '-⅓ = +⅔ - 1 + 0 = -⅓ (Conserved)',
      baryonNumber: '+⅓ = +⅓ + 0 + 0 = +⅓ (Conserved)',
      leptonNumberElectron: '0 = 0 + 1 - 1 = 0 (Conserved)',
      leptonNumberMuon: '0 = 0 (Conserved)',
      leptonNumberTau: '0 = 0 (Conserved)',
      colorCharge: 'Red → Red + 0 = Red (Conserved)'
    },
    explanation:
      'The weak charged current is the only force capable of changing quark flavors (down to up). Because the W⁻ mass (~80.4 GeV) far exceeds the available decay energy (~1.3 MeV), the W⁻ propagator is heavily off-shell, suppressing the rate and giving free neutrons an ~879 s lifetime.',
    significance: 'Powers carbon-14 dating, nuclear fission reactors, and stellar nucleosynthesis.',
    steps: [
      { title: 'Incoming Down Quark', detail: 'A valence down quark (Q = -⅓ e, B = +⅓) inside a neutron propagates forward in time.' },
      { title: 'Weak Flavor Transition & W⁻ Emission', detail: 'At Weak Vertex 1 (coupling g_w V_ud), d converts to u (+⅔ e) while emitting an off-shell W⁻ boson (-1 e).' },
      { title: 'Leptonic Pair Materialization', detail: 'At Weak Vertex 2, the virtual W⁻ decays into an electron (e⁻, L_e = +1) and electron antineutrino (ν̄ₑ, L_e = -1).' }
    ],
    tikzCode: `\\feynmandiagram [horizontal=a to b] {
  i1 [particle=\\(d\\)] -- [fermion] a -- [fermion] f1 [particle=\\(u\\)],
  a -- [boson, edge label'=\\(W^-\\)] b,
  f2 [particle=\\(e^-\\)] -- [anti fermion] b -- [anti fermion] f3 [particle=\\(\\bar{\\nu}_e\\)],
};`,
    diagram: {
      width: 460,
      height: 260,
      vertices: [
        { x: 165, y: 130, label: 'Vertex 1 (g_w · V_ud)' },
        { x: 300, y: 130, label: 'Vertex 2 (g_w)' }
      ],
      lines: [
        { id: 'l1', from: { x: 42, y: 130 }, to: { x: 165, y: 130 }, type: 'fermion', label: 'd (-⅓)', particleName: 'Down Quark', arrowDirection: 'forward', color: '#6D28D9', stepIndex: 0 },
        { id: 'l2', from: { x: 165, y: 130 }, to: { x: 265, y: 42 }, type: 'fermion', label: 'u (+⅔)', particleName: 'Up Quark', arrowDirection: 'forward', color: '#6D28D9', stepIndex: 1 },
        { id: 'l3', from: { x: 165, y: 130 }, to: { x: 300, y: 130 }, type: 'boson_w', label: 'W⁻ (virtual)', particleName: 'Virtual W⁻', arrowDirection: 'none', color: '#D97706', stepIndex: 1 },
        { id: 'l4', from: { x: 300, y: 130 }, to: { x: 416, y: 58 }, type: 'fermion', label: 'e⁻ (-1)', particleName: 'Electron', arrowDirection: 'forward', color: '#047857', stepIndex: 2 },
        { id: 'l5', from: { x: 300, y: 130 }, to: { x: 416, y: 204 }, type: 'antifermion', label: 'ν̄ₑ (anti)', particleName: 'Electron Antineutrino', arrowDirection: 'backward', color: '#BE123C', stepIndex: 2 }
      ]
    }
  },
  {
    id: 'muon-decay',
    name: 'Muon Leptonic Decay',
    equation: 'μ⁻ → e⁻ + ν̄ₑ + ν_μ',
    category: 'Weak Decay',
    description:
      'A heavy second-generation muon decays purely via the weak force into an electron, a muon neutrino, and an electron antineutrino to preserve both lepton family numbers.',
    initialParticles: ['Muon (μ⁻, -1 e, L_μ = +1)'],
    intermediateBoson: 'Virtual W⁻ Boson (-1 e)',
    finalParticles: ['Electron (e⁻, L_e = +1)', 'Electron Antineutrino (ν̄ₑ, L_e = -1)', 'Muon Neutrino (ν_μ, L_μ = +1)'],
    conservedQuantities: {
      electricCharge: '-1 = -1 + 0 + 0 = -1 (Conserved)',
      baryonNumber: '0 = 0 (Conserved)',
      leptonNumberElectron: '0 = +1 - 1 + 0 = 0 (Conserved)',
      leptonNumberMuon: '+1 = 0 + 0 + 1 = +1 (Conserved)',
      leptonNumberTau: '0 = 0 (Conserved)',
      colorCharge: '0 = 0 (Leptons carry no color)'
    },
    explanation:
      'The muon lifetime (2.19698 μs) provides the precision benchmark for measuring the Fermi coupling constant G_F = 1.1663787 × 10⁻⁵ GeV⁻². Two neutrinos are required: ν_μ preserves L_μ = +1, while ν̄ₑ balances e⁻ so L_e stays 0.',
    significance: 'Gold-standard calibration process for electroweak coupling strength G_F.',
    steps: [
      { title: 'Incoming Muon', detail: 'A second-generation muon (105.66 MeV/c², L_μ = +1) propagates into the weak vertex.' },
      { title: 'Muon-Neutrino Conversion & W⁻', detail: 'The muon transitions into a muon neutrino (ν_μ) by radiating a virtual W⁻ boson.' },
      { title: 'Electron & Antineutrino Emission', detail: 'The virtual W⁻ converts into an electron (e⁻) and an electron antineutrino (ν̄ₑ), conserving charge and all lepton numbers.' }
    ],
    tikzCode: `\\feynmandiagram [horizontal=a to b] {
  i1 [particle=\\(\\mu^-\\)] -- [fermion] a -- [fermion] f1 [particle=\\(\\nu_\\mu\\)],
  a -- [boson, edge label'=\\(W^-\\)] b,
  f2 [particle=\\(e^-\\)] -- [anti fermion] b -- [anti fermion] f3 [particle=\\(\\bar{\\nu}_e\\)],
};`,
    diagram: {
      width: 460,
      height: 260,
      vertices: [
        { x: 160, y: 130, label: 'Vertex 1 (μ-ν_μ-W)' },
        { x: 295, y: 130, label: 'Vertex 2 (e-ν_e-W)' }
      ],
      lines: [
        { id: 'm1', from: { x: 42, y: 130 }, to: { x: 160, y: 130 }, type: 'fermion', label: 'μ⁻ (-1)', particleName: 'Muon', arrowDirection: 'forward', color: '#047857', stepIndex: 0 },
        { id: 'm2', from: { x: 160, y: 130 }, to: { x: 255, y: 42 }, type: 'fermion', label: 'ν_μ (0)', particleName: 'Muon Neutrino', arrowDirection: 'forward', color: '#0284C7', stepIndex: 1 },
        { id: 'm3', from: { x: 160, y: 130 }, to: { x: 295, y: 130 }, type: 'boson_w', label: 'W⁻', particleName: 'Virtual W⁻ Boson', arrowDirection: 'none', color: '#D97706', stepIndex: 1 },
        { id: 'm4', from: { x: 295, y: 130 }, to: { x: 412, y: 58 }, type: 'fermion', label: 'e⁻ (-1)', particleName: 'Electron', arrowDirection: 'forward', color: '#047857', stepIndex: 2 },
        { id: 'm5', from: { x: 295, y: 130 }, to: { x: 412, y: 204 }, type: 'antifermion', label: 'ν̄ₑ (0)', particleName: 'Electron Antineutrino', arrowDirection: 'backward', color: '#BE123C', stepIndex: 2 }
      ]
    }
  },
  {
    id: 'annihilation-dimuon',
    name: 'Electron-Positron Annihilation',
    equation: 'e⁺ + e⁻ → γ* / Z⁰ → μ⁺ + μ⁻',
    category: 'Electromagnetic',
    description:
      'An electron and positron annihilate into an s-channel virtual photon or Z⁰ boson, which materializes into a muon-antimuon pair.',
    initialParticles: ['Electron (e⁻)', 'Positron (e⁺)'],
    intermediateBoson: 'Virtual Photon (γ*) or Z⁰ Boson',
    finalParticles: ['Muon (μ⁻)', 'Antimuon (μ⁺)'],
    conservedQuantities: {
      electricCharge: '(-1) + (+1) = 0 = (-1) + (+1) (Conserved)',
      baryonNumber: '0 = 0 (Conserved)',
      leptonNumberElectron: '(+1) + (-1) = 0 (Conserved)',
      leptonNumberMuon: '0 = (+1) + (-1) = 0 (Conserved)',
      leptonNumberTau: '0 = 0 (Conserved)',
      colorCharge: '0 = 0 (Conserved)'
    },
    explanation:
      'A foundational QED and electroweak benchmark studied at LEP and PETRA. Measuring the hadronic-to-dimuon cross-section ratio R = σ(e⁺e⁻ → hadrons) / σ(e⁺e⁻ → μ⁺μ⁻) directly confirmed N_c = 3 quark colors.',
    significance: 'Standard reference channel for measuring α_em and the electroweak mixing angle θ_W.',
    steps: [
      { title: 'Matter-Antimatter Collision', detail: 'An electron (arrow forward in time) and positron (antifermion arrow reversed) converge at QED Vertex 1.' },
      { title: 's-Channel Vector Propagator', detail: 'The pair annihilates into a pure electromagnetic/electroweak quantum (γ* or Z⁰) carrying √s energy.' },
      { title: 'Muon Pair Production', detail: 'At QED Vertex 2, the virtual boson materializes into an outgoing μ⁻ and μ⁺ pair.' }
    ],
    tikzCode: `\\feynmandiagram [horizontal=a to b] {
  i1 [particle=\\(e^-\\)] -- [fermion] a -- [fermion] i2 [particle=\\(e^+\\)],
  a -- [photon, edge label=\\(\\gamma^* / Z^0\\)] b,
  f1 [particle=\\(\\mu^+\\)] -- [fermion] b -- [fermion] f2 [particle=\\(\\mu^-\\)],
};`,
    diagram: {
      width: 460,
      height: 260,
      vertices: [
        { x: 155, y: 130, label: 'QED Vertex 1 (e)' },
        { x: 305, y: 130, label: 'QED Vertex 2 (e)' }
      ],
      lines: [
        { id: 'a1', from: { x: 45, y: 52 }, to: { x: 155, y: 130 }, type: 'fermion', label: 'e⁻ (-1)', particleName: 'Incoming Electron', arrowDirection: 'forward', color: '#047857', stepIndex: 0 },
        { id: 'a2', from: { x: 45, y: 208 }, to: { x: 155, y: 130 }, type: 'antifermion', label: 'e⁺ (+1)', particleName: 'Incoming Positron', arrowDirection: 'backward', color: '#BE123C', stepIndex: 0 },
        { id: 'a3', from: { x: 155, y: 130 }, to: { x: 305, y: 130 }, type: 'boson_photon', label: 'γ* / Z⁰', particleName: 'Virtual Photon / Z⁰', arrowDirection: 'none', color: '#2563EB', stepIndex: 1 },
        { id: 'a4', from: { x: 305, y: 130 }, to: { x: 415, y: 52 }, type: 'fermion', label: 'μ⁻ (-1)', particleName: 'Outgoing Muon', arrowDirection: 'forward', color: '#047857', stepIndex: 2 },
        { id: 'a5', from: { x: 305, y: 130 }, to: { x: 415, y: 208 }, type: 'antifermion', label: 'μ⁺ (+1)', particleName: 'Outgoing Antimuon', arrowDirection: 'backward', color: '#BE123C', stepIndex: 2 }
      ]
    }
  },
  {
    id: 'compton-scattering',
    name: 'Compton Scattering (e⁻ γ → e⁻ γ)',
    equation: 'e⁻ + γ → e⁻* → e⁻ + γ',
    category: 'Electromagnetic',
    description:
      'An incoming photon is absorbed by a free electron to form a virtual intermediate electron, which immediately re-emits a lower-energy photon at a shifted Compton wavelength.',
    initialParticles: ['Electron (e⁻)', 'Incoming Photon (γ)'],
    intermediateBoson: 'Virtual Off-Shell Electron (e⁻*)',
    finalParticles: ['Recoiling Electron (e⁻)', 'Scattered Photon (γ)'],
    conservedQuantities: {
      electricCharge: '-1 + 0 = -1 + 0 (Conserved)',
      baryonNumber: '0 = 0 (Conserved)',
      leptonNumberElectron: '+1 = +1 (Conserved)',
      leptonNumberMuon: '0 = 0 (Conserved)',
      leptonNumberTau: '0 = 0 (Conserved)',
      colorCharge: '0 = 0 (Conserved)'
    },
    explanation:
      'Arthur Compton’s 1923 observation of the wavelength shift Δλ = (h / m_e c)(1 - cos θ) proved conclusively that electromagnetic radiation carries quantized particle-like momentum p = h/λ.',
    significance: 'Decisive experimental confirmation of Einstein’s photon momentum hypothesis and Klein-Nishina QED cross section.',
    steps: [
      { title: 'Photon & Electron Convergence', detail: 'An incident photon (γ) collides with an electron (e⁻) at the first QED absorption vertex.' },
      { title: 'Virtual Fermion Propagator', detail: 'An intermediate off-shell electron (e⁻*) propagates between absorption and re-emission.' },
      { title: 'Recoil & Shifted Photon', detail: 'The electron recoils while emitting a scattered photon whose wavelength increases by Δλ.' }
    ],
    tikzCode: `\\feynmandiagram [horizontal=a to b] {
  i1 [particle=\\(e^-\\)] -- [fermion] a -- [fermion, edge label=\\(e^{-*}\\)] b -- [fermion] f1 [particle=\\(e^-\\)],
  i2 [particle=\\(\\gamma\\)] -- [photon] a,
  b -- [photon] f2 [particle=\\(\\gamma'\\)],
};`,
    diagram: {
      width: 460,
      height: 260,
      vertices: [
        { x: 155, y: 130, label: 'Absorption (e)' },
        { x: 305, y: 130, label: 'Emission (e)' }
      ],
      lines: [
        { id: 'c1', from: { x: 42, y: 195 }, to: { x: 155, y: 130 }, type: 'fermion', label: 'e⁻', particleName: 'Incoming Electron', arrowDirection: 'forward', color: '#047857', stepIndex: 0 },
        { id: 'c2', from: { x: 42, y: 65 }, to: { x: 155, y: 130 }, type: 'boson_photon', label: 'γ (in)', particleName: 'Incoming Photon', arrowDirection: 'none', color: '#2563EB', stepIndex: 0 },
        { id: 'c3', from: { x: 155, y: 130 }, to: { x: 305, y: 130 }, type: 'fermion', label: 'e⁻* (virtual)', particleName: 'Virtual Electron', arrowDirection: 'forward', color: '#047857', stepIndex: 1 },
        { id: 'c4', from: { x: 305, y: 130 }, to: { x: 418, y: 195 }, type: 'fermion', label: 'e⁻ (recoil)', particleName: 'Recoiling Electron', arrowDirection: 'forward', color: '#047857', stepIndex: 2 },
        { id: 'c5', from: { x: 305, y: 130 }, to: { x: 418, y: 65 }, type: 'boson_photon', label: 'γ′ (shifted)', particleName: 'Scattered Photon', arrowDirection: 'none', color: '#2563EB', stepIndex: 2 }
      ]
    }
  },
  {
    id: 'qcd-quark-scattering',
    name: 'QCD Quark-Quark Color Exchange',
    equation: 'u (Red) + d (Blue) → u (Blue) + d (Red)',
    category: 'Strong Interaction',
    description:
      'Two quarks inside colliding hadrons exchange a t-channel colored gluon (red-antiblue), swapping their color charges while conserving total flavor and SU(3)_C color symmetry.',
    initialParticles: ['Up Quark (u, Red)', 'Down Quark (d, Blue)'],
    intermediateBoson: 'Virtual Gluon (g, Red-AntiBlue)',
    finalParticles: ['Up Quark (u, Blue)', 'Down Quark (d, Red)'],
    conservedQuantities: {
      electricCharge: '(+⅔) + (-⅓) = +⅓ (Conserved)',
      baryonNumber: '+⅓ + +⅓ = +⅔ (Conserved)',
      leptonNumberElectron: '0 = 0 (Conserved)',
      leptonNumberMuon: '0 = 0 (Conserved)',
      leptonNumberTau: '0 = 0 (Conserved)',
      colorCharge: 'Red + Blue → Blue + Red (SU(3)_C Exact)'
    },
    explanation:
      'Unlike electrically neutral photons, gluons carry both a color and an anticolor charge. At high momentum transfer Q², asymptotic freedom reduces the strong coupling α_s(Q²), allowing clean perturbative QCD scattering that produces high-energy dijet events at the LHC.',
    significance: 'Dominant hard-scattering mechanism producing collimated hadronic jets at proton-proton colliders.',
    steps: [
      { title: 'Incoming Colored Quarks', detail: 'A Red up quark and Blue down quark approach at high momentum transfer.' },
      { title: 't-Channel Gluon Exchange', detail: 'A bi-colored gluon (R-B̄) transfers strong momentum and color charge between the two QCD vertices (coupling g_s).' },
      { title: 'Color-Swapped Outgoing Quarks', detail: 'The up quark emerges Blue and the down quark emerges Red before hadronizing into jets.' }
    ],
    tikzCode: `\\feynmandiagram [vertical=a to b] {
  i1 [particle=\\(u_R\\)] -- [fermion] a -- [fermion] f1 [particle=\\(u_B\\)],
  a -- [gluon, edge label=\\(g_{R\\bar{B}}\\)] b,
  i2 [particle=\\(d_B\\)] -- [fermion] b -- [fermion] f2 [particle=\\(d_R\\)],
};`,
    diagram: {
      width: 460,
      height: 260,
      vertices: [
        { x: 230, y: 78, label: 'QCD Vertex 1 (g_s)' },
        { x: 230, y: 184, label: 'QCD Vertex 2 (g_s)' }
      ],
      lines: [
        { id: 'q1', from: { x: 48, y: 55 }, to: { x: 230, y: 78 }, type: 'fermion', label: 'u (Red)', particleName: 'Incoming Red Up Quark', arrowDirection: 'forward', color: '#DC2626', stepIndex: 0 },
        { id: 'q2', from: { x: 48, y: 205 }, to: { x: 230, y: 184 }, type: 'fermion', label: 'd (Blue)', particleName: 'Incoming Blue Down Quark', arrowDirection: 'forward', color: '#2563EB', stepIndex: 0 },
        { id: 'q3', from: { x: 230, y: 78 }, to: { x: 230, y: 184 }, type: 'boson_gluon', label: 'g (R-B̄)', particleName: 'Colored Gluon Propagator', arrowDirection: 'none', color: '#D97706', stepIndex: 1 },
        { id: 'q4', from: { x: 230, y: 78 }, to: { x: 412, y: 55 }, type: 'fermion', label: 'u (Blue)', particleName: 'Outgoing Blue Up Quark', arrowDirection: 'forward', color: '#2563EB', stepIndex: 2 },
        { id: 'q5', from: { x: 230, y: 184 }, to: { x: 412, y: 205 }, type: 'fermion', label: 'd (Red)', particleName: 'Outgoing Red Down Quark', arrowDirection: 'forward', color: '#DC2626', stepIndex: 2 }
      ]
    }
  },
  {
    id: 'higgs-diphoton',
    name: 'Higgs Production & Diphoton Decay',
    equation: 'g + g → (t-loop) → H⁰ → (W-loop) → γ + γ',
    category: 'Higgs Physics',
    description:
      'At the LHC, two gluons fuse via a virtual top-quark triangle loop to create a 125 GeV Higgs boson, which then decays via a virtual W-boson triangle loop into two clean high-energy photons.',
    initialParticles: ['Gluon (g₁)', 'Gluon (g₂)'],
    intermediateBoson: 'Top Loop → Higgs H⁰ (125.25 GeV) → W Loop',
    finalParticles: ['Photon (γ₁)', 'Photon (γ₂)'],
    conservedQuantities: {
      electricCharge: '0 + 0 = 0 = 0 + 0 (Conserved)',
      baryonNumber: '0 = 0 (Conserved)',
      leptonNumberElectron: '0 = 0 (Conserved)',
      leptonNumberMuon: '0 = 0 (Conserved)',
      leptonNumberTau: '0 = 0 (Conserved)',
      colorCharge: 'Color octet singlet → 0 (Conserved)'
    },
    explanation:
      'Because gluons and photons are massless, the Higgs boson has zero tree-level coupling to them. Quantum loop diagrams containing heavy virtual top quarks (y_t ≈ 1) and W bosons mediate both production and the iconic H → γγ discovery signature.',
    significance: 'The flagship discovery channel used by ATLAS and CMS at CERN on July 4, 2012.',
    steps: [
      { title: 'Gluon Fusion via Top Triangle', detail: 'Two colliding proton gluons couple to a virtual top-quark loop (strongest Yukawa coupling y_t ≈ 1).' },
      { title: 'Scalar Higgs Boson Propagation', detail: 'The top loop fuses into a spin-0 neutral Higgs boson H⁰ (125.25 GeV/c²).' },
      { title: 'W-Loop & Diphoton Signature', detail: 'The Higgs decays through a virtual W⁺/W⁻ triangle loop into two crisp photons (γ + γ) measured in the ECAL.' }
    ],
    tikzCode: `\\feynmandiagram [horizontal=t3 to w1] {
  g1 [particle=\\(g\\)] -- [gluon] t1 -- [fermion, edge label=\\(t\\)] t3,
  g2 [particle=\\(g\\)] -- [gluon] t2 -- [fermion] t1,
  t3 -- [fermion] t2,
  t3 -- [scalar, edge label=\\(H^0\\)] w1,
  w1 -- [boson, edge label=\\(W\\)] w2 -- [boson] w3 -- [boson] w1,
  w2 -- [photon] p1 [particle=\\(\\gamma\\)],
  w3 -- [photon] p2 [particle=\\(\\gamma\\)],
};`,
    diagram: {
      width: 460,
      height: 260,
      vertices: [
        { x: 112, y: 88, label: 'g-t' },
        { x: 112, y: 172, label: 'g-t' },
        { x: 184, y: 130, label: 'y_t' },
        { x: 276, y: 130, label: 'H-W' },
        { x: 344, y: 88, label: 'W-γ' },
        { x: 344, y: 172, label: 'W-γ' }
      ],
      lines: [
        { id: 'h1', from: { x: 34, y: 66 }, to: { x: 112, y: 88 }, type: 'boson_gluon', label: 'g₁', particleName: 'Gluon 1', arrowDirection: 'none', color: '#D97706', stepIndex: 0 },
        { id: 'h2', from: { x: 34, y: 194 }, to: { x: 112, y: 172 }, type: 'boson_gluon', label: 'g₂', particleName: 'Gluon 2', arrowDirection: 'none', color: '#D97706', stepIndex: 0 },
        { id: 'h3', from: { x: 112, y: 88 }, to: { x: 184, y: 130 }, type: 'fermion', label: 't', particleName: 'Top Quark Loop', arrowDirection: 'forward', color: '#BE123C', stepIndex: 0 },
        { id: 'h4', from: { x: 184, y: 130 }, to: { x: 112, y: 172 }, type: 'fermion', label: 't̄', particleName: 'Top Quark Loop', arrowDirection: 'forward', color: '#BE123C', stepIndex: 0 },
        { id: 'h5', from: { x: 112, y: 172 }, to: { x: 112, y: 88 }, type: 'fermion', label: 't', particleName: 'Top Quark Loop', arrowDirection: 'forward', color: '#BE123C', stepIndex: 0 },
        { id: 'h6', from: { x: 184, y: 130 }, to: { x: 276, y: 130 }, type: 'boson_higgs', label: 'H⁰ (125 GeV)', particleName: 'Higgs Boson', arrowDirection: 'none', color: '#B45309', stepIndex: 1 },
        { id: 'h7w1', from: { x: 276, y: 130 }, to: { x: 344, y: 88 }, type: 'boson_w', label: 'W', particleName: 'Virtual W Loop', arrowDirection: 'none', color: '#7C3AED', stepIndex: 2 },
        { id: 'h7w2', from: { x: 276, y: 130 }, to: { x: 344, y: 172 }, type: 'boson_w', label: 'W', particleName: 'Virtual W Loop', arrowDirection: 'none', color: '#7C3AED', stepIndex: 2 },
        { id: 'h7w3', from: { x: 344, y: 88 }, to: { x: 344, y: 172 }, type: 'boson_w', label: '', particleName: 'Virtual W Loop', arrowDirection: 'none', color: '#7C3AED', stepIndex: 2 },
        { id: 'h7', from: { x: 344, y: 88 }, to: { x: 426, y: 58 }, type: 'boson_photon', label: 'γ₁', particleName: 'High-Energy Photon 1', arrowDirection: 'none', color: '#2563EB', stepIndex: 2 },
        { id: 'h8', from: { x: 344, y: 172 }, to: { x: 426, y: 202 }, type: 'boson_photon', label: 'γ₂', particleName: 'High-Energy Photon 2', arrowDirection: 'none', color: '#2563EB', stepIndex: 2 }
      ]
    }
  },
  {
    id: 'top-decay',
    name: 'Top Quark On-Shell Decay (t → W⁺ + b)',
    equation: 't → W⁺ + b',
    category: 'Weak Decay',
    description:
      'The ultra-heavy top quark (172.7 GeV) decays in ~5 × 10⁻²⁵ seconds directly into a real on-shell W⁺ boson and a bottom quark before QCD hadronization can occur.',
    initialParticles: ['Top Quark (t, +⅔ e, 172.7 GeV)'],
    intermediateBoson: 'Real On-Shell W⁺ Boson (80.4 GeV)',
    finalParticles: ['Real W⁺ Boson (+1 e)', 'Bottom Quark (b, -⅓ e)'],
    conservedQuantities: {
      electricCharge: '+⅔ = +1 + (-⅓) = +⅔ (Conserved)',
      baryonNumber: '+⅓ = 0 + +⅓ = +⅓ (Conserved)',
      leptonNumberElectron: '0 = 0 (Conserved)',
      leptonNumberMuon: '0 = 0 (Conserved)',
      leptonNumberTau: '0 = 0 (Conserved)',
      colorCharge: 'Red → 0 + Red = Red (Conserved)'
    },
    explanation:
      'Because m_t (172.7 GeV) exceeds m_W + m_b (84.6 GeV), the W⁺ is emitted as a real physical particle rather than a suppressed virtual state. With |V_tb| ≈ 0.999, 99.8% of top decays follow this single channel.',
    significance: 'Provides our only direct laboratory window into the spin and properties of a completely bare, unconfined quark.',
    steps: [
      { title: 'Bare Top Quark State', detail: 'A top quark is produced at 172.7 GeV/c²; its lifetime (5×10⁻²⁵ s) is shorter than the QCD hadronization scale.' },
      { title: 'Charged Weak Vertex (V_tb)', detail: 'At the SU(2)_L weak vertex (|V_tb| ≈ 0.999), the top transitions cleanly to a bottom quark.' },
      { title: 'On-Shell W⁺ & Bottom Jet', detail: 'A real W⁺ boson (+1 e) and a bottom quark (-⅓ e) carry away the energy and color charge.' }
    ],
    tikzCode: `\\feynmandiagram [horizontal=i1 to a] {
  i1 [particle=\\(t\\)] -- [fermion] a -- [fermion] f2 [particle=\\(b\\)],
  a -- [boson] f1 [particle=\\(W^+\\)],
};`,
    diagram: {
      width: 460,
      height: 260,
      vertices: [{ x: 190, y: 130, label: 'Weak Vertex (|V_tb| ≈ 0.999)' }],
      lines: [
        { id: 't1', from: { x: 45, y: 130 }, to: { x: 190, y: 130 }, type: 'fermion', label: 't (+⅔)', particleName: 'Top Quark', arrowDirection: 'forward', color: '#BE123C', stepIndex: 0 },
        { id: 't2', from: { x: 190, y: 130 }, to: { x: 398, y: 54 }, type: 'boson_w', label: 'Real W⁺ (+1)', particleName: 'On-Shell W⁺ Boson', arrowDirection: 'none', color: '#D97706', stepIndex: 2 },
        { id: 't3', from: { x: 190, y: 130 }, to: { x: 398, y: 206 }, type: 'fermion', label: 'b (-⅓)', particleName: 'Bottom Quark', arrowDirection: 'forward', color: '#6D28D9', stepIndex: 2 }
      ]
    }
  }
];
