"use client";

let aud1Pool: HTMLAudioElement[] = [];
let aud2Pool: HTMLAudioElement[] = [];
const POOL_SIZE = 4;
let isUnlocked = false;

function createAudioInstance(src: string): HTMLAudioElement {
  const audio = new Audio(src);
  audio.preload = "auto";
  // Mobile Safari (iOS) compatibility attribute
  (audio as any).playsInline = true;
  return audio;
}

function getAudioFromPool(src: string): HTMLAudioElement {
  if (typeof window === "undefined") return new Audio(src);

  const pool = src.includes("aud1") ? aud1Pool : aud2Pool;
  if (pool.length === 0) {
    for (let i = 0; i < POOL_SIZE; i++) {
      pool.push(createAudioInstance(src));
    }
  }

  // Find an available audio instance that is currently paused or finished
  let available = pool.find((a) => a.paused || a.ended);
  if (!available) {
    available = createAudioInstance(src);
    pool.push(available);
  }
  return available;
}

export function unlockAudio() {
  if (isUnlocked || typeof window === "undefined") return;
  isUnlocked = true;

  try {
    // Unlock iOS Safari & Android WebAudio constraints on initial gesture
    const dummy1 = getAudioFromPool("/aud1.mp3");
    const dummy2 = getAudioFromPool("/aud2.mp3");

    dummy1.volume = 0.01;
    dummy2.volume = 0.01;

    const p1 = dummy1.play();
    if (p1 !== undefined) {
      p1.then(() => {
        dummy1.pause();
        dummy1.currentTime = 0;
        dummy1.volume = 0.6;
      }).catch(() => {});
    }

    const p2 = dummy2.play();
    if (p2 !== undefined) {
      p2.then(() => {
        dummy2.pause();
        dummy2.currentTime = 0;
        dummy2.volume = 0.6;
      }).catch(() => {});
    }
  } catch (e) {
    // Ignore audio initialization errors
  }
}

export function playAud1() {
  try {
    unlockAudio();
    const audio = getAudioFromPool("/aud1.mp3");
    audio.volume = 0.6;
    audio.currentTime = 0;
    const promise = audio.play();
    if (promise !== undefined) {
      promise.catch(() => {
        // Fallback for strict browser autoplay settings
      });
    }
  } catch (e) {
    // Ignore audio playback errors
  }
}

export function playAud2() {
  try {
    unlockAudio();
    const audio = getAudioFromPool("/aud2.mp3");
    audio.volume = 0.6;
    audio.currentTime = 0;
    const promise = audio.play();
    if (promise !== undefined) {
      promise.catch(() => {
        // Fallback for strict browser autoplay settings
      });
    }
  } catch (e) {
    // Ignore audio playback errors
  }
}

export function playBothSounds() {
  playAud1();
  setTimeout(() => {
    playAud2();
  }, 120);
}

export function playCorrectSound() {
  playAud1();
}

export function playWrongSound() {
  playAud2();
}
