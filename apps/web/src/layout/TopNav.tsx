'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Search, Moon, Sun, ChevronDown, Check } from 'lucide-react';
import { THEME_PALETTES } from '@aetheria/core';
import { BrandIcon } from '../components/brand';

interface TopNavProps {
  currentTheme: string;
  onThemeChange: (themeId: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  perspectiveTitle?: string;
}

export const TopNav: React.FC<TopNavProps> = ({
  currentTheme,
  onThemeChange,
  isDarkMode,
  onToggleDarkMode,
  searchQuery,
  onSearchChange,
  perspectiveTitle = 'Timeline',
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeThemeObj = THEME_PALETTES.find((t) => t.id === currentTheme) || THEME_PALETTES[0]!;

  return (
    <header className="border-b border-[var(--border-subtle)] px-4 sm:px-8 py-3 safe-top flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 bg-[var(--bg-base)]/90 backdrop-blur-md sticky top-0 z-20">
      {/* Left side: Display only the active view title */}
      <div className="flex items-center justify-between gap-3 w-full sm:w-auto">
        <div className="flex items-center gap-2.5">
          <BrandIcon size={28} className="md:hidden shadow-xs" />
          <h2 className="text-base font-semibold tracking-tight text-[var(--text-main)]">
            {perspectiveTitle}
          </h2>
        </div>

        {/* Mobile Dark/Light quick switch */}
        <div className="flex items-center gap-2 sm:hidden">
          <button
            onClick={onToggleDarkMode}
            title="Toggle Light / Dark mode"
            className="p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] shadow-xs transition-transform active:scale-95 flex items-center justify-center cursor-pointer"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-[var(--text-main)]" />}
          </button>
        </div>
      </div>

      {/* Right side: Group together Search, Theme Dropdown, and Moon/Sun Toggle */}
      <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto">
        {/* Search memories... input field */}
        <div className="relative flex-1 sm:w-64 md:w-80 max-w-sm">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search memories..."
            className="w-full bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[var(--accent)] text-[var(--text-main)] placeholder-[var(--text-muted)] shadow-xs transition-all focus:ring-2 focus:ring-[var(--accent)]/10"
          />
          <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-2.5" />
        </div>

        {/* Compact Sage theme dropdown */}
        <div className="relative shrink-0" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="px-2.5 py-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text-main)] shadow-xs flex items-center gap-2 cursor-pointer transition-all active:scale-95"
            title="Choose color theme"
          >
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs"
              style={{ backgroundColor: activeThemeObj.dotColor }}
            />
            <span className="capitalize">{activeThemeObj.name.split(' ')[0]}</span>
            <ChevronDown className="w-3 h-3 text-[var(--text-muted)] transition-transform duration-200" />
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-xl p-1.5 z-50 text-xs fade-in">
              <div className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold text-[var(--text-muted)]">
                Color Theme
              </div>
              {THEME_PALETTES.map((theme) => {
                const isSelected = theme.id === currentTheme;
                return (
                  <button
                    key={theme.id}
                    onClick={() => {
                      onThemeChange(theme.id);
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                        : 'text-[var(--text-main)] hover:bg-[var(--bg-base)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 rounded-full shrink-0 border border-white/20"
                        style={{ backgroundColor: theme.dotColor }}
                      />
                      <span>{theme.name.split(' ')[0]}</span>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[var(--accent)]" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Minimal Moon/Sun dark mode toggle button */}
        <button
          onClick={onToggleDarkMode}
          className="hidden sm:flex p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-[var(--text-muted)] hover:text-[var(--text-main)] shadow-xs transition-transform active:scale-95 items-center justify-center shrink-0 cursor-pointer"
          title={isDarkMode ? 'Toggle Light mode' : 'Toggle Dark mode'}
          aria-label="Toggle Light / Dark mode"
        >
          {isDarkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-[var(--text-main)]" />}
        </button>
      </div>
    </header>
  );
};
