import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

/**
 * Facebook blast copy. Rules for this array, non-negotiable:
 * no patient or merchant quotes, no invented revenue, no average results,
 * no scarcity, no price, no launch date, no coverage footprint, no efficacy claim.
 * Compounded products are never described as FDA-approved.
 */
const BLAST_CONTENT = [
  // ── B2B MERCHANT ────────────────────────────────────────────────────────
  {
    message: `🏥 For med spa and clinic owners\n\nBuilding telehealth from scratch means attorney time, engineering, credentialing and compliance — in that order.\n\nMedRevolve builds it with you:\n✅ White-label platform under your brand\n✅ Clinicians licensed state by state\n✅ Prescription routing where a pharmacy partner is licensed\n✅ Billing and payment processing\n✅ Compliance structure and audit trail\n\nCoverage and launch timing are confirmed per state, never promised as a footprint.\n\n🔗 Book a demo: medrevolve.com/ForBusiness\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1080&h=1080&fit=crop",
    type: "b2b_static_ad"
  },
  {
    message: `💼 What a white-label telehealth store actually needs before it can treat anyone\n\n→ An entity and a professional corporation structure\n→ Clinicians licensed in each state you serve\n→ A pharmacy partner with a signed agreement\n→ Intake, consent and a BAA with every vendor\n→ Payment rails that keep each clinic's funds separate\n\nThat is the order. We build it in that order.\n\n📞 medrevolve.com/ForBusiness\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1551434678-e076c223a69c?w=1080&h=1080&fit=crop",
    type: "b2b_static_ad"
  },
  {
    message: `🚀 The launch sequence, honestly\n\n1. Entity and agreements\n2. Clinicians licensed in your states\n3. Pharmacy agreement and dispensing rules\n4. Platform, intake and consent\n5. Payment setup per entity\n6. Then patients\n\nWe do not publish a launch date. Timing depends on your states, your agreements and your credentialing.\n\n📞 medrevolve.com/ForBusiness\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1556761175-4b46a572b786?w=1080&h=1080&fit=crop",
    type: "b2b_promo"
  },
  {
    message: `🔑 3 things operators get wrong about launching telehealth\n\n❌ Assuming one clinician covers every state — licensure is state by state.\n❌ Treating compliance as a website banner — it is a BAA, an audit trail and signed agreements.\n❌ Buying ads before a provider and a pharmacy can actually serve the patient.\n\nWe build in that order. Pricing is confirmed on a scoping call.\n\n📞 medrevolve.com/ForBusiness\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=1080&h=1080&fit=crop",
    type: "b2b_static_ad"
  },
  {
    message: `🤝 Partner referrals\n\nIf you refer an operator who signs, we pay a referral fee under a written agreement. Terms, eligibility and timing are set in that agreement — not in a post.\n\nWe do not publish earnings figures or projections.\n\n📞 medrevolve.com/ForBusiness\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1080&h=1080&fit=crop",
    type: "b2b_promo"
  },
  {
    message: `⚡ LIVE DEMO: a MedRevolve platform in action\n\nWhat you will see:\n→ Custom-branded site\n→ Intake and eligibility checks\n→ Provider review queue\n→ Prescription routing rules\n→ Billing, audit log and reporting\n\n📞 Book a demo: medrevolve.com/ForBusiness\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1576091160550-217358c7db81?w=1080&h=1080&fit=crop",
    type: "b2b_promo"
  },
  {
    message: `🏆 Gym owners, chiropractors, nurse practitioners, med spa owners, health coaches\n\nAdding telehealth services means adding a clinical structure: licensed clinicians, a physician-owned practice, a pharmacy partner and the agreements behind each.\n\nWe build that structure. We do not promise a revenue stream.\n\n📞 medrevolve.com/ForBusiness\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=1080&h=1080&fit=crop",
    type: "b2b_static_ad"
  },

  // ── COMPLIANCE ──────────────────────────────────────────────────────────
  {
    message: `⚠️ Is your telehealth business HIPAA-aligned?\n\nThe usual gaps:\n❌ No BAA with vendors\n❌ Unencrypted patient data\n❌ Missing consent forms\n❌ No breach policy\n❌ No audit trail for access changes\n\nMedRevolve ships the structure: BAAs, consent, encryption and an audit log.\n\n📞 medrevolve.com/ForBusiness\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=1080&h=1080&fit=crop",
    type: "compliance_ad"
  },
  {
    message: `🔒 What a compliance framework actually contains\n\n✅ State-by-state prescribing rules\n✅ Compounding pharmacy documentation\n✅ Provider credentialing files\n✅ Patient record encryption\n✅ Access changes written to an audit log\n\nNo one can promise you zero violations. What you can have is evidence that you built it properly.\n\n📞 medrevolve.com/ForBusiness\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1080&h=1080&fit=crop",
    type: "compliance_ad"
  },
  {
    message: `📋 CHECKLIST before you take one prescription\n\n☐ Prescriber licensed in the patient's state\n☐ State-licensed 503A pharmacy\n☐ Patient consent documented\n☐ HIPAA-aligned tech stack\n☐ Controlled-substance rules where relevant\n☐ Advertising that makes no efficacy claim\n\nThat is the checklist we run.\n\n📞 medrevolve.com/ForBusiness\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1080&h=1080&fit=crop",
    type: "compliance_ad"
  },
  {
    message: `🏛️ Telehealth rules keep moving, state by state.\n\nMedRevolve tracks:\n→ State telehealth prescribing rules\n→ Compounding pharmacy guidance\n→ Controlled-substance requirements\n→ HIPAA obligations\n\nSo the platform you launch on does not go stale.\n\n📞 medrevolve.com/ForBusiness\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1551434678-e076c223a69c?w=1080&h=1080&fit=crop",
    type: "compliance_ad"
  },
  {
    message: `🚨 Compounded medication, stated plainly\n\nA compounded product is prepared by a state-licensed 503A pharmacy under a patient-specific prescription. It is not FDA-approved as a finished product, and it is never presented as equivalent to a brand medicine.\n\nThat is the language we use, and we audit partner pages for it.\n\n📞 medrevolve.com/ForBusiness\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=1080&h=1080&fit=crop",
    type: "compliance_warning"
  },

  // ── PATIENT-FACING PROCESS ──────────────────────────────────────────────
  {
    message: `🔗 How care works here\n\nA short intake. A clinician licensed in your state reads it. You get a decision in writing — a plan, or the reason a plan is not appropriate.\n\nNothing is charged before that decision.\n\n📞 medrevolve.com\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1576091160550-217358c7db81?w=1080&h=1080&fit=crop",
    type: "patient_process"
  },
  {
    message: `⚡ Men: the afternoon wall is a reason to look at numbers, not to buy a supplement.\n\nLabs where a clinician needs them. A review of sleep, training and stress. Testosterone is a controlled substance and is never prescribed on a hunch.\n\n📞 medrevolve.com\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1080&h=1080&fit=crop",
    type: "patient_process"
  },
  {
    message: `🌸 Perimenopause is not a personality change.\n\nSleep, mood, cycles and temperature reviewed together by a clinician who treats this stage as its own thing. Hormone therapy is not right for everyone, and the risks are named in writing.\n\n📞 medrevolve.com\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=1080&h=1080&fit=crop",
    type: "patient_process"
  },
  {
    message: `🔬 What we will not do\n\nWe will not publish patient quotes, before-and-after images or average results. We will not promise a prescription, a timeline or an outcome.\n\nWe will show you the process, the credentials and the safety steps.\n\n📞 medrevolve.com\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1553877615-30c73e63cf53?w=1080&h=1080&fit=crop",
    type: "patient_process"
  },
  {
    message: `🚨 Tired of being rushed through a seven-minute visit?\n\nHere the intake is written, the review is by a clinician licensed in your state, and the decision comes back in writing. Some people are told no, and that is a real answer.\n\n📞 medrevolve.com\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1576091160550-217358c7db81?w=1080&h=1080&fit=crop",
    type: "patient_process"
  },

  // ── B2B OFFERS ──────────────────────────────────────────────────────────
  {
    message: `🎁 A merchant strategy session\n\nBook a session with our team: platform walkthrough, the agreements your launch needs, and the states you can actually serve first.\n\nNo projections, no pressure. Pricing is confirmed on a scoping call.\n\n📞 medrevolve.com/ForBusiness\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=1080&h=1080&fit=crop",
    type: "promo_offer"
  },
  {
    message: `📊 We do not publish merchant revenue figures, and we will not quote one to you.\n\nWhat we will walk through: your state footprint, the clinicians available there, the pharmacy agreement, and what has to be signed before a patient can be treated.\n\n📞 medrevolve.com/ForBusiness\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1080&h=1080&fit=crop",
    type: "promo_process"
  },
  {
    message: `🎯 MedRevolve merchant onboarding\n\nWhat a launch includes:\n✅ Telehealth platform under your brand\n✅ Clinicians licensed state by state\n✅ Prescription routing where a partner is licensed\n✅ Compliance structure and document review\n✅ Marketing assets you approve before publishing\n\nNo artificial scarcity. Pricing is confirmed on a scoping call.\n\n📞 Apply: medrevolve.com/ForBusiness\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1080&h=1080&fit=crop",
    type: "promo_onboarding"
  },
  {
    message: `🩺 Telehealth rewards operators who get the clinical structure right first.\n\nThree questions decide a launch: which states, which clinicians, which pharmacy — with a signed agreement behind each.\n\nThat is what we build. Pricing and timing are confirmed on a scoping call.\n\n📞 medrevolve.com/ForBusiness\n🌐 medrevolve.com`,
    image_url: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1080&h=1080&fit=crop",
    type: "promo_vision"
  }
];

