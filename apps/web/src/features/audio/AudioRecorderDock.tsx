'use client';

import React, { useState, useEffect } from 'react';
import { Mic, Pause, Play, Trash2, Check } from 'lucide-react';

interface AudioRecorderDockProps {
  isRecording: boolean;
  onPauseToggle?: () => void;
  onDiscard?: () => void;
  onFinish?: (durationSeconds: number) => void;
}

export const AudioRecorderDock: React.FC<AudioRecorderDockProps> = ({
  isRecording,
  onPauseToggle,
  onDiscard,
  onFinish,
}) => {
  const [seconds, setSeconds] = useState(42);
  const [isPaused, setIsPaused] = useState(false);
  const bars = [25, 40, 60, 30, 80, 95, 70, 45, 85, 100, 65, 50, 90, 75, 35, 60, 80, 95, 70, 40, 25, 65, 85, 45];

  useEffect(() => {
    if (!isRecording || isPaused) return;
    const interval = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isRecording, isPaused]);

  if (!isRecording) return null;

  const formatTime = (s: number) => {
    const min = Math.floor(s / 60);
    const sec = s % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full bg-zinc-900/80 border border-emerald-500/30 backdrop-blur-md rounded-2xl p-3 sm:p-4 flex items-center justify-between gap-3 text-white shadow-lg animate-in fade-in">
      {/* Left Indicator */}
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
        <span className="text-xs font-mono font-semibold tracking-wider text-rose-300">
          REC {formatTime(seconds)}
        </span>
      </div>

      {/* Live Dynamic Waveform visualizer */}
      <div className="flex-1 flex items-center justify-center gap-1 h-8 px-2 max-w-xs">
        {bars.map((h, i) => (
          <span
            key={i}
            className="w-1 bg-gradient-to-t from-emerald-500 to-teal-300 rounded-full transition-all duration-150 animate-pulse"
            style={{
              height: isPaused ? '20%' : `${h}%`,
              animationDelay: `${i * 40}ms`,
            }}
          />
        ))}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => {
            setIsPaused(!isPaused);
            if (onPauseToggle) onPauseToggle();
          }}
          title={isPaused ? 'Resume' : 'Pause'}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-zinc-200 transition-colors cursor-pointer"
        >
          {isPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onDiscard}
          title="Discard voice memo"
          className="p-2 rounded-xl bg-white/10 hover:bg-rose-500/20 text-zinc-200 hover:text-rose-400 transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onFinish && onFinish(seconds)}
          title="Attach voice memo"
          className="p-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] shadow-xs transition-colors cursor-pointer"
        >
          <Check className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
