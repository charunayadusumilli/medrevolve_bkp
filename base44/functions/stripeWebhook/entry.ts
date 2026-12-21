import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@17.5.0';

Deno.serve(async (req) => {
    const base44 = createClientFromRequest(req);
    const signature = req.headers.get('stripe-signature');
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');

    if (!webhookSecret || !stripeSecretKey) {
        console.error('Stripe webhook secret or API key not configured');
        return Response.json({ error: 'Configuration error' }, { status: 500 });
    }

    try {
        const stripe = new Stripe(stripeSecretKey);
        const body = await req.text();
        
        // Verify webhook signature
        const event = await stripe.webhooks.constructEventAsync(
            body,
            signature,
            webhookSecret
        );

        console.log('Stripe webhook event:', event.type);

        switch (event.type) {
            case 'checkout.session.completed':
            case 'checkout.session.async_payment_succeeded':
                await handleCheckoutComplete(base44, event.data.object);
                break;
            
            case 'invoice.paid':
                await handleInvoicePaid(base44, event.data.object);
                break;
            
            case 'customer.subscription.created':
            case 'customer.subscription.updated':
                await handleSubscriptionChange(base44, event.data.object);
                break;
            
            case 'customer.subscription.deleted':
                await handleSubscriptionCancelled(base44, event.data.object);
                break;
            
            case 'payment_intent.payment_failed':
                await handlePaymentFailed(base44, event.data.object);
                break;
        }

        return Response.json({ received: true });
    } catch (error) {
        console.error('Stripe webhook error:', error);
        return Response.json({ error: error.message }, { status: 400 });
    }
});

/** Best-effort WhatsApp alert to the owner. Never blocks the order record. */
async function alertOwner(text) {
    const sid = Deno.env.get('TWILIO_ACCOUNT_SID');
    const token = Deno.env.get('TWILIO_AUTH_TOKEN');
    const from = Deno.env.get('TWILIO_PHONE_NUMBER');
    const to = Deno.env.get('ADMIN_PHONE');
    if (!sid || !token || !from || !to) return false;
    try {
        const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
            method: 'POST',
            headers: {
                Authorization: `Basic ${btoa(`${sid}:${token}`)}`,
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
                From: from.startsWith('whatsapp:') ? from : `whatsapp:${from}`,
                To: to.startsWith('whatsapp:') ? to : `whatsapp:${to}`,
                Body: text.slice(0, 1500),
            }),
            signal: AbortSignal.timeout(10000),
        });
        if (!res.ok) console.error('WhatsApp owner alert failed:', res.status, await res.text());
        return res.ok;
    } catch (err) {
        console.error('WhatsApp owner alert error:', err?.message || err);
        return false;
    }
}

/** Storefront order → PaymentRecord + owner alert. */
async function handleStorefrontOrder(base44, session) {
    const meta = session.metadata || {};
    const secret = Deno.env.get('STRIPE_SECRET_KEY');
    let items = [];
    try {
        const stripe = new Stripe(secret);
        const full = await stripe.checkout.sessions.retrieve(session.id, { expand: ['line_items'] });
        items = (full.line_items?.data || []).map((li) => ({
            name: li.description || '',
            quantity: Number(li.quantity) || 1,
            unit_price: Number(li.amount_subtotal || 0) / 100 / (Number(li.quantity) || 1),
        }));
    } catch (err) {
        console.error('Could not expand storefront line items:', err?.message || err);
    }

    const rail = meta.order_rail || 'commerce';
    const orderStatus = rail === 'prescription' ? 'pending_provider_review' : 'pending_fulfillment';
    const skus = String(meta.skus || '');
    const orderNumber = meta.order_number || session.client_reference_id || `MR-${session.id.slice(-6).toUpperCase()}`;

    const alertSent = await alertOwner(
        `New ${rail} order ${orderNumber} — $${(Number(session.amount_total || 0) / 100).toFixed(2)}\n` +
        `${meta.patient_name || ''} · ${meta.patient_email || ''}\n` +
        `${skus}\nStatus: ${orderStatus}`,
    );

    const record = await base44.asServiceRole.entities.PaymentRecord.create({
        order_number: orderNumber,
        patient_name: meta.patient_name || session.customer_details?.name || '',
        patient_email: meta.patient_email || session.customer_email || session.customer_details?.email || '',
        patient_phone: meta.patient_phone || '',
        service_name: `Storefront ${rail} order · ${skus.split(',').length} line(s)`,
        amount: Number(session.amount_total || 0) / 100,
        currency: (session.currency || 'usd').toUpperCase(),
        billing_type: 'one_time',
        payment_status: session.payment_status === 'paid' ? 'paid' : 'pending',
        source: 'storefront',
        rail,
        order_status: orderStatus,
        intake_completed: false,
        clinician_approved: false,
        whatsapp_alert_sent: alertSent,
        items,
        shipping_address: meta.ship_address || '',
        shipping_city: meta.ship_city || '',
        shipping_state: meta.ship_state || '',
        shipping_zip: meta.ship_zip || '',
        stripe_session_id: session.id,
        stripe_payment_intent: session.payment_intent || '',
        notes: [
            `rails=${meta.rails || rail}`,
            `skus=${skus}`,
            `subtotal=${meta.subtotal || ''}`,
            `shipping=${meta.shipping || ''}`,
            `tax=${meta.tax || ''}`,
        ].join('; '),
    });

    console.log('Storefront PaymentRecord created:', record.id, orderStatus);
    return record;
}

