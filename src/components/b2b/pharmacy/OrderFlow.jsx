import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const FLOW = [
  { label: 'Intake', align: 'text-left' },
  { label: 'Licensed clinician', align: 'text-center' },
  { label: '503A / 503B pharmacy', align: 'text-center' },
  { label: 'Status callbacks', align: 'text-right' },
];

const NODES = [16, 272, 528, 784];

/** Subtle animated order-flow graphic. Motion stops when the visitor asks for less. */
export default function OrderFlow() {
  const reduce = useReducedMotion();

  return (
    <div className="mt-10 border-t border-site-cream/10 pt-8">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-site-cream/40">Order flow</p>

      <svg
        viewBox="0 0 800 40"
        className="mt-5 w-full"
        role="img"
        aria-label="Order flow: intake, licensed clinician, 503A or 503B pharmacy, status callbacks"
        preserveAspectRatio="none"
      >
        <line x1="16" y1="20" x2="784" y2="20" stroke="rgba(243,239,228,0.15)" strokeWidth="1" />
        <motion.line
          x1="16"
          y1="20"
          x2="784"
          y2="20"
          stroke="#9A6B3F"
          strokeWidth="1"
          strokeDasharray="6 10"
          initial={{ strokeDashoffset: 0 }}
          animate={reduce ? { strokeDashoffset: 0 } : { strokeDashoffset: -32 }}
          transition={reduce ? { duration: 0 } : { duration: 2.2, repeat: Infinity, ease: 'linear' }}
        />
        {NODES.map((x) => (
          <circle key={x} cx={x} cy="20" r="4.5" fill="#1F2D27" stroke="#9A6B3F" strokeWidth="1.5" />
        ))}
      </svg>

      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
        {FLOW.map((item) => (
          <p key={item.label} className={`text-[11.5px] leading-snug text-site-cream/60 ${item.align}`}>
            {item.label}
          </p>
        ))}
      </div>

      <p className="mt-5 max-w-xl text-[11px] leading-relaxed text-site-cream/40">
        Status callbacks carry order state only. No clinical detail travels in a message body.
      </p>
    </div>
  );
}