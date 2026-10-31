import { DbMemory } from './db';

export type CanonicalMood =
  | 'Sunny & Warm'
  | 'Cloudy & Pensive'
  | 'Overcast & Reflective'
  | 'Rainy & Melancholic';

export interface MoodDistributionItem {
  mood: CanonicalMood;
  label: string;
  emoji: string;
  count: number;
  percentage: number;
  color: string;
  barClass: string;
  textClass: string;
  bgLightClass: string;
}

export interface TagCount {
  tag: string;
  count: number;
}

export interface DayTrend {
  date: string;
  dayLabel: string;
  fullDateLabel: string;
  count: number;
  dominantMood?: string;
  moodIcon?: string;
}

/**
 * Normalizes varied mood strings into the 4 canonical mood categories.
 */
export function normalizeMood(rawMood?: string, score?: number): CanonicalMood {
  const lower = (rawMood || '').toLowerCase();

  if (
    lower.includes('sunny') ||
    lower.includes('warm') ||
    lower.includes('serene') ||
    lower.includes('joy') ||
    lower.includes('inspired') ||
    lower.includes('luminous') ||
    lower.includes('content')
  ) {
    return 'Sunny & Warm';
  }

  if (
    lower.includes('cloudy') ||
    lower.includes('pensive') ||
    lower.includes('ground') ||
    lower.includes('center') ||
    lower.includes('mindful') ||
    lower.includes('peaceful')
  ) {
    return 'Cloudy & Pensive';
  }

  if (
    lower.includes('overcast') ||
    lower.includes('slow') ||
    lower.includes('reflective') ||
    lower.includes('calm') ||
    lower.includes('contemplat')
  ) {
    return 'Overcast & Reflective';
  }

  if (
    lower.includes('rain') ||
    lower.includes('melanchol') ||
    lower.includes('heavy') ||
    lower.includes('sad') ||
    lower.includes('storm')
  ) {
    return 'Rainy & Melancholic';
  }

  if (typeof score === 'number') {
    if (score >= 4) return 'Sunny & Warm';
    if (score === 3) return 'Cloudy & Pensive';
    if (score === 2) return 'Overcast & Reflective';
    return 'Rainy & Melancholic';
  }

  return 'Sunny & Warm';
}

/**
 * Calculates percentage and count distribution for each of the 4 standard moods, ensuring the total is 100%.
 */
export function calculateMoodDistribution(memories: DbMemory[]): MoodDistributionItem[] {
  const counts: Record<CanonicalMood, number> = {
    'Sunny & Warm': 0,
    'Cloudy & Pensive': 0,
    'Overcast & Reflective': 0,
    'Rainy & Melancholic': 0,
  };

  for (const m of memories) {
    const canonical = normalizeMood(m.mood, m.moodScore);
    counts[canonical]++;
  }

  const total = memories.length;

  const metadata: Record<
    CanonicalMood,
    { emoji: string; color: string; barClass: string; textClass: string; bgLightClass: string; label: string }
  > = {
    'Sunny & Warm': {
      label: 'Sunny & Warm',
      emoji: '☀️',
      color: '#f59e0b',
      barClass: 'bg-amber-400 dark:bg-amber-500',
      textClass: 'text-amber-500 dark:text-amber-400',
      bgLightClass: 'bg-amber-500/15',
    },
    'Cloudy & Pensive': {
      label: 'Cloudy & Pensive',
      emoji: '🌤️',
      color: '#38bdf8',
      barClass: 'bg-sky-400 dark:bg-sky-500',
      textClass: 'text-sky-500 dark:text-sky-400',
      bgLightClass: 'bg-sky-500/15',
    },
    'Overcast & Reflective': {
      label: 'Overcast & Reflective',
      emoji: '☁️',
      color: '#94a3b8',
      barClass: 'bg-slate-400 dark:bg-slate-400',
      textClass: 'text-slate-500 dark:text-slate-400',
      bgLightClass: 'bg-slate-500/15',
    },
    'Rainy & Melancholic': {
      label: 'Rainy & Melancholic',
      emoji: '🌧️',
      color: '#818cf8',
      barClass: 'bg-indigo-400 dark:bg-indigo-500',
      textClass: 'text-indigo-500 dark:text-indigo-400',
      bgLightClass: 'bg-indigo-500/15',
    },
  };

  const keys: CanonicalMood[] = [
    'Sunny & Warm',
    'Cloudy & Pensive',
    'Overcast & Reflective',
    'Rainy & Melancholic',
  ];

  if (total === 0) {
    return keys.map((key) => ({
      mood: key,
      label: metadata[key].label,
      emoji: metadata[key].emoji,
      count: 0,
      percentage: 0,
      color: metadata[key].color,
      barClass: metadata[key].barClass,
      textClass: metadata[key].textClass,
      bgLightClass: metadata[key].bgLightClass,
    }));
  }

  // Calculate percentages and ensure exact 100% sum
  const rawPercentages = keys.map((key) => ({
    key,
    pct: (counts[key] / total) * 100,
    rounded: Math.floor((counts[key] / total) * 100),
  }));

  const sumRounded = rawPercentages.reduce((acc, curr) => acc + curr.rounded, 0);
  const remainder = 100 - sumRounded;

  // Distribute remainder to segments with highest fractional parts
  const sortedByFraction = [...rawPercentages].sort(
    (a, b) => (b.pct - b.rounded) - (a.pct - a.rounded)
  );

  for (let i = 0; i < remainder; i++) {
    const item = sortedByFraction[i % sortedByFraction.length];
    if (item) {
      item.rounded += 1;
    }
  }

  const finalPercentages = Object.fromEntries(
    rawPercentages.map((item) => [item.key, item.rounded])
  );

  return keys.map((key) => ({
    mood: key,
    label: metadata[key].label,
    emoji: metadata[key].emoji,
    count: counts[key],
    percentage: finalPercentages[key] || 0,
    color: metadata[key].color,
    barClass: metadata[key].barClass,
    textClass: metadata[key].textClass,
    bgLightClass: metadata[key].bgLightClass,
  }));
}

