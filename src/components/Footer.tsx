import React from 'react';
import { AppTab } from './Header';

interface FooterProps {
  onNavigateTab: (tab: AppTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateTab }) => {
  return (
    <footer className="mt-10 pb-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1380px] neu-inset-sm rounded-2xl px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 font-mono">
          <span className="font-semibold text-slate-700">Subatomic</span>
          <span aria-hidden="true">·</span>
          <span>PDG Standard Model Reference</span>
          <span aria-hidden="true">·</span>
          <span>© 2026 Ashutosh Singh</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 font-medium">
          <button
            onClick={() => onNavigateTab('matrix')}
            className="hover:text-blue-700 transition-colors cursor-pointer"
          >
            Matrix
          </button>
          <button
            onClick={() => onNavigateTab('collider')}
            className="hover:text-blue-700 transition-colors cursor-pointer"
          >
            Collider Lab
          </button>
          <button
            onClick={() => onNavigateTab('feynman')}
            className="hover:text-blue-700 transition-colors cursor-pointer"
          >
            Feynman
          </button>
          <button
            onClick={() => onNavigateTab('hadron')}
            className="hover:text-blue-700 transition-colors cursor-pointer"
          >
            Hadrons
          </button>
          <button
            onClick={() => onNavigateTab('comparator')}
            className="hover:text-blue-700 transition-colors cursor-pointer"
          >
            Conservation
          </button>
          <button
            onClick={() => onNavigateTab('glossary')}
            className="hover:text-blue-700 transition-colors cursor-pointer"
          >
            Glossary
          </button>
        </div>
      </div>
    </footer>
  );
};
