import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Loader2 } from 'lucide-react';
import { CATEGORIES, EMERGENCY_LINE, QUEUE_LABEL } from '@/lib/contact/channels';

/**
 * Secure in-portal message. The only channel that may carry clinical detail.
 * Triage runs server-side; nothing here answers a clinical question.
 */
export default function SecureMessageForm({ persona = 'patient', onSent }) {
  const cats = CATEGORIES[persona] || CATEGORIES.general;
  const [form, setForm] = useState({
    category: cats[0].value,
    message: '',
    name: '',
    email: '',
    state: '',
    safety: false,
    consent: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(null);

  useEffect(() => {
    (async () => {
      const ok = await base44.auth.isAuthenticated().catch(() => false);
      if (!ok) return;
      const me = await base44.auth.me().catch(() => null);
      if (me) setForm((f) => ({ ...f, name: me.full_name || '', email: me.email || '' }));
    })();
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.message.trim().length < 10) {
      setError('Add a little more detail so the team can route it.');
      return;
    }
    if (!form.consent) {
      setError('Confirm we can reply to you about this message.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await base44.functions.invoke('contactCenter', {
        action: 'create',
        persona,
        channel: 'secure_message',
        category: form.category,
        message: form.message.trim(),
        name: form.name,
        email: form.email,
        state: form.state,
        consent_contact: true,
        safety_flag: form.safety,
      });
      setSent(res.data);
      onSent?.(res.data);
    } catch (err) {
      setError(err?.response?.data?.error || 'That did not send. Try again, or use the phone line if it is live.');
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="border-t border-site-line pt-5">
        <h3 className="font-display text-[22px] font-light tracking-tight text-site-moss">
          Sent · {sent.reference}
        </h3>
        <dl className="mt-3 space-y-2 text-[12.5px] leading-relaxed">
          <div className="flex gap-2">
            <dt className="text-site-greige">Queue</dt>
            <dd className="text-site-moss">{QUEUE_LABEL[sent.queue] || sent.queue}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="text-site-greige">Next step</dt>
            <dd className="text-site-moss">{sent.next_step}</dd>
          </div>
        </dl>
        {sent.emergency_guidance && (
          <p className="mt-4 border-l-2 border-red-500 bg-red-50 p-3 text-[12.5px] font-medium leading-relaxed text-red-900">
            {sent.emergency_guidance}
          </p>
        )}
        <button type="button" onClick={() => setSent(null)} className="mt-5 border-b border-site-moss pb-0.5 text-[12px] font-semibold text-site-moss">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="border-t border-site-line pt-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-site-greige">What is this about</span>
          <select
            value={form.category}
            onChange={(e) => set('category', e.target.value)}
            className="mt-1 w-full border-b border-site-line bg-transparent py-2 text-[14px] text-site-moss outline-none focus:border-site-rust"
          >
            {cats.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </label>

        <label className="block">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-site-greige">Name</span>
          <input
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            autoComplete="name"
            className="mt-1 w-full border-b border-site-line bg-transparent py-2 text-[14px] text-site-moss outline-none focus:border-site-rust"
          />
        </label>
        <label className="block">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-site-greige">Email</span>
          <input
            type="email"
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            autoComplete="email"
            className="mt-1 w-full border-b border-site-line bg-transparent py-2 text-[14px] text-site-moss outline-none focus:border-site-rust"
          />
        </label>

        {persona === 'patient' && (
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-site-greige">State (for routing)</span>
            <input
              value={form.state}
              onChange={(e) => set('state', e.target.value.toUpperCase().slice(0, 2))}
              placeholder="TX"
              className="mt-1 w-full border-b border-site-line bg-transparent py-2 text-[14px] text-site-moss outline-none focus:border-site-rust"
            />
          </label>
        )}

        <label className="block sm:col-span-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-site-greige">Message</span>
          <textarea
            value={form.message}
            onChange={(e) => set('message', e.target.value)}
            rows={4}
            className="mt-1 w-full border-b border-site-line bg-transparent py-2 text-[14px] text-site-moss outline-none focus:border-site-rust"
            placeholder="This stays in your portal record and is read by the care team."
          />
        </label>
      </div>

      <label className="mt-4 flex items-start gap-3 text-[12px] leading-relaxed text-site-greige">
        <input type="checkbox" checked={form.safety} onChange={(e) => set('safety', e.target.checked)} className="mt-0.5 h-4 w-4 accent-site-rust" />
        This is urgent, a safety concern, or an emergency.
      </label>

      {form.safety && (
        <p className="mt-3 border-l-2 border-red-500 bg-red-50 p-3 text-[12.5px] font-medium leading-relaxed text-red-900">
          {EMERGENCY_LINE}
        </p>
      )}

      <label className="mt-4 flex items-start gap-3 text-[12px] leading-relaxed text-site-greige">
        <input type="checkbox" checked={form.consent} onChange={(e) => set('consent', e.target.checked)} className="mt-0.5 h-4 w-4 accent-site-rust" />
        I agree to be contacted about this message. I understand automated triage routes it, and a person answers.
      </label>

      {error && <p className="mt-3 text-[12.5px] text-red-600">{error}</p>}

      <div className="mt-5 flex items-center justify-between border-t border-site-line pt-4">
        <p className="max-w-sm text-[11px] leading-relaxed text-site-greige">
          No automated medical advice and no automated approval. Clinical and safety signals go to a human.
        </p>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full bg-site-moss px-5 py-2.5 text-[12.5px] font-semibold text-site-cream disabled:opacity-60"
        >
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {busy ? 'Sending' : 'Send securely'}
        </button>
      </div>
    </form>
  );
}