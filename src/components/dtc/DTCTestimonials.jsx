import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, ClipboardList, Stethoscope } from 'lucide-react';

/**
 * Replaces the old patient-quote wall. No invented quotes, no star averages,
 * no weight-loss figures. Process, credentials and safety only.
 */
const CHECKS = [
  {
    icon: ClipboardList,
    title: 'What gets asked',
    body: 'History, medicines, prior attempts and the conditions that change an answer. A short set of questions, and you can stop at any point.',
  },
  {
    icon: Stethoscope,
    title: 'Who decides',
    body: 'A clinician licensed in your state, working under a physician-owned practice. Some people are told no, and that is a real answer.',
  },
  {
    icon: ShieldCheck,
    title: 'What is stated plainly',
    body: 'Risks, boxed warnings and what would make us stop. Compounded products are not FDA-approved, and no outcome is promised.',
  },
];

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5, delay },
});

export default function DTCTestimonials() {
  return (
    <section className="py-16 lg:py-24 px-5 lg:px-12 bg-[#F8FAF9]">
      <div className="max-w-6xl mx-auto">
        <motion.div {...fade(0)} className="text-center mb-12">
          <span className="inline-block text-xs font-black uppercase tracking-widest text-[#0B8B7A] border border-[#0B8B7A]/20 rounded-full px-4 py-1.5 mb-4">
            No invented reviews
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-[#0A0A0A] mb-3" style={{ letterSpacing: '-0.03em' }}>
            What you can check<br />
            <span className="text-[#0B8B7A]">before you pay anything.</span>
          </h2>
          <p className="text-sm text-gray-500 max-w-xl mx-auto mt-4">
            We do not publish patient quotes, star averages or before-and-after images. Here is the structure instead.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-5">
          {CHECKS.map((c, i) => {
            const Icon = c.icon;
            return (
              <motion.div
                key={c.title}
                {...fade(i * 0.06)}
                className="bg-white rounded-2xl p-6 border border-gray-100"
              >
                <div className="w-10 h-10 rounded-xl bg-[#0B8B7A]/10 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-[#0B8B7A]" />
                </div>
                <p className="text-sm font-black text-[#0A0A0A] mb-2">{c.title}</p>
                <p className="text-sm text-gray-600 leading-relaxed">{c.body}</p>
              </motion.div>
            );
          })}
        </div>

        <p className="text-[11px] text-gray-400 text-center mt-8 max-w-2xl mx-auto leading-relaxed">
          Clinical services are delivered by independently licensed providers. A prescription is not guaranteed, and
          compounded medications are not FDA-approved.
        </p>
      </div>
    </section>
  );
}