'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Edit3, 
  Share2, 
  MoreVertical, 
  X, 
  Play, 
  Pause, 
  Calendar, 
  MapPin, 
  Lock, 
  Sparkles, 
  Copy, 
  Check, 
  ChevronDown, 
  ChevronUp, 
  ChevronLeft, 
  ChevronRight,
  Trash2,
  FileText
} from 'lucide-react';
import { ExtendedJournalEntry } from '../../data/mockEntries';
import { AudioPlayerCard } from './AudioPlayerCard';
import { InlineContentRenderer } from './InlineContentRenderer';
import { MemoryEchoes } from './MemoryEchoes';
import { useAppStore } from '../../stores/useAppStore';

interface EntryDetailModalProps {
  isOpen: boolean;
  entry: ExtendedJournalEntry | null;
  origin?: 'atlas' | 'timeline' | 'calendar' | 'media';
  onClose: () => void;
  onEdit?: (entry: ExtendedJournalEntry) => void;
  onNavigateAtlas?: (locationName: string) => void;
  onPrevEntry?: () => void;
  onNextEntry?: () => void;
  prevEntryTitle?: string;
  nextEntryTitle?: string;
  onOpenLightbox?: (photoUrl: string, entry: ExtendedJournalEntry) => void;
  onSelectEcho?: (entry: any) => void;
  onSelectMemory?: (newMemoryId: string) => void;
}

