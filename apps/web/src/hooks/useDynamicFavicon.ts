'use client';

import { useEffect } from 'react';
import { useAppStore } from '../stores/useAppStore';
import {
  THEME_FAVICON_COLORS,
  generateFaviconDataUri,
  resolveFaviconColor,
  applyFavicon,
} from '../lib/favicon';

export {
  THEME_FAVICON_COLORS,
  generateFaviconDataUri,
  resolveFaviconColor,
  applyFavicon,
};

/**
 * Hook to dynamically react to theme and dark mode changes and update
 * the browser favicon and theme color meta in real-time.
 */
export function useDynamicFavicon() {
  const currentTheme = useAppStore((state) => state.currentTheme);
  const isDarkMode = useAppStore((state) => state.isDarkMode);

  useEffect(() => {
    try {
      applyFavicon(currentTheme, isDarkMode);
    } catch (e) {
      console.warn('Failed to dynamically update favicon:', e);
    }
  }, [currentTheme, isDarkMode]);
}
