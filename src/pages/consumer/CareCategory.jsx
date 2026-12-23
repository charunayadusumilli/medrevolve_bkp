import React, { useEffect } from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import LaneHero from '@/components/consumer/journey/LaneHero';
import ScrollJourney from '@/components/consumer/journey/ScrollJourney';
import AdaptiveIntake from '@/components/consumer/journey/AdaptiveIntake';
import GatedPricing from '@/components/consumer/journey/GatedPricing';
import LaneInfo from '@/components/consumer/journey/LaneInfo';
import ProofBand from '@/components/consumer/film/ProofBand';
import { findLane } from '@/lib/consumer/lanes';
import { worldFor } from '@/lib/consumer/worlds';
import { applyStoreSeo } from '@/lib/storefront/seo';
import { captureAttribution } from '@/lib/consumer/care';
import ClinicalNetworkTrust from '@/components/consumer/ClinicalNetworkTrust';
import StartOrContinue from '@/components/consumer/care/StartOrContinue'; import ConsumerCapture from '@/components/consumer/ConsumerCapture';

export default function CareCategory() {
  const { slug } = useParams();
  const { search } = useLocation();
  const lane = findLane(slug);

  useEffect(() => {
    captureAttribution(search);
    if (lane) {
      applyStoreSeo({
        title: `${lane.label}${lane.label.endsWith('care') ? '' : ' care'} online | MedRevolve`,
        description: lane.sub,
        path: `/care/${lane.slug}`,
      });
    }
  }, [lane, search]);

  if (!lane) return <Navigate to="/care" replace />;

  return (
    <>
      <LaneHero key={lane.slug} lane={lane} /> <ConsumerCapture source="care-page" />
      {lane.slug === 'weight-loss' && <StartOrContinue />}
      <ScrollJourney lane={lane} world={worldFor(lane.slug)} />

      <section id="start" className="scroll-mt-20 border-b border-site-line bg-site-cream">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:px-8 md:grid-cols-[0.85fr_1.15fr] md:py-20">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Start here</p>
            <h2 className="mt-3 font-display text-[28px] leading-tight tracking-tight text-site-moss sm:text-[36px]">
              A few questions, then a clinician
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-site-greige">
              The questions change with the lane, because a clinician needs different things for hormones than for
              hair. You can stop at any point.
            </p>
            <ul className="mt-6 space-y-2.5 text-[13px] leading-relaxed text-site-greige">
              <li>· Nothing is charged during intake.</li>
              <li>· Your answers go to the clinical team, not to marketing.</li>
              <li>· If a clinician cannot help in your state, you are told before paying.</li>
            </ul>
          </div>
          <AdaptiveIntake key={lane.slug} lane={lane} />
        </div>
      </section>

      <GatedPricing lane={lane} />
      {lane.slug === 'weight-loss' && <ClinicalNetworkTrust />}
      <ProofBand lane={lane} />
      <LaneInfo lane={lane} />
    </>
  );
}