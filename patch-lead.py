import pathlib
a = pathlib.Path('base44/functions/audienceSubscribe/entry.ts').read_text()
helper = a[a.index('// Attribution is allowlisted'):a.index('function normalizePhone')]
p = pathlib.Path('base44/functions/submitContactRequest/entry.ts')
s = p.read_text()
assert 'sourceFields' not in s
clean = "function clean(value, max = 300) { return typeof value === 'string' ? value.trim().slice(0, max) : ''; }\n\n"
s = s.replace('Deno.serve(async (req) => {', clean + helper + 'Deno.serve(async (req) => {', 1)
old = "      source: 'website_form',\n      status: 'new'"
new = old + ",\n      ...Object.fromEntries(Object.entries(sourceFields(data.attribution && typeof data.attribution === 'object' ? data.attribution : {})).map(([k, v]) => [k, v || undefined]))"
assert old in s
s = s.replace(old, new, 1)
p.write_text(s)
print('lead function patched')
