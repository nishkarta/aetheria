import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { applyFavicon } from '../lib/favicon';

export type AppTab = 'timeline' | 'calendar' | 'atlas' | 'media' | 'wellbeing' | 'insights';

export function applyThemeAndMode(theme: string, isDarkMode: boolean) {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.setAttribute('data-mode', isDarkMode ? 'dark' : 'light');
  if (isDarkMode) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  applyFavicon(theme, isDarkMode);
}

export interface AppState {
  // Theme & Appearance
  currentTheme: string;
  isDarkMode: boolean;
  setTheme: (theme: string) => void;
  setDarkMode: (isDark: boolean) => void;
  toggleDarkMode: () => void;

  // Navigation & Filtering
  activeTab: AppTab;
  searchQuery: string;
  activeTagFilter: string | null;
  selectedLocationFilter: string | null;

  // Modal States
  isNewMemoryModalOpen: boolean;
  activeLightboxIndex: number | null;
  activeDetailMemoryId: string | null;
  detailOrigin: 'atlas' | 'timeline' | 'calendar' | 'media';

  // Actions
  setActiveTab: (tab: AppTab) => void;
  setSearchQuery: (query: string) => void;
  setTagFilter: (tag: string | null) => void;
  setSelectedLocationFilter: (loc: string | null) => void;
  openEditorModal: () => void;
  closeEditorModal: () => void;
  openLightbox: (index: number) => void;
  closeLightbox: () => void;
  openDetailModal: (memoryId: string, origin?: 'atlas' | 'timeline' | 'calendar' | 'media') => void;
  closeDetailModal: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Theme & Appearance
      currentTheme: 'sage',
      isDarkMode: true,

      setTheme: (theme: string) => {
        set({ currentTheme: theme });
        applyThemeAndMode(theme, get().isDarkMode);
      },

      setDarkMode: (isDark: boolean) => {
        set({ isDarkMode: isDark });
        applyThemeAndMode(get().currentTheme, isDark);
      },

      toggleDarkMode: () => {
        const nextDark = !get().isDarkMode;
        set({ isDarkMode: nextDark });
        applyThemeAndMode(get().currentTheme, nextDark);
      },

      // Navigation & Filtering
      activeTab: 'timeline',
      searchQuery: '',
      activeTagFilter: null,
      selectedLocationFilter: null,

      // Modal States
      isNewMemoryModalOpen: false,
      activeLightboxIndex: null,
      activeDetailMemoryId: null,
      detailOrigin: 'timeline',

      // Actions
      setActiveTab: (tab) => set({ activeTab: tab }),
      setSearchQuery: (query) => set({ searchQuery: query }),
      setTagFilter: (tag) => set({ activeTagFilter: tag }),
      setSelectedLocationFilter: (loc) => set({ selectedLocationFilter: loc }),

      openEditorModal: () => set({ isNewMemoryModalOpen: true }),
      closeEditorModal: () => set({ isNewMemoryModalOpen: false }),

      openLightbox: (index) => set({ activeLightboxIndex: index }),
      closeLightbox: () => set({ activeLightboxIndex: null }),

      openDetailModal: (memoryIdOrObj: any, origin = 'timeline') => {
        const memoryId = typeof memoryIdOrObj === 'string' ? memoryIdOrObj : memoryIdOrObj?.id;
        set({ activeDetailMemoryId: memoryId, detailOrigin: origin });
      },
      closeDetailModal: () => set({ activeDetailMemoryId: null }),
    }),
    {
      name: 'aetheria-ui-settings',
      partialize: (state) => ({
        currentTheme: state.currentTheme,
        isDarkMode: state.isDarkMode,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyThemeAndMode(state.currentTheme, state.isDarkMode);
        }
      },
    }
  )
);
