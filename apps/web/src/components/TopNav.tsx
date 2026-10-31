'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Search, Moon, Sun, ChevronDown, Check } from 'lucide-react';
import { THEME_PALETTES } from '@aetheria/core';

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
    <header className="h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 sm:px-6 flex items-center justify-between shrink-0 sticky top-0 z-20 shadow-xs">
      {/* Left: Search Bar with breathing room */}
      <div className="flex items-center gap-3 flex-1 max-w-sm">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search reflections, tags, cities..."
            className="w-full bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-xl pl-9 pr-3 py-1.5 text-xs text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-all"
          />
        </div>
      </div>

      {/* Center: Perspective Label */}
      <div className="hidden lg:flex items-center gap-2">
        <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider font-mono">
          Perspective:
        </span>
        <span className="text-sm font-semibold text-[var(--text-main)]">
          {perspectiveTitle}
        </span>
      </div>

      {/* Right Controls: Streak, Theme Selector Dropdown, Moon/Sun Toggle */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Streak Pill */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-semibold">
          <span>🔥</span>
          <span>5 Days</span>
        </div>

        {/* Theme Selector Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] hover:bg-[var(--bg-card)] text-xs font-medium text-[var(--text-main)] transition-colors cursor-pointer"
            title="Choose Color Palette"
          >
            <span
              className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10 shadow-xs"
              style={{ backgroundColor: activeThemeObj.dotColor }}
            />
            <span className="hidden sm:inline capitalize">{activeThemeObj.name.split(' ')[0]}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)]" />
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-xl p-1.5 z-50 text-xs">
              <div className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold text-[var(--text-muted)] font-mono">
                Color Palette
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
                        className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10"
                        style={{ backgroundColor: theme.dotColor }}
                      />
                      <span>{theme.name}</span>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Standalone Dark/Light Toggle */}
        <button
          onClick={onToggleDarkMode}
          className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] hover:bg-[var(--bg-card)] text-[var(--text-main)] hover:text-[var(--accent)] transition-all cursor-pointer"
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle Dark/Light Mode"
        >
          {isDarkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
