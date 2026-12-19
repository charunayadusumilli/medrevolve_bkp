import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const SAFE_KEYS = ['page','path','action','location','platform','interest_type','primary_interest','service_interest','segment','source_channel','source_platform','utm_source','utm_medium','utm_campaign','conversion_type','entity_name'];
function sanitizeMetadata(m = {}) { const out = {}; for (const k of SAFE_KEYS) { const v = m?.[k]; if (typeof v === 'string' && !v.includes('@')) out[k] = v.split(/[?#]/)[0].slice(0, 120); else if (typeof v === 'number' || typeof v === 'boolean') out[k] = v; } return out; }
function hostOnly(v) { try { return new URL(v).hostname.toLowerCase().replace(/^www\./, ''); } catch { return 'direct'; } }

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { 
            eventType, 
            pageName, 
            action, 
            metadata 
        } = await req.json();

        if (!eventType || !pageName) {
            return Response.json({ 
                error: 'Event type and page name required' 
            }, { status: 400 });
        }

        // Identity is never attached to analytics records.
        // Get session ID from cookie or generate
        const cookies = req.headers.get('cookie') || '';
        let sessionId = cookies.match(/session_id=([^;]+)/)?.[1];
        
        if (!sessionId) {
            sessionId = crypto.randomUUID();
        }

        // Get referrer and user agent
        const referrer = hostOnly(req.headers.get('referer') || '');
        const userAgent = 'redacted';

        // Create analytics record
        const analyticsRecord = await base44.asServiceRole.entities.Analytics.create({
            event_type: eventType,
            page_name: pageName,
            action: action || null,
            user_email: null,
            session_id: sessionId,
            referrer: referrer,
            user_agent: userAgent,
            metadata: sanitizeMetadata(metadata || {})
        });

        // Send notifications for critical events
        const criticalEvents = ['booking', 'order', 'signup'];
        if (criticalEvents.includes(eventType)) {
            try {
                await base44.asServiceRole.functions.invoke('sendActivityNotification', {
                    eventType,
                    pageName,
                    userEmail: null,
                    action,
                    metadata: sanitizeMetadata(metadata || {}),
                    severity: 'high'
                });
            } catch (notifyErr) {
                console.error('Notification send error:', notifyErr);
            }
        }

        return Response.json({ 
            success: true,
            sessionId: sessionId
        }, {
            headers: {
                'Set-Cookie': `session_id=${sessionId}; Path=/; Max-Age=86400; SameSite=Lax`
            }
        });
    } catch (error) {
        console.error('Error tracking event:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});