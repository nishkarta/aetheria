import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Aetheria — Private Journal',
    short_name: 'Aetheria',
    description:
      'Privacy-first, offline-first encrypted journaling PWA with semantic echoes and mood analytics.',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#161816',
    theme_color: '#161816',
    categories: ['lifestyle', 'productivity', 'health'],
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}
