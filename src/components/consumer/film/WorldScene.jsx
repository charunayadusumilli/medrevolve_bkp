import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Original line-art scenes, one motif per lane world. Illustrative only:
 * no patients, no products, no before/after. Motion is slow and stops entirely
 * under reduced-motion, where the same drawing renders as a calm static frame.
 */

const FRAMES = [
  { x: 60, y: 74, w: 300, h: 372 },
  { x: 78, y: 96, w: 264, h: 336 },
  { x: 96, y: 118, w: 228, h: 300 },
  { x: 114, y: 140, w: 192, h: 264 },
  { x: 132, y: 162, w: 156, h: 228 },
  { x: 150, y: 184, w: 120, h: 192 },
];

export default function WorldScene({ scene = 'horizon', accent = 'text-site-rust', step = 0, className = '', label }) {
  const reduce = useReducedMotion();
  const frame = FRAMES[Math.min(step, FRAMES.length - 1)];
  const drift = (props) => (reduce ? {} : props);

  return (
    <figure className={`relative overflow-hidden border border-site-line bg-site-surface ${className}`}>
      <svg viewBox="0 0 420 520" role="img" aria-label={label || 'Abstract illustration of the care journey'} className="h-full w-full">
        <g stroke="currentColor" fill="none" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="text-site-moss">
          {/* Chapter frame: tightens as the film advances. Quiet wayfinding. */}
          <rect x={frame.x} y={frame.y} width={frame.w} height={frame.h} opacity="0.18" />

          {scene === 'horizon' && (
            <>
              <path d="M40 372h340" opacity="0.35" />
              <path d="M40 400h340" opacity="0.16" />
              <motion.circle
                cx="210" cy="332" r="54" className={accent} stroke="currentColor" opacity="0.55"
                {...drift({ animate: { cy: [332, 324, 332], opacity: [0.35, 0.6, 0.35] }, transition: { duration: 11, repeat: Infinity, ease: 'easeInOut' } })}
              />
              {[92, 128, 164].map((r, i) => (
                <motion.path key={r} d={`M${210 - r} 372a${r} ${r} 0 0 1 ${r * 2} 0`} opacity={0.14 + i * 0.06} strokeDasharray={i === 1 ? '2 9' : undefined} {...drift({ animate: { opacity: [0.08, 0.3, 0.08] }, transition: { duration: 11 + i * 2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.9 } })} />
              ))}
              <path d="M210 372v-58" opacity="0.3" />
              <path d="M150 372c22-16 98-16 120 0" opacity="0.28" />
            </>
          )}

          {scene === 'tide' && (
            <>
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.path
                  key={i}
                  d={`M30 ${200 + i * 34}c60-22 120 22 180 0s120-22 180 0`}
                  opacity={0.34 - i * 0.05}
                  {...drift({ animate: { opacity: [0.1, 0.34 - i * 0.04, 0.1] }, transition: { duration: 9 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.6 } })}
                />
              ))}
              <circle cx="210" cy="166" r="30" className={accent} stroke="currentColor" opacity="0.45" />
            </>
          )}

          {scene === 'stair' && (
            <>
              {[0, 1, 2, 3, 4].map((i) => (
                <path key={i} d={`M${74 + i * 52} ${388 - i * 44}h52v44`} opacity={0.3 - i * 0.02} />
              ))}
              <motion.circle
                cx={100 + Math.min(step, 4) * 52} cy={366 - Math.min(step, 4) * 44} r="9" className={accent} stroke="currentColor"
                {...drift({ animate: { opacity: [0.35, 0.85, 0.35] }, transition: { duration: 5, repeat: Infinity, ease: 'easeInOut' } })}
              />
              <path d="M74 388h280" opacity="0.18" />
            </>
          )}

          {scene === 'orbit' && (
            <>
              {[150, 118, 86, 54].map((r, i) => (
                <motion.circle key={r} cx="210" cy="256" r={r} opacity={0.16 + i * 0.07} strokeDasharray={i === 1 ? '2 9' : undefined} {...drift({ animate: { opacity: [0.1, 0.32, 0.1] }, transition: { duration: 10 + i * 2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.8 } })} />
              ))}
              {[0, 1, 2, 3].map((i) => (
                <ellipse key={i} cx="210" cy="256" rx={44 + i * 34} ry={20 + i * 16} opacity={0.28 - i * 0.04} />
              ))}
              <motion.g style={{ originX: '210px', originY: '256px' }} {...drift({ animate: { rotate: 360 }, transition: { duration: 70, repeat: Infinity, ease: 'linear' } })}>
                <circle cx="210" cy="106" r="4.5" className={accent} fill="currentColor" stroke="none" />
                <circle cx="328" cy="256" r="3" fill="currentColor" stroke="none" opacity="0.55" />
              </motion.g>
              <motion.g style={{ originX: '210px', originY: '256px' }} {...drift({ animate: { rotate: -360 }, transition: { duration: 95, repeat: Infinity, ease: 'linear' } })}>
                <circle cx="124" cy="256" r="3.5" className={accent} fill="currentColor" stroke="none" opacity="0.8" />
              </motion.g>
              {Array.from({ length: 24 }).map((_, i) => { const a = (Math.PI / 12) * i; const r1 = i % 6 === 0 ? 140 : 146; return <path key={i} d={`M${210 + Math.cos(a) * r1} ${256 + Math.sin(a) * r1}L${210 + Math.cos(a) * 154} ${256 + Math.sin(a) * 154}`} opacity={i % 6 === 0 ? 0.45 : 0.2} />; })}
              <motion.circle
                cx="210" cy="256" r="7" className={accent} stroke="currentColor"
                {...drift({ animate: { opacity: [0.4, 1, 0.4] }, transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' } })}
              />
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <path key={i} d={`M${104 + i * 36} 430v-${6 + (i % 3) * 8}`} opacity="0.25" />
              ))}
            </>
          )}

          {scene === 'aperture' && (
            <>
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const angle = (Math.PI / 3) * i;
                const open = 26 + Math.min(step, 5) * 9;
                return (
                  <path
                    key={i}
                    d={`M210 256L${210 + Math.cos(angle) * open} ${256 + Math.sin(angle) * open}`}
                    opacity="0.35"
                  />
                );
              })}
              <circle cx="210" cy="256" r="78" opacity="0.2" />
              <motion.circle
                cx="210" cy="256" r={30 + Math.min(step, 5) * 6} className={accent} stroke="currentColor"
                {...drift({ animate: { opacity: [0.35, 0.7, 0.35] }, transition: { duration: 8, repeat: Infinity, ease: 'easeInOut' } })}
              />
            </>
          )}

          {scene === 'strands' && (
            <>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <motion.path
                  key={i}
                  d={`M${118 + i * 26} 150c-16 70-6 140 10 200`}
                  opacity={0.32 - i * 0.022}
                  {...drift({ animate: { opacity: [0.08, 0.32 - i * 0.02, 0.08] }, transition: { duration: 10 + i * 0.5, repeat: Infinity, ease: 'easeInOut' } })}
                />
              ))}
              <path d="M104 150h216" opacity="0.3" />
              <circle cx="330" cy="356" r="12" className={accent} stroke="currentColor" opacity="0.5" />
            </>
          )}

          {scene === 'contour' && (
            <>
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.path
                  key={i}
                  d={`M${96 + i * 8} ${300 + i * 6}c40-${60 - i * 8} 160-${60 - i * 8} 200 0`}
                  opacity={0.3 - i * 0.04}
                  {...drift({ animate: { opacity: [0.08, 0.3 - i * 0.03, 0.08] }, transition: { duration: 12 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 } })}
                />
              ))}
              <circle cx="210" cy="228" r="34" className={accent} stroke="currentColor" opacity="0.4" />
            </>
          )}
        </g>
      </svg>
      <figcaption className="absolute bottom-3 left-4 right-4 text-[10px] leading-snug text-site-greige">
        {label || 'Illustration. Not a patient.'}
      </figcaption>
    </figure>
  );
}