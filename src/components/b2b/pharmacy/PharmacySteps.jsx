import React from 'react';
import { motion } from 'framer-motion';

const STEPS = [
  { n: '01', title: 'Intake', body: 'Tell us the entity, the services and the pharmacy you work with. No card is required at this step.' },
  { n: '02', title: 'Written scope and quote', body: 'You receive the scope in writing, including which integration tier your pharmacy supports, and the $799 quote.' },
  { n: '03', title: 'Agreement', body: 'The service agreement and, where a pharmacy partner is involved, the partner agreement are executed before any connection is built.' },
  { n: '04', title: 'Connect and test', body: 'Credentials are configured server-side and a test order is routed end to end, including status callbacks.' },
  { n: '05', title: 'Go live', body: 'Routing is switched on after the agreement and formulary permission are on file. Timeline confirmed in your written scope.' },
];

export default function PharmacySteps() {
  return (
    <section className="bg-site-cream">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">How it works</p>
        <h2 className="mt-3 max-w-2xl font-display text-[30px] leading-tight tracking-tight text-site-moss sm:text-[40px]">
          Five steps, in this order.
        </h2>

        <ol className="mt-8 space-y-0">
          {STEPS.map((step, i) => (
            <motion.li
              key={step.n}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.35, delay: i * 0.04 }}
              className="relative grid gap-2 border-t border-site-line py-6 pl-10 sm:grid-cols-[auto_1fr_1.4fr] sm:items-baseline sm:gap-6"
            >
              <span className="absolute left-0 top-6 font-mono text-[11px] text-site-rust">{step.n}</span>
              <h3 className="text-[15px] font-semibold text-site-moss">{step.title}</h3>
              <p className="text-[13px] leading-relaxed text-site-greige">{step.body}</p>
            </motion.li>
          ))}
        </ol>

        <p className="mt-4 border-t border-site-line pt-4 text-[11.5px] text-site-greige">
          Timeline confirmed in your written scope.
        </p>
      </div>
    </section>
  );
}