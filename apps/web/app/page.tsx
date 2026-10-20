'use client';

import React, { useState } from 'react';
import { Badge, Button } from '@aetheria/ui';
import { THEME_PALETTES, MOOD_OPTIONS, JournalEntry } from '@aetheria/core';
import { 
  BookOpen, 
  MapPin, 
  Calendar as CalendarIcon, 
  Image as ImageIcon, 
  Sparkles, 
  Mic, 
  ShieldCheck, 
  Feather,
  Clock,
  Compass,
  Lock
} from 'lucide-react';

const SAMPLE_ENTRIES: Partial<JournalEntry>[] = [
  {
    id: 'entry-1',
    title: 'Sunset Walk along the Shoreline',
    entryDate: '2026-10-20T17:45:00Z',
    moodScore: 4,
    moodLabel: 'Sunny / Peaceful',
    location: { name: 'San Francisco, CA', latitude: 37.7749, longitude: -122.4194 },
    weather: { temperatureC: 21, condition: 'Mild & Sunny', icon: '🌤️' },
    tags: ['#mindfulness', '#calm', '#nature'],
    photos: ['https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80'],
    isEncrypted: true,
  },
  {
    id: 'entry-2',
    title: 'Autumn Rain & Green Tea in Kyoto',
    entryDate: '2026-10-14T09:15:00Z',
    moodScore: 5,
    moodLabel: 'Luminous / Inspired',
    location: { name: 'Kyoto, Japan', latitude: 35.0116, longitude: 135.7681 },
    weather: { temperatureC: 16, condition: 'Soft Rain', icon: '🌧️' },
    tags: ['#teatime', '#kyoto', '#solitude'],
    photos: ['https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=80'],
    isEncrypted: true,
  },
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<'timeline' | 'atlas' | 'calendar' | 'media' | 'insights'>('timeline');
  const [currentTheme, setCurrentTheme] = useState(THEME_PALETTES[0]!.id);

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-base)] text-[var(--text-main)]">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] flex flex-col justify-between p-4 shrink-0">
        <div className="space-y-6">
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5 px-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-700/80 text-white flex items-center justify-center font-serif text-lg font-bold shadow-sm">
              Æ
            </div>
            <div>
              <h1 className="font-semibold text-sm tracking-wide text-zinc-100">Aetheria</h1>
              <span className="text-[10px] text-emerald-400 font-mono block">Zero-Knowledge E2EE</span>
            </div>
          </div>

          {/* Quick Action: New Memory Button */}
          <Button 
            className="w-full bg-emerald-700 hover:bg-emerald-600 text-white font-medium shadow-md flex items-center justify-center gap-2"
          >
            <Feather className="w-4 h-4" />
            <span>Write Reflection</span>
          </Button>

          {/* View Perspectives Navigation */}
          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab('timeline')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                activeTab === 'timeline'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Timeline Feed</span>
            </button>
            <button
              onClick={() => setActiveTab('atlas')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                activeTab === 'atlas'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>Memory Atlas (Map)</span>
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                activeTab === 'calendar'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
              }`}
            >
              <CalendarIcon className="w-4 h-4" />
              <span>Calendar Heatmap</span>
            </button>
            <button
              onClick={() => setActiveTab('media')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                activeTab === 'media'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Media Vault</span>
            </button>
            <button
              onClick={() => setActiveTab('insights')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                activeTab === 'insights'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Wellbeing Insights</span>
            </button>
          </nav>
        </div>

        {/* Security & Client-side encryption indicator */}
        <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2">
          <Badge variant="security" className="w-full justify-center">
            <Lock className="w-3 h-3 text-emerald-400" />
            <span>AES-256 E2EE Active</span>
          </Badge>
          <p className="text-[10px] text-zinc-500 text-center font-mono">
            Client-side only • No telemetry
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header Bar */}
        <header className="h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-card)] px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 font-mono">
              Perspective:
            </span>
            <span className="text-sm font-medium text-zinc-100 capitalize">
              {activeTab} View
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Selector */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/5 border border-white/10 text-xs">
              {THEME_PALETTES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setCurrentTheme(t.id)}
                  className={`w-5 h-5 rounded-full transition-transform ${
                    currentTheme === t.id ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: t.dotColor }}
                  title={t.name}
                />
              ))}
            </div>

            <Badge variant="accent">
              <span>🔥 5 Days Current Streak</span>
            </Badge>
          </div>
        </header>

        {/* Dynamic View Canvas */}
        <div className="flex-1 overflow-y-auto p-6 max-w-4xl w-full mx-auto space-y-6">
          {/* Welcome Banner */}
          <div className="p-6 rounded-3xl bg-zinc-900/60 border border-white/10 backdrop-blur-md relative overflow-hidden">
            <div className="relative z-10 space-y-2">
              <Badge variant="security">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Local-first Private Sanctuary
              </Badge>
              <h2 className="text-xl sm:text-2xl font-serif text-zinc-100 font-medium">
                Welcome to your quiet space, Nishkarta.
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-lg leading-relaxed">
                All memories, voice notes, and geolocation coordinates are stored in local storage and encrypted on-device with AES-256-GCM.
              </p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none p-4">
              <Feather className="w-48 h-48 text-emerald-400" />
            </div>
          </div>

          {/* Feed Preview */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 font-mono">
                Recent Reflections
              </h3>
              <span className="text-xs text-zinc-500">2 entries logged this week</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SAMPLE_ENTRIES.map((entry) => (
                <div
                  key={entry.id}
                  className="group p-5 rounded-2xl bg-zinc-900/70 border border-white/10 hover:border-emerald-500/40 transition-all shadow-md flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-zinc-500" />
                        {new Date(entry.entryDate!).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                      <span className="text-sm">{entry.weather?.icon}</span>
                    </div>

                    <h4 className="font-semibold text-base text-zinc-100 group-hover:text-emerald-300 transition-colors">
                      {entry.title}
                    </h4>

                    <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                      <MapPin className="w-3 h-3 text-emerald-400" />
                      <span>{entry.location?.name}</span>
                    </div>
                  </div>

                  {entry.photos && entry.photos[0] && (
                    <div className="w-full h-36 rounded-xl overflow-hidden relative">
                      <img
                        src={entry.photos[0]}
                        alt={entry.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/5">
                    {entry.tags?.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/5 text-zinc-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
