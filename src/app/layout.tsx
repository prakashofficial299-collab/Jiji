import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SoundEffectsManager } from '@/components/SoundEffectsManager';

export const metadata: Metadata = {
  title: 'JUSTCHILLJIJI 🧿 — Political Sociology AI Study & Exam Platform',
  description: "Jiji's personal AI study, mock interview, and exam preparation platform based on Political Sociology of India (451 pages).",
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#0d9488',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-stone-950 text-stone-100 min-h-screen selection:bg-teal-500 selection:text-stone-950 font-sans">
        <SoundEffectsManager />
        {children}
      </body>
    </html>
  );
}
