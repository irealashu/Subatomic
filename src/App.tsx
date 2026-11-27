/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Header, AppTab } from './components/Header';
import { StandardModelGrid } from './components/StandardModelGrid';
import { ColliderCouplingsLab } from './components/ColliderCouplingsLab';
import { ParticleDetailModal } from './components/ParticleDetailModal';
import { FeynmanVisualizer } from './components/FeynmanVisualizer';
import { HadronSynthesizer } from './components/HadronSynthesizer';
import { ConservationLab } from './components/ConservationLab';
import { TimelineSection } from './components/TimelineSection';
import { EducationGlossary } from './components/EducationGlossary';
import { SearchModal } from './components/SearchModal';
import { Footer } from './components/Footer';
import { Particle, PARTICLES } from './data/particlesData';

const VALID_TABS: AppTab[] = [
  'matrix',
  'collider',
  'feynman',
  'hadron',
  'comparator',
  'timeline',
  'glossary',
];

function getInitialTabFromUrl(): AppTab {
  if (typeof window === 'undefined') return 'matrix';
  const params = new URLSearchParams(window.location.search);
  const tab = params.get('tab') as AppTab | null;
  return tab && VALID_TABS.includes(tab) ? tab : 'matrix';
}

function getInitialParticleFromUrl(): Particle | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const pid = params.get('particle');
  if (!pid) return null;
  return PARTICLES.find((p) => p.id === pid) || null;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(getInitialTabFromUrl);
  const [selectedParticle, setSelectedParticle] = useState<Particle | null>(
    getInitialParticleFromUrl
  );
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [selectedHadronId, setSelectedHadronId] = useState<string | null>(null);
  const [selectedReactionId, setSelectedReactionId] = useState<string | null>(null);
  const [selectedGlossaryTermId, setSelectedGlossaryTermId] = useState<string | null>(null);

  // Sync URL query params for shareable deep links
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', activeTab);
    if (selectedParticle) {
      url.searchParams.set('particle', selectedParticle.id);
    } else {
      url.searchParams.delete('particle');
    }
    window.history.replaceState({}, '', url.toString());
  }, [activeTab, selectedParticle]);

  // Single authoritative global shortcut for Command Palette (⌘K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelectParticleById = useCallback((id: string) => {
    const p = PARTICLES.find((item) => item.id === id);
    if (p) setSelectedParticle(p);
  }, []);

  return (
    <div className="min-h-screen bg-[#E8EDF5] text-slate-800 flex flex-col selection:bg-blue-600/15 selection:text-blue-900">
      {/* Clean 3-Zone Neumorphic Top Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSearch={() => setIsSearchOpen(true)}
      />

      {/* Main Content Container */}
      <main className="flex-1 w-full mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'matrix' && (
          <StandardModelGrid onSelectParticle={(p) => setSelectedParticle(p)} />
        )}

        {activeTab === 'collider' && <ColliderCouplingsLab />}

        {activeTab === 'feynman' && (
          <FeynmanVisualizer initialReactionId={selectedReactionId} />
        )}

        {activeTab === 'hadron' && (
          <HadronSynthesizer
            onSelectParticle={handleSelectParticleById}
            initialHadronId={selectedHadronId}
          />
        )}

        {activeTab === 'comparator' && <ConservationLab />}

        {activeTab === 'timeline' && (
          <TimelineSection onSelectParticle={handleSelectParticleById} />
        )}

        {activeTab === 'glossary' && (
          <EducationGlossary
            onSelectParticle={handleSelectParticleById}
            onNavigateTab={setActiveTab}
            initialTermId={selectedGlossaryTermId}
          />
        )}
      </main>

      {/* Quiet Neumorphic Footer */}
      <Footer onNavigateTab={setActiveTab} />

      {/* Particle Deep-Dive Detail Modal */}
      <ParticleDetailModal
        particle={selectedParticle}
        onClose={() => setSelectedParticle(null)}
        onSelectRelated={handleSelectParticleById}
      />

      {/* Global Command Palette (⌘K) */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectParticle={(p) => setSelectedParticle(p)}
        onNavigateTab={(tab) => {
          setActiveTab(tab);
          setIsSearchOpen(false);
        }}
        onSelectHadron={(id) => setSelectedHadronId(id)}
        onSelectReaction={(id) => setSelectedReactionId(id)}
        onSelectGlossaryTerm={(id) => setSelectedGlossaryTermId(id)}
      />
    </div>
  );
}
