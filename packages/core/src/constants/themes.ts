export interface ThemePalette {
  id: string;
  name: string;
  dotColor: string;
  accent: string;
  accentSoft: string;
  bgBase: string;
  bgCard: string;
}

export const THEME_PALETTES: ThemePalette[] = [
  {
    id: 'sage',
    name: 'Sage (Calm Green)',
    dotColor: '#4e6b50',
    accent: '#4e6b50',
    accentSoft: 'rgba(78, 107, 80, 0.12)',
    bgBase: '#f4f6f4',
    bgCard: '#ffffff',
  },
  {
    id: 'lavender',
    name: 'Lavender (Muted Purple)',
    dotColor: '#7c6a96',
    accent: '#7c6a96',
    accentSoft: 'rgba(124, 106, 150, 0.12)',
    bgBase: '#f6f4f8',
    bgCard: '#ffffff',
  },
  {
    id: 'terracotta',
    name: 'Terracotta (Warm Earth)',
    dotColor: '#b4624b',
    accent: '#b4624b',
    accentSoft: 'rgba(180, 98, 75, 0.12)',
    bgBase: '#fbf6f3',
    bgCard: '#ffffff',
  },
  {
    id: 'nordic',
    name: 'Nordic (Steel Blue)',
    dotColor: '#4f7285',
    accent: '#4f7285',
    accentSoft: 'rgba(79, 114, 133, 0.12)',
    bgBase: '#f3f6f8',
    bgCard: '#ffffff',
  },
];
