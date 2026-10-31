import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Aetheria — Private Journal',
  description:
    'Private, offline-first encrypted journaling PWA with semantic echoes and mood analytics',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Aetheria',
  },
};

export const viewport: Viewport = {
  themeColor: '#161816',
  width: 'device-width',
  initialScale: 1,
};

const themeInitScript = `
  (function() {
    try {
      var saved = localStorage.getItem('aetheria-ui-settings');
      if (saved) {
        var parsed = JSON.parse(saved);
        var state = parsed.state || parsed;
        var theme = state.currentTheme || state.theme || 'sage';
        var isDarkMode = state.isDarkMode !== undefined ? Boolean(state.isDarkMode) : true;
        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.setAttribute('data-mode', isDarkMode ? 'dark' : 'light');
        if (isDarkMode) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }

        var colors = {
          sage: '#486553',
          sand: '#C2A68C',
          midnight: '#1E293B',
          nordic: '#557A95',
          terracotta: '#9E5A63',
          rose: '#9E5A63',
          lavender: '#7C6F9D',
          dark: '#181A18'
        };
        var color = colors[theme] || (isDarkMode ? '#181A18' : '#486553');
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="' + color + '"/><circle cx="16" cy="16" r="11" stroke="#FAF6EE" stroke-opacity="0.12" stroke-width="0.8" fill="none"/><circle cx="16" cy="16" r="7.5" stroke="#FAF6EE" stroke-opacity="0.22" stroke-width="0.8" fill="none"/><path d="M 16 5.5 C 16 11 13 16 7.5 16 C 13 16 16 21 16 26.5 C 16 21 19 16 24.5 16 C 19 16 16 11 16 5.5 Z" fill="#F8F6F0"/><circle cx="16" cy="16" r="1.2" fill="#FFFFFF"/></svg>';
        var dataUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        var link = document.querySelector('link[rel="icon"]');
        if (link) { link.href = dataUri; }
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) { meta.content = color; }
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head suppressHydrationWarning>
        <script
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
          suppressHydrationWarning
        />
      </head>
      <body className="min-h-screen bg-[var(--bg-base)] text-[var(--text-main)] antialiased">
        {children}
      </body>
    </html>
  );
}
