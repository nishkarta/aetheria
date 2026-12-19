'use client';

import React, { useState, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { MapPin, Filter } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, DbMemory } from '../../lib/db';
import { useAppStore } from '../../stores/useAppStore';
import { JournalEntry } from '@aetheria/core';
import { PageContainer } from '../../components/layout/PageContainer';
import type { AtlasPin, AtlasMapCommand } from './AtlasLeafletMap';

const AtlasLeafletMap = dynamic(
  () => import('./AtlasLeafletMap').then((mod) => mod.AtlasLeafletMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-[var(--bg-base)] text-xs text-[var(--text-muted)]">
        Loading interactive atlas...
      </div>
    ),
  }
);

interface AtlasViewProps {
  entries?: (JournalEntry | DbMemory)[];
  onSelectEntry?: (entry: any) => void;
  selectedLocationFilter?: string;
  onFilterTimeline?: (locationName: string) => void;
}

export const AtlasView: React.FC<AtlasViewProps> = ({
  entries: propEntries,
  onSelectEntry,
  selectedLocationFilter: propLocFilter,
  onFilterTimeline,
}) => {
  const { 
    selectedLocationFilter: storeLocFilter, 
    setSelectedLocationFilter,
    openDetailModal, 
    setActiveTab,
    isDarkMode
  } = useAppStore();

  const activeLocFilter = propLocFilter || storeLocFilter;

  const [activeRegion, setActiveRegion] = useState<string>('all');
  const [activePinId, setActivePinId] = useState<string | null>(null);
  const [carouselIndex, setCarouselIndex] = useState<number>(0);
  const [mapCommand, setMapCommand] = useState<AtlasMapCommand | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);

  const popoverRef = useRef<HTMLDivElement>(null);

  const issueMapCommand = (cmd: Omit<AtlasMapCommand, 'seq'>) => {
    setMapCommand({ ...cmd, seq: Date.now() + Math.random() });
  };

  // Reactive Dexie query
  const liveMemories = useLiveQuery(() => db.memories.toArray()) ?? [];
  const entries = liveMemories.length > 0 ? liveMemories : (propEntries ?? []);

  const getLocationString = (e: any): string => {
    if (typeof e.location === 'string') return e.location;
    return e.location?.name || '';
  };

  const getCoordinates = (e: any): { lat: number; lng: number } | null => {
    const lat = typeof e.lat === 'number' ? e.lat : e.location?.lat;
    const lng = typeof e.lng === 'number' ? e.lng : e.location?.lng;
    if (
      typeof lat === 'number' &&
      typeof lng === 'number' &&
      Number.isFinite(lat) &&
      Number.isFinite(lng)
    ) {
      return { lat, lng };
    }
    return null;
  };

  // Filter entries that have valid numeric lat & lng coordinates
  const mappedEntries = entries.filter((e) => getCoordinates(e) !== null);

  // Group mapped entries into dynamic geographic pins
  const pins: AtlasPin[] = React.useMemo(() => {
    const groups = new Map<string, AtlasPin>();
    for (const entry of mappedEntries) {
      const coords = getCoordinates(entry)!;
      const locName = getLocationString(entry).trim() || `${coords.lat.toFixed(2)}, ${coords.lng.toFixed(2)}`;
      const cityName = locName.split(',')[0]?.trim() || locName;
      const clusterKey = `${coords.lat.toFixed(1)},${coords.lng.toFixed(1)}`;

      const existing = groups.get(clusterKey);
      if (existing) {
        existing.entries.push(entry);
      } else {
        groups.set(clusterKey, {
          id: clusterKey,
          locationName: locName,
          cityName,
          entries: [entry],
          lat: coords.lat,
          lng: coords.lng,
        });
      }
    }
    return Array.from(groups.values());
  }, [mappedEntries]);

  // Apply optional location filter from Timeline / Store
  useEffect(() => {
    if (!activeLocFilter) return;
    const match = pins.find(
      (p) =>
        p.locationName.toLowerCase().includes(activeLocFilter.toLowerCase()) ||
        p.cityName.toLowerCase().includes(activeLocFilter.toLowerCase())
    );
    if (match) {
      setActiveRegion(match.id);
      setActivePinId(match.id);
      setCarouselIndex(0);
      issueMapCommand({ type: 'flyTo', lat: match.lat, lng: match.lng, zoom: 10 });
    }
  }, [activeLocFilter, pins]);

  const visiblePins =
    activeRegion === 'all' ? pins : pins.filter((p) => p.id === activeRegion);

  const currentPinData = activePinId ? pins.find((p) => p.id === activePinId) || null : null;
  const currentEntries = currentPinData ? currentPinData.entries : [];
  const currentEntryIndex = currentEntries.length > 0 ? carouselIndex % currentEntries.length : 0;
  const currentEntry = currentEntries[currentEntryIndex] || null;

  const handlePrev = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCarouselIndex((prev) => (prev > 0 ? prev - 1 : currentEntries.length - 1));
  };

  const handleNext = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCarouselIndex((prev) => (prev < currentEntries.length - 1 ? prev + 1 : 0));
  };

  const handleSelectMemory = (entry: any) => {
    openDetailModal(entry.id, 'atlas');
    onSelectEntry?.(entry);
  };

  const handleFilterTimelineClick = (cityName: string) => {
    setSelectedLocationFilter(cityName);
    setActiveTab('timeline');
    onFilterTimeline?.(cityName);
  };

  const totalLocations = mappedEntries.length;

  const regionFilters = (
    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-0.5">
      {[
        { id: 'all', label: `All (${totalLocations})` },
        ...pins.map((pin) => ({
          id: pin.id,
          label: `${pin.cityName} (${pin.entries.length})`,
        })),
      ].map((chip) => (
        <button
          key={chip.id}
          onClick={() => {
            setActiveRegion(chip.id);
            if (chip.id === 'all') {
              setActivePinId(null);
              issueMapCommand({ type: 'fitBounds' });
            } else {
              const targetPin = pins.find((p) => p.id === chip.id);
              setActivePinId(chip.id);
              setCarouselIndex(0);
              if (targetPin) {
                issueMapCommand({
                  type: 'flyTo',
                  lat: targetPin.lat,
                  lng: targetPin.lng,
                  zoom: 10,
                });
              }
            }
          }}
          className={`text-[11px] px-2.5 sm:px-3 py-1 rounded-xl font-medium shrink-0 whitespace-nowrap transition-all cursor-pointer ${
            activeRegion === chip.id
              ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--border-subtle)]'
              : 'bg-[var(--bg-base)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-subtle)]'
          }`}
        >
          {chip.label}
        </button>
      ))}
    </div>
  );

  const locationMeta = (
    <span className="text-[11px] font-mono text-[var(--text-muted)] px-2.5 py-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-2xs">
      {totalLocations} locations mapped
    </span>
  );

  const previewCardNode =
    activePinId && currentPinData && currentEntry ? (
      <div
        ref={popoverRef}
        id="atlas-preview-card"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          const touch = e.touches[0];
          if (touch) {
            setTouchStartX(touch.clientX);
            setTouchStartY(touch.clientY);
          }
        }}
        onTouchEnd={(e) => {
          const touch = e.changedTouches[0];
          if (!touch || touchStartX === null || touchStartY === null) return;
          const diffX = touch.clientX - touchStartX;
          const diffY = touch.clientY - touchStartY;
          if (Math.abs(diffX) > 35 && Math.abs(diffX) > Math.abs(diffY)) {
            if (currentEntries.length > 1) {
              if (diffX < 0) {
                handleNext();
              } else {
                handlePrev();
              }
            }
          }
          setTouchStartX(null);
          setTouchStartY(null);
        }}
        className="relative w-64 sm:w-72 bg-[var(--bg-card)]/95 backdrop-blur-md border border-[var(--border-subtle)] rounded-2xl shadow-2xl p-3 select-none fade-in pointer-events-auto"
      >
        {/* Close Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setActivePinId(null);
          }}
          className="absolute top-2.5 right-2.5 z-20 w-5 h-5 rounded-full bg-black/40 hover:bg-black/70 text-white text-[10px] flex items-center justify-center transition-all cursor-pointer"
          title="Close preview"
        >
          ✕
        </button>

        {/* 1. Popover Header: Location Title on left, Stepper & Dots on right */}
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)] gap-2 pr-6">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-main)] min-w-0">
            <MapPin className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
            <span className="truncate font-semibold">{currentPinData.locationName}</span>
          </div>

          {/* Stepper Controls & Dots (rendered if entries >= 2) */}
          {currentEntries.length >= 2 && (
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex items-center gap-0.5 bg-[var(--bg-base)] border border-[var(--border-subtle)] px-1.5 py-0.5 rounded-lg text-xs">
                <button
                  onClick={handlePrev}
                  className="w-3.5 h-3.5 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] font-bold cursor-pointer transition-colors"
                  title="Previous memory"
                >
                  ‹
                </button>
                <span className="font-mono text-[9px] text-[var(--text-main)] font-semibold px-0.5">
                  {currentEntryIndex + 1} of {currentEntries.length}
                </span>
                <button
                  onClick={handleNext}
                  className="w-3.5 h-3.5 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] font-bold cursor-pointer transition-colors"
                  title="Next memory"
                >
                  ›
                </button>
              </div>

              {/* Tiny Dots Indicator */}
              <div className="flex items-center gap-1 px-0.5">
                {currentEntries.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCarouselIndex(idx);
                    }}
                    className={`rounded-full transition-all cursor-pointer ${
                      idx === currentEntryIndex
                        ? 'w-2 h-2 bg-[var(--accent)]'
                        : 'w-1.5 h-1.5 bg-[var(--text-muted)]/40 hover:bg-[var(--text-muted)]'
                    }`}
                    title={`Memory ${idx + 1}`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 2. Media & Summary Body */}
        {(() => {
          const photoSrc =
            currentEntry.photos?.[0] ||
            currentEntry.image ||
            (currentEntry as any)?.photos?.[0];
          const rawWeatherText =
            typeof currentEntry.weather === 'object'
              ? `${currentEntry.weather.temperatureC}°C ${currentEntry.weather.condition || 'Mild'}`
              : String(currentEntry.weather || '').replace(/^(\d+°[CF]\s+)\1+/i, '$1').trim();
          const weatherIcon =
            typeof currentEntry.weather === 'object'
              ? currentEntry.weather.icon || '🌤️'
              : currentEntry.weatherIcon || '🌤️';
          const weatherStr = rawWeatherText ? `${weatherIcon} ${rawWeatherText}` : '';
          const dateStr =
            currentEntry.date || currentEntry.entryDate || currentEntry.createdAt;

          return (
            <div
              onClick={() => handleSelectMemory(currentEntry)}
              className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-black/40 border border-[var(--border-subtle)] my-2.5 shadow-md group cursor-pointer"
            >
              {photoSrc && (
                <img
                  src={photoSrc}
                  alt={currentEntry.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent flex flex-col justify-end p-2.5 sm:p-3">
                <div className="flex items-center justify-between gap-1 mb-1">
                  {weatherStr ? (
                    <span className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-[10px] font-medium text-white border border-white/15 flex items-center gap-1 shadow-xs">
                      {weatherStr}
                    </span>
                  ) : (
                    <span />
                  )}
                  <span className="text-[10px] text-zinc-300 font-mono drop-shadow-sm">
                    {dateStr
                      ? new Date(dateStr).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : ''}
                  </span>
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-white drop-shadow-sm truncate">
                  {currentEntry.title}
                </h4>
              </div>
            </div>
          );
        })()}

        {/* 3. Card Footer Actions */}
        <div className="flex items-center justify-between pt-1 border-t border-[var(--border-subtle)] gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleFilterTimelineClick(currentPinData.cityName);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-[var(--bg-base)] hover:bg-[var(--accent-soft)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            title={`Isolate ${currentPinData.cityName} entries in Timeline`}
          >
            <Filter className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span className="text-[11px]">Filter Timeline</span>
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleSelectMemory(currentEntry);
            }}
            className="px-3.5 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold rounded-xl shadow-xs transition-transform active:scale-95 flex items-center gap-1.5 cursor-pointer"
          >
            <span>View Memory</span>
            <span>→</span>
          </button>
        </div>
      </div>
    ) : null;

  return (
    <PageContainer actions={regionFilters} meta={locationMeta} className="pb-20 md:pb-8 fade-in">
      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-3xl p-4 sm:p-6 shadow-xs overflow-hidden">
        {/* Real Interactive Leaflet Geographic Map Canvas */}
        <div
          id="atlas-canvas-container"
          className="relative w-full h-[440px] sm:h-[500px] bg-[var(--bg-base)] rounded-2xl border border-[var(--border-subtle)] overflow-hidden select-none"
        >
          {/* Empty state overlay on map canvas */}
          {totalLocations === 0 && (
            <div className="absolute inset-0 flex items-center justify-center p-4 pointer-events-none z-[450]">
              <div className="bg-[var(--bg-card)]/90 backdrop-blur-md border border-[var(--border-subtle)] rounded-2xl p-5 text-center shadow-md max-w-xs pointer-events-auto space-y-2">
                <div className="text-3xl">🗺️</div>
                <h4 className="text-xs sm:text-sm font-semibold text-[var(--text-main)]">
                  No locations mapped yet
                </h4>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  Reflections recorded with a location will be pinned here across your atlas.
                </p>
              </div>
            </div>
          )}

          <AtlasLeafletMap
            pins={visiblePins}
            activePinId={activePinId}
            onSelectPin={(pinId) => {
              setActivePinId(pinId);
              setCarouselIndex(0);
            }}
            isDarkMode={isDarkMode}
            mapCommand={mapCommand}
            popupContent={previewCardNode}
          />

          {/* Floating Vertical Control Stack (Top Right) */}
          <div className="absolute top-3 right-3 z-[450] flex flex-col items-center bg-[var(--bg-card)]/90 backdrop-blur-md border border-[var(--border-subtle)] rounded-xl shadow-sm overflow-hidden">
            <button
              onClick={(e) => {
                e.stopPropagation();
                issueMapCommand({ type: 'zoomIn' });
              }}
              title="Zoom in"
              className="p-2 sm:p-2.5 text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-base)] transition-colors active:scale-90 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path>
              </svg>
            </button>
            <span className="w-4 h-px bg-[var(--border-subtle)]"></span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                issueMapCommand({ type: 'zoomOut' });
              }}
              title="Zoom out"
              className="p-2 sm:p-2.5 text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-base)] transition-colors active:scale-90 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4"></path>
              </svg>
            </button>
            <span className="w-4 h-px bg-[var(--border-subtle)]"></span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveRegion('all');
                setActivePinId(null);
                issueMapCommand({ type: 'fitBounds' });
              }}
              title="Fit All Mapped Memories"
              className="p-2 sm:p-2.5 text-[var(--accent)] hover:bg-[var(--bg-base)] transition-colors active:scale-90 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="7" strokeWidth="2"></circle>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 2v3m0 14v3M2 12h3m14 0h3"
                ></path>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </PageContainer>
  );
};
