"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  BookOpen, 
  Sparkles, 
  FileText, 
  BrainCircuit, 
  Search as SearchIcon, 
  HelpCircle, 
  Sliders, 
  Flame, 
  GraduationCap, 
  X,
  Smile
} from 'lucide-react';
import { JIJI_PERSONALITY, getRandomItem, HumourLevel } from '@/lib/jiji-personality';

interface HeaderProps {
  onOpenSearch?: () => void;
  humourLevel?: HumourLevel;
  onHumourChange?: (level: HumourLevel) => void;
}

export function Header({ onOpenSearch, humourLevel = 'Jiji Mode', onHumourChange }: HeaderProps) {
  const pathname = usePathname();
  const [tagline, setTagline] = useState<string>('');
  const [clickCount, setClickCount] = useState<number>(0);
  const [easterEggMsg, setEasterEggMsg] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  useEffect(() => {
    setTagline(getRandomItem(JIJI_PERSONALITY.subtitles));
  }, []);

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const nextCount = clickCount + 1;
    setClickCount(nextCount);

    if (nextCount === 5) {
      setEasterEggMsg(JIJI_PERSONALITY.easterEggs.clicks5);
    } else if (nextCount === 10) {
      setEasterEggMsg(JIJI_PERSONALITY.easterEggs.clicks10);
    } else if (nextCount >= 20) {
      setEasterEggMsg(JIJI_PERSONALITY.easterEggs.clicks20);
    }

    if (nextCount >= 5) {
      setTimeout(() => setEasterEggMsg(null), 3500);
    }
  };

  const navLinks = [
    { href: '/', label: 'Dashboard', icon: GraduationCap },
    { href: '/study', label: 'Study AI', icon: Sparkles },
    { href: '/practice', label: 'Practice', icon: HelpCircle },
    { href: '/exam', label: 'Mock Test', icon: FileText, badge: 'Full' },
    { href: '/flashcards', label: 'Flashcards', icon: BrainCircuit },
    { href: '/teach', label: 'Teach Me', icon: BookOpen },
    { href: '/search', label: 'Search PDF', icon: SearchIcon },
    { href: '/admin', label: 'Admin', icon: Sliders },
  ];

  return (
    <header className="sticky top-0 z-40 bg-stone-900/90 backdrop-blur-md border-b border-stone-800 text-stone-100">
      {/* Top Banner */}
      <div className="bg-slate-950 px-4 py-1.5 border-b border-stone-800 text-[11px] font-mono flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-amber-400 font-bold">
            <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500 animate-pulse" />
            JIJI'S SURVIVAL STREAK: 7 DAYS
          </span>
          <span className="hidden sm:inline text-stone-400">|</span>
          <span className="hidden sm:inline text-stone-300 italic">{tagline}</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center gap-1 text-teal-400 hover:text-teal-300 transition-colors"
          >
            <Smile className="w-3.5 h-3.5" />
            <span>Mode: {humourLevel}</span>
          </button>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="relative">
          <Link 
            href="/"
            onClick={handleLogoClick}
            className="group flex items-center gap-2 text-decoration-none"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-teal-500 flex items-center justify-center text-slate-950 font-black text-xl shadow-md transition-transform group-hover:scale-105">
              J
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-extrabold text-lg tracking-tight text-white leading-none group-hover:text-amber-300 transition-colors">
                JUST CHILL JIJI <span className="text-sm">🧿</span>
              </span>
              <span className="font-mono text-[9px] text-teal-400 uppercase tracking-widest pt-0.5">
                Political Sociology AI
              </span>
            </div>
          </Link>

          {/* Easter Egg Message Floating Popover */}
          {easterEggMsg && (
            <div className="absolute top-12 left-0 z-50 bg-rose-950 text-rose-200 border border-rose-600/50 px-3.5 py-1.5 rounded-xl font-mono text-xs shadow-xl animate-bounce whitespace-nowrap">
              {easterEggMsg}
            </div>
          )}
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  isActive
                    ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                    : 'text-stone-300 hover:text-white hover:bg-stone-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{link.label}</span>
                {link.badge && (
                  <span className="ml-0.5 px-1.5 py-0.2 bg-teal-500 text-slate-950 text-[9px] font-mono font-bold rounded-full">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Quick Search Shortcut */}
        <div className="flex items-center gap-2">
          {onOpenSearch && (
            <button
              onClick={onOpenSearch}
              className="p-2 rounded-xl text-stone-400 hover:text-stone-100 hover:bg-stone-800 transition-colors"
              title="Search Textbook (Press /)"
            >
              <SearchIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile Nav Links Row */}
      <div className="md:hidden flex items-center gap-1 px-4 py-2 bg-stone-950 border-t border-stone-800 overflow-x-auto no-scrollbar text-xs font-mono">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
                isActive ? 'bg-amber-500/20 text-amber-300 font-bold' : 'text-stone-400'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-stone-900 border border-stone-800 rounded-3xl p-6 text-stone-100 shadow-2xl font-sans relative">
            <button
              onClick={() => setIsSettingsOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-stone-400 hover:text-white rounded-full bg-stone-800"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-bold font-serif mb-1">Jiji Personality Settings</h3>
            <p className="text-xs text-stone-400 mb-4">Choose how much sarcasm & affectionate roasting Jiji gets.</p>

            <div className="space-y-2 mb-6">
              {(['Minimal', 'Normal', 'Jiji Mode'] as HumourLevel[]).map((level) => (
                <button
                  key={level}
                  onClick={() => {
                    if (onHumourChange) onHumourChange(level);
                    setIsSettingsOpen(false);
                  }}
                  className={`w-full p-3 rounded-xl text-left border flex items-center justify-between text-xs font-semibold transition-all ${
                    humourLevel === level
                      ? 'bg-teal-500/20 border-teal-500 text-teal-300'
                      : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-700'
                  }`}
                >
                  <div>
                    <span className="block font-bold">{level}</span>
                    <span className="text-[10px] text-stone-400">
                      {level === 'Minimal' && 'Clean academic mode with rare commentary.'}
                      {level === 'Normal' && 'Balanced study helper with subtle humor.'}
                      {level === 'Jiji Mode' && 'Full Jiji mode: Sarcastic, affectionate, inside-jokes.'}
                    </span>
                  </div>
                  {humourLevel === level && <Sparkles className="w-4 h-4 text-teal-400" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