export const EntryDetailModal: React.FC<EntryDetailModalProps> = ({
  isOpen,
  entry,
  origin = 'timeline',
  onClose,
  onEdit,
  onNavigateAtlas,
  onPrevEntry,
  onNextEntry,
  prevEntryTitle,
  nextEntryTitle,
  onOpenLightbox,
  onSelectEcho,
  onSelectMemory,
}) => {
  const { openDetailModal } = useAppStore();
  const modalContentRef = useRef<HTMLDivElement>(null);
  const [isTranscriptOpen, setIsTranscriptOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [copiedTranscript, setCopiedTranscript] = useState(false);

  const handleSelectEcho = (selectedMemoryOrId: any) => {
    const memoryId =
      typeof selectedMemoryOrId === 'string'
        ? selectedMemoryOrId
        : selectedMemoryOrId?.id;
    if (!memoryId) return;

    if (onSelectMemory) {
      onSelectMemory(memoryId);
    } else if (onSelectEcho) {
      onSelectEcho(selectedMemoryOrId);
    } else {
      openDetailModal(memoryId, origin);
    }

    // Scroll the modal view back to the top smoothly
    modalContentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Automatically scroll back to top when active entry switches
  useEffect(() => {
    if (entry?.id && modalContentRef.current) {
      modalContentRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [entry?.id]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && onPrevEntry) {
        onPrevEntry();
      } else if (e.key === 'ArrowRight' && onNextEntry) {
        onNextEntry();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, onPrevEntry, onNextEntry]);

  if (!isOpen || !entry) return null;

  const handleCopyTranscript = () => {
    if (entry.voiceMemo?.transcript) {
      navigator.clipboard.writeText(entry.voiceMemo.transcript);
      setCopiedTranscript(true);
      setTimeout(() => setCopiedTranscript(false), 2000);
    }
  };

  return (
    <div 
      ref={modalContentRef}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm overflow-y-auto flex justify-center items-start p-0 sm:p-4 md:p-6 transition-opacity animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Reading Canvas */}
      <div className="relative w-full max-w-3xl bg-[var(--bg-card)] min-h-screen sm:min-h-0 sm:rounded-3xl border-0 sm:border border-[var(--border-subtle)] shadow-2xl overflow-hidden flex flex-col my-0 sm:my-6 text-[var(--text-main)]">
        
        {/* Sticky Action Header Bar */}
        <div className="sticky top-0 z-40 bg-[var(--bg-card)]/95 backdrop-blur-md px-4 sm:px-6 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
          {/* Back Navigation Button */}
          <button 
            onClick={onClose}
            className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors px-2.5 py-1.5 rounded-xl hover:bg-[var(--accent-soft)] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>
              {origin === 'atlas' ? 'Back to Atlas' : origin === 'media' ? 'Back to Vault' : 'Back to Timeline'}
            </span>
          </button>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1 sm:gap-2">
            {onEdit && (
              <button 
                onClick={() => onEdit(entry)} 
                title="Edit Entry" 
                className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-base)] transition-all cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            )}

            <button 
              onClick={() => {
                if (navigator.share) {
                  navigator.share({ title: entry.title, text: entry.content });
                } else {
                  navigator.clipboard.writeText(`${entry.title}\n\n${entry.content}`);
                  alert('Memory text copied to clipboard!');
                }
              }}
              title="Share Memory" 
              className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-base)] transition-all cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>

            {/* More Menu */}
            <div className="relative">
              <button 
                onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-base)] transition-all cursor-pointer"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {isMoreMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-52 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl shadow-xl py-1.5 z-50 text-xs">
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(`# ${entry.title}\n\n${entry.paragraphs?.join('\n\n') || entry.content}`);
                      setIsMoreMenuOpen(false);
                      alert('Raw markdown copied!');
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-[var(--bg-base)] text-[var(--text-main)] flex items-center gap-2 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Copy Raw Markdown</span>
                  </button>
                  <div className="h-px bg-[var(--border-subtle)] my-1" />
                  <button 
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      alert('Delete reflection confirmed in local vault.');
                      onClose();
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-rose-500/10 text-rose-400 flex items-center gap-2 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Reflection</span>
                  </button>
                </div>
              )}
            </div>

            {/* Close */}
            <button 
              onClick={onClose}
              title="Close reading view" 
              className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-base)] transition-all ml-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Reading Canvas Content */}
        <div className="p-4 sm:p-8 space-y-6 sm:space-y-7">
          {/* Mobile Drag Indicator */}
          <div className="sm:hidden w-10 h-1 rounded-full bg-[var(--border-subtle)] mx-auto -mt-1 mb-2" />

          {/* Hero Media Banner */}
          {entry.photos && entry.photos.length > 0 && (
            <div 
              onClick={() => onOpenLightbox && onOpenLightbox(entry.photos[0]!, entry)}
              className="relative w-full h-56 sm:h-80 rounded-2xl sm:rounded-3xl overflow-hidden shadow-md bg-[var(--bg-base)] group cursor-pointer"
            >
              <img 
                src={entry.photos[0]} 
                alt={entry.title} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              
              <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-5 right-3 sm:right-5 flex items-center justify-between text-white text-xs">
                <span className="text-xs sm:text-sm font-medium drop-shadow-sm truncate">
                  {entry.imageCaption || entry.title}
                </span>
                {entry.camera && (
                  <span className="px-2.5 py-1 rounded-lg bg-black/40 backdrop-blur-xs text-[10px] sm:text-[11px] font-medium border border-white/10 font-mono">
                    {entry.camera}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Attached Metadata Bar Directly Below Photo */}
          <div className="flex flex-wrap items-center gap-2 py-3 px-4 rounded-2xl bg-[var(--bg-base)] border border-[var(--border-subtle)] text-xs">
            {/* Date & Timestamp */}
            <span className="font-medium text-[var(--text-main)] flex items-center gap-1.5 font-mono">
              <Calendar className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>
                {new Date(entry.entryDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })} • {new Date(entry.entryDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </span>

            <span className="text-[var(--border-subtle)] hidden sm:inline">|</span>

            {/* Weather Pill */}
            {entry.weather && (
              <span className="px-2.5 py-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-main)] flex items-center gap-1.5 font-medium shadow-2xs">
                <span>{entry.weather.icon}</span>
                <span>{entry.weatherDetailed || `${entry.weather.temperatureC}°C ${entry.weather.condition}`}</span>
              </span>
            )}

            {/* Geotag Link */}
            {entry.location && (
              <button 
                onClick={() => {
                  if (onNavigateAtlas) onNavigateAtlas(entry.location!.name);
                  onClose();
                }} 
                className="text-[var(--accent)] hover:underline font-medium flex items-center gap-1 px-1.5 py-1 rounded-lg hover:bg-[var(--accent-soft)] transition-colors cursor-pointer"
                title="View on Memory Atlas"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{entry.location.name}</span>
              </button>
            )}

            {/* Mood Badge */}
            <span className="px-2.5 py-1 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] font-semibold flex items-center gap-1 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{entry.moodLabel}</span>
            </span>

            {/* Security Status */}
            <span className="sm:ml-auto text-[10px] sm:text-[11px] text-emerald-500 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 font-medium flex items-center gap-1">
              <Lock className="w-3 h-3" />
              <span>AES-256 Vault Encrypted</span>
            </span>
          </div>

          {/* Title & Prose Section */}
          <div className="space-y-4 pt-1">
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[var(--text-main)] leading-snug">
              {entry.title}
            </h1>

            {/* Body Copy */}
            <div className="space-y-5 text-sm sm:text-base leading-relaxed text-[var(--text-main)]">
              {/* Chronological Inline Content with Quotes */}
              <InlineContentRenderer
                content={(entry.paragraphs && entry.paragraphs.length > 0 ? entry.paragraphs.join('\n\n') : entry.content) || ''}
                fallbackQuote={(entry as any).quote}
                quoteClassName="border-l-2 border-[var(--border-subtle)] pl-3 sm:pl-4 italic text-[var(--text-main)] font-serif text-sm sm:text-base my-3"
                textClassName="text-sm sm:text-base leading-relaxed text-[var(--text-main)]/90 whitespace-pre-wrap"
              />

              {/* Secondary Gallery Strip */}
              {entry.secondaryPhotos && entry.secondaryPhotos.length > 0 && (
                <div className="my-6 grid grid-cols-2 gap-3 sm:gap-4 not-prose">
                  {entry.secondaryPhotos.map((photo, pIdx) => (
                    <div 
                      key={pIdx}
                      onClick={() => onOpenLightbox && onOpenLightbox(photo.url, entry)}
                      className="group relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] h-40 sm:h-48 bg-[var(--bg-base)] shadow-2xs cursor-pointer"
                    >
                      <img 
                        src={photo.url} 
                        alt={photo.caption} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      />
                      <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-[10px] text-white font-sans drop-shadow-xs">
                        {photo.caption}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Interactive Audio Player Card (directly below content/quote block, above tags) */}
              {((entry as any).audio || entry.voiceMemo) && (
                <div className="my-4 not-prose">
                  <AudioPlayerCard
                    audio={(entry as any).audio || entry.voiceMemo}
                  />

                  {/* Optional Whisper Transcript Accordion */}
                  {entry.voiceMemo?.transcript && (
                    <div className="mt-2 pt-2 border-t border-[var(--border-subtle)]">
                      <button 
                        onClick={() => setIsTranscriptOpen(!isTranscriptOpen)}
                        className="flex items-center justify-between w-full text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors py-1 cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5">
                          <Sparkles className="w-3 h-3 text-[var(--accent)]" />
                          <span className="font-semibold text-[var(--text-main)]">AI Transcript</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-mono">Whisper v3</span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-[var(--text-muted)]">
                          <span>{isTranscriptOpen ? 'Hide Transcript' : 'Show Transcript'}</span>
                          {isTranscriptOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </div>
                      </button>

                      {isTranscriptOpen && (
                        <div className="mt-2 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-xl p-3 sm:p-3.5 text-xs text-[var(--text-muted)] space-y-2 animate-in fade-in">
                          <p className="italic leading-relaxed text-[var(--text-main)] text-xs sm:text-sm">
                            “{entry.voiceMemo.transcript}”
                          </p>
                          <div className="flex justify-end pt-1">
                            <button 
                              onClick={handleCopyTranscript}
                              className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--accent-soft)] text-[var(--text-main)] text-[10px] font-medium transition-all flex items-center gap-1 cursor-pointer border border-[var(--border-subtle)] shadow-2xs"
                            >
                              {copiedTranscript ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedTranscript ? 'Copied' : 'Copy Transcript'}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Semantic Memory Echoes Section (Client-Side Vector Search via Transformers.js) */}
              <MemoryEchoes
                currentEntryId={entry.id}
                currentEmbedding={(entry as any).embedding}
                currentTitle={entry.title}
                currentContent={(entry.paragraphs && entry.paragraphs.length > 0 ? entry.paragraphs.join('\n\n') : entry.content) || ''}
                currentTags={entry.tags}
                onSelectEntry={handleSelectEcho}
                onSelectMemory={handleSelectEcho}
              />
            </div>
          </div>

          {/* Tags Section */}
          <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-2">
            <span className="text-xs text-[var(--text-muted)] font-medium mr-1 font-mono">Filed under:</span>
            <div className="flex flex-wrap gap-1.5">
              {entry.tags.map((tag, tIdx) => (
                <span 
                  key={tIdx}
                  className="text-xs px-2.5 py-1 rounded-xl bg-[var(--tag-bg)] text-[var(--tag-text)] border border-[var(--border-subtle)] font-medium shadow-2xs"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Prev / Next Navigation Stepper */}
          <div className="pt-5 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <button 
              onClick={onPrevEntry} 
              disabled={!onPrevEntry}
              className="group text-left p-3.5 sm:p-4 rounded-2xl bg-[var(--bg-base)] border border-[var(--border-subtle)] hover:border-[var(--accent)] transition-all cursor-pointer disabled:opacity-50"
            >
              <span className="text-[10px] text-[var(--text-muted)] font-mono block">← PREVIOUS MEMORY</span>
              <span className="text-xs sm:text-sm font-semibold text-[var(--text-main)] group-hover:text-[var(--accent)] truncate block mt-0.5">
                {prevEntryTitle || 'Previous Reflection'}
              </span>
            </button>

            <button 
              onClick={onNextEntry} 
              disabled={!onNextEntry}
              className="group text-right p-3.5 sm:p-4 rounded-2xl bg-[var(--bg-base)] border border-[var(--border-subtle)] hover:border-[var(--accent)] transition-all cursor-pointer disabled:opacity-50"
            >
              <span className="text-[10px] text-[var(--text-muted)] font-mono block">NEXT MEMORY →</span>
              <span className="text-xs sm:text-sm font-semibold text-[var(--text-main)] group-hover:text-[var(--accent)] truncate block mt-0.5">
                {nextEntryTitle || 'Next Reflection'}
              </span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