/**
 * Returns the top tags with their occurrence count.
 */
export function getTopTags(memories: DbMemory[], limit = 5): TagCount[] {
  const counts = new Map<string, number>();

  for (const m of memories) {
    if (!Array.isArray(m.tags)) continue;
    for (const rawTag of m.tags) {
      const clean = rawTag.trim().toLowerCase().replace(/^#/, '');
      if (!clean) continue;
      counts.set(clean, (counts.get(clean) || 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

/**
 * Returns daily reflection counts and dominant mood for the last 7 calendar days.
 */
export function getWeeklyTrend(memories: DbMemory[]): DayTrend[] {
  const result: DayTrend[] = [];
  const today = new Date();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0]!;
    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
    const fullDateLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    const dayMemories = memories.filter((m) => {
      const mDate = (m.date || m.createdAt || '').split('T')[0];
      return mDate === dateStr;
    });

    let dominantMood: string | undefined;
    let moodIcon: string | undefined;

    if (dayMemories.length > 0) {
      const first = dayMemories[0];
      moodIcon = first?.mood?.match(/[\p{Emoji}\u200d]+/u)?.[0] || '✨';
      dominantMood = first?.mood;
    }

    result.push({
      date: dateStr,
      dayLabel,
      fullDateLabel,
      count: dayMemories.length,
      dominantMood,
      moodIcon,
    });
  }

  return result;
}

/**
 * Calculates current active streak in consecutive days.
 */
export function calculateStreak(memories: DbMemory[]): number {
  if (memories.length === 0) return 0;

  const datesSet = new Set<string>();
  for (const m of memories) {
    const d = (m.date || m.createdAt || '').split('T')[0];
    if (d) datesSet.add(d);
  }

  const today = new Date();
  const todayStr = today.toISOString().split('T')[0]!;
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0]!;

  const currentCheck = datesSet.has(todayStr)
    ? today
    : datesSet.has(yesterdayStr)
    ? yesterday
    : null;

  if (!currentCheck) return 0;

  let streak = 0;
  const cursor = new Date(currentCheck);

  while (true) {
    const str = cursor.toISOString().split('T')[0]!;
    if (datesSet.has(str)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Returns distinct active reflection days.
 */
export function getActiveDaysCount(memories: DbMemory[]): number {
  const dates = new Set<string>();
  for (const m of memories) {
    const d = (m.date || m.createdAt || '').split('T')[0];
    if (d) dates.add(d);
  }
  return dates.size;
}
