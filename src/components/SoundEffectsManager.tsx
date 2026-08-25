"use client";

import { useEffect } from 'react';

export function SoundEffectsManager() {
  useEffect(() => {
    // 1. Play aud1.mp3 when page loading finishes
    const playLoadSound = () => {
      const loadAudio = new Audio('/aud1.mp3');
      loadAudio.volume = 0.5;
      loadAudio.play().catch((err) => {
        // Autoplay may be restricted by browser until first user gesture
        console.log("Autoplay on load deferred until first user click:", err);
      });
    };

    playLoadSound();

    // 2. Play aud1.mp3 whenever any click happens across the website
    const handleGlobalClick = (event: MouseEvent) => {
      try {
        const clickAudio = new Audio('/aud1.mp3');
        clickAudio.volume = 0.6;
        clickAudio.currentTime = 0;
        clickAudio.play().catch(() => {
          // Ignore interaction errors
        });
      } catch (e) {
        // Ignore audio playback exceptions
      }
    };

    window.addEventListener('click', handleGlobalClick, { capture: true });

    return () => {
      window.removeEventListener('click', handleGlobalClick, { capture: true });
    };
  }, []);

  return null;
}
