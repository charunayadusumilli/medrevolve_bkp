import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/** Sentence-aware line splitting. Falls back to the whole string. */
function splitLines(text) {
  if (!text) return [];
  const parts = String(text).match(/[^.!?]+[.!?]+|\S[^.!?]*$/g);
  return (parts || [text]).map((s) => s.trim()).filter(Boolean);
}

/**
 * Typography as architecture: lines arrive one after another as the block enters
 * the viewport. Under reduced-motion the same text renders statically, fully legible,
 * with no transform or fade at all.
 */
export default function LineReveal({ text, className = '', lineClassName = '', as = 'p', delay = 0 }) {
  const reduce = useReducedMotion();
  const lines = splitLines(text);
  const Tag = as;

  if (reduce || lines.length === 0) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag className={className}>
      <motion.span
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, margin: '-12% 0px -12% 0px' }}
        variants={{ shown: { transition: { staggerChildren: 0.09, delayChildren: delay } } }}
        className="block"
      >
        {lines.map((line, i) => (
          <motion.span
            key={`${i}-${line.slice(0, 12)}`}
            variants={{ hidden: { opacity: 0, y: 12 }, shown: { opacity: 1, y: 0 } }}
            transition={{ duration: 0.7, ease: [0.22, 0.61, 0.36, 1] }}
            className={`block ${lineClassName}`}
          >
            {line}
          </motion.span>
        ))}
      </motion.span>
    </Tag>
  );
}