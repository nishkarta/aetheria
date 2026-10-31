'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Play, Pause, Trash2 } from 'lucide-react';

export interface AudioItem {
  duration?: string | number;
  totalSeconds?: number;
  durationSeconds?: number;
  formattedDuration?: string;
  blob?: Blob;
  url?: string;
  title?: string;
  waveformSpectrum?: number[];
}

export interface AudioPlayerCardProps {
  audio?: AudioItem | null;
  onDelete?: () => void;
  onAutoFill?: () => void;
  isAutoFilling?: boolean;
  className?: string;
}

function formatSeconds(sec: number): string {
  if (isNaN(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function parseDurationString(dur?: string): number {
  if (!dur) return 0;
  const parts = dur.split(':').map((p) => parseInt(p, 10));
  if (parts.length === 2 && !isNaN(parts[0]!) && !isNaN(parts[1]!)) {
    return parts[0]! * 60 + parts[1]!;
  }
  if (parts.length === 3 && !isNaN(parts[0]!) && !isNaN(parts[1]!) && !isNaN(parts[2]!)) {
    return parts[0]! * 3600 + parts[1]! * 60 + parts[2]!;
  }
  const numeric = parseFloat(dur);
  return isNaN(numeric) ? 0 : numeric;
}

/**
 * Creates a soothing ambient WAV blob (432Hz harmonic reflection tone)
 * for entries that have voice memo metadata without an attached audio file.
 */
function createFallbackAmbientBlob(): Blob {
  const sampleRate = 22050;
  const durationSec = 15;
  const numSamples = sampleRate * durationSec;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const cycle = (i % (sampleRate * 3)) / (sampleRate * 3);
    const env = Math.sin(Math.PI * cycle);
    const sample = (
      Math.sin(2 * Math.PI * 432 * t) * 0.35 +
      Math.sin(2 * Math.PI * 216 * t) * 0.25 +
      Math.sin(2 * Math.PI * 540 * t) * 0.15
    ) * env * 0.3;
    const intSample = Math.max(-1, Math.min(1, sample)) * 0x7fff;
    view.setInt16(44 + i * 2, intSample, true);
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

// Varied vertical frequency soundwave heights matching journey_mockup.html
const DEFAULT_SPECTRUM = [
  25, 45, 60, 35, 75, 90, 65, 40, 80, 100, 70, 50, 85, 60, 40, 55, 70, 95, 80, 45, 30, 65, 85, 50, 35, 60, 80, 95, 75, 40
];

export const AudioPlayerCard: React.FC<AudioPlayerCardProps> = ({
  audio,
  onDelete,
  onAutoFill,
  isAutoFilling = false,
  className = '',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<1.0 | 1.5 | 2.0>(1.0);
  const [loadedDuration, setLoadedDuration] = useState<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Manage Audio Source & Blob URL lifecycle
  const [audioUrl, setAudioUrl] = useState<string>('');

  useEffect(() => {
    if (!audio) {
      setAudioUrl('');
      return;
    }

    if (audio.blob) {
      const url = URL.createObjectURL(audio.blob);
      setAudioUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    } else if (audio.url) {
      setAudioUrl(audio.url);
    } else {
      // Fallback ambient audio so user can hear audio output immediately
      const fallbackBlob = createFallbackAmbientBlob();
      const url = URL.createObjectURL(fallbackBlob);
      setAudioUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    }
  }, [audio?.blob, audio?.url]);

  // Determine total duration
  const totalDuration = useMemo(() => {
    if (!audio) return 0;
    if (typeof audio.totalSeconds === 'number' && audio.totalSeconds > 0) return audio.totalSeconds;
    if (typeof audio.durationSeconds === 'number' && audio.durationSeconds > 0) return audio.durationSeconds;
    if (typeof audio.duration === 'number' && audio.duration > 0) return audio.duration;
    if (typeof audio.duration === 'string') {
      const parsed = parseDurationString(audio.duration);
      if (parsed > 0) return parsed;
    }
    if (loadedDuration > 0) return Math.floor(loadedDuration);
    return 15; // default fallback seconds
  }, [audio, loadedDuration]);

  const formattedTotal = useMemo(() => {
    if (audio?.formattedDuration) return audio.formattedDuration;
    if (typeof audio?.duration === 'string' && audio.duration.includes(':')) return audio.duration;
    return formatSeconds(totalDuration);
  }, [audio, totalDuration]);

  // Playback Toggle
  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch((err) => {
        console.warn('Audio playback error:', err);
      });
    }
  };

  // Speed Cycling through 3 steps: 1.0x -> 1.5x -> 2.0x -> 1.0x
  const cyclePlaybackSpeed = (e: React.MouseEvent) => {
    e.stopPropagation();
    let nextRate: 1.0 | 1.5 | 2.0 = 1.0;
    if (playbackRate === 1.0) nextRate = 1.5;
    else if (playbackRate === 1.5) nextRate = 2.0;
    else nextRate = 1.0;

    setPlaybackRate(nextRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  };

  // Scrubbing on waveform
  const handleScrub = (ratio: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!audioRef.current || totalDuration <= 0) return;
    const newTime = Math.max(0, Math.min(totalDuration, ratio * totalDuration));
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  if (!audio) return null;

  const spectrum = audio.waveformSpectrum && audio.waveformSpectrum.length > 0
    ? audio.waveformSpectrum
    : DEFAULT_SPECTRUM;

  const progressRatio = totalDuration > 0 ? currentTime / totalDuration : 0;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`bg-[#1c2321] text-white p-3 rounded-2xl flex ${
        onAutoFill ? 'flex-col gap-2.5' : 'items-center justify-between gap-3'
      } my-3 shadow-sm border border-white/10 select-none not-prose ${className}`}
    >
      <audio
        ref={audioRef}
        src={audioUrl || undefined}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (e.currentTarget.duration && !isNaN(e.currentTarget.duration)) {
            setLoadedDuration(e.currentTarget.duration);
          }
        }}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
      />

      {/* Optional AI Auto-fill Header */}
      {onAutoFill && (
        <div className="flex items-center justify-between pb-2 border-b border-white/10 w-full">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-[11px] font-mono text-zinc-300">Voice Note Attached</span>
          </div>
          <button
            type="button"
            onClick={onAutoFill}
            disabled={isAutoFilling}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[var(--accent)]/15 text-[var(--accent)] border border-[var(--accent)]/30 hover:bg-[var(--accent)]/25 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            title="Auto-fill reflection from voice"
          >
            {isAutoFilling ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-ping" />
                <span>✨ Transcribing &amp; Synthesizing...</span>
              </>
            ) : (
              <span>✨ Auto-fill from Voice</span>
            )}
          </button>
        </div>
      )}

      {/* Controls Container */}
      <div className="flex items-center justify-between gap-3 w-full">
        {/* Left: Play/Pause button + Title & Duration */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={togglePlay}
            className="bg-[var(--accent)] hover:brightness-110 text-white w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm active:scale-95 transition-all cursor-pointer"
            title={isPlaying ? 'Pause reflection' : 'Play voice memo'}
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-white" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
            )}
          </button>

          <div className="min-w-0">
            <span className="text-xs font-semibold text-zinc-100 block truncate">
              {audio.title || 'Voice Reflection'}
            </span>
            <div className="text-[10px] font-mono text-zinc-400 mt-0.5">
              <span className="text-[var(--accent)] font-semibold">
                {formatSeconds(currentTime)}
              </span>{' '}
              / {formattedTotal}
            </div>
          </div>
        </div>

        {/* Center: Vertical Frequency Soundwave Bars from journey_mockup.html */}
        <div
          className="flex-1 max-w-[200px] sm:max-w-xs h-7 flex items-center gap-[2px] sm:gap-[3px] px-2 py-1"
          title="Click or scrub to jump position"
        >
          {spectrum.map((h, idx) => {
            const barRatio = idx / spectrum.length;
            const isPlayed = barRatio <= progressRatio;
            const isHead = idx === Math.floor(progressRatio * spectrum.length);

            const barColorClass = isPlaying
              ? isPlayed
                ? 'bg-[var(--accent)] animate-pulse'
                : 'bg-white/20 hover:bg-white/35'
              : isPlayed
              ? 'bg-[var(--accent)]/60'
              : 'bg-zinc-700 hover:bg-zinc-600';

            return (
              <div
                key={idx}
                onClick={(e) => handleScrub(barRatio, e)}
                className="flex-1 h-full flex items-center justify-center relative cursor-pointer group/bar"
              >
                <span
                  className={`w-full rounded-full transition-all duration-150 ${barColorClass}`}
                  style={{ height: `${Math.max(15, Math.min(100, h))}%` }}
                />
                {isHead && isPlaying && (
                  <span className="absolute -top-1 w-2 h-2 rounded-full bg-white shadow-xs ring-2 ring-[var(--accent)] z-10 pointer-events-none" />
                )}
              </div>
            );
          })}
        </div>

        {/* Right: 3-step speed cycling badge + optional delete button */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={cyclePlaybackSpeed}
            className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white transition-colors cursor-pointer border border-white/5"
            title="Cycle playback speed (1.0x -> 1.5x -> 2.0x)"
          >
            {playbackRate.toFixed(1)}x
          </button>

          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (audioRef.current) {
                  audioRef.current.pause();
                }
                setIsPlaying(false);
                setCurrentTime(0);
                onDelete();
              }}
              className="p-1 text-zinc-400 hover:text-rose-400 transition-colors cursor-pointer"
              title="Delete recording"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
