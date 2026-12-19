import pathlib, re
SAFE = """const SAFE_KEYS = ['page','path','action','location','platform','interest_type','primary_interest','service_interest','segment','source_channel','source_platform','utm_source','utm_medium','utm_campaign','conversion_type','entity_name'];
function sanitizeMetadata(m = {}) { const out = {}; for (const k of SAFE_KEYS) { const v = m?.[k]; if (typeof v === 'string' && !v.includes('@')) out[k] = v.split(/[?#]/)[0].slice(0, 120); else if (typeof v === 'number' || typeof v === 'boolean') out[k] = v; } return out; }
function hostOnly(v) { try { return new URL(v).hostname.toLowerCase().replace(/^www\./, ''); } catch { return 'direct'; } }
"""
for path in ['base44/functions/masterAnalytics/entry.ts', 'base44/functions/trackEvent/entry.ts']:
    p = pathlib.Path(path); s = p.read_text()
    if 'sanitizeMetadata' not in s:
        s = s.replace('Deno.serve', SAFE + '\nDeno.serve', 1)
    s = s.replace('metadata = { entity_id: body.event.entity_id, ...(body.data || {}) };', 'metadata = { entity_name: body.event.entity_name };')
    s = s.replace('userEmail = body.data?.email || body.data?.patient_email || body.data?.created_by || null;', 'userEmail = null;')
    s = re.sub(r'let userEmail = body\.userEmail[^;]*;', 'let userEmail = null;', s)
    s = re.sub(r'// Try to enrich with auth user.*?\} catch \{ /\* public app — ignore \*/ \}', '// Identity is never attached to analytics records.', s, flags=re.S)
    s = re.sub(r'// Try to get current user.*?// Get session ID', '// Identity is never attached to analytics records.\n        // Get session ID', s, flags=re.S)
    s = s.replace("const referrer = req.headers.get('referer') || 'server';", "const referrer = hostOnly(req.headers.get('referer') || '');")
    s = s.replace("const referrer = req.headers.get('referer') || 'direct';", "const referrer = hostOnly(req.headers.get('referer') || '');")
    s = s.replace("const userAgent = req.headers.get('user-agent') || 'unknown';", "const userAgent = 'redacted';")
    s = s.replace('metadata,\n    });', 'metadata: sanitizeMetadata(metadata),\n    });')
    s = s.replace('metadata: metadata || {}', 'metadata: sanitizeMetadata(metadata || {})')
    s = s.replace('user_email: userEmail,', 'user_email: null,')
    p.write_text(s); print(path, 'patched')
