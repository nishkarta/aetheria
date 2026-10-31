'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MapPin, Filter } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, DbMemory } from '../../lib/db';
import { useAppStore } from '../../stores/useAppStore';
import { JournalEntry } from '@aetheria/core';
import { PageContainer } from '../../components/layout/PageContainer';

interface AtlasViewProps {
  entries?: (JournalEntry | DbMemory)[];
  onSelectEntry?: (entry: any) => void;
  selectedLocationFilter?: string;
  onFilterTimeline?: (locationName: string) => void;
}

// Fallback high-fidelity entries to guarantee rich popover previews
const fallbackEntries: {
  sf: DbMemory[];
  paris: DbMemory[];
  kyoto: DbMemory[];
} = {
  sf: [
    {
      id: 'entry-1',
      userId: 'user-default',
      title: 'Sunset Walk along the Shoreline',
      date: '2026-10-20T18:45:00Z',
      entryDate: '2026-10-20T18:45:00Z',
      weather: 'Mild & Sunny',
      weatherIcon: '🌤️',
      weatherDetailed: '21°C Mild & Sunny',
      image: 'https://images.unsplash.com/photo-1506146332389-18140dc7b2fb?auto=format&fit=crop&w=600&q=80',
      photos: ['https://images.unsplash.com/photo-1506146332389-18140dc7b2fb?auto=format&fit=crop&w=600&q=80'],
      location: 'San Francisco, CA',
      lat: 37.7749,
      lng: -122.4194,
      mood: '✨ Inspired',
      moodScore: 5,
      moodLabel: '✨ Inspired',
      tags: ['#shoreline', '#sunset', '#clarity'],
      isEncrypted: false,
      isFavorite: true,
      content: 'Wandering along the Embarcadero as the sun dipped behind the city skyline...',
      createdAt: '2026-10-20T18:45:00Z',
      updatedAt: '2026-10-20T18:45:00Z',
    },
    {
      id: 'entry-7',
      userId: 'user-default',
      title: 'Morning Fog at Embarcadero',
      date: '2026-10-18T08:15:00Z',
      entryDate: '2026-10-18T08:15:00Z',
      weather: 'Cool Fog',
      weatherIcon: '🌫️',
      weatherDetailed: '15°C Cool Fog',
      image: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=600&q=80',
      photos: ['https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=600&q=80'],
      location: 'San Francisco, CA',
      lat: 37.7749,
      lng: -122.4194,
      mood: '🌱 Grounding',
      moodScore: 4,
      moodLabel: '🌱 Grounding',
      tags: ['#fog', '#morning', '#coffee'],
      isEncrypted: false,
      isFavorite: true,
      content: 'Early mist resting on the water, smelling of salt and coffee...',
      createdAt: '2026-10-18T08:15:00Z',
      updatedAt: '2026-10-18T08:15:00Z',
    },
  ],
  paris: [
    {
      id: 'entry-3',
      userId: 'user-default',
      title: 'Golden Hour Notebook Sketches',
      date: '2026-09-28T17:30:00Z',
      entryDate: '2026-09-28T17:30:00Z',
      weather: 'Mild & Breezy',
      weatherIcon: '⛅',
      weatherDetailed: '19°C Mild & Breezy',
      image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80',
      photos: ['https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80'],
      location: 'Paris, France',
      lat: 48.8566,
      lng: 2.3522,
      mood: '🌿 Peaceful',
      moodScore: 5,
      moodLabel: '🌿 Peaceful',
      tags: ['#paris', '#sketching', '#seine'],
      isEncrypted: false,
      isFavorite: false,
      content: 'Sitting beside the Seine while watercolor tints the evening sky gold...',
      createdAt: '2026-09-28T17:30:00Z',
      updatedAt: '2026-09-28T17:30:00Z',
    },
  ],
  kyoto: [
    {
      id: 'entry-2',
      userId: 'user-default',
      title: 'Bamboo Groves & Morning Clarity',
      date: '2026-09-14T07:20:00Z',
      entryDate: '2026-09-14T07:20:00Z',
      weather: 'Fresh Morning',
      weatherIcon: '🍃',
      weatherDetailed: '16°C Fresh Morning',
      image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80',
      photos: ['https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80'],
      location: 'Kyoto, Japan',
      lat: 35.0116,
      lng: 135.7681,
      mood: '✨ Luminous',
      moodScore: 5,
      moodLabel: '✨ Luminous',
      tags: ['#kyoto', '#bamboo', '#mindfulness'],
      isEncrypted: false,
      isFavorite: true,
      content: 'Towering green culms swaying in unison under soft morning light...',
      createdAt: '2026-09-14T07:20:00Z',
      updatedAt: '2026-09-14T07:20:00Z',
    },
  ],
};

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
    setTagFilter 
  } = useAppStore();

  const activeLocFilter = propLocFilter || storeLocFilter;

  const [activeRegion, setActiveRegion] = useState<string>(
    activeLocFilter === 'california' ? 'sf' : activeLocFilter || 'all'
  );
  const [activePinId, setActivePinId] = useState<string | null>('sf');
  const [carouselIndex, setCarouselIndex] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1.0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);

  // Position state for the popover card
  const [popoverPos, setPopoverPos] = useState<{
    top: number;
    left: number;
    caretLeft: number;
    isFlipped: boolean;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const pinRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Reactive Dexie query
  const liveMemories = useLiveQuery(() => db.memories.toArray()) ?? [];
  const entries = liveMemories.length > 0 ? liveMemories : (propEntries ?? []);

  // Filter memories from live DB, fallback to high-fidelity mock data if empty
  const getLocationString = (e: any): string => {
    if (typeof e.location === 'string') return e.location;
    return e.location?.name || '';
  };

  const realSfEntries = entries.filter((e) => getLocationString(e).includes('San Francisco'));
  const sfEntries = realSfEntries.length > 0 ? realSfEntries : fallbackEntries.sf;

  const realParisEntries = entries.filter((e) => getLocationString(e).includes('Paris'));
  const parisEntries = realParisEntries.length > 0 ? realParisEntries : fallbackEntries.paris;

  const realKyotoEntries = entries.filter((e) => getLocationString(e).includes('Kyoto'));
  const kyotoEntries = realKyotoEntries.length > 0 ? realKyotoEntries : fallbackEntries.kyoto;

  // Active pin details
  const pinDataMap: Record<
    string,
    {
      locationName: string;
      cityName: string;
      entries: any[];
      topPercent: string;
      leftPercent: string;
      badgeCount: number;
      badgeLabel: string;
    }
  > = {
    sf: {
      locationName: 'San Francisco, CA',
      cityName: 'San Francisco',
      entries: sfEntries,
      topPercent: '36%',
      leftPercent: '21%',
      badgeCount: sfEntries.length,
      badgeLabel: 'San Francisco',
    },
    paris: {
      locationName: 'Paris, France',
      cityName: 'Paris',
      entries: parisEntries,
      topPercent: '28%',
      leftPercent: '47%',
      badgeCount: parisEntries.length,
      badgeLabel: 'Paris',
    },
    kyoto: {
      locationName: 'Kyoto, Japan',
      cityName: 'Kyoto',
      entries: kyotoEntries,
      topPercent: '33%',
      leftPercent: '81%',
      badgeCount: kyotoEntries.length,
      badgeLabel: 'Kyoto',
    },
  };

  const currentPinData = activePinId ? pinDataMap[activePinId] : null;
  const currentEntries = currentPinData ? currentPinData.entries : [];
  const currentEntryIndex = carouselIndex % (currentEntries.length || 1);
  const currentEntry = currentEntries[currentEntryIndex] || currentEntries[0];

  const handlePrev = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCarouselIndex((prev) => (prev > 0 ? prev - 1 : currentEntries.length - 1));
  };

  const handleNext = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCarouselIndex((prev) => (prev < currentEntries.length - 1 ? prev + 1 : 0));
  };

  // Dynamic Boundary Collision & Auto-Flipping calculation
  const updatePopoverPosition = useCallback(() => {
    if (!activePinId || !containerRef.current) {
      setPopoverPos(null);
      return;
    }

    const container = containerRef.current;
    const pinEl = pinRefs.current[activePinId];
    if (!pinEl) return;

    const containerRect = container.getBoundingClientRect();
    const pinRect = pinEl.getBoundingClientRect();

    const card = popoverRef.current;
    const cardWidth = card?.offsetWidth || 280;
    const cardHeight = card?.offsetHeight || 230;

    const pinCenterX = pinRect.left - containerRect.left + pinRect.width / 2;
    const pinTopY = pinRect.top - containerRect.top;
    const pinBottomY = pinRect.bottom - containerRect.top;

    // 1. Dynamic Boundary Collision: check if enough vertical space above pin (< 16px)
    let cardTop = pinTopY - cardHeight - 14;
    let isFlipped = false;

    if (cardTop < 16) {
      // Auto-flip below the pin
      cardTop = pinBottomY + 14;
      isFlipped = true;
    }

    // 3. Horizontal Clamp: between 12px and containerWidth - cardWidth - 12px
    let cardLeft = pinCenterX - cardWidth / 2;
    cardLeft = Math.max(12, Math.min(cardLeft, containerRect.width - cardWidth - 12));

    // Caret horizontal alignment pointing directly toward pin center
    const caretLeft = Math.max(16, Math.min(pinCenterX - cardLeft, cardWidth - 16));

    setPopoverPos({
      top: cardTop,
      left: cardLeft,
      caretLeft,
      isFlipped,
    });
  }, [activePinId]);

  useEffect(() => {
    updatePopoverPosition();
    window.addEventListener('resize', updatePopoverPosition);
    return () => window.removeEventListener('resize', updatePopoverPosition);
  }, [updatePopoverPosition, carouselIndex]);

  useEffect(() => {
    if (!popoverRef.current || !containerRef.current) return;
    const ro = new ResizeObserver(() => {
      updatePopoverPosition();
    });
    ro.observe(popoverRef.current);
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [activePinId, updatePopoverPosition]);

  const handleSelectMemory = (entry: any) => {
    openDetailModal(entry.id, 'atlas');
    onSelectEntry?.(entry);
  };

  const handleFilterTimelineClick = (cityName: string) => {
    setSelectedLocationFilter(cityName);
    setActiveTab('timeline');
    onFilterTimeline?.(cityName);
  };

  const regionFilters = (
    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-0.5">
      {[
        { id: 'all', label: `All (${sfEntries.length + parisEntries.length + kyotoEntries.length})` },
        { id: 'sf', label: `California (${sfEntries.length})` },
        { id: 'kyoto', label: `Japan (${kyotoEntries.length})` },
        { id: 'paris', label: `France (${parisEntries.length})` },
      ].map((chip) => (
        <button
          key={chip.id}
          onClick={() => {
            setActiveRegion(chip.id);
            if (chip.id === 'all') {
              setActivePinId(null);
            } else {
              setActivePinId(chip.id);
              setCarouselIndex(0);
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

  const totalLocations = sfEntries.length + parisEntries.length + kyotoEntries.length;
  const locationMeta = (
    <span className="text-[11px] font-mono text-[var(--text-muted)] px-2.5 py-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-2xs">
      {totalLocations} locations mapped
    </span>
  );

  return (
    <PageContainer actions={regionFilters} meta={locationMeta} className="pb-20 md:pb-8 fade-in">
      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-3xl p-4 sm:p-6 shadow-xs overflow-hidden">
        {/* Stylized Minimalist Vector Map Canvas */}
        <div
          ref={containerRef}
          id="atlas-canvas-container"
          onClick={() => setActivePinId(null)}
          className="relative w-full h-[440px] sm:h-[500px] bg-[var(--bg-base)] rounded-2xl border border-[var(--border-subtle)] overflow-hidden select-none"
        >
          {/* Vector Map SVG Canvas */}
          <svg
            id="world-vector-map"
            className="w-full h-full transition-transform duration-500 origin-center pointer-events-none"
            viewBox="0 0 1000 520"
            preserveAspectRatio="xMidYMid slice"
            xmlns="http://www.w3.org/2000/svg"
            style={{ transform: `scale(${zoom})` }}
          >
            <defs>
              {/* Subtle graticule grid pattern */}
              <pattern id="graticule-grid" width="100" height="100" patternUnits="userSpaceOnUse">
                <path
                  d="M 100 0 L 0 0 0 100"
                  fill="none"
                  stroke="var(--border-subtle)"
                  strokeWidth="0.4"
                  strokeDasharray="3,3"
                  opacity="0.6"
                />
              </pattern>
            </defs>

            {/* Ocean Water Fill & Graticules */}
            <rect width="1000" height="520" fill="var(--bg-base)" />
            <rect width="1000" height="520" fill="url(#graticule-grid)" />

            {/* Stylized Minimalist Equator & Tropics */}
            <line
              x1="0"
              y1="260"
              x2="1000"
              y2="260"
              stroke="var(--border-subtle)"
              strokeWidth="0.5"
              strokeDasharray="4,4"
              opacity="0.4"
            />
            <line
              x1="0"
              y1="180"
              x2="1000"
              y2="180"
              stroke="var(--border-subtle)"
              strokeWidth="0.3"
              strokeDasharray="2,4"
              opacity="0.3"
            />
            <line
              x1="0"
              y1="340"
              x2="1000"
              y2="340"
              stroke="var(--border-subtle)"
              strokeWidth="0.3"
              strokeDasharray="2,4"
              opacity="0.3"
            />

            {/* Landmass Layer */}
            <g
              id="continents-layer"
              fill="var(--bg-sidebar)"
              stroke="var(--border-subtle)"
              strokeWidth="0.8"
              strokeLinejoin="round"
              opacity="0.95"
            >
              <path d="M 80 80 Q 140 60 210 70 Q 250 85 240 130 Q 260 160 210 190 Q 230 220 180 250 Q 140 230 110 180 Q 70 140 80 80 Z" />
              <path d="M 280 40 Q 320 35 340 60 Q 320 90 280 80 Z" />
              <path d="M 190 265 Q 240 270 270 310 Q 280 370 240 430 Q 210 460 200 420 Q 180 360 170 300 Z" />
              <path d="M 430 90 Q 510 80 540 120 Q 520 170 470 180 Q 420 170 410 120 Z" />
              <path d="M 400 95 Q 420 85 410 115 Z" />
              <path d="M 460 50 Q 500 40 490 85 Q 460 85 460 50 Z" />
              <path d="M 420 195 Q 520 180 550 250 Q 560 320 500 390 Q 450 410 420 350 Q 400 270 420 195 Z" />
              <path d="M 545 100 Q 680 70 820 110 Q 860 180 830 250 Q 760 270 700 230 Q 640 260 570 200 Z" />
              <path d="M 805 160 Q 825 155 830 180 Q 820 200 805 185 Z" />
              <path d="M 740 330 Q 830 320 850 380 Q 820 430 750 410 Q 720 370 740 330 Z" />
            </g>
          </svg>

          {/* Map Scale & Cartographic Compass (Bottom Left) */}
          <div className="absolute bottom-3 left-3 bg-[var(--bg-card)]/80 backdrop-blur-xs border border-[var(--border-subtle)] px-2.5 py-1.5 rounded-xl text-[10px] text-[var(--text-muted)] flex items-center gap-2 pointer-events-none z-20">
            <span className="font-serif italic font-medium text-[var(--text-main)]">N ↑</span>
            <span className="w-px h-3 bg-[var(--border-subtle)]"></span>
            <span className="font-mono">1000 km</span>
          </div>

          {/* Floating Vertical Control Stack (Top Right) */}
          <div className="absolute top-3 right-3 z-20 flex flex-col items-center bg-[var(--bg-card)]/90 backdrop-blur-md border border-[var(--border-subtle)] rounded-xl shadow-sm overflow-hidden">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setZoom((z) => Math.min(z * 1.15, 2.0));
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
                setZoom((z) => Math.max(z * 0.85, 0.7));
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
                setZoom(1.0);
                setActivePinId('sf');
                setCarouselIndex(0);
              }}
              title="Locate Current Position"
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

          {/* ================= MAP PINS ================= */}
          {/* PIN 1: SAN FRANCISCO */}
          {(activeRegion === 'all' || activeRegion === 'sf') && (
            <div
              ref={(el) => {
                pinRefs.current['sf'] = el;
              }}
              onClick={(e) => {
                e.stopPropagation();
                setActivePinId(activePinId === 'sf' ? null : 'sf');
                setCarouselIndex(0);
              }}
              style={{ top: '36%', left: '21%' }}
              className="atlas-pin group cursor-pointer absolute -translate-x-1/2 -translate-y-1/2 z-20 transition-transform active:scale-95"
            >
              <div className="relative flex items-center justify-center">
                {activePinId === 'sf' && (
                  <span className="atlas-active-ring absolute -inset-2.5 rounded-full border-2 border-[var(--accent)] animate-pulse ring-4 ring-[var(--accent)]/30"></span>
                )}
                <span className="animate-ping absolute inline-flex h-9 w-9 rounded-full bg-[var(--accent)] opacity-35"></span>
                <span className="absolute inline-flex h-7 w-7 rounded-full bg-[var(--accent)]/20"></span>
                <div className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] flex items-center justify-center font-bold text-xs ring-4 ring-[var(--accent)]/30 shadow-md group-hover:scale-115 transition-transform">
                  {sfEntries.length}
                </div>
              </div>
              <div className="text-[9px] sm:text-[10px] font-medium text-[var(--text-main)] bg-[var(--bg-card)]/90 border border-[var(--border-subtle)] px-1.5 py-0.5 rounded-md mt-1 shadow-xs whitespace-nowrap text-center">
                San Francisco
              </div>
            </div>
          )}

          {/* PIN 2: PARIS / FRANCE */}
          {(activeRegion === 'all' || activeRegion === 'paris') && (
            <div
              ref={(el) => {
                pinRefs.current['paris'] = el;
              }}
              onClick={(e) => {
                e.stopPropagation();
                setActivePinId(activePinId === 'paris' ? null : 'paris');
                setCarouselIndex(0);
              }}
              style={{ top: '28%', left: '47%' }}
              className="atlas-pin group cursor-pointer absolute -translate-x-1/2 -translate-y-1/2 z-20 transition-transform active:scale-95"
            >
              <div className="relative flex items-center justify-center">
                {activePinId === 'paris' && (
                  <span className="atlas-active-ring absolute -inset-2.5 rounded-full border-2 border-[var(--accent)] animate-pulse ring-4 ring-[var(--accent)]/30"></span>
                )}
                <span className="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-[var(--accent)] opacity-25"></span>
                <span className="absolute inline-flex h-6 w-6 rounded-full bg-[var(--accent)]/15"></span>
                <div className="relative w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] flex items-center justify-center font-bold text-xs ring-4 ring-[var(--accent)]/25 shadow-md group-hover:scale-115 transition-transform">
                  {parisEntries.length}
                </div>
              </div>
              <div className="text-[9px] sm:text-[10px] font-medium text-[var(--text-main)] bg-[var(--bg-card)]/90 border border-[var(--border-subtle)] px-1.5 py-0.5 rounded-md mt-1 shadow-xs whitespace-nowrap text-center">
                Paris
              </div>
            </div>
          )}

          {/* PIN 3: KYOTO / JAPAN */}
          {(activeRegion === 'all' || activeRegion === 'kyoto') && (
            <div
              ref={(el) => {
                pinRefs.current['kyoto'] = el;
              }}
              onClick={(e) => {
                e.stopPropagation();
                setActivePinId(activePinId === 'kyoto' ? null : 'kyoto');
                setCarouselIndex(0);
              }}
              style={{ top: '33%', left: '81%' }}
              className="atlas-pin group cursor-pointer absolute -translate-x-1/2 -translate-y-1/2 z-20 transition-transform active:scale-95"
            >
              <div className="relative flex items-center justify-center">
                {activePinId === 'kyoto' && (
                  <span className="atlas-active-ring absolute -inset-2.5 rounded-full border-2 border-[var(--accent)] animate-pulse ring-4 ring-[var(--accent)]/30"></span>
                )}
                <span className="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-[var(--accent)] opacity-25"></span>
                <span className="absolute inline-flex h-6 w-6 rounded-full bg-[var(--accent)]/15"></span>
                <div className="relative w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] flex items-center justify-center font-bold text-xs ring-4 ring-[var(--accent)]/25 shadow-md group-hover:scale-115 transition-transform">
                  {kyotoEntries.length}
                </div>
              </div>
              <div className="text-[9px] sm:text-[10px] font-medium text-[var(--text-main)] bg-[var(--bg-card)]/90 border border-[var(--border-subtle)] px-1.5 py-0.5 rounded-md mt-1 shadow-xs whitespace-nowrap text-center">
                Kyoto
              </div>
            </div>
          )}

          {/* ================= 4. UNIFIED DYNAMIC POPOVER (Z-INDEX: 40) ================= */}
          {activePinId && currentPinData && currentEntry && (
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
              style={{
                top: popoverPos ? `${popoverPos.top}px` : '-9999px',
                left: popoverPos ? `${popoverPos.left}px` : '-9999px',
                opacity: popoverPos ? 1 : 0,
              }}
              className="absolute z-40 w-64 sm:w-72 bg-[var(--bg-card)]/95 backdrop-blur-md border border-[var(--border-subtle)] rounded-2xl shadow-2xl p-3 select-none fade-in pointer-events-auto transition-opacity duration-150"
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
                const weatherStr =
                  typeof currentEntry.weather === 'object'
                    ? `${currentEntry.weather.icon || '🌤️'} ${currentEntry.weather.temperatureC || 21}°C ${currentEntry.weather.condition || 'Mild'}`
                    : `${currentEntry.weatherIcon || '🌤️'} ${currentEntry.weather || '21°C Mild & Sunny'}`;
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
                        <span className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-[10px] font-medium text-white border border-white/15 flex items-center gap-1 shadow-xs">
                          {weatherStr}
                        </span>
                        <span className="text-[10px] text-zinc-300 font-mono drop-shadow-sm">
                          {dateStr
                            ? new Date(dateStr).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })
                            : 'Oct 20, 2026'}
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

              {/* 2. Caret / Arrow Alignment */}
              {popoverPos && (
                <div
                  style={{ left: `${popoverPos.caretLeft}px` }}
                  className={`w-3 h-3 bg-[var(--bg-card)] rotate-45 absolute transform -translate-x-1/2 ${
                    popoverPos.isFlipped
                      ? '-top-1.5 border-l border-t border-[var(--border-subtle)]'
                      : '-bottom-1.5 border-r border-b border-[var(--border-subtle)]'
                  }`}
                />
              )}

              {/* Invisible Hover Bridge */}
              {popoverPos && (
                <div
                  className={`absolute inset-x-0 h-4 pointer-events-auto ${
                    popoverPos.isFlipped ? '-top-4' : '-bottom-4'
                  }`}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  );
};
