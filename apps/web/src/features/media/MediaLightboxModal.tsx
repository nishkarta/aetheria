'use client';

import React, { useEffect } from 'react';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Camera, 
  MapPin, 
  Calendar, 
  ArrowRight,
  Shield,
  Layers
} from 'lucide-react';
import { MediaItem } from '@aetheria/core';
import { ExtendedJournalEntry } from '../../data/mockEntries';

interface MediaLightboxModalProps {
  isOpen: boolean;
  currentItem: MediaItem | null;
  linkedEntry?: ExtendedJournalEntry | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onViewLinkedEntry: (entry: ExtendedJournalEntry) => void;
}

export const MediaLightboxModal: React.FC<MediaLightboxModalProps> = ({
  isOpen,
  currentItem,
  linkedEntry,
  onClose,
  onPrev,
  onNext,
  onViewLinkedEntry,
}) => {
  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        onPrev();
      } else if (e.key === 'ArrowRight') {
        onNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, onPrev, onNext]);

  if (!isOpen || !currentItem) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex flex-col md:flex-row items-center justify-center p-3 sm:p-6 animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Close Button */}
      <button 
        onClick={onClose}
        aria-label="Close lightbox"
        className="absolute top-4 right-4 z-50 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Centered High-Res Image Canvas with Nav Arrows */}
      <div 
        className="relative flex-1 w-full h-full flex items-center justify-center overflow-hidden p-2 sm:p-6"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <button 
          onClick={onPrev}
          aria-label="Previous photo"
          className="absolute left-2 sm:left-4 z-40 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <img 
          src={currentItem.url} 
          alt={currentItem.title || 'Full photo preview'} 
          className="max-h-[75vh] md:max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl transition-all"
        />

        <button 
          onClick={onNext}
          aria-label="Next photo"
          className="absolute right-2 sm:right-4 z-40 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Side EXIF Metadata Drawer */}
      <div className="w-full md:w-80 h-auto md:h-full max-h-[45vh] md:max-h-none overflow-y-auto bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl md:rounded-3xl p-5 shadow-2xl flex flex-col justify-between shrink-0 space-y-4">
        <div className="space-y-4 text-[var(--text-main)]">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
            <span className="text-xs font-semibold uppercase tracking-wider font-mono">EXIF Metadata</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-medium border border-emerald-500/20 flex items-center gap-1 font-mono">
              <Shield className="w-3 h-3" />
              AES-256
            </span>
          </div>

          {/* EXIF Items */}
          <div className="space-y-3 text-xs">
            <div>
              <span className="text-[10px] text-[var(--text-muted)] block font-mono flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[var(--accent)]" />
                Date & Time
              </span>
              <span className="font-medium text-[var(--text-main)] mt-0.5 block">
                {new Date(currentItem.dateCaptured).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })} • {new Date(currentItem.dateCaptured).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-[var(--text-muted)] block font-mono flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[var(--accent)]" />
                Location & GPS
              </span>
              <span className="font-medium text-[var(--accent)] block mt-0.5">
                {currentItem.locationName || 'Unknown Location'}
              </span>
              {currentItem.coordinates && (
                <span className="text-[10px] text-[var(--text-muted)] font-mono block">
                  {currentItem.coordinates.latitude.toFixed(4)}° N, {Math.abs(currentItem.coordinates.longitude).toFixed(4)}° W
                </span>
              )}
            </div>

            <div>
              <span className="text-[10px] text-[var(--text-muted)] block font-mono flex items-center gap-1">
                <Camera className="w-3 h-3 text-[var(--accent)]" />
                Camera & Optics
              </span>
              <span className="font-medium text-[var(--text-main)] block mt-0.5">
                {currentItem.cameraModel || 'Mirrorless System'}
              </span>
              <span className="text-[10px] text-[var(--text-muted)] font-mono block">
                {currentItem.lensModel || '35mm Prime'}
              </span>
            </div>
          </div>

          {/* Linked Journal Memory */}
          {linkedEntry && (
            <div className="p-3 rounded-xl bg-[var(--bg-base)] border border-[var(--border-subtle)] space-y-1.5">
              <span className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-wide flex items-center gap-1">
                <Layers className="w-3 h-3 text-[var(--accent)]" />
                Linked Journal Entry
              </span>
              <h5 className="text-xs font-bold text-[var(--text-main)]">{linkedEntry.title}</h5>
              <p className="text-[11px] text-[var(--text-muted)] line-clamp-2 leading-relaxed">
                {linkedEntry.content}
              </p>
            </div>
          )}
        </div>

        {/* Action Button */}
        {linkedEntry && (
          <div className="pt-2">
            <button 
              onClick={() => onViewLinkedEntry(linkedEntry)}
              className="w-full py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-medium rounded-xl shadow-xs transition-transform active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Read Full Journal Entry</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
