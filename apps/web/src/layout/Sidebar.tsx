'use client';

import React, { useState, useRef } from 'react';
import {
  BookOpen,
  Compass,
  Calendar as CalendarIcon,
  Image as ImageIcon,
  Sparkles,
  ShieldCheck,
  Feather,
  Download,
  Upload,
  Check,
  Loader2
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { BrandIcon } from '../components/brand';
import { exportVaultJson, importVaultJson } from '../lib/db';

export type PerspectiveView = 'timeline' | 'calendar' | 'atlas' | 'media' | 'insights' | 'wellbeing';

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
  const { isStandalone, triggerPWAInstall } = usePWAInstall();

  // Vault Backup & Restore State
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [backupStatus, setBackupStatus] = useState<{ text: string; isError?: boolean } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const res = await exportVaultJson();
      setBackupStatus({ text: `Exported ${res.count} reflections` });
      setTimeout(() => setBackupStatus(null), 3500);
    } catch {
      setBackupStatus({ text: 'Export failed', isError: true });
      setTimeout(() => setBackupStatus(null), 3500);
    } finally {
      setIsExporting(false);
    }
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsImporting(true);
    try {
      const res = await importVaultJson(file);
      setBackupStatus({ text: `Restored ${res.memoryCount} reflections!` });
      setTimeout(() => setBackupStatus(null), 4000);
    } catch (err: any) {
      setBackupStatus({ text: err?.message || 'Import failed', isError: true });
      setTimeout(() => setBackupStatus(null), 4000);
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <>
      {/* ================= DESKTOP SIDEBAR ================= */}
      <aside className="hidden md:flex w-64 border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] flex-col justify-between shrink-0 h-screen sticky top-0 shadow-xs z-30 select-none">
        <div className="p-5 flex flex-col gap-6">
          {/* Brand & Security Badge */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BrandIcon size={36} className="shadow-xs" />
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
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all cursor-pointer ${activeView === 'timeline'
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
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all cursor-pointer ${activeView === 'calendar'
                ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                : 'text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-main)]'
                }`}
            >
              <CalendarIcon className="w-4 h-4" />
              <span>Calendar</span>
            </button>

            <button
              onClick={() => onSelectView('atlas')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all cursor-pointer ${activeView === 'atlas'
                ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                : 'text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-main)]'
                }`}
            >
              <Compass className="w-4 h-4" />
              <span>Atlas / Footprints</span>
            </button>

            <button
              onClick={() => onSelectView('media')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all cursor-pointer ${activeView === 'media'
                ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                : 'text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-main)]'
                }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Media Vault</span>
            </button>

            <button
              onClick={() => onSelectView('wellbeing')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all cursor-pointer ${activeView === 'insights' || activeView === 'wellbeing'
                ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                : 'text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-main)]'
                }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Mood & Wellbeing</span>
            </button>

            {/* Divider above Install App */}
            <div className="pt-1.5 pb-0.5">
              <div className="border-t border-[var(--border-subtle)]" />
            </div>

            {/* Install App Button */}
            {isStandalone ? (
              <div className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[var(--text-muted)] opacity-70">
                <div className="flex items-center gap-3">
                  <span className="w-4 h-4 text-emerald-500 font-bold flex items-center justify-center text-xs">✓</span>
                  <span className="text-xs font-medium">PWA Installed</span>
                </div>
                <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--border-subtle)]">
                  Active
                </span>
              </div>
            ) : (
              <button
                onClick={triggerPWAInstall}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-main)] transition-colors border border-transparent hover:border-[var(--border-subtle)] cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <svg className="w-4 h-4 text-[var(--accent)] group-hover:scale-105 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  <span className="text-xs font-medium">Install App</span>
                </div>
                <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--border-subtle)]">
                  PWA
                </span>
              </button>
            )}

            {/* Divider below Install App */}
            <div className="pt-1.5 pb-0.5">
              <div className="border-t border-[var(--border-subtle)]" />
            </div>
          </nav>

          {/* Reflections Tags Section (attached directly below without extra border-t) */}
          <div className="-mt-3">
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

          {/* Vault Safeguard: One-Click JSON Backup & Restore */}
          <div className="pt-2">
            <div className="p-2.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--text-muted)] tracking-wider px-0.5">
                <span className="uppercase text-[10px]">Vault Backup</span>
                <span className="text-[9px] font-mono text-emerald-500 flex items-center gap-1 font-normal">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Mirror Active
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleExport}
                  disabled={isExporting}
                  title="Download JSON backup file"
                  className="px-2 py-1.5 rounded-xl bg-[var(--bg-base)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] text-[var(--text-main)] border border-[var(--border-subtle)] text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  {isExporting ? (
                    <Loader2 className="w-3 h-3 animate-spin text-[var(--accent)]" />
                  ) : (
                    <Download className="w-3 h-3 text-[var(--accent)]" />
                  )}
                  <span>Export</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isImporting}
                  title="Restore reflections & media from JSON file"
                  className="px-2 py-1.5 rounded-xl bg-[var(--bg-base)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] text-[var(--text-main)] border border-[var(--border-subtle)] text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  {isImporting ? (
                    <Loader2 className="w-3 h-3 animate-spin text-[var(--accent)]" />
                  ) : (
                    <Upload className="w-3 h-3 text-[var(--accent)]" />
                  )}
                  <span>Import</span>
                </button>
              </div>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileImport}
                accept=".json,application/json"
                className="hidden"
              />

              {backupStatus && (
                <div
                  className={`text-[10px] px-2 py-1 rounded-lg font-medium flex items-center gap-1.5 fade-in ${
                    backupStatus.isError
                      ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                      : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                  }`}
                >
                  <Check className="w-3 h-3 shrink-0" />
                  <span className="truncate">{backupStatus.text}</span>
                </div>
              )}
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
          className={`flex-1 py-1.5 flex flex-col items-center gap-0.5 text-[10px] transition-colors ${activeView === 'timeline' ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-muted)]'
            }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Timeline</span>
        </button>

        <button
          onClick={() => onSelectView('atlas')}
          className={`flex-1 py-1.5 flex flex-col items-center gap-0.5 text-[10px] transition-colors ${activeView === 'atlas' ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-muted)]'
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
          className={`flex-1 py-1.5 flex flex-col items-center gap-0.5 text-[10px] transition-colors ${activeView === 'calendar' ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-muted)]'
            }`}
        >
          <CalendarIcon className="w-4 h-4" />
          <span>Calendar</span>
        </button>

        <button
          onClick={() => onSelectView('media')}
          className={`flex-1 py-1.5 flex flex-col items-center gap-0.5 text-[10px] transition-colors ${activeView === 'media' ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-muted)]'
            }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span>Media</span>
        </button>
      </nav>
    </>
  );
};