// ── Direct Facebook Graph API post ─────────────────────────────────────────
async function postToFacebookPage(accessToken, message, imageUrl) {
  // Get pages
  const pagesRes = await fetch(`https://graph.facebook.com/me/accounts?access_token=${accessToken}`);
  const pagesData = await pagesRes.json();
  console.log('[FB] Pages:', JSON.stringify(pagesData).substring(0, 400));

  if (!pagesData.data || pagesData.data.length === 0) {
    throw new Error('No Facebook Pages found. The connected Facebook account must manage at least one Page.');
  }

  const page = pagesData.data[0];
  const pageToken = page.access_token;
  const pageId = page.id;
  console.log(`[FB] Using page: ${page.name} (${pageId})`);

  // Try photo post first
  const photoRes = await fetch(`https://graph.facebook.com/${pageId}/photos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: imageUrl, message, access_token: pageToken })
  });
  const photoData = await photoRes.json();

  if (photoData.id || photoData.post_id) {
    return { id: photoData.post_id || photoData.id, page: page.name, method: 'photos' };
  }

  console.warn('[FB] Photo post failed:', JSON.stringify(photoData), '— trying feed...');

  // Fallback to feed post
  const feedRes = await fetch(`https://graph.facebook.com/${pageId}/feed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: `${message}\n\n${imageUrl}`, access_token: pageToken })
  });
  const feedData = await feedRes.json();

  if (feedData.id) return { id: feedData.id, page: page.name, method: 'feed' };
  throw new Error('All Facebook post methods failed: ' + JSON.stringify(feedData));
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const zapierUrl = Deno.env.get('ZAPIER_WEBHOOK_URL');

    console.log(`[START] God Mode Facebook Blast — ${BLAST_CONTENT.length} posts`);

    // ── Get Facebook token via Instagram connector (same Meta token) ────────
    let fbToken = null;
    try {
      const conn = await base44.asServiceRole.connectors.getConnection('instagram');
      fbToken = conn.accessToken;
      console.log('[INFO] Got Meta/Facebook access token via Instagram connector');
    } catch (e) {
      console.warn('[WARN] Could not get Meta token:', e.message);
    }

    const results = [];
    let directCount = 0;
    let zapierCount = 0;
    let failCount = 0;

    for (let i = 0; i < BLAST_CONTENT.length; i++) {
      const post = BLAST_CONTENT[i];
      let success = false;
      let method = null;
      let fbPostId = null;

      // ── Method 1: Direct Facebook Graph API ──────────────────────────────
      if (fbToken) {
        try {
          const result = await postToFacebookPage(fbToken, post.message, post.image_url);
          fbPostId = result.id;
          directCount++;
          success = true;
          method = `direct_graph_api (${result.page})`;
          console.log(`[✅ ${i + 1}/${BLAST_CONTENT.length}] Direct Facebook: ${result.id} | page: ${result.page}`);
        } catch (fbErr) {
          console.error(`[⚠️ ${i + 1}/${BLAST_CONTENT.length}] Direct Facebook failed: ${fbErr.message} — trying Zapier...`);
        }
      }

      // ── Method 2: Zapier relay (fallback) ────────────────────────────────
      if (!success && zapierUrl) {
        try {
          const zapRes = await fetch(zapierUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              event: 'facebook_post',
              platform: 'facebook',
              message: post.message,
              image_url: post.image_url,
              link: 'https://medrevolve.com',
              phone: '',
              content_type: post.type,
              post_number: i + 1,
              source: 'godModeFacebookBlast'
            })
          });
          if (zapRes.ok) {
            zapierCount++;
            success = true;
            method = 'zapier_relay';
            console.log(`[✅ ${i + 1}/${BLAST_CONTENT.length}] Zapier relay OK`);
          } else {
            console.error(`[❌ ${i + 1}/${BLAST_CONTENT.length}] Zapier failed: ${zapRes.status}`);
          }
        } catch (zapErr) {
          console.error(`[❌ ${i + 1}/${BLAST_CONTENT.length}] Zapier error: ${zapErr.message}`);
        }
      }

      if (!success) failCount++;

      // Save to DB
      await base44.asServiceRole.entities.SocialPost.create({
        platform: 'facebook',
        caption: post.message,
        image_url: post.image_url,
        post_id: fbPostId,
        status: success ? 'published' : 'failed',
        published_at: success ? new Date().toISOString() : null,
        notes: success
          ? `God Mode Blast #${i + 1}/${BLAST_CONTENT.length} | type:${post.type} | method:${method}`
          : `God Mode Blast #${i + 1}/${BLAST_CONTENT.length} | All methods failed`
      });

      results.push({ post: i + 1, type: post.type, success, method, fbPostId });

      // Small delay
      if (i < BLAST_CONTENT.length - 1) {
        await new Promise((r) => setTimeout(r, 600));
      }
    }

    console.log(`[DONE] Direct: ${directCount} | Zapier: ${zapierCount} | Failed: ${failCount}`);

    return Response.json({
      success: true,
      total: BLAST_CONTENT.length,
      direct_facebook_posts: directCount,
      zapier_relayed: zapierCount,
      failed: failCount,
      facebook_token_available: !!fbToken,
      results
    });

  } catch (error) {
    console.error('[ERROR] godModeFacebookBlast:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});