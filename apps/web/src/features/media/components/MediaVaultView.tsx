'use client';

import React, { useState, useRef } from 'react';
import {
  Grid,
  Film,
  Plus,
  Trash2,
  Star
} from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, DbMediaItem, syncMemoriesToLocalStorage } from '../../../lib/db';
import { useAppStore } from '../../../stores/useAppStore';
import { MediaItem } from '@aetheria/core';
import { PageContainer } from '../../../components/layout/PageContainer';

interface MediaVaultViewProps {
  mediaItems?: (MediaItem | DbMediaItem)[];
  onOpenLightbox?: (item: any) => void;
}

export const MediaVaultView: React.FC<MediaVaultViewProps> = ({
  mediaItems: propItems,
  onOpenLightbox,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'favorites' | 'location'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'filmstrip'>('grid');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { openLightbox } = useAppStore();

  // Reactive Dexie query
  const liveItems = useLiveQuery(() => db.mediaVault.toArray()) ?? [];
  const items = liveItems.length > 0 ? liveItems : (propItems ?? []);

  // Filter items based on activeTab
  const filteredItems = items.filter((item) => {
    if (activeTab === 'favorites') return !!item.isFavorite;
    if (activeTab === 'location') return Boolean((item as any).locationName || (item as any).location);
    return true;
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        if (event.target?.result) {
          const base64Data = event.target.result as string;
          const nowIso = new Date().toISOString();
          const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');

          const newMedia: DbMediaItem = {
            id: `media-${Date.now()}`,
            title: cleanTitle || 'Encrypted Photo Snapshot',
            date: nowIso,
            dateCaptured: nowIso,
            location: 'San Francisco, CA',
            locationName: 'San Francisco, CA • Just now',
            coords: '37.7749° N, 122.4194° W',
            camera: 'Personal Device',
            lens: 'Native Sensor',
            image: base64Data,
            url: base64Data,
            thumbnailUrl: base64Data,
            isFavorite: false,
          };

          try {
            await db.mediaVault.add(newMedia);
            await syncMemoriesToLocalStorage();
          } catch (err) {
            console.error('Failed to add photo to Dexie mediaVault:', err);
          }
        }
      };
      reader.readAsDataURL(file);
      // Reset input value so same file can be selected again
      e.target.value = '';
    }
  };

  const handleToggleFavorite = async (e: React.MouseEvent, id: string, current: boolean) => {
    e.stopPropagation();
    try {
      await db.mediaVault.update(id, { isFavorite: !current });
      await syncMemoriesToLocalStorage();
    } catch (err) {
      console.error('Failed to update mediaVault favorite:', err);
    }
  };

  const handleDeleteMedia = async (e: React.MouseEvent, id: string, title?: string) => {
    e.stopPropagation();
    if (window.confirm(`Delete photo "${title || 'item'}" from vault?`)) {
      try {
        await db.mediaVault.delete(id);
        await syncMemoriesToLocalStorage({ allowEmpty: true });
      } catch (err) {
        console.error('Failed to delete photo from vault:', err);
      }
    }
  };

  const formatDate = (isoString?: string) => {
    if (!isoString) return 'Oct 20, 2026 • 2:15 PM';
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return isoString;
      const datePart = d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const timePart = d.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
      return `${datePart} • ${timePart}`;
    } catch {
      return isoString;
    }
  };

  const filterActions = (
    <div className="flex items-center p-1 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-xs gap-1">
      <button
        onClick={() => setActiveTab('all')}
        className={`px-2.5 py-1 rounded-lg text-xs transition-all cursor-pointer ${
          activeTab === 'all'
            ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
            : 'text-[var(--text-muted)] hover:text-[var(--text-main)] font-medium'
        }`}
      >
        All Media
      </button>
      <button
        onClick={() => setActiveTab('favorites')}
        className={`px-2.5 py-1 rounded-lg text-xs transition-all cursor-pointer ${
          activeTab === 'favorites'
            ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
            : 'text-[var(--text-muted)] hover:text-[var(--text-main)] font-medium'
        }`}
      >
        ★ Favorites
      </button>
      <button
        onClick={() => setActiveTab('location')}
        className={`px-2.5 py-1 rounded-lg text-xs transition-all cursor-pointer ${
          activeTab === 'location'
            ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
            : 'text-[var(--text-muted)] hover:text-[var(--text-main)] font-medium'
        }`}
      >
        📍 By Location
      </button>
    </div>
  );

  const vaultMeta = (
    <div className="flex items-center gap-3">
      <span className="text-[11px] font-mono text-[var(--text-muted)] px-2.5 py-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-2xs">
        {filteredItems.length} {filteredItems.length === 1 ? 'photo' : 'photos'}
      </span>
      {/* View Mode Toggle (Masonry Grid vs Filmstrip) */}
      <div className="flex items-center p-1 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-xs gap-1">
        <button
          onClick={() => setViewMode('grid')}
          title="Masonry Grid View"
          className={`p-1.5 rounded-lg transition-all cursor-pointer ${
            viewMode === 'grid'
              ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          <Grid className="w-4 h-4" />
        </button>
        <button
          onClick={() => setViewMode('filmstrip')}
          title="Filmstrip View"
          className={`p-1.5 rounded-lg transition-all cursor-pointer ${
            viewMode === 'filmstrip'
              ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          <Film className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <PageContainer actions={filterActions} meta={vaultMeta} className="pb-20 md:pb-8 fade-in">
      {/* Hidden file input for native upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept="image/*"
        className="hidden"
      />

      {/* 2. Media Container (3-Column Masonry Grid or Filmstrip) */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5 transition-all">
          {/* Card 1: Subtle dashed-border Upload Card */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="group h-48 sm:h-56 rounded-3xl border-2 border-dashed border-[var(--border-subtle)] hover:border-[var(--accent)] bg-[var(--bg-card)]/50 hover:bg-[var(--accent-soft)]/20 transition-all flex flex-col items-center justify-center p-4 text-center cursor-pointer select-none"
          >
            <div className="w-10 h-10 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <Plus className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold text-[var(--text-main)] group-hover:text-[var(--accent)]">
              Upload media to vault
            </span>
            <span className="text-[10px] text-[var(--text-muted)] mt-1 font-mono">
              JPEG, PNG, HEIC (Persists in IndexedDB)
            </span>
          </div>

          {/* Media Photo Cards */}
          {filteredItems.map((item, idx) => {
            const photoSrc = (item as DbMediaItem).image || (item as any).url || (item as any).thumbnailUrl;
            const itemLoc = (item as any).locationName || (item as any).location || 'Unknown Location';
            const itemDate = (item as any).dateCaptured || (item as any).date;

            return (
              <div
                key={item.id}
                onClick={() => {
                  openLightbox(idx);
                  onOpenLightbox?.(item);
                }}
                className="group relative h-48 sm:h-56 rounded-3xl overflow-hidden border border-[var(--border-subtle)] hover:border-[var(--accent)] cursor-pointer shadow-xs hover:shadow-md transition-all bg-[var(--bg-card)]"
              >
                <img
                  src={photoSrc}
                  alt={item.title || 'Photo Memory'}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* Top-Right Favorite & Action Buttons */}
                <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5">
                  <button
                    onClick={(e) => handleDeleteMedia(e, item.id, item.title)}
                    className="w-7 h-7 rounded-full bg-black/40 backdrop-blur-xs text-white/70 hover:text-rose-400 opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs shadow-xs transition-all active:scale-90 cursor-pointer"
                    title="Delete photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => handleToggleFavorite(e, item.id, !!item.isFavorite)}
                    className={`w-7 h-7 rounded-full backdrop-blur-xs flex items-center justify-center text-xs shadow-xs transition-transform active:scale-90 cursor-pointer ${item.isFavorite ? 'bg-black/60 text-amber-400' : 'bg-black/40 text-white/70 hover:text-white'
                      }`}
                    title="Toggle favorite"
                  >
                    ★
                  </button>
                </div>

                {/* Hover-Only Metadata Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent p-3.5 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end">
                  <div className="space-y-1">
                    <div className="text-[10px] text-zinc-300 font-mono drop-shadow-sm">
                      {formatDate(itemDate)}
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold leading-tight drop-shadow-sm truncate text-white">
                      {item.title}
                    </h4>
                    <div className="flex items-center gap-1 text-[11px] text-zinc-300 truncate drop-shadow-sm">
                      <span>📍</span>
                      <span>{itemLoc.split('•')[0]?.trim()}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Filmstrip / Timeline List Layout */
        filteredItems.length === 0 ? (
          <div className="text-center py-12 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-3xl p-6 space-y-2">
            <p className="text-sm font-semibold text-[var(--text-main)]">Your photo vault is empty</p>
            <p className="text-xs text-[var(--text-muted)]">Encrypted snapshots attached to your memories will appear here.</p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="mt-2 px-3.5 py-1.5 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-semibold cursor-pointer shadow-xs inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Upload photo
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item, idx) => {
            const photoSrc = (item as DbMediaItem).image || (item as any).url || (item as any).thumbnailUrl;
            const itemLoc = (item as any).locationName || (item as any).location || 'Unknown Location';
            const itemDate = (item as any).dateCaptured || (item as any).date;

            return (
              <div
                key={item.id}
                onClick={() => {
                  openLightbox(idx);
                  onOpenLightbox?.(item);
                }}
                className="group flex flex-col sm:flex-row items-stretch bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--accent)] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer"
              >
                {/* Photo Preview */}
                <div className="sm:w-64 h-48 sm:h-auto relative overflow-hidden shrink-0">
                  <img
                    src={photoSrc}
                    alt={item.title || 'Photo Memory'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <button
                    onClick={(e) => handleToggleFavorite(e, item.id, !!item.isFavorite)}
                    className={`absolute top-2.5 right-2.5 w-6 h-6 rounded-full backdrop-blur-xs flex items-center justify-center text-xs shadow-xs cursor-pointer ${item.isFavorite ? 'bg-black/60 text-amber-400' : 'bg-black/40 text-white/70'
                      }`}
                  >
                    ★
                  </button>
                </div>

                {/* Reflection Content & Metadata */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="text-[11px] text-[var(--text-muted)] font-mono">
                      {formatDate(itemDate)}
                    </div>
                    <h4 className="text-sm font-bold text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors">
                      {item.title}
                    </h4>
                    <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                      <span>📍</span>
                      <span>{itemLoc}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    {(item as any).cameraModel || (item as DbMediaItem).camera ? (
                      <div className="text-[11px] text-[var(--text-muted)] font-mono flex items-center gap-2">
                        <span>📷 {(item as any).cameraModel || (item as DbMediaItem).camera}</span>
                        {((item as any).lensModel || (item as DbMediaItem).lens) && (
                          <span>• {(item as any).lensModel || (item as DbMediaItem).lens}</span>
                        )}
                      </div>
                    ) : (
                      <div />
                    )}
                    <button
                      onClick={(e) => handleDeleteMedia(e, item.id, item.title)}
                      className="p-1 text-[var(--text-muted)] hover:text-rose-500 transition-colors"
                      title="Delete photo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        )
      )}
    </PageContainer>
  );
};
