import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Aetheria • Private Mindful Journal',
  description: 'Zero-knowledge, client-side encrypted personal sanctuary and mindful journaling companion.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased min-h-screen selection:bg-emerald-500/20 selection:text-emerald-300">
        {children}
      </body>
    </html>
  );
}
