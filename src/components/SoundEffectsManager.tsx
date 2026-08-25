"use client";

import { useEffect } from 'react';
import { playBothSounds } from '@/lib/sound-effects';

export function SoundEffectsManager() {
  useEffect(() => {
    // 1. Play both aud1.mp3 & aud2.mp3 when page loading finishes
    playBothSounds();

    // 2. Play both aud1.mp3 & aud2.mp3 whenever any click happens across the website
    const handleGlobalClick = () => {
      playBothSounds();
    };

    window.addEventListener('click', handleGlobalClick, { capture: true });

    return () => {
      window.removeEventListener('click', handleGlobalClick, { capture: true });
    };
  }, []);

  return null;
}
