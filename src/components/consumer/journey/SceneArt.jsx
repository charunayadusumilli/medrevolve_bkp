import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Original line-art scenes. Illustrative only: no patients, no before/after,
 * no product shots. Motion is slow and stops entirely under reduced-motion.
 */
export default function SceneArt({ step = 'life', className = '' }) {
  const reduce = useReducedMotion();
  const anim = (props) => (reduce ? {} : props);

  return (
    <div className={`relative overflow-hidden rounded-[28px] border border-site-line bg-site-surface ${className}`}>
      <svg viewBox="0 0 420 520" role="img" aria-label="Illustration of the care journey" className="h-full w-full">
        <g stroke="currentColor" fill="none" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="text-site-moss">
          {step === 'life' && (
            <>
              <rect x="58" y="70" width="304" height="250" rx="18" opacity="0.35" />
              <motion.circle
                cx="210" cy="196" r="46" className="text-site-rust" stroke="currentColor" opacity="0.5"
                {...anim({ animate: { r: [44, 48, 44], opacity: [0.35, 0.6, 0.35] }, transition: { duration: 7, repeat: Infinity, ease: 'easeInOut' } })}
              />
              <path d="M120 258h180" opacity="0.25" />
              <circle cx="196" cy="330" r="22" />
              <path d="M196 352c-26 6-40 26-42 52h84c-2-26-16-46-42-52z" />
              <path d="M238 404h64v34h-64z" opacity="0.4" />
              <path d="M254 388h28v16h-28z" opacity="0.4" />
              <path d="M296 372c14 0 22 8 22 16s-8 14-20 14" opacity="0.5" />
              {[0, 1, 2].map((i) => (
                <motion.circle
                  key={i} cx={300 + i * 14} cy={150 + i * 26} r="2.4" className="text-site-rust" stroke="currentColor"
                  {...anim({ animate: { cy: [150 + i * 26, 132 + i * 26, 150 + i * 26], opacity: [0.15, 0.6, 0.15] }, transition: { duration: 6 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.8 } })}
                />
              ))}
            </>
          )}

          {step === 'intake' && (
            <>
              <rect x="140" y="96" width="140" height="288" rx="24" />
              <path d="M190 120h40" opacity="0.4" />
              {[0, 1, 2].map((i) => (
                <motion.path
                  key={i} d={`M162 ${180 + i * 44}h96`} opacity="0.5"
                  {...anim({ animate: { opacity: [0.12, 0.6, 0.12] }, transition: { duration: 4, repeat: Infinity, delay: i * 0.9, ease: 'easeInOut' } })}
                />
              ))}
              <motion.circle
                cx="256" cy="330" r="15" className="text-site-rust" stroke="currentColor"
                {...anim({ animate: { cy: [330, 312, 330] }, transition: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' } })}
              />
              <path d="M96 420h228" opacity="0.2" />
            </>
          )}

          {step === 'labs' && (
            <>
              <rect x="176" y="120" width="68" height="200" rx="26" />
              <path d="M176 150h68" opacity="0.35" />
              <motion.rect
                x="184" y="196" width="52" height="116" rx="16" className="text-site-rust" stroke="currentColor" opacity="0.5"
                {...anim({ animate: { y: [204, 196, 204] }, transition: { duration: 6, repeat: Infinity, ease: 'easeInOut' } })}
              />
              {[0, 1, 2, 3].map((i) => (
                <path key={i} d={`M252 ${170 + i * 30}h14`} opacity="0.35" />
              ))}
              <motion.circle
                cx="210" cy="336" r="4" className="text-site-rust" stroke="currentColor"
                {...anim({ animate: { cy: [334, 372], opacity: [0.8, 0] }, transition: { duration: 2.6, repeat: Infinity, ease: 'easeIn' } })}
              />
              <path d="M120 420h180" opacity="0.2" />
            </>
          )}

          {step === 'provider' && (
            <>
              <rect x="96" y="120" width="228" height="164" rx="16" />
              <circle cx="210" cy="196" r="26" />
              <path d="M176 258c6-24 20-34 34-34s28 10 34 34" />
              <motion.circle
                cx="302" cy="142" r="4" className="text-site-rust" stroke="currentColor"
                {...anim({ animate: { opacity: [0.2, 1, 0.2] }, transition: { duration: 2.2, repeat: Infinity } })}
              />
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <motion.path
                  key={i} d={`M${152 + i * 20} 316v-${8 + (i % 3) * 10}`} className="text-site-rust" stroke="currentColor"
                  {...anim({ animate: { opacity: [0.25, 0.9, 0.25] }, transition: { duration: 2.4, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' } })}
                />
              ))}
            </>
          )}

          {step === 'plan' && (
            <>
              <g transform="rotate(-18 210 190)">
                <rect x="150" y="160" width="120" height="60" rx="30" />
                <path d="M210 160v60" className="text-site-rust" stroke="currentColor" opacity="0.6" />
              </g>
              <rect x="130" y="268" width="160" height="120" rx="14" />
              <path d="M130 300h160" opacity="0.3" />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <motion.circle
                  key={i} cx={152 + (i % 3) * 44} cy={330 + Math.floor(i / 3) * 34} r="5" className="text-site-rust" stroke="currentColor"
                  {...anim({ animate: { opacity: [0.1, 0.75, 0.1] }, transition: { duration: 5, repeat: Infinity, delay: i * 0.5 } })}
                />
              ))}
            </>
          )}

          {step === 'follow' && (
            <>
              {[0, 1, 2].map((i) => (
                <motion.circle
                  key={i} cx="210" cy="230" r={60 + i * 34} opacity="0.18"
                  {...anim({ animate: { r: [60 + i * 34, 76 + i * 34, 60 + i * 34], opacity: [0.06, 0.2, 0.06] }, transition: { duration: 8, repeat: Infinity, delay: i * 0.7, ease: 'easeInOut' } })}
                />
              ))}
              <motion.path
                d="M210 168a62 62 0 1 1-44 18" className="text-site-rust" stroke="currentColor" strokeWidth="2"
                {...anim({ initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 2.4, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' } })}
              />
              <path d="M150 168l16 18 18-16" className="text-site-rust" stroke="currentColor" strokeWidth="2" />
              <path d="M210 210v44M188 232l22 22 22-22" className="text-site-moss" stroke="currentColor" />
            </>
          )}
        </g>
      </svg>
      <p className="absolute bottom-3 left-4 text-[10px] text-site-greige">Illustration. Not a patient.</p>
    </div>
  );
}