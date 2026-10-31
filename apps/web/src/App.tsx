'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Sidebar, TopNav, PerspectiveView } from './layout';
import { TimelineView, EntryDetailModal } from './features/timeline';
import { NewMemoryModal } from './features/editor';
import { AtlasView } from './features/atlas';
import { MediaVaultView, MediaLightboxModal } from './features/media';
import { WellbeingView } from './features/wellbeing';
import { CalendarView } from './features/calendar';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, ensureDbSeeded, requestPersistentStorage, DbMemory, DbMediaItem } from './lib/db';
import { useAppStore, applyThemeAndMode } from './stores/useAppStore';
import { useDynamicFavicon } from './hooks/useDynamicFavicon';

// Synchronously read aetheria-ui-settings from localStorage before first paint
if (typeof window !== 'undefined') {
  try {
    const raw = localStorage.getItem('aetheria-ui-settings');
    if (raw) {
      const parsed = JSON.parse(raw);
      const state = parsed.state || parsed;
      const theme = state.currentTheme || state.theme || 'sage';
      const isDarkMode = state.isDarkMode !== undefined ? Boolean(state.isDarkMode) : true;
      applyThemeAndMode(theme, isDarkMode);
    } else {
      applyThemeAndMode('sage', true);
    }
  } catch (e) {
    applyThemeAndMode('sage', true);
  }
}

