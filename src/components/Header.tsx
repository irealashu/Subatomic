import React from 'react';
import { Atom, Search } from 'lucide-react';

export type AppTab =
  | 'matrix'
  | 'collider'
  | 'feynman'
  | 'hadron'
  | 'comparator'
  | 'timeline'
  | 'glossary';

interface HeaderProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  onOpenSearch: () => void;
}

const NAV_LINKS: { id: AppTab; label: string }[] = [
  { id: 'matrix', label: 'Standard Model' },
  { id: 'collider', label: 'Collider Lab' },
  { id: 'feynman', label: 'Feynman' },
  { id: 'hadron', label: 'Hadrons' },
  { id: 'comparator', label: 'Conservation' },
  { id: 'timeline', label: 'Milestones' },
  { id: 'glossary', label: 'Education Glossary' },
];

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, onOpenSearch }) => {
  return (
    <header className="sticky top-0 z-30 w-full bg-[#E8EDF5]/92 backdrop-blur-md">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 pt-3 pb-2">
        {/* Three-zone Neumorphic Top Bar Contract */}
        <div className="neu-raised rounded-2xl px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            onClick={() => setActiveTab('matrix')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer group"
            aria-label="Subatomic Home"
          >
            <span className="neu-inset-sm flex h-9 w-9 items-center justify-center rounded-xl text-blue-600 transition-transform duration-200 group-hover:scale-105">
              <Atom className="h-5 w-5 animate-spin-slow" />
            </span>
            <span className="text-base font-extrabold tracking-tight text-slate-800 whitespace-nowrap">
              Subatomic
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1.5 overflow-x-auto"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ${
                    isActive
                      ? 'neu-btn-active text-blue-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action (Command Palette Search) */}
          <button
            onClick={onOpenSearch}
            className="neu-btn flex items-center gap-2.5 rounded-xl px-4 py-2 text-xs font-semibold text-slate-700 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Search particles, hadrons, diagrams, and milestones"
          >
            <Search className="h-3.5 w-3.5 text-blue-600" />
            <span>Search</span>
            <kbd className="hidden sm:inline-block font-mono text-[10px] font-semibold text-slate-500 pl-1">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Compact Mobile / Tablet Navigation Bar */}
        <nav
          aria-label="Mobile navigation"
          className="flex lg:hidden items-center gap-1.5 overflow-x-auto pt-2.5 pb-0.5 no-scrollbar"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  isActive
                    ? 'neu-btn-active text-blue-700'
                    : 'neu-raised-sm text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
