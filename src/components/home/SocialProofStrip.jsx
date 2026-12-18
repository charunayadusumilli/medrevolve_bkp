import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

/**
 * Platform proof strip. No merchant quotes, no revenue figures, no uptime SLA and
 * no invented launch times: what a partner can actually verify is the structure.
 */
const facts = [
  { value: 'Per state', label: 'Coverage', sub: 'Confirmed before launch' },
  { value: 'Per entity', label: 'Payments', sub: 'Separate MID per clinic' },
  { value: 'Provider-reviewed', label: 'Prescriptions', sub: 'No approval, no payment' },
  { value: '503A only', label: 'Compounding', sub: 'Labelled not FDA-approved' },
  { value: 'Audited', label: 'Access changes', sub: 'Written to the audit log' },
  { value: 'Manual', label: 'Agreements', sub: 'Verified, never self-attested' },
];

const checks = [
  { title: 'Launch', body: 'Brand, site, intake and payments stood up against your entity and your states.' },
  { title: 'Clinical', body: 'Licensed clinicians, a physician-owned practice, and oversight by state.' },
  { title: 'Compliance', body: 'Audit trail, BAA structure and document review before anything goes live.' },
];

export default function SocialProofStrip() {
  return (
    <section className="bg-[#060606] border-t border-white/5">
      <div className="border-b border-white/5">
        <div className="max-w-7xl mx-auto px-8 lg:px-16 py-14">
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-8 lg:gap-0 lg:divide-x divide-white/5">
            {facts.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="lg:px-8 first:pl-0 last:pr-0"
              >
                <div className="text-xl lg:text-2xl font-black text-white mb-1">{s.value}</div>
                <div className="text-[11px] font-semibold text-white/50 mb-0.5 tracking-wide">{s.label}</div>
                <div className="text-[10px] text-white/20 tracking-wide">{s.sub}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 lg:px-16 py-20">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-px bg-transparent lg:bg-white/5">
          {checks.map((c, i) => (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex-1 bg-[#060606] p-8 lg:p-10 border border-white/5 lg:border-none"
            >
              <span className="text-white/25 text-[10px] tracking-[0.3em] uppercase">{String(i + 1).padStart(2, '0')}</span>
              <p className="text-white text-lg font-semibold mt-4 mb-3">{c.title}</p>
              <p className="text-white/50 text-[14px] leading-relaxed">{c.body}</p>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/5">
        <div className="max-w-7xl mx-auto px-8 lg:px-16 py-12 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-[10px] tracking-[0.35em] uppercase text-white/25 mb-2">Ready to build?</p>
            <h3 className="text-2xl lg:text-3xl font-black text-white">Launch your wellness platform.</h3>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link to={createPageUrl('MerchantOnboarding')} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <button className="bg-white text-black px-8 py-4 text-[12px] font-bold tracking-widest uppercase hover:bg-white/90 transition-colors flex items-center gap-2">
                Apply Now <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </Link>
            <Link to={createPageUrl('ForBusiness')} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <button className="border border-white/20 text-white/60 hover:text-white hover:border-white/40 px-8 py-4 text-[12px] font-bold tracking-widest uppercase transition-all">
                Learn More
              </button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}