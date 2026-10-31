'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sparkles, 
  Flame, 
  BookOpen, 
  Calendar, 
  Tag, 
  Loader2, 
  RefreshCw, 
  ArrowUpRight,
  Heart,
  Compass
} from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, DbMemory } from '../../lib/db';
import { useAppStore } from '../../stores/useAppStore';
import { PageContainer } from '../../components/layout/PageContainer';
import { 
  calculateMoodDistribution, 
  getTopTags, 
  getWeeklyTrend, 
  calculateStreak, 
  getActiveDaysCount,
  MoodDistributionItem 
} from '../../lib/analytics';

interface MindfulDigestData {
  summaryNarrative: string;
  mindfulRecommendation: string;
  dominantTheme: string;
  generatedAt: string;
}

const LOCAL_STORAGE_DIGEST_KEY = 'aetheria_mindful_digest_cache';

export const InsightsView: React.FC = () => {
  const { openEditorModal } = useAppStore();

  // Reactive Dexie queries (reverse-chronological)
  const memories = useLiveQuery(async () => {
    const items = await db.memories.toArray();
    return items.sort((a, b) => {
      const timeA = new Date(a.date || a.createdAt || 0).getTime();
      const timeB = new Date(b.date || b.createdAt || 0).getTime();
      return timeB - timeA;
    });
  }) ?? [];

  // Analytics Computations
  const moodDistribution = useMemo(() => calculateMoodDistribution(memories), [memories]);
  const topTags = useMemo(() => getTopTags(memories, 6), [memories]);
  const weeklyTrend = useMemo(() => getWeeklyTrend(memories), [memories]);
  const streak = useMemo(() => calculateStreak(memories), [memories]);
  const activeDays = useMemo(() => getActiveDaysCount(memories), [memories]);

  // Dominant mood computation
  const dominantMood = useMemo<MoodDistributionItem>(() => {
    if (moodDistribution.length === 0) {
      return {
        mood: 'Sunny & Warm',
        label: 'Sunny & Warm',
        emoji: '☀️',
        count: 0,
        percentage: 0,
        color: '#f59e0b',
        barClass: 'bg-amber-400',
        textClass: 'text-amber-500',
        bgLightClass: 'bg-amber-500/15',
      };
    }
    return [...moodDistribution].sort((a, b) => b.count - a.count)[0]!;
  }, [moodDistribution]);

  // AI Mindful Digest State
  const [digest, setDigest] = useState<MindfulDigestData | null>(null);
  const [isGeneratingDigest, setIsGeneratingDigest] = useState<boolean>(false);
  const [digestError, setDigestError] = useState<string | null>(null);

  // Restore cached digest on client mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_DIGEST_KEY);
      if (saved) {
        setDigest(JSON.parse(saved));
      }
    } catch {}
  }, []);

  // AI Synthesis Trigger
  const handleGenerateDigest = async () => {
    if (memories.length === 0) return;
    setIsGeneratingDigest(true);
    setDigestError(null);

    const controller = new AbortController();
    const clientTimeoutId = setTimeout(() => {
      controller.abort();
    }, 28000); // 28s client-side abort window

    try {
      const payload = {
        entries: memories.slice(0, 10).map((m) => ({
          title: m.title,
          mood: m.mood,
          date: m.date || m.createdAt || '',
          tags: m.tags,
        })),
      };

      const res = await fetch('/api/ai/synthesize-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      let data: any = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok) {
        let cleanErrorMessage = data?.error || 'Unable to generate emotional synthesis at this time. Please try again.';
        try {
          if (typeof cleanErrorMessage === 'string' && cleanErrorMessage.startsWith('{')) {
            const parsed = JSON.parse(cleanErrorMessage);
            if (parsed?.error?.message) {
              cleanErrorMessage = parsed.error.message;
            }
          }
        } catch {}

        const isTimeout =
          res.status === 504 ||
          cleanErrorMessage.toLowerCase().includes('timed out') ||
          cleanErrorMessage.toLowerCase().includes('timeout');

        const errorMsg = isTimeout
          ? 'Synthesis timed out due to network latency. Please click Refresh to try again.'
          : cleanErrorMessage;

        setDigestError(errorMsg);
        return;
      }

      if (!data?.summaryNarrative) {
        setDigestError('Received an incomplete response from AI. Please click Refresh to try again.');
        return;
      }

      const newDigest: MindfulDigestData = {
        summaryNarrative: data.summaryNarrative,
        mindfulRecommendation: data.mindfulRecommendation,
        dominantTheme: data.dominantTheme,
        generatedAt: new Date().toISOString(),
      };

      setDigest(newDigest);
      localStorage.setItem(LOCAL_STORAGE_DIGEST_KEY, JSON.stringify(newDigest));
    } catch (err: any) {
      console.warn('AI Synthesis request failed:', err);
      const isTimeout =
        err?.name === 'AbortError' ||
        (typeof err?.message === 'string' &&
          (err.message.toLowerCase().includes('abort') ||
            err.message.toLowerCase().includes('timed out') ||
            err.message.toLowerCase().includes('timeout')));

      const friendlyMessage = isTimeout
        ? 'Synthesis timed out due to network latency. Please click Refresh to try again.'
        : 'Synthesis encountered a network issue. Please click Refresh to try again.';

      setDigestError(friendlyMessage);
    } finally {
      clearTimeout(clientTimeoutId);
      setIsGeneratingDigest(false);
    }
  };

  // Max count in weekly trend for scaling bars
  const maxDailyCount = useMemo(() => {
    const counts = weeklyTrend.map((d) => d.count);
    return Math.max(...counts, 1);
  }, [weeklyTrend]);

  const insightsActions = (
    <span className="text-xs text-[var(--text-muted)] font-medium">
      Emotional Horizon &amp; Patterns
    </span>
  );

  const insightsMeta = (
    <span className="text-[10px] px-2.5 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-muted)] font-mono flex items-center gap-1.5 shadow-2xs">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
      Local IndexedDB Vault
    </span>
  );

  return (
    <PageContainer actions={insightsActions} meta={insightsMeta} className="pb-20 md:pb-10 fade-in">
      {/* Empty State */}
      {memories.length === 0 ? (
        <div className="text-center py-16 px-6 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-3xl space-y-4 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center mx-auto text-xl font-bold shadow-2xs">
            🌱
          </div>
          <h3 className="text-base font-semibold text-[var(--text-main)]">
            Not enough reflections to synthesize yet. Record a few moments to unlock your wellbeing horizon.
          </h3>
          <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto leading-relaxed">
            Record your first moments to begin mapping your emotional weather, inner themes, and mindful cadence.
          </p>
          <button
            type="button"
            onClick={openEditorModal}
            className="px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-xs inline-flex items-center gap-1.5"
          >
            <span>+ Record First Reflection</span>
          </button>
        </div>
      ) : (
        <>
          {/* Row 1: KPI Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {/* Card 1: Total Reflections */}
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 sm:p-5 rounded-2xl shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between text-[11px] font-medium text-[var(--text-muted)]">
                <span>Total Reflections</span>
                <BookOpen className="w-4 h-4 text-[var(--accent)]" />
              </div>
              <div className="mt-3">
                <div className="text-2xl sm:text-3xl font-bold text-[var(--text-main)]">
                  {memories.length}{' '}
                  <span className="text-sm font-normal text-[var(--text-muted)]">
                    {memories.length === 1 ? 'reflection' : 'reflections'}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mt-1 font-mono">
                  {activeDays} active {activeDays === 1 ? 'day' : 'days'} logged
                </p>
              </div>
            </div>

            {/* Card 2: Dominant Mood */}
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 sm:p-5 rounded-2xl shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between text-[11px] font-medium text-[var(--text-muted)]">
                <span>Dominant Mood</span>
                <span className="text-base">{dominantMood.emoji}</span>
              </div>
              <div className="mt-3">
                <div className={`text-base sm:text-lg font-bold flex items-center gap-1.5 ${dominantMood.textClass}`}>
                  <span>{dominantMood.label}</span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mt-1 font-mono">
                  {dominantMood.percentage}% overall share ({dominantMood.count} {dominantMood.count === 1 ? 'entry' : 'entries'})
                </p>
              </div>
            </div>

            {/* Card 3: Mindful Streak */}
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 sm:p-5 rounded-2xl shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between text-[11px] font-medium text-[var(--text-muted)]">
                <span>Mindful Streak</span>
                <Flame className={`w-4 h-4 ${streak > 0 ? 'text-amber-500 fill-amber-500' : 'text-[var(--text-muted)]'}`} />
              </div>
              <div className="mt-3">
                <div className="text-2xl sm:text-3xl font-bold text-[var(--text-main)]">
                  {streak}{' '}
                  <span className="text-sm font-normal text-[var(--text-muted)]">
                    {streak === 1 ? 'day streak' : 'days streak'}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mt-1 font-mono">
                  {streak > 0 ? 'Mindful journaling rhythm sustained' : 'Pause and take a moment to reflect today'}
                </p>
              </div>
            </div>
          </div>

          {/* Row 2: Visual Mood Distribution */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 sm:p-6 rounded-3xl shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs sm:text-sm font-semibold text-[var(--text-main)]">
                  Mood Distribution
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Proportional balance across 4 canonical mood states
                </p>
              </div>
              <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-[var(--bg-base)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
                Total: 100%
              </span>
            </div>

            {/* Proportional Segmented Progress Bar */}
            <div className="w-full h-4 rounded-full overflow-hidden flex bg-[var(--bg-base)] border border-[var(--border-subtle)] p-0.5 shadow-inner">
              {moodDistribution.map((item) =>
                item.percentage > 0 ? (
                  <div
                    key={item.mood}
                    style={{ width: `${item.percentage}%` }}
                    className={`h-full transition-all duration-500 first:rounded-l-full last:rounded-r-full ${item.barClass}`}
                    title={`${item.label}: ${item.percentage}% (${item.count} ${item.count === 1 ? 'entry' : 'entries'})`}
                  />
                ) : null
              )}
            </div>

            {/* Interactive Grid Legend */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              {moodDistribution.map((item) => (
                <div
                  key={item.mood}
                  className="p-3 rounded-2xl bg-[var(--bg-base)] border border-[var(--border-subtle)] flex flex-col justify-between"
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-main)]">
                    <span className="text-sm">{item.emoji}</span>
                    <span className="truncate">{item.label}</span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className={`text-base font-bold ${item.textClass}`}>
                      {item.percentage}%
                    </span>
                    <span className="text-[10px] font-mono text-[var(--text-muted)]">
                      {item.count} {item.count === 1 ? 'entry' : 'entries'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Row 2B: Weekly Activity Trend & Top Themes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Weekly Activity Trend */}
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 sm:p-5 rounded-3xl shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs sm:text-sm font-semibold text-[var(--text-main)]">
                    Past 7 Days Activity
                  </h4>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Daily reflection frequency
                  </p>
                </div>
                <Calendar className="w-4 h-4 text-[var(--accent)]" />
              </div>

              {/* Bar Chart Container */}
              <div className="h-28 pt-4 flex items-end justify-between gap-2 px-2">
                {weeklyTrend.map((day) => {
                  const heightPercent = day.count > 0 ? Math.max((day.count / maxDailyCount) * 100, 15) : 4;
                  return (
                    <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5 group">
                      <span className="text-[9px] font-mono text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity">
                        {day.count}
                      </span>
                      <div className="w-full max-w-[28px] h-16 bg-[var(--bg-base)] rounded-lg overflow-hidden flex items-end p-0.5">
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className={`w-full rounded-md transition-all duration-300 ${
                            day.count > 0 ? 'bg-[var(--accent)]' : 'bg-transparent'
                          }`}
                          title={`${day.fullDateLabel}: ${day.count} ${day.count === 1 ? 'reflection' : 'reflections'}`}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-[var(--text-muted)]">
                        {day.dayLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top Themes & Topics */}
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 sm:p-5 rounded-3xl shadow-xs space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <h4 className="text-xs sm:text-sm font-semibold text-[var(--text-main)]">
                    Top Themes &amp; Topics
                  </h4>
                  <Tag className="w-4 h-4 text-[var(--accent)]" />
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  Recurring focal points and emotional themes
                </p>
              </div>

              {topTags.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] italic py-4">
                  No tags logged in your reflections yet.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2 pt-2">
                  {topTags.map(({ tag, count }) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[var(--bg-base)] border border-[var(--border-subtle)] text-xs text-[var(--text-main)] font-medium shadow-2xs"
                    >
                      <span className="text-[var(--accent)] font-semibold">#{tag}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[var(--bg-card)] text-[var(--text-muted)] font-mono border border-[var(--border-subtle)]">
                        {count}
                      </span>
                    </span>
                  ))}
                </div>
              )}

              <div className="text-[10px] text-[var(--text-muted)] font-mono pt-2 border-t border-[var(--border-subtle)]">
                💡 Tags help the semantic echoes algorithm connect resonating reflections.
              </div>
            </div>
          </div>

          {/* Row 3: "✨ Weekly Mindful Digest" */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[var(--bg-card)] via-[var(--bg-card)] to-[var(--accent-soft)]/20 border border-[var(--accent)]/30 p-5 sm:p-6 rounded-3xl shadow-md space-y-4">
            {/* Top Badge Header */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] flex items-center justify-center font-bold text-xs shadow-xs">
                  ✨
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-[var(--text-main)] tracking-tight">
                    Weekly Mindful Digest
                  </h3>
                  <span className="text-[10px] text-[var(--accent)] font-mono font-medium">
                    AI Emotional Synthesis • Gemini Flash
                  </span>
                </div>
              </div>

              {digest && (
                <button
                  type="button"
                  onClick={handleGenerateDigest}
                  disabled={isGeneratingDigest}
                  className="px-2.5 py-1 rounded-xl text-[11px] font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  title="Refresh synthesis with latest reflections"
                >
                  <RefreshCw className={`w-3 h-3 ${isGeneratingDigest ? 'animate-spin' : ''}`} />
                  <span>Refresh Synthesis</span>
                </button>
              )}
            </div>

            {/* Error banner with Retry action */}
            {digestError && (
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex flex-wrap items-center justify-between gap-2.5 text-xs text-amber-600 dark:text-amber-400 animate-in fade-in">
                <div className="flex items-center gap-2">
                  <span className="text-sm">⚠️</span>
                  <span>{digestError}</span>
                </div>
                <button
                  type="button"
                  onClick={handleGenerateDigest}
                  disabled={isGeneratingDigest}
                  className="px-3 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-700 dark:text-amber-300 font-semibold text-[11px] transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3 h-3 ${isGeneratingDigest ? 'animate-spin' : ''}`} />
                  <span>Retry</span>
                </button>
              </div>
            )}

            {/* Digest Body */}
            {isGeneratingDigest ? (
              <div className="py-8 flex flex-col items-center justify-center text-center space-y-2.5">
                <Loader2 className="w-6 h-6 text-[var(--accent)] animate-spin" />
                <p className="text-xs font-semibold text-[var(--text-main)]">
                  Synthesizing your emotional horizon...
                </p>
                <p className="text-[11px] text-[var(--text-muted)] italic max-w-sm">
                  Analyzing mood rhythm across your 5–10 recent entries without exposing private text.
                </p>
              </div>
            ) : digest ? (
              <div className="space-y-4 animate-fade-in">
                {/* Dominant Theme Pill */}
                {digest.dominantTheme && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] shadow-xs">
                    <span>Inner Theme:</span>
                    <span className="font-serif italic font-bold">"{digest.dominantTheme}"</span>
                  </div>
                )}

                {/* Narrative Paragraphs */}
                <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-[var(--text-main)]">
                  {digest.summaryNarrative
                    .split('\n\n')
                    .filter(Boolean)
                    .map((para, pIdx) => (
                      <p key={pIdx} className="leading-relaxed">
                        {para}
                      </p>
                    ))}
                </div>

                {/* Mindful Action Box */}
                {digest.mindfulRecommendation && (
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--bg-base)] border border-[var(--accent)]/30 space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
                      <span>💡 Mindfulness Micro-Practice</span>
                    </div>
                    <p className="text-xs text-[var(--text-main)] leading-relaxed italic">
                      "{digest.mindfulRecommendation}"
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)] font-mono pt-1">
                  <span>🔒 Privately synthesized from reflection metadata</span>
                  {digest.generatedAt && (
                    <span>
                      Synthesized:{' '}
                      {new Date(digest.generatedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-6 flex flex-col items-center justify-center text-center space-y-3 bg-[var(--bg-base)]/50 rounded-2xl p-4 border border-[var(--border-subtle)]">
                <Compass className="w-8 h-8 text-[var(--accent)] opacity-80" />
                <div className="space-y-1">
                  <h4 className="text-xs sm:text-sm font-semibold text-[var(--text-main)]">
                    Synthesize Mindful Insights
                  </h4>
                  <p className="text-[11px] text-[var(--text-muted)] max-w-md mx-auto leading-relaxed">
                    Gemini analyzes the emotional cadence of your last {Math.min(memories.length, 10)} reflections
                    to provide a warm synthesis and a targeted mindfulness micro-practice.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleGenerateDigest}
                  className="px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-xs inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Synthesize Mindful Insights</span>
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </PageContainer>
  );
};
