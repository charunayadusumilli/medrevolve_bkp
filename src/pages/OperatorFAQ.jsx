import React from 'react';
import SEOHead from '@/components/SEOHead';
import FAQSection from '@/components/home/FAQSection';

const OPERATOR_FAQS = [
  { question: 'What is MedRevolve?', answer: 'MedRevolve Corporation is a white-label telehealth infrastructure company. We scope and build infrastructure behind your brand: intake, clinician and pharmacy connections, payments, CRM and compliance support, only where agreements are signed, licensing allows and state coverage is confirmed.' },
  { question: 'Who is MedRevolve for?', answer: 'Entrepreneurs and creators with an audience, clinics and med spas adding service lines, and agencies or partners delivering white-label programs for their clients.' },
  { question: 'How fast can we launch, and what coverage do you provide?', answer: 'Timelines depend on your clinic’s licensing, provider and pharmacy setup — everything is scoped and agreed in writing before launch, and we never publish a launch date we haven’t signed. Provider coverage is arranged per clinic through licensed partners, under your brand. LegitScript readiness is available as a service ($799 + fees): we prepare your application and documentation; certification itself is issued by LegitScript, and we don’t claim it until it’s granted.' },
  { question: 'Do we keep our own brand?', answer: 'Yes. Your domain, your identity, your pricing, and your customer relationships. MedRevolve is the invisible infrastructure layer.' },
  { question: 'What is included in the platform?', answer: 'Modules are scoped per operator: intake, CRM, clinician and pharmacy connections in states where partners are signed and licensed, payment setup subject to processor approval, and compliance support. Nothing unsigned is promised.' },
  { question: 'What happens when a regulation changes?', answer: 'We monitor relevant regulatory changes and flag items for operator review. Operators remain responsible for their own legal and clinical compliance.' },
  { question: 'What does it cost?', answer: 'Service modules and pricing are listed on the services page, subject to a scoped written quote. For a scoped quote, talk to us directly.' },
  { question: 'How do we get started?', answer: 'Start on the services page, apply as a partner, or call 833-MED-REV5. You need one executive sponsor, one 30-day pilot scope, and a decision point at day 30.' },
];

export default function OperatorFAQ() {
  return (
    <div className="min-h-screen bg-[#F7F4ED]">
      <SEOHead
        title="Operator FAQ — White-Label Telehealth Infrastructure | MedRevolve"
        description="Answers for operators evaluating MedRevolve: what the platform includes, how fast you can launch, white-label branding, compliance monitoring, and how to get started."
      />

      <section className="bg-[#1F2D27] px-6 lg:px-12 pt-16 pb-20">
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-block text-[11px] font-black uppercase tracking-[0.25em] text-[#A66B3C] mb-6">
            Operator FAQ
          </span>
          <h1 className="text-4xl md:text-5xl font-black text-white leading-[1.08] mb-5" style={{ letterSpacing: '-0.03em' }}>
            Questions from operators,<br />
            <span className="text-[#A66B3C]">answered directly.</span>
          </h1>
          <p className="text-white/55 text-lg max-w-2xl mx-auto leading-relaxed">
            What the platform covers, how quickly you can be live, and what a partnership actually requires.
          </p>
        </div>
      </section>

      <FAQSection
        faqs={OPERATOR_FAQS}
        bg="bg-[#F7F4ED]"
      />
    </div>
  );
}