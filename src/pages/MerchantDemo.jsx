import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  ArrowRight, ShieldCheck, FlaskConical, Stethoscope, CheckCircle,
  AlertTriangle, Lock, Star, Package, CreditCard, Phone, Mail,
  ExternalLink, ToggleLeft, ToggleRight, Building2, Globe, Zap,
  Info, Eye
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import ThemePreviewBuilder from '@/components/merchant/ThemePreviewBuilder';

// ─────────────────────────────────────────────────────────────────────────────
// MERCHANT DEMO PAGE
// Shows prospective merchants what their white-label site will look like.
// Shows the GLP / Rx merchant site preview. No research-use catalog is offered on any domain.
// This is the demo — actual merchant sites are deployed on their own domains.
// ─────────────────────────────────────────────────────────────────────────────

const GLP_PRODUCTS = [
  {
    id: 'glp-sema',
    name: 'Semaglutide — Weight Management Program',
    chemical: 'Semaglutide (GLP-1 receptor agonist)',
    price: 299,
    frequency: 'monthly',
    description: 'Physician-prescribed compounded semaglutide. Weekly injection. Includes telehealth consultation and ongoing provider support.',
    specs: ['Compounded by a licensed pharmacy once onboarded', 'Physician consultation included', 'Progress check-ins every 4 weeks', 'Auto-refill available'],
    badge: 'Most Popular',
    requiresRx: true,
    warning: null,
  },
  {
    id: 'glp-tirz',
    name: 'Tirzepatide — Dual-Action Protocol',
    chemical: 'Tirzepatide (GLP-1 / GIP dual agonist)',
    price: 349,
    frequency: 'monthly',
    description: 'Dual GLP-1/GIP receptor agonist. Clinically superior weight loss outcomes. Physician-supervised protocol.',
    specs: ['Compounded by a licensed pharmacy once onboarded', 'Prescriber supervision', 'Initial + monthly follow-ups', 'Dosage titration included'],
    badge: 'Premium',
    requiresRx: true,
    warning: null,
  },
  {
    id: 'glp-nad',
    name: 'NAD+ Longevity Protocol',
    chemical: 'Nicotinamide Adenine Dinucleotide',
    price: 199,
    frequency: 'monthly',
    description: 'Physician-ordered subcutaneous NAD+ injections. Energy, cellular repair, cognitive performance.',
    specs: ['Physician prescription required', 'Licensed compounding pharmacy', 'Monthly supply included', 'Provider monitored protocol'],
    badge: null,
    requiresRx: true,
    warning: null,
  },
];

// No research-use-only catalog is offered on any MedRevolve site, so this demo
// has no research compound products, prices or ordering flow.

const COMPLIANCE_RULES = {
  glp: [
    'Requires licensed physician consultation before dispensing',
    'No Brand name usage (Ozempic, Wegovy, Mounjaro) — chemical names only',
    'LegitScript certification required on your merchant domain',
    'Pharmacy onboarding required',
    'Age verification: 18+ only',
    'No before/after transformation images linking to product',
  ],
};

function GLPProductCard({ product, onCheckout }) {
  const [loading, setLoading] = useState(false);
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {product.badge && (
        <div className="bg-[#4A6741] text-white text-[10px] font-bold uppercase tracking-widest text-center py-1.5">
          {product.badge}
        </div>
      )}
      <div className="p-6">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-bold text-[#1a1a1a] text-sm leading-tight pr-2">{product.name}</h3>
          <span className="text-[10px] bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full flex-shrink-0">Rx Only</span>
        </div>
        <p className="text-[10px] text-[#888] font-mono mb-3">{product.chemical}</p>
        <p className="text-sm text-[#666] leading-relaxed mb-4">{product.description}</p>
        <ul className="space-y-1.5 mb-5">
          {product.specs.map((s, i) => (
            <li key={i} className="flex items-center gap-2 text-xs text-[#555]">
              <CheckCircle className="w-3.5 h-3.5 text-[#4A6741] flex-shrink-0" />{s}
            </li>
          ))}
        </ul>
        <div className="flex items-end justify-between">
          <div>
            <div className="text-2xl font-black text-[#1a1a1a]">${product.price}</div>
            <div className="text-xs text-[#888]">/ {product.frequency}</div>
          </div>
          <Button
            onClick={() => onCheckout(product)}
            className="bg-[#1A2A1A] hover:bg-[#2D3A2D] text-white rounded-sm text-xs font-bold flex items-center gap-1.5">
            <Stethoscope className="w-3.5 h-3.5" /> Start Consultation
          </Button>
        </div>
        <p className="text-[10px] text-[#888] mt-3 border-t border-gray-50 pt-2">
          Physician consultation required. Prescription dispensed by a licensed pharmacy once onboarded.
        </p>
      </div>
    </div>
  );
}

