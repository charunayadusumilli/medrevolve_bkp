import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

/**
 * TikTok blast copy. Rules: no income figures, no testimonials, no average results,
 * no scarcity, no price, no launch date, no coverage footprint, no efficacy claim.
 * Compounded products are never described as FDA-approved.
 */
const TIKTOK_BLAST = [
  // B2B MERCHANT
  { caption: "Med spa owner? Launching clinical services starts with agreements and licensure, not ads.", image_url: "https://images.unsplash.com/photo-1576087192825-e56de36c8dec?w=540&h=960&fit=crop" },
  { caption: "Adding clinical services to a gym: entity, clinicians licensed per state, pharmacy agreement, then patients.", image_url: "https://images.unsplash.com/photo-1535214304b9-ceb984400910?w=540&h=960&fit=crop" },
  { caption: "Building telehealth solo means attorney time, engineering and credentialing. MedRevolve builds that structure with you.", image_url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=540&h=960&fit=crop" },
  { caption: "HIPAA-aligned intake, consent and an audit trail. Built before the first patient, not after.", image_url: "https://images.unsplash.com/photo-1560169897-fc0cdbdfa4d5?w=540&h=960&fit=crop" },
  { caption: "Partner referrals pay under a written agreement. Terms are in the agreement, not in a post.", image_url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=540&h=960&fit=crop" },
  { caption: "Nurse practitioner? Chiropractor? Coach? Clinical services need a clinical structure. That is what we build.", image_url: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=540&h=960&fit=crop" },
  { caption: "Clinicians licensed state by state. White-label platform. Billing automation. Pharmacy routing where a partner is licensed.", image_url: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=540&h=960&fit=crop" },
  { caption: "Your brand. Your entity. Your patients. Your clinicians decide, not your checkout page.", image_url: "https://images.unsplash.com/photo-1554224311-beee415c15eb?w=540&h=960&fit=crop" },

  // COMPLIANCE
  { caption: "Telehealth without BAAs and consent is a liability, not a business.", image_url: "https://images.unsplash.com/photo-1576091160550-217358c7db81?w=540&h=960&fit=crop" },
  { caption: "The usual gaps: no BAA with vendors, unencrypted records, no consent, no audit trail. We ship the structure.", image_url: "https://images.unsplash.com/photo-1576091160397-112ba8d25d1d?w=540&h=960&fit=crop" },
  { caption: "State-by-state prescribing rules. 503A pharmacy documentation. Consent records. Audit log. All of it, in order.", image_url: "https://images.unsplash.com/photo-1579154204601-01d6cc01ae48?w=540&h=960&fit=crop" },
  { caption: "Compounding rules keep moving. Compounded products are not FDA-approved, and we never present them as equivalent.", image_url: "https://images.unsplash.com/photo-1583291165004-7d9d4a9955f6?w=540&h=960&fit=crop" },
  { caption: "The legal workstream: BAAs, consent forms, audit playbooks, prescription logs. Part of the platform.", image_url: "https://images.unsplash.com/photo-1576091160575-2173dba999ef?w=540&h=960&fit=crop" },
  { caption: "No one can promise you zero violations. What you can have is evidence that you built it properly.", image_url: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=540&h=960&fit=crop" },

  // PATIENT PROCESS
  { caption: "A written intake. A clinician licensed in your state. A decision in writing. Nothing charged before that.", image_url: "https://images.unsplash.com/photo-1581578731548-c64695c952952?w=540&h=960&fit=crop" },
  { caption: "Some people are told no. That is a real answer, and it is why the review exists.", image_url: "https://images.unsplash.com/photo-1591026373366-2f70d78cc5f6?w=540&h=960&fit=crop" },
  { caption: "Testosterone is a controlled substance. It is not prescribed on a hunch — labs and history come first.", image_url: "https://images.unsplash.com/photo-1552993881-a2e5c8ea79a8?w=540&h=960&fit=crop" },
  { caption: "Perimenopause is not a personality change. Sleep, mood, cycles and temperature, reviewed together.", image_url: "https://images.unsplash.com/photo-1551217145-2022a4d8d0f2?w=540&h=960&fit=crop" },
  { caption: "We do not publish patient quotes, star averages or before-and-after images.", image_url: "https://images.unsplash.com/photo-1591026373366-2f70d78cc5f6?w=540&h=960&fit=crop" },
  { caption: "Labs where a clinician needs them. Risks and boxed warnings named in writing. Follow-up scheduled.", image_url: "https://images.unsplash.com/photo-1576091160575-2173dba999ef?w=540&h=960&fit=crop" },
  { caption: "Discreet packaging, labelled contents, and a clinician you can message. No promised outcome.", image_url: "https://images.unsplash.com/photo-1576086213369-97a306d36557?w=540&h=960&fit=crop" },
  { caption: "Tired of being rushed through a visit? A written intake, a clinician licensed in your state, and a decision in writing.", image_url: "https://images.unsplash.com/photo-1585864299869-592a1cec1dfa?w=540&h=960&fit=crop" },

  // B2B OFFERS
  { caption: "A merchant strategy session: platform walkthrough, the agreements your launch needs, and the states you can serve first.", image_url: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=540&h=960&fit=crop" },
  { caption: "Consultation first. A clinician decides whether a prescription is appropriate. Price is shown at checkout.", image_url: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=540&h=960&fit=crop" },
  { caption: "What a launch includes: platform, clinicians licensed per state, pharmacy partner, compliance structure, marketing assets.", image_url: "https://images.unsplash.com/photo-1576091160575-2173dba999ef?w=540&h=960&fit=crop" },
  { caption: "We do not publish merchant revenue figures. What we will show you: the launch sequence and the agreements it needs.", image_url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=540&h=960&fit=crop" },
  { caption: "Onboarding is reviewed, not automatic. Agreements, credentialing and pharmacy coverage come first.", image_url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=540&h=960&fit=crop" },
  { caption: "No invented bundles and no countdown. Pricing is confirmed on a scoping call.", image_url: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=540&h=960&fit=crop" },
  { caption: "No free-month offers and no patient targets. What we offer is the structure, built properly.", image_url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=540&h=960&fit=crop" },
  { caption: "Three questions decide a launch: which states, which clinicians, which pharmacy — each with a signed agreement.", image_url: "https://images.unsplash.com/photo-1576087192825-e56de36c8dec?w=540&h=960&fit=crop" }
];

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const zapierUrl = Deno.env.get('ZAPIER_WEBHOOK_URL');
    if (!zapierUrl) {
      return Response.json({ error: 'ZAPIER_WEBHOOK_URL not set' }, { status: 500 });
    }

    console.log(`[START] TikTok Blast — sending ${TIKTOK_BLAST.length} posts to Zapier`);

    let successCount = 0;
    let failCount = 0;
    const results = [];

    for (let i = 0; i < TIKTOK_BLAST.length; i++) {
      const post = TIKTOK_BLAST[i];

      try {
        const zapRes = await fetch(zapierUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event: 'tiktok_post',
            platform: 'tiktok',
            caption: post.caption,
            image_url: post.image_url,
            post_number: i + 1,
            total_posts: TIKTOK_BLAST.length,
            source: 'godModeTikTokBlast'
          })
        });

        const ok = zapRes.ok;

        // Save record to DB
        await base44.asServiceRole.entities.SocialPost.create({
          platform: 'tiktok',
          caption: post.caption,
          image_url: post.image_url,
          status: ok ? 'published' : 'failed',
          published_at: ok ? new Date().toISOString() : null,
          notes: ok
            ? `TikTok Blast #${i + 1}/${TIKTOK_BLAST.length} | Relayed via Zapier`
            : `TikTok Blast #${i + 1}/${TIKTOK_BLAST.length} | Zapier relay failed (${zapRes.status})`
        });

        if (ok) {
          successCount++;
          console.log(`[✅ ${i + 1}/${TIKTOK_BLAST.length}] TikTok post relayed | Status: ${zapRes.status}`);
        } else {
          failCount++;
          console.error(`[❌ ${i + 1}/${TIKTOK_BLAST.length}] Failed | Status: ${zapRes.status}`);
        }

        results.push({ post: i + 1, success: ok, status: zapRes.status });

        if (i < TIKTOK_BLAST.length - 1) {
          await new Promise(r => setTimeout(r, 500));
        }

      } catch (err) {
        failCount++;
        console.error(`[❌ ${i + 1}/${TIKTOK_BLAST.length}] Error: ${err.message}`);
        results.push({ post: i + 1, success: false, error: err.message });
      }
    }

    console.log(`[DONE] TikTok Blast complete — ✅ ${successCount} sent, ❌ ${failCount} failed`);

    return Response.json({
      success: true,
      total: TIKTOK_BLAST.length,
      sent_to_zapier: successCount,
      failed: failCount,
      important_note: failCount > 0
        ? '⚠️ Some posts failed. Verify your Zapier Zap for TikTok is PUBLISHED.'
        : '✅ All TikTok posts relayed to Zapier.'
      ,
      results
    });

  } catch (error) {
    console.error('[ERROR] godModeTikTokBlast:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});