async function handleCheckoutComplete(base44, session) {
    console.log('Processing checkout completion:', session.id);

    // Base44 merchant self-test charge — never an order.
    if (session.metadata?.base44_test_checkout === 'true') {
        console.log('Skipping Base44 test checkout session:', session.id);
        return;
    }

    try {
        const customerEmail = session.customer_email || session.customer_details?.email;

        // Storefront (all three rails) — record the paid order for the admin queue.
        if (session.metadata?.source === 'storefront') {
            await handleStorefrontOrder(base44, session);
            return;
        }
        const bookingId = session.metadata?.booking_id;
        const paymentId = session.metadata?.payment_id;
        const invoiceNumber = session.metadata?.invoice_number;

        // B2B launch offer and B2B service payments (medrevolveb2b.com):
        // mark the lead paid, confirm to the buyer, alert the team.
        if (session.metadata?.type === 'b2b_launch' || session.metadata?.type === 'b2b_service') {
            // checkout.session.completed can still be unpaid on async payment
            // methods: only a confirmed payment moves the lead to paid.
            if (session.payment_status !== 'paid') {
                console.log('B2B session not paid yet:', session.id, session.payment_status);
                return;
            }
            const leadId = session.metadata?.lead_id || session.client_reference_id;
            const isBundle = session.metadata?.type === 'b2b_launch';
            const serviceLabel = (session.metadata?.services || session.metadata?.source_service || '')
                .split(',')
                .map((s) => s.trim().replace(/-/g, ' '))
                .filter(Boolean)
                .join(', ');
            if (leadId) {
                await base44.asServiceRole.entities.B2BLead.update(leadId, {
                    status: 'paid',
                    paid_at: new Date().toISOString(),
                    stripe_session_id: session.id,
                    amount_usd: Number(session.amount_total || 0) / 100
                });
            }
            if (customerEmail) {
                await base44.asServiceRole.integrations.Core.SendEmail({
                    to: customerEmail,
                    subject: isBundle ? 'MedRevolve launch confirmed - next steps' : 'MedRevolve payment received - next steps',
                    body: isBundle
                        ? `<h2>Thank you. Your platform launch is confirmed.</h2><p>Amount paid: $${(session.amount_total / 100).toFixed(2)}</p><p>Our onboarding team will email you within one business day to schedule your kickoff call. Ongoing support is quoted separately based on the support volume you need.</p>`
                        : `<h2>Thank you. Your payment is confirmed.</h2><p>Amount paid: $${(session.amount_total / 100).toFixed(2)}</p>${serviceLabel ? `<p>Services: ${serviceLabel}</p>` : ''}<p>We will email you within one business day with the next steps for the services you selected. Ad spend, third-party and state fees, and ongoing terms are separate from this setup payment.</p>`
                });
            }
            // Admin alert: B2BLead paid update -> workflowNotifications (no PHI).
            // No lead record: alert directly so the sale is never silent.
            if (!leadId) await base44.asServiceRole.functions.invoke('workflowNotifications', {
                notify: { label: 'B2B checkout', source: session.metadata?.utm_source || 'b2b launch', why: 'B2B checkout paid', service: session.metadata?.source_service || 'B2B launch', amount: `$${(session.amount_total / 100).toFixed(2)}`, record_id: session.id, entity_name: 'Checkout' },
            }).catch((e) => console.error('Admin notification failed:', e?.message || e));
            return;
        }

        // B2B service sold through a Stripe Payment Link on medrevolveb2b.com:
        // not a patient order, so never run the patient/provider flow below.
        if (session.payment_link) {
            const leadId = session.client_reference_id;
            if (leadId) { try { await base44.asServiceRole.entities.B2BLead.update(leadId, { status: 'paid', paid_at: new Date().toISOString(), stripe_session_id: session.id }); } catch (e) { console.error('B2B lead payment update failed:', e?.message || e); } }
            // Admin alert: B2BLead paid update -> workflowNotifications (no PHI).
            if (!leadId) await base44.asServiceRole.functions.invoke('workflowNotifications', {
                notify: { label: 'B2B checkout', source: 'stripe payment link', why: 'B2B service payment received', service: 'B2B service', amount: `$${(session.amount_total / 100).toFixed(2)}`, record_id: session.id, entity_name: 'Checkout' },
            }).catch((e) => console.error('Admin notification failed:', e?.message || e));
            return;
        }

        // If this is a consultation payment, update payment record
        if (paymentId) {
            await base44.asServiceRole.entities.ConsultationPayment.update(paymentId, {
                status: 'paid',
                stripe_payment_intent: session.payment_intent,
                paid_at: new Date().toISOString()
            });
            console.log('Consultation payment marked paid:', paymentId);
        }

        // Update booking status
        if (bookingId) {
            await base44.asServiceRole.entities.ConsultationBooking.update(bookingId, {
                payment_status: 'paid',
                booking_status: 'confirmed'
            });

            // Send confirmation email to patient
            if (customerEmail) {
                await base44.asServiceRole.integrations.Core.SendEmail({
                    to: customerEmail,
                    subject: `Consultation Confirmed – Invoice ${invoiceNumber || ''}`,
                    body: `<h2>Your consultation is confirmed!</h2><p>Invoice: <strong>${invoiceNumber}</strong></p><p>Amount paid: $${(session.amount_total / 100).toFixed(2)}</p><p>Log in to your Patient Portal to view your appointment details and join the video call when it's time.</p>`
                });
            }
        } else {
            // Legacy product checkout
            const partnerCode = session.metadata?.partner_code;
            if (partnerCode) {
                await base44.asServiceRole.functions.invoke('processPartnerReferral', {
                    partnerCode,
                    customerEmail,
                    productId: session.metadata?.product_id || 'subscription',
                    orderValue: session.amount_total / 100
                });
            }
            await base44.asServiceRole.functions.invoke('assignToProvider', {
                customerEmail,
                productId: session.metadata?.product_id,
                sessionId: session.id
            });
            // Immediate no-PHI admin alert for legacy checkout payment.
            await base44.asServiceRole.functions.invoke('workflowNotifications', {
                notify: { label: 'Checkout', source: 'legacy product checkout', why: 'Checkout paid', service: 'Product checkout', amount: `$${(session.amount_total / 100).toFixed(2)}`, record_id: session.id, entity_name: 'Checkout' },
            }).catch((e) => console.error('Admin notification failed:', e?.message || e));
            await base44.asServiceRole.integrations.Core.SendEmail({
                to: customerEmail,
                subject: 'Welcome to MedRevolve - Next Steps',
                body: `<h2>Welcome to MedRevolve!</h2><p>Your order is confirmed. A licensed provider will review your intake within 24 hours.</p>`
            });
        }

        console.log('Checkout processing complete for:', customerEmail);
    } catch (error) {
        console.error('Error processing checkout:', error);
    }
}

async function handleInvoicePaid(base44, invoice) {
    console.log('Invoice paid:', invoice.id);
    
    try {
        const customerEmail = invoice.customer_email;
        
        // Update subscription status
        // Track recurring revenue
        // Process provider/pharmacy payouts for this billing cycle
        
        console.log('Invoice processing complete');
    } catch (error) {
        console.error('Error processing invoice:', error);
    }
}

async function handleSubscriptionChange(base44, subscription) {
    console.log('Subscription updated:', subscription.id);
}

async function handleSubscriptionCancelled(base44, subscription) {
    console.log('Subscription cancelled:', subscription.id);
    
    // Notify provider and pharmacy
    // Stop future shipments
    // Send cancellation confirmation
}

async function handlePaymentFailed(base44, paymentIntent) {
    console.log('Payment failed:', paymentIntent.id);
    
    // Send payment retry email
    // Flag account for follow-up
}