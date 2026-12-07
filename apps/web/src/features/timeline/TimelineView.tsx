'use client';

import React, { useState } from 'react';
import { 
  Heart, 
  MapPin, 
  Clock, 
  Sparkles, 
  Volume2, 
  Image as ImageIcon,
  ChevronRight,
  Filter,
  Trash2,
  X
} from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, DbMemory, syncMemoriesToLocalStorage } from '../../lib/db';
import { useAppStore } from '../../stores/useAppStore';
import { JournalEntry } from '@aetheria/core';
import { AudioPlayerCard } from './AudioPlayerCard';
import { InlineContentRenderer } from './InlineContentRenderer';
import { PageContainer } from '../../components/layout/PageContainer';

interface TimelineViewProps {
  entries?: (JournalEntry | DbMemory)[];
  onSelectEntry?: (entry: any) => void;
  onToggleFavorite?: (id: string) => void;
  onNavigateAtlasToLocation?: (locationName: string) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  entries: propEntries,
  onSelectEntry,
  onToggleFavorite,
  onNavigateAtlasToLocation,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'photos' | 'audio' | 'favorites'>('all');

  // Zustand Store
  const { 
    searchQuery, 
    activeTagFilter, 
    setTagFilter, 
    openDetailModal,
    openEditorModal,
    setActiveTab,
    setSelectedLocationFilter
  } = useAppStore();

  // Reactive Dexie query reverse-chronologically sorted (newest first)
  const liveMemories = useLiveQuery(async () => {
    const items = await db.memories.toArray();
    return items.sort((a, b) => {
      const timeA = new Date(a.date || a.createdAt || 0).getTime();
      const timeB = new Date(b.date || b.createdAt || 0).getTime();
      return timeB - timeA;
    });
  }, [searchQuery, activeTagFilter]) ?? [];

  // Use live memories if available, otherwise fall back to props
  const rawEntries = liveMemories.length > 0 ? liveMemories : (propEntries ?? []);
  const allEntries = [...rawEntries].sort((a, b) => {
    const timeA = new Date((a as any).date || (a as any).createdAt || 0).getTime();
    const timeB = new Date((b as any).date || (b as any).createdAt || 0).getTime();
    return timeB - timeA;
  });

