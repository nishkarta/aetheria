'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, Calendar, ArrowRight, Loader2, Compass } from 'lucide-react';
import { DbMemory } from '../../lib/db';
import { findSimilarMemories, ensureEmbeddingForMemory, indexMissingMemories, MemoryEchoMatch } from '../../lib/embeddings';

interface MemoryEchoesProps {
  currentEntryId: string;
  currentEmbedding?: number[];
  currentTitle: string;
  currentContent: string;
  currentTags?: string[];
  onSelectEntry?: (memory: DbMemory) => void;
  onSelectMemory?: (newMemoryId: string) => void;
}

export const MemoryEchoes: React.FC<MemoryEchoesProps> = ({
  currentEntryId,
  currentEmbedding,
  currentTitle,
  currentContent,
  currentTags = [],
  onSelectEntry,
  onSelectMemory,
}) => {
  const [echoes, setEchoes] = useState<MemoryEchoMatch[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isCancelled = false;

    async function computeEchoes() {
      if (!currentEntryId) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      try {
        // 1. Ensure current memory has a valid vector embedding
        let embedding = currentEmbedding;
        if (!embedding || embedding.length === 0) {
          embedding = await ensureEmbeddingForMemory({
            id: currentEntryId,
            title: currentTitle,
            content: currentContent,
            tags: currentTags,
          } as DbMemory);
        }

        if (isCancelled) return;

        // 2. Perform background indexing for other memories without embeddings
        // so that existing reflections can resonate with this one
        indexMissingMemories().catch(() => {});

        // 3. Find top 3 similar memories with cosine similarity > 0.35
        const matches = await findSimilarMemories(currentEntryId, embedding, 3, 0.35);

        if (!isCancelled) {
          setEchoes(matches);
        }
      } catch (err) {
        console.warn('[Aetheria Echoes] Unable to compute semantic echoes:', err);
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    computeEchoes();

    return () => {
      isCancelled = true;
    };
  }, [currentEntryId, currentEmbedding, currentTitle, currentContent]);

  if (isLoading) {
    return (
      <div className="my-5 p-4 rounded-2xl bg-[var(--bg-base)] border border-[var(--border-subtle)] space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent)]">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>✨ Listening for Resonating Echoes...</span>
        </div>
        <p className="text-[11px] text-[var(--text-muted)] italic">
          Inferring local embeddings via Transformers.js to find emotionally aligned memories...
        </p>
      </div>
    );
  }

  if (echoes.length === 0) {
    return null;
  }

  return (
    <div className="my-6 pt-5 border-t border-[var(--border-subtle)] space-y-3 not-prose">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--accent)]" />
          <h3 className="text-xs sm:text-sm font-semibold text-[var(--text-main)] tracking-tight">
            ✨ Resonating Echoes
          </h3>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-mono font-medium">
            Semantic Vector Search
          </span>
        </div>
        <span className="text-[11px] text-[var(--text-muted)] font-mono hidden sm:inline">
          {echoes.length} {echoes.length === 1 ? 'reflection' : 'reflections'} found
        </span>
      </div>

      <p className="text-xs text-[var(--text-muted)] leading-relaxed">
        Past journal entries that mirror the emotional cadence, themes, and realizations of this moment.
      </p>

      {/* Grid of Echo Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
        {echoes.map(({ memory, similarity }) => {
          const matchPercent = Math.round(similarity * 100);
          const snippet = (memory.content || '')
            .replace(/^>\s*.*/gm, '') // Strip markdown blockquotes from preview
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 110);

          const formattedDate = memory.date
            ? new Date(memory.date).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })
            : '';

          const handleCardClick = (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            if (onSelectMemory) {
              onSelectMemory(memory.id);
            } else if (onSelectEntry) {
              onSelectEntry(memory);
            }
          };

          return (
            <div
              key={memory.id}
              onClick={handleCardClick}
              className="group p-3.5 rounded-2xl bg-[var(--bg-base)] border border-[var(--border-subtle)] hover:border-[var(--accent)] transition-all cursor-pointer flex flex-col justify-between hover:shadow-xs active:scale-[0.99]"
            >
              <div>
                {/* Top Badge Row */}
                <div className="flex items-center justify-between gap-1 mb-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/20 font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
                    {matchPercent}% resonance
                  </span>
                  {formattedDate && (
                    <span className="text-[10px] text-[var(--text-muted)] font-mono flex items-center gap-1">
                      <Calendar className="w-2.5 h-2.5" />
                      {formattedDate}
                    </span>
                  )}
                </div>

                {/* Title */}
                <h4 className="text-xs font-semibold text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors line-clamp-1">
                  {memory.title || 'Untitled Memory'}
                </h4>

                {/* Preview Snippet */}
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed line-clamp-2 mt-1 italic">
                  "{snippet}{snippet.length >= 110 ? '...' : ''}"
                </p>
              </div>

              {/* Bottom Row */}
              <div className="pt-2.5 mt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-[10px]">
                <span className="text-[var(--text-muted)] truncate max-w-[120px]">
                  {memory.mood || '🌿 Reflective'}
                </span>
                <button
                  type="button"
                  onClick={handleCardClick}
                  className="text-[var(--accent)] hover:underline font-medium flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform cursor-pointer bg-transparent border-none p-0"
                >
                  Read Echo <ArrowRight className="w-2.5 h-2.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
