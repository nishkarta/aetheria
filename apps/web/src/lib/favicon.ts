import { THEME_PALETTES } from '@aetheria/core';

// Specific theme color mappings according to specification
export const THEME_FAVICON_COLORS = {
  sage: '#486553',
  sand: '#C2A68C',
  midnight: '#1E293B',
  nordic: '#557A95',
  terracotta: '#9E5A63',
  rose: '#9E5A63',
  lavender: '#7C6F9D',
  default: '#181A18',
  dark: '#181A18',
} as const;

export type ThemeKey = keyof typeof THEME_FAVICON_COLORS;

/**
 * Generates an SVG Data URI favicon containing the warm ivory celestial star emblem
 * and concentric zen waves on top of the given background accent color.
 */
export function generateFaviconDataUri(bgColor: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="7" fill="${bgColor}"/>
  <circle cx="16" cy="16" r="11" stroke="#FAF6EE" stroke-opacity="0.12" stroke-width="0.8" fill="none"/>
  <circle cx="16" cy="16" r="7.5" stroke="#FAF6EE" stroke-opacity="0.22" stroke-width="0.8" fill="none"/>
  <path d="M 16 5.5 C 16 11 13 16 7.5 16 C 13 16 16 21 16 26.5 C 16 21 19 16 24.5 16 C 19 16 16 11 16 5.5 Z" fill="#F8F6F0"/>
  <circle cx="16" cy="16" r="1.2" fill="#FFFFFF"/>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Resolves the primary accent hex color for a given theme ID and dark mode flag.
 */
export function resolveFaviconColor(themeId?: string, isDarkMode = true): string {
  const fallback = isDarkMode ? THEME_FAVICON_COLORS.dark : THEME_FAVICON_COLORS.sage;

  if (!themeId) {
    return fallback;
  }

  const normalized = themeId.toLowerCase().trim() as ThemeKey;

  // 1. Direct match in defined specification colors
  if (normalized in THEME_FAVICON_COLORS) {
    return THEME_FAVICON_COLORS[normalized];
  }

  // 2. Lookup in core THEME_PALETTES
  const palette = THEME_PALETTES.find((p) => p.id === (normalized as string));
  if (palette?.accent) {
    return palette.accent;
  }

  return fallback;
}

/**
 * Imperatively updates the document favicon and theme-color meta tag.
 */
export function applyFavicon(themeId?: string, isDarkMode = true) {
  if (typeof document === 'undefined') return;

  const color = resolveFaviconColor(themeId, isDarkMode);
  const dataUri = generateFaviconDataUri(color);

  // 1. Update or create <link rel="icon">
  let linkIcon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!linkIcon) {
    linkIcon = document.createElement('link');
    linkIcon.rel = 'icon';
    document.head.appendChild(linkIcon);
  }
  linkIcon.type = 'image/svg+xml';
  linkIcon.href = dataUri;

  // 2. Update or create <link rel="shortcut icon">
  let linkShortcut = document.querySelector<HTMLLinkElement>('link[rel="shortcut icon"]');
  if (linkShortcut) {
    linkShortcut.type = 'image/svg+xml';
    linkShortcut.href = dataUri;
  }

  // 3. Update or create <meta name="theme-color">
  let metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!metaTheme) {
    metaTheme = document.createElement('meta');
    metaTheme.name = 'theme-color';
    document.head.appendChild(metaTheme);
  }
  metaTheme.content = color;
}
