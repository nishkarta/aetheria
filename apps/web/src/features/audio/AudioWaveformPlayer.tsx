'use client';

import React, { useState } from 'react';
import { Play, Pause, Sparkles, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';

interface AudioWaveformPlayerProps {
  title?: string;
  durationSeconds?: number;
  initialSeconds?: number;
  transcript?: string;
  spectrum?: number[];
  className?: string;
}

export const AudioWaveformPlayer: React.FC<AudioWaveformPlayerProps> = ({
  title = 'Voice Memo Reflection',
  durationSeconds = 165,
  initialSeconds = 74,
  transcript = 'The afternoon breeze through the window smelled of fresh eucalyptus. Sat down with a warm cup of herbal tea to pause and appreciate the quiet rhythm of today.',
  spectrum = [20, 45, 60, 30, 75, 90, 65, 40, 80, 100, 70, 50, 85, 60, 40, 55, 70, 95, 80, 45, 30, 65, 85, 50, 35, 60, 80, 95, 75, 40, 25, 50],
  className = '',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(initialSeconds);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [isTranscriptOpen, setIsTranscriptOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const formatSec = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleCycleSpeed = () => {
    if (playbackSpeed === 1.0) setPlaybackSpeed(1.5);
    else if (playbackSpeed === 1.5) setPlaybackSpeed(2.0);
    else setPlaybackSpeed(1.0);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`w-full max-w-xl mx-auto not-prose bg-zinc-900/90 border border-white/10 rounded-2xl p-4 sm:p-5 shadow-lg backdrop-blur-md text-white select-none transition-all ${className}`}>
      {/* Header Info */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-xl bg-emerald-950/70 text-emerald-400 border border-emerald-500/30 flex items-center justify-center text-xs shadow-2xs font-bold">
            🎙️
          </div>
          <div>
            <h5 className="text-xs font-semibold text-zinc-100">{title}</h5>
            <span className="text-[10px] text-zinc-400 font-mono">Encrypted Voice Note • 44.1kHz</span>
          </div>
        </div>
        <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono border border-emerald-500/20">
          AES-256 E2EE
        </span>
      </div>

      {/* Controls & Waveform */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setIsPlaying(!isPlaying)}
          className="w-10 h-10 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center shrink-0 shadow-md cursor-pointer"
        >
          {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 ml-0.5 fill-current" />}
        </button>

        {/* Scrubbable Waveform */}
        <div className="flex-1 relative flex items-center h-10 py-1" title="Scrub audio position">
          <div className="w-full flex items-center gap-[2px] sm:gap-[3px] h-full">
            {spectrum.map((h, i) => {
              const ratio = i / spectrum.length;
              const progressRatio = currentSec / durationSeconds;
              const isPlayed = ratio <= progressRatio;
              return (
                <div
                  key={i}
                  onClick={() => setCurrentSec(Math.round(ratio * durationSeconds))}
                  className="flex-1 h-full flex items-center justify-center relative cursor-pointer group/bar"
                >
                  <span
                    className={`w-full rounded-full transition-colors duration-150 ${
                      isPlayed ? 'bg-[var(--accent)]' : 'bg-white/15 group-hover/bar:bg-white/30'
                    }`}
                    style={{ height: `${h}%` }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Timer & Speed Button */}
        <div className="flex flex-col items-end gap-1 shrink-0 pl-1 font-mono">
          <span className="text-[11px] text-zinc-200 font-semibold tracking-tight">
            {formatSec(currentSec)} / {formatSec(durationSeconds)}
          </span>
          <button
            type="button"
            onClick={handleCycleSpeed}
            className="text-[10px] px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white transition-colors cursor-pointer border border-white/5"
          >
            {playbackSpeed}x
          </button>
        </div>
      </div>

      {/* Collapsible Transcript Accordion */}
      {transcript && (
        <div className="mt-3 pt-2.5 border-t border-white/10">
          <button
            type="button"
            onClick={() => setIsTranscriptOpen(!isTranscriptOpen)}
            className="flex items-center justify-between w-full text-[11px] font-medium text-zinc-300 hover:text-[var(--accent)] transition-colors py-1 cursor-pointer"
          >
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-[var(--accent)]" />
              <span className="font-semibold text-zinc-200">AI Transcript</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-mono">Whisper v3</span>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-zinc-400">
              <span>{isTranscriptOpen ? 'Hide' : 'Show Transcript'}</span>
              {isTranscriptOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </div>
          </button>

          {isTranscriptOpen && (
            <div className="mt-2 bg-white/5 border border-white/5 rounded-xl p-3 sm:p-3.5 text-xs text-zinc-300 space-y-2 animate-in fade-in">
              <p className="italic leading-relaxed text-zinc-200 text-xs sm:text-sm">
                “{transcript}”
              </p>
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-200 hover:text-white text-[10px] font-medium transition-all flex items-center gap-1 cursor-pointer border border-white/10 shadow-2xs"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
