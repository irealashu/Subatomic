import React, { useState, useEffect } from 'react';
import { REACTION_PROCESSES, ReactionProcess } from '../data/reactionsData';
import { CheckCircle2, Code2, Copy, Check, ChevronLeft, ChevronRight } from 'lucide-react';

interface FeynmanVisualizerProps {
  initialReactionId?: string | null;
}

export const FeynmanVisualizer: React.FC<FeynmanVisualizerProps> = ({ initialReactionId }) => {
  const [selectedProcessId, setSelectedProcessId] = useState<string>(
    initialReactionId || REACTION_PROCESSES[0].id
  );
  const [isAnimated, setIsAnimated] = useState<boolean>(true);
  // -1 = show all stages at full emphasis; 0, 1, 2 = focus step
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [showTikz, setShowTikz] = useState<boolean>(false);
  const [copiedTikz, setCopiedTikz] = useState<boolean>(false);

  useEffect(() => {
    if (initialReactionId && REACTION_PROCESSES.some((p) => p.id === initialReactionId)) {
      setSelectedProcessId(initialReactionId);
      setCurrentStep(-1);
    }
  }, [initialReactionId]);

  const activeProcess =
    REACTION_PROCESSES.find((p) => p.id === selectedProcessId) || REACTION_PROCESSES[0];

  const handleCopyTikz = () => {
    navigator.clipboard?.writeText(activeProcess.tikzCode).then(() => {
      setCopiedTikz(true);
      setTimeout(() => setCopiedTikz(false), 1800);
    });
  };

  // Generate true curly cycloid SVG path for QCD gluons
  const buildGluonPath = (x1: number, y1: number, x2: number, y2: number) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const px = -uy;
    const py = ux;

    const loops = Math.max(4, Math.floor(len / 14));
    const amp = 5.5;
    const steps = loops * 16;
    const pts: string[] = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = t * loops * 2 * Math.PI;
      // Cycloid loop parameterization
      const along = t * len - Math.sin(angle) * (amp * 0.65);
      const perp = (1 - Math.cos(angle)) * amp - amp;
      const x = x1 + ux * along + px * perp;
      const y = y1 + uy * along + py * perp;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  // Generate smooth sine-wave wiggle for photons and W/Z bosons
  const buildBosonWavePath = (x1: number, y1: number, x2: number, y2: number) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    const waves = Math.max(4, Math.floor(dist / 18));

    let pathD = `M ${x1} ${y1}`;
    for (let i = 1; i <= waves; i++) {
      const segFraction = i / waves;
      const prevFraction = (i - 1) / waves;
      const segX = x1 + dx * segFraction;
      const segY = y1 + dy * segFraction;
      const prevX = x1 + dx * prevFraction;
      const prevY = y1 + dy * prevFraction;

      const perpX = (-dy / dist) * 6.5 * (i % 2 === 0 ? 1 : -1);
      const perpY = (dx / dist) * 6.5 * (i % 2 === 0 ? 1 : -1);
      const cpX = (prevX + segX) / 2 + perpX;
      const cpY = (prevY + segY) / 2 + perpY;
      pathD += ` Q ${cpX.toFixed(1)} ${cpY.toFixed(1)} ${segX.toFixed(1)} ${segY.toFixed(1)}`;
    }
    return pathD;
  };

  // Compute midpoint directional chevron polygon for fermion (forward) vs antifermion (backward)
  const buildFermionArrowPoints = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    direction: 'forward' | 'backward'
  ) => {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const sign = direction === 'backward' ? -1 : 1;
    const ux = (dx / len) * sign;
    const uy = (dy / len) * sign;
    const px = -uy;
    const py = ux;

    const tipX = mx + ux * 6;
    const tipY = my + uy * 6;
    const leftX = mx - ux * 5 + px * 4.5;
    const leftY = my - uy * 5 + py * 4.5;
    const rightX = mx - ux * 5 - px * 4.5;
    const rightY = my - uy * 5 - py * 4.5;

    return `${tipX.toFixed(1)},${tipY.toFixed(1)} ${leftX.toFixed(1)},${leftY.toFixed(1)} ${rightX.toFixed(1)},${rightY.toFixed(1)}`;
  };

  const renderFeynmanSVG = (process: ReactionProcess) => {
    const { width, height, vertices, lines } = process.diagram;

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto max-h-[380px] select-none">
        {/* Soft Blueprint Light Canvas */}
        <rect width={width} height={height} fill="#EEF2F8" rx="16" />

        {/* Subtle Coordinate Crosshairs */}
        <g stroke="#CBD5E1" strokeWidth="0.8" strokeDasharray="4,4">
          <line x1="16" y1={height / 2} x2={width - 16} y2={height / 2} />
          <line x1={width / 2} y1="16" x2={width / 2} y2={height - 16} />
        </g>

        {/* Accurate Spacetime Axis Labels: Time flows Left → Right */}
        <text x="18" y={height - 14} fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="600">
          Time (t) →
        </text>
        <text x="18" y="22" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="600">
          Space (x) ↑
        </text>

        {/* Propagators & Fermion Lines */}
        {lines.map((line) => {
          const isBosonW = line.type === 'boson_w';
          const isBosonPhoton = line.type === 'boson_photon';
          const isBosonGluon = line.type === 'boson_gluon';
          const isBosonHiggs = line.type === 'boson_higgs';
          const isAntifermion = line.type === 'antifermion' || line.arrowDirection === 'backward';

          const strokeColor = line.color || '#2563EB';
          const midX = (line.from.x + line.to.x) / 2;
          const midY = (line.from.y + line.to.y) / 2;

          const isEmphasized = currentStep === -1 || line.stepIndex <= currentStep;
          const isCurrentFocus = currentStep !== -1 && line.stepIndex === currentStep;
          const opacity = isEmphasized ? 1 : 0.22;

          if (isBosonW || isBosonPhoton) {
            const pathD = buildBosonWavePath(line.from.x, line.from.y, line.to.x, line.to.y);
            return (
              <g key={line.id} opacity={opacity} className="transition-opacity duration-200">
                <path
                  d={pathD}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isCurrentFocus ? 3.2 : 2.4}
                  strokeDasharray={isAnimated ? '8,4' : undefined}
                  className={isAnimated ? 'animate-dash-flow' : undefined}
                />
                {line.label && (
                  <text
                    x={midX}
                    y={midY - 12}
                    fill={strokeColor}
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    {line.label}
                  </text>
                )}
              </g>
            );
          }

          if (isBosonHiggs) {
            return (
              <g key={line.id} opacity={opacity} className="transition-opacity duration-200">
                <line
                  x1={line.from.x}
                  y1={line.from.y}
                  x2={line.to.x}
                  y2={line.to.y}
                  stroke={strokeColor}
                  strokeWidth={isCurrentFocus ? 3.4 : 2.6}
                  strokeDasharray="6,4"
                  className={isAnimated ? 'animate-dash-flow' : undefined}
                />
                <text
                  x={midX}
                  y={midY - 12}
                  fill={strokeColor}
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  {line.label}
                </text>
              </g>
            );
          }

          if (isBosonGluon) {
            const gluonD = buildGluonPath(line.from.x, line.from.y, line.to.x, line.to.y);
            return (
              <g key={line.id} opacity={opacity} className="transition-opacity duration-200">
                <path
                  d={gluonD}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isCurrentFocus ? 2.8 : 2.1}
                />
                {line.label && (
                  <text
                    x={midX + 14}
                    y={midY - 10}
                    fill={strokeColor}
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    {line.label}
                  </text>
                )}
              </g>
            );
          }

          // Straight Fermion / Antifermion Line with True Directional Midpoint Arrowhead
          const arrowPts = buildFermionArrowPoints(
            line.from.x,
            line.from.y,
            line.to.x,
            line.to.y,
            isAntifermion ? 'backward' : 'forward'
          );

          return (
            <g key={line.id} opacity={opacity} className="transition-opacity duration-200">
              <line
                x1={line.from.x}
                y1={line.from.y}
                x2={line.to.x}
                y2={line.to.y}
                stroke={strokeColor}
                strokeWidth={isCurrentFocus ? 3 : 2.2}
              />
              <polygon points={arrowPts} fill={strokeColor} />
              <text
                x={midX}
                y={midY - 10}
                fill={strokeColor}
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
                textAnchor="middle"
              >
                {line.label}
              </text>
            </g>
          );
        })}

        {/* Vertices */}
        {vertices.map((v, i) => (
          <g key={i}>
            <circle cx={v.x} cy={v.y} r="5.5" fill="#F8FAFC" stroke="#2563EB" strokeWidth="2.5" />
            {v.label && (
              <text
                x={v.x}
                y={v.y + 20}
                fill="#475569"
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="600"
                textAnchor="middle"
              >
                {v.label}
              </text>
            )}
          </g>
        ))}
      </svg>
    );
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
          <span className="font-semibold text-blue-700">Quantum Field Theory</span>
          <span aria-hidden="true">·</span>
          <span>Perturbative Vertices &amp; Propagators</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
          Feynman Diagrams &amp; Particle Decays
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Inspect tree-level and loop-level interactions, step through vertex dynamics chronologically, and export publication-ready TikZ-Feynman LaTeX code.
        </p>
      </div>

      {/* Process Selection Deck */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5">
        {REACTION_PROCESSES.map((proc) => {
          const isSelected = selectedProcessId === proc.id;
          return (
            <button
              key={proc.id}
              onClick={() => {
                setSelectedProcessId(proc.id);
                setCurrentStep(-1);
                setCopiedTikz(false);
              }}
              className={`flex flex-col p-3.5 rounded-2xl text-left transition-all cursor-pointer ${
                isSelected ? 'neu-btn-active' : 'neu-btn'
              }`}
            >
              <span className="text-[10px] font-mono font-semibold text-blue-700 truncate">
                {proc.category}
              </span>
              <span className="text-xs font-bold text-slate-800 mt-0.5 truncate">
                {proc.name.split('(')[0].trim()}
              </span>
              <span className="text-[10px] font-mono text-slate-500 mt-1 truncate">
                {proc.equation}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Diagram Canvas + Stepper + TikZ Export (7 Cols) */}
        <div className="lg:col-span-7 neu-raised rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-300/60 pb-3.5">
            <div>
              <h2 className="text-base font-bold text-slate-800">{activeProcess.name}</h2>
              <p className="text-xs font-mono text-blue-700 mt-0.5">{activeProcess.equation}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsAnimated(!isAnimated)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  isAnimated ? 'neu-btn-active text-blue-700' : 'neu-btn text-slate-600'
                }`}
              >
                Flow: {isAnimated ? 'On' : 'Off'}
              </button>
              <button
                onClick={() => setShowTikz(!showTikz)}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  showTikz ? 'neu-btn-active text-blue-700' : 'neu-btn text-slate-700'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>LaTeX TikZ</span>
              </button>
            </div>
          </div>

          {/* Inset SVG Stage */}
          <div className="neu-inset rounded-2xl p-3">{renderFeynmanSVG(activeProcess)}</div>

          {/* Interactive Step-by-Step Walkthrough */}
          <div className="neu-inset-sm rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Vertex Walkthrough ({currentStep === -1 ? 'Full Diagram' : `Stage ${currentStep + 1} of ${activeProcess.steps.length}`})
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCurrentStep(-1)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                    currentStep === -1 ? 'neu-raised-sm text-blue-700' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() =>
                    setCurrentStep((prev) =>
                      prev <= 0 ? activeProcess.steps.length - 1 : prev - 1
                    )
                  }
                  className="neu-btn flex h-7 w-7 items-center justify-center rounded-lg text-slate-700 cursor-pointer"
                  aria-label="Previous stage"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() =>
                    setCurrentStep((prev) =>
                      prev >= activeProcess.steps.length - 1 ? 0 : prev + 1
                    )
                  }
                  className="neu-btn flex h-7 w-7 items-center justify-center rounded-lg text-slate-700 cursor-pointer"
                  aria-label="Next stage"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {activeProcess.steps.map((step, idx) => {
                const isSelected = currentStep === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => setCurrentStep(isSelected ? -1 : idx)}
                    className={`rounded-xl p-3 text-left transition-all cursor-pointer ${
                      isSelected ? 'neu-btn-active' : 'neu-raised-sm hover:-translate-y-0.5'
                    }`}
                  >
                    <span className="font-mono text-[10px] font-bold text-blue-700 block">
                      0{idx + 1}. {step.title}
                    </span>
                    <p className="text-[11px] text-slate-600 leading-relaxed mt-1">{step.detail}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional LaTeX TikZ-Feynman Export Panel */}
          {showTikz && (
            <div className="neu-inset rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-semibold text-slate-700">
                  LaTeX TikZ-Feynman Code (\usepackage&#123;tikz-feynman&#125;)
                </span>
                <button
                  onClick={handleCopyTikz}
                  className="neu-btn flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold text-slate-700 cursor-pointer"
                >
                  {copiedTikz ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="text-[11px] font-mono text-slate-700 overflow-x-auto leading-relaxed">
                {activeProcess.tikzCode}
              </pre>
            </div>
          )}

          {/* Reaction Dynamics Prose */}
          <div className="neu-inset-sm rounded-2xl p-4 space-y-1.5">
            <span className="text-xs font-semibold text-slate-600 block">Physical Dynamics</span>
            <p className="text-xs text-slate-700 leading-relaxed">{activeProcess.explanation}</p>
          </div>
        </div>

        {/* Right: Conservation Audit (5 Cols) */}
        <div className="lg:col-span-5 neu-raised rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="border-b border-slate-300/60 pb-3.5">
            <h3 className="text-base font-bold text-slate-800">Conservation Laws Audit</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Exact invariants verified by Noether’s theorem and gauge symmetries
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div className="neu-inset-sm rounded-2xl p-3.5 space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-slate-600">Electric Charge (Q)</span>
                <span className="font-mono text-emerald-700 flex items-center gap-1 font-bold">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Exact
                </span>
              </div>
              <p className="font-mono text-[11px] text-slate-700">
                {activeProcess.conservedQuantities.electricCharge}
              </p>
            </div>

            <div className="neu-inset-sm rounded-2xl p-3.5 space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-slate-600">Baryon Number (B)</span>
                <span className="font-mono text-emerald-700 flex items-center gap-1 font-bold">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Exact
                </span>
              </div>
              <p className="font-mono text-[11px] text-slate-700">
                {activeProcess.conservedQuantities.baryonNumber}
              </p>
            </div>

            <div className="neu-inset-sm rounded-2xl p-3.5 space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-slate-600">
                  Lepton Flavors (L<sub>e</sub>, L<sub>μ</sub>, L<sub>τ</sub>)
                </span>
                <span className="font-mono text-emerald-700 flex items-center gap-1 font-bold">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Conserved
                </span>
              </div>
              <p className="font-mono text-[11px] text-slate-700">
                L_e: {activeProcess.conservedQuantities.leptonNumberElectron}
              </p>
              <p className="font-mono text-[11px] text-slate-600">
                L_μ: {activeProcess.conservedQuantities.leptonNumberMuon}
              </p>
            </div>

            <div className="neu-inset-sm rounded-2xl p-3.5 space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-slate-600">Color Charge (QCD)</span>
                <span className="font-mono text-emerald-700 flex items-center gap-1 font-bold">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Exact
                </span>
              </div>
              <p className="font-mono text-[11px] text-slate-700">
                {activeProcess.conservedQuantities.colorCharge}
              </p>
            </div>
          </div>

          <div className="neu-raised-sm rounded-2xl p-4 space-y-1.5 text-xs">
            <span className="font-semibold text-blue-700 block">Empirical Significance</span>
            <p className="text-slate-600 leading-relaxed">{activeProcess.significance}</p>
          </div>
        </div>
      </div>
    </section>
  );
};
