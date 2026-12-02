'use client';

import { motion, useReducedMotion } from 'motion/react';
import { MOTION_DUR_SLOW, MOTION_EASE_OUT_EXPO } from '@/lib/motion';

interface MaskRevealProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'p';
}

export function MaskReveal({ text, className = '', as = 'h1' }: MaskRevealProps) {
  const prefersReduced = useReducedMotion();
  const words = text.split(' ');
  const Tag = as;

  if (prefersReduced) {
    return <Tag className={className}>{text}</Tag>;
  }

  const stagger = Math.min(0.045, 0.42 / Math.max(words.length, 1));

  return (
    <Tag aria-label={text} className={className}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          aria-hidden="true"
          className="inline-block overflow-hidden align-bottom"
        >
          <motion.span
            initial={{ y: '108%' }}
            animate={{ y: '0%' }}
            transition={{
              duration: MOTION_DUR_SLOW,
              delay: index * stagger,
              ease: MOTION_EASE_OUT_EXPO,
            }}
            className="inline-block will-change-transform"
          >
            {word}
            {index < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
