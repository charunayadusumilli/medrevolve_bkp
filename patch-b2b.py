import pathlib
a = pathlib.Path('base44/functions/audienceSubscribe/entry.ts').read_text()
helper = a[a.index('// Attribution is allowlisted'):a.index('function normalizePhone')]
for path in ['base44/functions/b2bQuoteRequest/entry.ts', 'base44/functions/b2bLaunchCheckout/entry.ts']:
    p = pathlib.Path(path); s = p.read_text()
    if 'sourceFields' in s: continue
    assert 'function clean' in s, path
    s = s.replace('Deno.serve', helper + 'Deno.serve', 1)
    s = s.replace("      status: 'new',", "      status: 'new',\n      ...Object.fromEntries(Object.entries(sourceFields(attr)).map(([k, v]) => [k, v || undefined])),", 1)
    s = s.replace('clean(attr.ref, 100)', 'token(attr.last_ref_code || attr.first_ref_code || attr.ref, 60)')
    p.write_text(s); print(path, 'patched')