  // Multi-tier filtering: Search query + Active Tag + Filter pill
  const filteredEntries = allEntries.filter((entry) => {
    // 1. Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const locStr = typeof entry.location === 'string' ? entry.location : (entry as any).location?.name || '';
      const tagsList = entry.tags || [];
      const match =
        entry.title.toLowerCase().includes(q) ||
        entry.content.toLowerCase().includes(q) ||
        locStr.toLowerCase().includes(q) ||
        tagsList.some((t: string) => t.toLowerCase().includes(q));
      if (!match) return false;
    }

    // 2. Active Tag Filter
    if (activeTagFilter) {
      const tagsList = entry.tags || [];
      const tagMatch = tagsList.includes(activeTagFilter);
      if (!tagMatch) return false;
    }

    // 3. Media/Pill Type Filter
    const photos = (entry as DbMemory).photos || (entry as DbMemory).image ? [(entry as DbMemory).image || ''] : (entry as any).photos || [];
    const hasAudio = !!(entry as DbMemory).audio || !!(entry as any).voiceMemo;
    if (filterType === 'photos') return photos.length > 0 && photos[0];
    if (filterType === 'audio') return hasAudio;
    if (filterType === 'favorites') return !!entry.isFavorite;

    return true;
  });

  const formatEntryDate = (dateStr?: string) => {
    if (!dateStr) return 'Oct 20, 2026 • 2:15 PM';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const dateFormatted = d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const timeFormatted = d.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    return `${dateFormatted} • ${timeFormatted}`;
  };

  const handleToggleFav = async (id: string, current: boolean) => {
    try {
      await db.memories.update(id, { isFavorite: !current });
      await syncMemoriesToLocalStorage();
    } catch {
      // Fallback
    }
    onToggleFavorite?.(id);
  };

  const handleDelete = async (entry: any) => {
    if (window.confirm(`Delete reflection "${entry.title}"?`)) {
      try {
        await db.memories.delete(entry.id);
        await syncMemoriesToLocalStorage({ allowEmpty: true });
      } catch (err) {
        console.error('Failed to delete reflection:', err);
      }
    }
  };

  const handleSelectEntry = (entry: any) => {
    openDetailModal(entry.id, 'timeline');
    onSelectEntry?.(entry);
  };

  const filterActions = (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
      <button
        onClick={() => setFilterType('all')}
        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer shrink-0 ${
          filterType === 'all'
            ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-xs'
            : 'bg-[var(--bg-card)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-main)]'
        }`}
      >
        All ({allEntries.length})
      </button>
      <button
        onClick={() => setFilterType('photos')}
        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
          filterType === 'photos'
            ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-xs'
            : 'bg-[var(--bg-card)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-main)]'
        }`}
      >
        <ImageIcon className="w-3.5 h-3.5" />
        Photos
      </button>
      <button
        onClick={() => setFilterType('audio')}
        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
          filterType === 'audio'
            ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-xs'
            : 'bg-[var(--bg-card)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-main)]'
        }`}
      >
        <Volume2 className="w-3.5 h-3.5" />
        Audio Notes
      </button>
      <button
        onClick={() => setFilterType('favorites')}
        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
          filterType === 'favorites'
            ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-xs'
            : 'bg-[var(--bg-card)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-main)]'
        }`}
      >
        <Heart className="w-3.5 h-3.5" />
        Favorites
      </button>
    </div>
  );

  const filterMeta = (
    <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-medium">
      {activeTagFilter && (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
          Filter: {activeTagFilter}
          <button 
            onClick={() => setTagFilter(null)} 
            className="hover:text-red-500 cursor-pointer ml-0.5"
            title="Clear tag filter"
          >
            <X className="w-3 h-3" />
          </button>
        </span>
      )}
      <span className="text-[11px] font-mono text-[var(--text-muted)] px-2.5 py-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-2xs">
        {filteredEntries.length} {filteredEntries.length === 1 ? 'memory' : 'memories'}
      </span>
    </div>
  );

  return (
    <PageContainer actions={filterActions} meta={filterMeta} className="pb-20 md:pb-8 fade-in">
      {/* Feed Memory Cards */}
      <div className="space-y-4 sm:space-y-6">
        {filteredEntries.length === 0 ? (
          <div className="text-center py-16 px-6 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-3xl space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center mx-auto text-xl font-bold shadow-2xs">
              📖
            </div>
            <h3 className="text-base font-semibold text-[var(--text-main)]">
              {allEntries.length === 0 ? 'No memories recorded yet' : 'No memories found matching your filters'}
            </h3>
            <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto leading-relaxed">
              {allEntries.length === 0
                ? 'Capture your first moment, thought, or audio memo to begin your private journal.'
                : 'Try adjusting or clearing your search and filter criteria.'}
            </p>
            {allEntries.length === 0 ? (
              <button
                type="button"
                onClick={openEditorModal}
                className="px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-xs inline-flex items-center gap-1.5 mt-1"
              >
                <span>+ Record First Reflection</span>
              </button>
            ) : (
              activeTagFilter && (
                <button
                  onClick={() => setTagFilter(null)}
                  className="mt-3 px-3 py-1.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-medium cursor-pointer"
                >
                  Clear Tag Filter ({activeTagFilter})
                </button>
              )
            )}
          </div>
        ) : (
          filteredEntries.map((entry) => {
            const photoUrl =
              (entry as DbMemory).photos?.[0] ||
              (entry as DbMemory).image ||
              (entry as any).photos?.[0];
            const locName =
              typeof entry.location === 'string'
                ? entry.location
                : (entry as any).location?.name || '';
            const rawWeather = (entry as any).weather;
            const weatherIcon =
              rawWeather && typeof rawWeather === 'object'
                ? rawWeather.icon || '🌤️'
                : (entry as DbMemory).weatherIcon || '🌤️';
            const rawWeatherText =
              rawWeather && typeof rawWeather === 'object'
                ? (entry as any).weatherDetailed || `${rawWeather.temperatureC}°C ${rawWeather.condition}`
                : (entry as DbMemory).weatherDetailed || (entry as DbMemory).weather || '21°C Mild & Sunny';
            const weatherText = rawWeatherText.replace(/^(\d+°[CF]\s+)\1+/i, '$1').trim();
            const dateStr = (entry as DbMemory).date || (entry as any).entryDate || entry.createdAt;

            return (
              <article
                key={entry.id}
                className="bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--border-hover)] rounded-3xl overflow-hidden transition-all shadow-xs group"
              >
                {/* 1. Hero Image at the TOP with rounded-t-3xl corners */}
                {photoUrl && (
                  <div
                    onClick={() => handleSelectEntry(entry)}
                    className="h-48 sm:h-60 w-full overflow-hidden relative cursor-pointer"
                  >
                    <img
                      src={photoUrl}
                      alt={entry.title}
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-card)] via-transparent to-transparent opacity-80" />
                  </div>
                )}

                {/* Card Content */}
                <div className="p-4 sm:p-6 space-y-2.5 sm:space-y-3.5">
                  {/* 2. Metadata Row below the photo */}
                  <div className="flex flex-wrap items-center justify-between text-[11px] sm:text-xs text-[var(--text-muted)]">
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                      <span className="font-medium text-[var(--text-main)]">
                        {formatEntryDate(dateStr)}
                      </span>
                      {weatherText && (
                        <span className="flex items-center gap-1">
                          {weatherIcon} {weatherText}
                        </span>
                      )}
                      {locName && (
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedLocationFilter(locName);
                            setActiveTab('atlas');
                            onNavigateAtlasToLocation?.(locName);
                          }}
                          className="flex items-center gap-1 hover:text-[var(--accent)] transition-colors cursor-pointer"
                        >
                          📍 {locName}
                        </span>
                      )}
                    </div>
                    <div className="text-sm" title={(entry as any).moodLabel || (entry as DbMemory).mood || 'Mood'}>
                      {(entry as any).moodLabel?.split(' ')[0] || (entry as DbMemory).mood?.split(' ')[0] || (entry.moodScore >= 4 ? '✨' : '🌱')}
                    </div>
                  </div>

                  {/* 3. Title */}
                  <h3
                    onClick={() => handleSelectEntry(entry)}
                    className="text-sm sm:text-base font-semibold text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors cursor-pointer"
                  >
                    {entry.title}
                  </h3>

                  {/* Chronological Inline Content with Quotes */}
                  <InlineContentRenderer
                    content={entry.content}
                    fallbackQuote={(entry as any).quote}
                  />

                  {/* Attached Voice Memo Audio Card */}
                  {((entry as DbMemory).audio || (entry as any).voiceMemo) && (
                    <AudioPlayerCard
                      audio={(entry as DbMemory).audio || (entry as any).voiceMemo}
                    />
                  )}

                  {/* 5. Footer: Tag pills & Read reflection link & actions */}
                  <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)] text-xs flex-wrap gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {entry.tags?.map((tag: string) => (
                        <button
                          key={tag}
                          onClick={() => setTagFilter(activeTagFilter === tag ? null : tag)}
                          className={`px-2 sm:px-2.5 py-0.5 rounded-lg text-[11px] sm:text-xs font-medium cursor-pointer transition-colors ${
                            activeTagFilter === tag
                              ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                              : 'bg-[var(--tag-bg)] text-[var(--tag-text)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]'
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleSelectEntry(entry)}
                        className="text-[11px] text-[var(--accent)] hover:underline font-medium cursor-pointer"
                      >
                        Read reflection →
                      </button>
                      <button
                        onClick={() => handleToggleFav(entry.id, !!entry.isFavorite)}
                        className={`p-1 transition-colors cursor-pointer ${
                          entry.isFavorite ? 'text-rose-500 fill-rose-500' : 'text-[var(--text-muted)] hover:text-rose-400'
                        }`}
                        title="Toggle Favorite"
                      >
                        <Heart className={`w-3.5 h-3.5 ${entry.isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
                      </button>
                      <button
                        onClick={() => handleDelete(entry)}
                        className="p-1 text-[var(--text-muted)] hover:text-rose-500 transition-colors cursor-pointer"
                        title="Delete reflection"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </PageContainer>
  );
};
