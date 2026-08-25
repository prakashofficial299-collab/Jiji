"use client";

export function playAud1() {
  try {
    const a = new Audio('/aud1.mp3');
    a.volume = 0.6;
    a.currentTime = 0;
    a.play().catch(() => {});
  } catch (e) {
    // Ignore audio errors
  }
}

export function playAud2() {
  try {
    const a = new Audio('/aud2.mp3');
    a.volume = 0.6;
    a.currentTime = 0;
    a.play().catch(() => {});
  } catch (e) {
    // Ignore audio errors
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