export default function MerchantDemo() {
  const [showCompliance, setShowCompliance] = useState(false);
  const [checkoutMsg, setCheckoutMsg] = useState('');

  const handleCheckout = (product) => {
    setCheckoutMsg(`Demo only — on a live merchant site, this would redirect to a ${product.requiresRx ? 'telehealth consultation flow' : 'verified institutional checkout'} for "${product.name}".`);
    setTimeout(() => setCheckoutMsg(''), 5000);
  };

  const isGLP = true;

  return (
    <div className={`min-h-screen ${isGLP ? 'bg-[#FAFAF8]' : 'bg-[#080808]'}`}>

      {/* ── Demo Banner ──────────────────────────────────────────────── */}
      <div className="bg-[#1a1a5e] text-white/80 text-xs text-center py-2.5 px-4 flex items-center justify-center gap-3 flex-wrap sticky top-0 z-40">
        <Eye className="w-3.5 h-3.5 text-blue-300 flex-shrink-0" />
        <span>
          <span className="font-bold text-blue-200">DEMO MODE</span> — This is a preview of what your merchant site looks like. Toggle between site types below.
        </span>
        <Link to={createPageUrl('MerchantOnboarding')}>
          <span className="bg-white/20 hover:bg-white/30 text-white text-[10px] font-bold px-3 py-1 rounded-full cursor-pointer transition-colors">
            Get Your Site →
          </span>
        </Link>
      </div>

      {/* ── Site header ─────────────────────────────────────────────── */}
      <div className={`sticky top-9 z-30 border-b ${isGLP ? 'bg-white border-gray-100' : 'bg-[#0D0D0D] border-white/8'}`}>
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <Globe className={`w-4 h-4 ${isGLP ? 'text-[#4A6741]' : 'text-white/40'}`} />
            <span className={`text-sm font-bold ${isGLP ? 'text-[#1a1a1a]' : 'text-white'}`}>
              GLP / Telehealth Merchant Site
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={showCompliance ? () => setShowCompliance(false) : () => setShowCompliance(true)}
              className={`text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-colors ${
                isGLP ? 'border-[#4A6741]/30 text-[#4A6741] hover:bg-[#4A6741]/5' : 'border-white/15 text-white/50 hover:bg-white/5'
              }`}>
              <Info className="w-3.5 h-3.5" />
              {showCompliance ? 'Hide' : 'Show'} Compliance Rules
            </button>
          </div>
        </div>

        {/* Compliance Rules Panel */}
        <AnimatePresence>
          {showCompliance && (
            <motion.div
              initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className={`overflow-hidden border-t ${isGLP ? 'bg-green-50 border-green-100' : 'bg-red-950/30 border-red-500/15'}`}>
              <div className="max-w-6xl mx-auto px-6 py-4">
                <p className={`text-[10px] font-bold uppercase tracking-widest mb-3 ${isGLP ? 'text-[#4A6741]' : 'text-red-400'}`}>
                  {'GLP / Rx Site — Required Compliance Rules'}
                </p>
                <div className="grid md:grid-cols-2 gap-2">
                  {COMPLIANCE_RULES.glp.map((rule, i) => (
                    <div key={i} className={`flex items-start gap-2 text-xs ${isGLP ? 'text-green-800' : 'text-red-300/70'}`}>
                      <AlertTriangle className="w-3 h-3 flex-shrink-0 mt-0.5" />
                      {rule}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {checkoutMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1A2A1A] text-white text-xs px-5 py-3 rounded-xl shadow-xl max-w-sm text-center border border-[#4A6741]/40">
          {checkoutMsg}
        </div>
      )}

      <AnimatePresence mode="wait">
        {isGLP ? (
          <motion.div key="glp" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {/* GLP Site Hero */}
            <section className="pt-12 pb-10 px-6 lg:px-8 bg-white border-b border-gray-100">
              <div className="max-w-6xl mx-auto text-center">
                <div className="inline-flex items-center gap-2 bg-[#EEF5F0] rounded-full px-3 py-1 mb-4">
                  <ShieldCheck className="w-3 h-3 text-[#4A6741]" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#4A6741]">
                    Physician Credentialing
                  </span>
                </div>
                <h1 className="text-3xl md:text-5xl font-bold text-[#1a1a1a] mb-4 tracking-tight">
                  Your Weight Loss Journey<br /><span className="text-[#4A6741]">Starts Here.</span>
                </h1>
                <p className="text-[#666] text-base max-w-2xl mx-auto mb-6 leading-relaxed">
                  Physician-prescribed, pharmacy-dispensed compounded weight management treatments.
                  Licensed providers. No promised outcomes. No insurance required.
                </p>
                <div className="flex flex-wrap gap-3 justify-center text-xs text-[#555]">
                  {['Physician Consultation Included', 'Pharmacy Onboarding', 'Privacy-minded'].map(t => (
                    <div key={t} className="flex items-center gap-1.5 border border-gray-200 rounded-full px-3 py-1.5">
                      <CheckCircle className="w-3 h-3 text-[#4A6741]" />{t}
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="py-12 px-6 lg:px-8 bg-[#F9F7F4]">
              <div className="max-w-6xl mx-auto">
                <h2 className="text-xl font-bold text-[#1a1a1a] mb-2">Treatment Programs</h2>
                <p className="text-sm text-[#888] mb-6">All treatments require physician consultation. Prescription dispensed by a licensed pharmacy once onboarded.</p>
                <div className="grid md:grid-cols-3 gap-5">
                  {GLP_PRODUCTS.map(p => <GLPProductCard key={p.id} product={p} onCheckout={handleCheckout} />)}
                </div>
                <p className="text-xs text-[#888] mt-6 text-center border-t border-gray-200 pt-6">
                  These medications have not been approved by the FDA for the treatment of obesity or overweight.
                  Results may vary. Not available in all states. Consult your physician.
                </p>
              </div>
            </section>
          </motion.div>
        ) : (
          <motion.div key="closed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <section className="py-20 px-6 lg:px-8 bg-[#0D0D0D]">
              <div className="max-w-2xl mx-auto text-center">
                <h2 className="text-2xl font-bold text-white mb-3">That catalog is closed</h2>
                <p className="text-white/40 text-sm leading-relaxed">
                  MedRevolve Corporation does not sell research-use-only products on any site. Patient care and
                  clinic services are available instead, subject to signed agreements, credentialing and licensing.
                </p>
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Theme Preview Builder ────────────────────────────────────── */}
      <section className="py-14 px-6 lg:px-8 bg-[#060606] border-t border-white/8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-[#6B8F5E] text-xs font-bold uppercase tracking-widest mb-2">Live Theme Preview</p>
            <h2 className="text-2xl font-bold text-white mb-2">See it in your brand colors</h2>
            <p className="text-white/40 text-sm">Enter your brand name and pick a color — see your site theme instantly.</p>
          </div>
          <ThemePreviewBuilder mode="glp" />
        </div>
      </section>

      {/* ── CTA to Get Your Own Site ─────────────────────────────────── */}
      <section className="py-14 px-6 lg:px-8 bg-[#0A0A0A] border-t border-white/8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 border border-white/10 rounded-full px-3 py-1 mb-5">
            <Zap className="w-3 h-3 text-[#8FB88F]" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#8FB88F]">Ready to Launch?</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            This is what your site looks like.<br />
            <span className="text-white/40">Get yours in 24 hours.</span>
          </h2>
          <p className="text-sm text-white/40 mb-8 max-w-xl mx-auto">
            MedRevolve scopes compliance, LegitScript readiness, payment processing and pharmacy integrations. Every arrangement depends on signed agreements, credentialing and licensing.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to={createPageUrl('MerchantOnboarding')}>
              <Button className="bg-white text-black hover:bg-white/90 rounded-sm px-8 py-3 font-bold">
                Start Your Platform <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link to={createPageUrl('ForBusiness')}>
              <Button variant="outline" className="border-white/20 text-white/60 hover:bg-white/5 hover:text-white rounded-sm px-6">
                See Pricing & Modules
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}