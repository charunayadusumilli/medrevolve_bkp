import React from 'react';

/** What MedRevolve is and is not. Kept factual and short. */
export default function PlatformIsIsNot() {
  return (
    <section className="border-b border-site-line bg-site-cream">
      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 sm:px-8 md:grid-cols-2 md:py-12">
        <div className="border border-site-line bg-site-surface p-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-rust">
            What MedRevolve is
          </p>
          <p className="mt-3 text-[14px] leading-relaxed text-site-greige">
            MedRevolve is a telehealth platform and infrastructure provider. Clinical care is delivered by
            independent licensed providers; prescriptions are filled by state-licensed 503A pharmacies.
          </p>
        </div>
        <div className="border border-site-line bg-site-surface p-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-greige">
            What MedRevolve is not
          </p>
          <p className="mt-3 text-[14px] leading-relaxed text-site-greige">
            MedRevolve is not a medical practice and is not a pharmacy. We do not practice medicine, prescribe
            or dispense.
          </p>
        </div>
      </div>
    </section>
  );
}