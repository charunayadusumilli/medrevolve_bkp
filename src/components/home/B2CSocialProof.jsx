import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Lock, FlaskConical, FileCheck } from 'lucide-react';

/**
 * Trust band for the B2C home. No patient quotes and no invented numbers:
 * consumer surfaces carry process, credential structure and safety steps only.
 */
const BADGES = [
  { icon: Shield, label: 'HIPAA-aligned', sub: 'Data handled under a BAA with each clinic' },
  { icon: Lock, label: 'Licensed providers', sub: 'Licensed state by state, confirmed before booking' },
  { icon: FlaskConical, label: 'Licensed pharmacy', sub: 'State-licensed 503A partners only' },
  { icon: FileCheck, label: 'Labelled honestly', sub: 'Compounded products are not FDA-approved' },
];

const STEPS = [
  { title: 'Intake', body: 'A short set of questions about history, medicines and what is actually happening.' },
  { title: 'Provider review', body: 'A clinician licensed in your state reads it and decides. Some people are told no.' },
  { title: 'Decision in writing', body: 'A plan, or the reasoning behind a decline. Nothing is charged before that decision.' },
];

export default function B2CSocialProof() {
  return (
    <section className="bg-[#060606] border-t border-white/5">
      <div className="border-b border-white/5">
        <div className="max-w-7xl mx-auto px-8 lg:px-16 py-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:divide-x divide-white/5">
            {BADGES.map((b, i) => {
              const Icon = b.icon;
              return (
                <motion.div
                  key={b.label}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="lg:px-8 first:pl-0 last:pr-0 flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#4A6741]/15 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-[#6B8F5E]" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm">{b.label}</p>
                    <p className="text-white/30 text-xs mt-0.5">{b.sub}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 lg:px-16 py-20">
        <p className="text-[10px] tracking-[0.35em] uppercase text-white/25 mb-12 font-medium">How a decision gets made</p>
        <div className="grid md:grid-cols-3 gap-px bg-white/5">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-[#060606] p-8 lg:p-10"
            >
              <span className="text-white/25 text-[10px] tracking-[0.3em] uppercase">Step {String(i + 1).padStart(2, '0')}</span>
              <p className="text-white text-lg font-semibold mt-4 mb-3">{s.title}</p>
              <p className="text-white/50 text-[14px] leading-relaxed">{s.body}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <p className="text-white/25 text-xs max-w-2xl mx-auto leading-relaxed">
            No patient quotes, no before-and-after images and no average results are published here. Individual results
            vary, a prescription is not guaranteed, and compounded medications are not FDA-approved.
          </p>
        </div>
      </div>
    </section>
  );
}