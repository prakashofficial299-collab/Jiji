"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface KuchiProps {
  chance?: number; // 0.0 to 1.0 appearance probability
  position?: 'flying' | 'peek' | 'corner';
}

export function Kuchi({ chance = 0.25, position = 'flying' }: KuchiProps) {
  const [shouldRender, setShouldRender] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [clicked, setClicked] = useState(false);

  useEffect(() => {
    // Determine random appearance
    const rand = Math.random();
    if (rand <= chance) {
      const timer = setTimeout(() => {
        setShouldRender(true);
      }, 2500 + Math.random() * 3000);
      return () => clearTimeout(timer);
    }
  }, [chance]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setClicked(true);
    confetti({
      particleCount: 25,
      spread: 60,
      origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight }
    });
    setTimeout(() => setClicked(false), 2000);
  };

  if (!shouldRender) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: '-15vw', y: '25vh', opacity: 0, scale: 0.8 }}
        animate={
          isHovered
            ? { scale: 1.1, rotate: 0 }
            : {
                x: ['-10vw', '45vw', '105vw'],
                y: ['25vh', '15vh', '35vh'],
                rotate: [-8, 8, -6, 6, 0],
                opacity: [0, 1, 1, 0.9, 0],
              }
        }
        transition={
          isHovered
            ? { duration: 0.3 }
            : {
                duration: 16,
                ease: 'easeInOut',
                repeat: Infinity,
                repeatDelay: 20,
              }
        }
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleClick}
        className="fixed z-30 cursor-pointer pointer-events-auto select-none group"
        style={{ width: 'clamp(70px, 8vw, 120px)', height: 'clamp(70px, 8vw, 120px)' }}
      >
        {/* Tiny Heart / Sparkle Popup on Hover or Click */}
        {(isHovered || clicked) && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: -10 }}
            className="absolute -top-8 left-1/2 -translate-x-1/2 bg-pink-500 text-white font-mono text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg flex items-center gap-1 whitespace-nowrap"
          >
            <Heart className="w-3 h-3 fill-white text-white" />
            <span>Kuchi 👋</span>
          </motion.div>
        )}

        {/* Avatar Graphic */}
        <div className="relative w-full h-full rounded-full border-2 border-pink-300/60 shadow-2xl overflow-hidden bg-pink-950/30 backdrop-blur-xs transition-transform group-hover:scale-105">
          <Image
            src="/kuchi.png"
            alt="Kuchi - Jiji's Little Star"
            fill
            className="object-cover object-top"
          />
        </div>

        {/* Tiny Winged Sparkle Trail */}
        <div className="absolute -bottom-1 -right-1 p-1 bg-amber-400 text-slate-950 rounded-full shadow-md">
          <Sparkles className="w-3 h-3" />
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
