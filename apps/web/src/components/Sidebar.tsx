'use client';

import React from 'react';
import { 
  BookOpen, 
  Compass, 
  Calendar as CalendarIcon, 
  Image as ImageIcon, 
  Sparkles, 
  ShieldCheck,
  Feather
} from 'lucide-react';

export type PerspectiveView = 'timeline' | 'calendar' | 'atlas' | 'media' | 'insights';

interface SidebarProps {
  activeView: PerspectiveView;
  onSelectView: (view: PerspectiveView) => void;
  onOpenWriteModal: () => void;
  onSelectTag?: (tag: string) => void;
  entryCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  onOpenWriteModal,
  onSelectTag,
  entryCount = 4,
}) => {
  return (
    <>
      {/* ================= DESKTOP SIDEBAR ================= */}
      <aside className="hidden md:flex w-64 border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] flex-col justify-between shrink-0 h-screen sticky top-0 shadow-xs z-30 select-none">
        <div className="p-5 flex flex-col gap-6">
          {/* Brand & Security Badge */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-[var(--accent)] text-[var(--accent-contrast)] flex items-center justify-center font-serif font-bold text-lg shadow-sm">
                ✦
              </div>
              <div>
                <h1 className="font-semibold text-base tracking-tight leading-none text-[var(--text-main)]">
                  Aetheria
                </h1>
                <span className="text-[11px] font-medium text-[var(--accent)] flex items-center gap-1.5 mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] opacity-80 animate-pulse"></span>{' '}
                  PWA Vault Active
                </span>
              </div>
            </div>
          </div>

          {/* Quick Action: Write Entry with Aesthetic Feather Pen */}
          <button
            onClick={onOpenWriteModal}
            className="w-full py-2.5 px-4 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] font-medium rounded-xl text-xs shadow-xs flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer"
          >
            <Feather className="w-4 h-4 -rotate-6" />
            <span>Write Entry</span>
          </button>

          {/* View Perspectives Navigation */}
          <nav className="space-y-1 text-xs font-medium">
            <button
              onClick={() => onSelectView('timeline')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                activeView === 'timeline'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-main)]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Timeline</span>
              <span className="ml-auto text-[11px] px-2 py-0.5 rounded-full bg-[var(--bg-card)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
                {entryCount}
              </span>
            </button>

            <button
              onClick={() => onSelectView('calendar')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                activeView === 'calendar'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-main)]'
              }`}
            >
              <CalendarIcon className="w-4 h-4" />
              <span>Calendar</span>
            </button>

            <button
              onClick={() => onSelectView('atlas')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                activeView === 'atlas'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-main)]'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>Atlas / Footprints</span>
            </button>

            <button
              onClick={() => onSelectView('media')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                activeView === 'media'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-main)]'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Media Vault</span>
            </button>

            <button
              onClick={() => onSelectView('insights')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                activeView === 'insights'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-main)]'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Mood & Wellbeing</span>
            </button>
          </nav>

          {/* Reflections Tags Section */}
          <div className="pt-4 border-t border-[var(--border-subtle)]">
            <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
              Reflections
            </span>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {['#calm', '#gratitude', '#travel', '#nature'].map((tag) => (
                <button
                  key={tag}
                  onClick={() => onSelectTag?.(tag)}
                  className="cursor-pointer text-xs px-2.5 py-1 rounded-lg bg-[var(--tag-bg)] text-[var(--tag-text)] border border-[var(--border-subtle)] hover:scale-105 transition-all"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* User Profile / Status Footer */}
        <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--bg-card)] flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-semibold flex items-center justify-center text-xs shrink-0 border border-[var(--border-subtle)]">
              NK
            </div>
            <div className="truncate">
              <div className="text-xs font-medium text-[var(--text-main)] truncate">Nishkarta</div>
              <div className="text-[10px] text-emerald-400 font-mono truncate flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> E2EE AES-256
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ================= MOBILE BOTTOM NAVIGATION DOCK ================= */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-sidebar)]/95 backdrop-blur-md border-t border-[var(--border-subtle)] px-2 py-1.5 flex items-center justify-around">
        <button
          onClick={() => onSelectView('timeline')}
          className={`flex-1 py-1.5 flex flex-col items-center gap-0.5 text-[10px] transition-colors ${
            activeView === 'timeline' ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-muted)]'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Timeline</span>
        </button>

        <button
          onClick={() => onSelectView('atlas')}
          className={`flex-1 py-1.5 flex flex-col items-center gap-0.5 text-[10px] transition-colors ${
            activeView === 'atlas' ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-muted)]'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Atlas</span>
        </button>

        {/* Center Aesthetic Feather Pen Floating Action Button */}
        <button
          onClick={onOpenWriteModal}
          aria-label="Write New Entry"
          className="w-12 h-12 -mt-5 rounded-2xl bg-[var(--accent)] text-[var(--accent-contrast)] shadow-lg shadow-[var(--accent)]/30 flex items-center justify-center active:scale-95 transition-all ring-4 ring-[var(--bg-base)] cursor-pointer"
        >
          <Feather className="w-5 h-5 -rotate-6" />
        </button>

        <button
          onClick={() => onSelectView('calendar')}
          className={`flex-1 py-1.5 flex flex-col items-center gap-0.5 text-[10px] transition-colors ${
            activeView === 'calendar' ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-muted)]'
          }`}
        >
          <CalendarIcon className="w-4 h-4" />
          <span>Calendar</span>
        </button>

        <button
          onClick={() => onSelectView('media')}
          className={`flex-1 py-1.5 flex flex-col items-center gap-0.5 text-[10px] transition-colors ${
            activeView === 'media' ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-muted)]'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span>Media</span>
        </button>
      </nav>
    </>
  );
};