export function App() {
  // Zustand Store
  const {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    setTagFilter,
    isNewMemoryModalOpen,
    openEditorModal,
    closeEditorModal,
    activeDetailMemoryId,
    openDetailModal,
    closeDetailModal,
    activeLightboxIndex,
    openLightbox,
    closeLightbox,
    detailOrigin,
    selectedLocationFilter,
    setSelectedLocationFilter,
    currentTheme,
    setTheme,
    isDarkMode,
    toggleDarkMode,
  } = useAppStore();

  // Dynamic Browser Favicon Hook: updates tab icon to match current theme accent
  useDynamicFavicon();

  // Initialize Dexie seed records and request persistent storage on first client mount
  useEffect(() => {
    ensureDbSeeded();
    requestPersistentStorage();
  }, []);

  // Sync theme and dark mode tokens with documentElement
  useEffect(() => {
    applyThemeAndMode(currentTheme, isDarkMode);
  }, [currentTheme, isDarkMode]);

  // Reactive Dexie queries (sorted reverse-chronologically)
  const liveMemories = useLiveQuery(async () => {
    const items = await db.memories.toArray();
    return items.sort((a, b) => {
      const timeA = new Date(a.date || a.createdAt || 0).getTime();
      const timeB = new Date(b.date || b.createdAt || 0).getTime();
      return timeB - timeA;
    });
  }) ?? [];
  const liveMediaItems = useLiveQuery(() => db.mediaVault.toArray()) ?? [];

  // Perspective title
  const perspectiveTitles: Record<string, string> = {
    timeline: 'Timeline',
    atlas: 'Memory Atlas',
    calendar: 'Calendar',
    media: 'Media Vault',
    insights: 'Mood & Wellbeing',
    wellbeing: 'Mood & Wellbeing',
  };

  // Currently viewed memory in Detail Modal
  const selectedDetailEntry = useMemo(() => {
    if (!activeDetailMemoryId) return null;
    return (
      liveMemories.find((m) => m.id === activeDetailMemoryId) || null
    );
  }, [liveMemories, activeDetailMemoryId]);

  // Detail Modal Navigation
  const currentDetailIndex = useMemo(() => {
    if (!selectedDetailEntry) return -1;
    return liveMemories.findIndex((e) => e.id === selectedDetailEntry.id);
  }, [liveMemories, selectedDetailEntry]);

  const handlePrevDetail = () => {
    if (currentDetailIndex === -1 || liveMemories.length === 0) return;
    const prevIdx = (currentDetailIndex - 1 + liveMemories.length) % liveMemories.length;
    const target = liveMemories[prevIdx];
    if (target) openDetailModal(target.id, detailOrigin);
  };

  const handleNextDetail = () => {
    if (currentDetailIndex === -1 || liveMemories.length === 0) return;
    const nextIdx = (currentDetailIndex + 1) % liveMemories.length;
    const target = liveMemories[nextIdx];
    if (target) openDetailModal(target.id, detailOrigin);
  };

  const prevEntryTitle =
    currentDetailIndex > 0
      ? liveMemories[currentDetailIndex - 1]?.title
      : liveMemories[liveMemories.length - 1]?.title;
  const nextEntryTitle =
    currentDetailIndex < liveMemories.length - 1
      ? liveMemories[currentDetailIndex + 1]?.title
      : liveMemories[0]?.title;

  // Currently viewed item in Lightbox Modal
  const selectedLightboxItem = useMemo(() => {
    if (activeLightboxIndex === null || liveMediaItems.length === 0) return null;
    return liveMediaItems[activeLightboxIndex] || null;
  }, [liveMediaItems, activeLightboxIndex]);

  const handlePrevLightbox = () => {
    if (activeLightboxIndex === null || liveMediaItems.length === 0) return;
    const prevIdx = (activeLightboxIndex - 1 + liveMediaItems.length) % liveMediaItems.length;
    openLightbox(prevIdx);
  };

  const handleNextLightbox = () => {
    if (activeLightboxIndex === null || liveMediaItems.length === 0) return;
    const nextIdx = (activeLightboxIndex + 1) % liveMediaItems.length;
    openLightbox(nextIdx);
  };

  const currentLightboxLinkedEntry = useMemo(() => {
    if (!selectedLightboxItem?.linkedMemoryId) return null;
    return (
      liveMemories.find((e) => e.id === selectedLightboxItem.linkedMemoryId) || null
    );
  }, [selectedLightboxItem, liveMemories]);

  const handleNavigateAtlasToLocation = (locationName: string) => {
    const clean = locationName.split(',')[0]?.trim() || locationName;
    setSelectedLocationFilter(clean);
    setActiveTab('atlas');
  };

  const handleOpenLightboxFromEntry = (photoUrl: string) => {
    const itemIndex = liveMediaItems.findIndex((m) => m.image === photoUrl || m.url === photoUrl);
    if (itemIndex !== -1) {
      openLightbox(itemIndex);
    } else {
      openLightbox(0);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[var(--bg-base)] text-[var(--text-main)] font-sans antialiased">
      {/* Universal Responsive Sidebar & Mobile Bottom Nav */}
      <Sidebar
        activeView={activeTab as PerspectiveView}
        onSelectView={(view) => setActiveTab(view as any)}
        onOpenWriteModal={openEditorModal}
        onSelectTag={(tag) => {
          setTagFilter(tag);
          setActiveTab('timeline');
        }}
        entryCount={liveMemories.length}
      />

      {/* Main App Content Viewport */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative">
        {/* Universal Top Navigation Header */}
        <TopNav
          currentTheme={currentTheme}
          onThemeChange={setTheme}
          isDarkMode={isDarkMode}
          onToggleDarkMode={toggleDarkMode}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          perspectiveTitle={perspectiveTitles[activeTab] || 'Timeline'}
        />

        {/* Dynamic Feature Views */}
        <div className="flex-1 overflow-y-auto w-full">
          {activeTab === 'timeline' && (
            <TimelineView
              entries={liveMemories}
              onSelectEntry={(entry) => openDetailModal(entry.id, 'timeline')}
              onNavigateAtlasToLocation={handleNavigateAtlasToLocation}
            />
          )}

          {activeTab === 'atlas' && (
            <AtlasView
              entries={liveMemories}
              onSelectEntry={(entry) => openDetailModal(entry.id, 'atlas')}
              selectedLocationFilter={selectedLocationFilter || undefined}
              onFilterTimeline={(cityName) => {
                setSelectedLocationFilter(cityName);
                setActiveTab('timeline');
              }}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              entries={liveMemories}
              onSelectEntry={(entry) => openDetailModal(entry.id, 'calendar')}
            />
          )}

          {activeTab === 'media' && (
            <MediaVaultView
              mediaItems={liveMediaItems}
              onOpenLightbox={(item) => {
                const idx = liveMediaItems.findIndex((m) => m.id === item.id);
                openLightbox(idx !== -1 ? idx : 0);
              }}
            />
          )}

          {(activeTab === 'wellbeing' || activeTab === 'insights') && <WellbeingView />}
        </div>
      </main>

      {/* Write / New Memory Modal */}
      <NewMemoryModal
        isOpen={isNewMemoryModalOpen}
        onClose={closeEditorModal}
      />

      {/* Expanded Reading Canvas / Entry Detail Modal */}
      <EntryDetailModal
        isOpen={!!selectedDetailEntry}
        entry={selectedDetailEntry as any}
        origin={detailOrigin}
        onClose={closeDetailModal}
        onSelectMemory={(newMemoryId) => {
          openDetailModal(newMemoryId, detailOrigin);
        }}
        onNavigateAtlas={handleNavigateAtlasToLocation}
        onPrevEntry={handlePrevDetail}
        onNextEntry={handleNextDetail}
        prevEntryTitle={prevEntryTitle}
        nextEntryTitle={nextEntryTitle}
        onOpenLightbox={handleOpenLightboxFromEntry}
      />

      {/* Full-Screen Lightbox & EXIF Drawer Modal */}
      <MediaLightboxModal
        isOpen={!!selectedLightboxItem}
        currentItem={selectedLightboxItem as any}
        linkedEntry={currentLightboxLinkedEntry as any}
        onClose={closeLightbox}
        onPrev={handlePrevLightbox}
        onNext={handleNextLightbox}
        onViewLinkedEntry={(entry) => {
          closeLightbox();
          openDetailModal(entry.id, 'media');
        }}
      />
    </div>
  );
}

export default App;
