import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CROCHET_QUOTES } from '../../data/quotes';

export default function AnimatedYarnLoader({ onFinish }) {
  const [progress, setProgress] = useState(0);
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    // Progress counter animation
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => onFinish && onFinish(), 600);
          return 100;
        }
        return prev + 2;
      });
    }, 35);

    // Quote rotation
    const quoteInterval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % CROCHET_QUOTES.length);
    }, 1800);

    return () => {
      clearInterval(interval);
      clearInterval(quoteInterval);
    };
  }, [onFinish]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.8, ease: 'easeInOut' } }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FFFDF9] bg-crochet-texture px-4"
    >
      {/* Background Soft Pastel Glowing Blobs */}
      <div className="absolute top-1/4 left-10 w-72 h-72 bg-[#FFEECC] rounded-full filter blur-3xl opacity-60 animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-10 w-80 h-80 bg-[#FEBBCC] rounded-full filter blur-3xl opacity-40 animate-pulse-glow" />

      <div className="relative z-10 flex flex-col items-center text-center max-w-md">
        {/* Animated Yarn Ball & Heart Path */}
        <div className="relative w-32 h-32 mb-6 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="42"
              className="text-[#FFDDCC]"
              strokeWidth="6"
              stroke="currentColor"
              fill="transparent"
            />
            <motion.circle
              cx="50"
              cy="50"
              r="42"
              className="text-[#D66A8A]"
              strokeWidth="6"
              strokeDasharray="264"
              strokeDashoffset={264 - (264 * progress) / 100}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl">🧶</span>
            <span className="text-xs font-semibold text-[#D66A8A] mt-1">{progress}%</span>
          </div>
        </div>

        {/* Brand Name Header */}
        <h2 className="text-3xl font-serif font-bold text-[#3A2E2B] tracking-wide mb-1">
          Threads Of Wonder
        </h2>
        <p className="text-sm font-script text-[#D66A8A] text-xl mb-6">
          handmade with love ♡
        </p>

        {/* Animated Rotating Crochet Quote */}
        <div className="h-16 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={quoteIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <p className="text-sm text-[#7A6965] italic font-medium px-4">
                "{CROCHET_QUOTES[quoteIndex].quote}"
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Subtle Yarn Loop Line */}
        <div className="w-48 h-1 bg-[#FFDDCC] rounded-full overflow-hidden mt-4">
          <motion.div
            className="h-full bg-gradient-to-r from-[#FEBBCC] to-[#D66A8A]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </motion.div>
  );
}
