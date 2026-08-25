"use client";

import { useEffect } from 'react';
import { playBothSounds, unlockAudio } from '@/lib/sound-effects';

export function SoundEffectsManager() {
  useEffect(() => {
    // 1. Initial attempt to play sound on page load
    playBothSounds();

    // 2. Multi-touch & click event listener for universal iOS (iPhone/iPad), Android, Mac, & PC support
    let lastInteractionTime = 0;

    const handleUserGesture = (e: Event) => {
      unlockAudio();

      // Debounce rapid duplicate touchstart + click sequence on mobile devices (within 100ms)
      const now = Date.now();
      if (now - lastInteractionTime < 80) return;
      lastInteractionTime = now;

      playBothSounds();
    };

    const options = { capture: true, passive: true };

    window.addEventListener('touchstart', handleUserGesture, options);
    window.addEventListener('pointerdown', handleUserGesture, options);
    window.addEventListener('click', handleUserGesture, options);

    return () => {
      window.removeEventListener('touchstart', handleUserGesture, options);
      window.removeEventListener('pointerdown', handleUserGesture, options);
      window.removeEventListener('click', handleUserGesture, options);
    };
  }, []);

  return null;
}
