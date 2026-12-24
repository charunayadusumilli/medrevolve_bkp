import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Send, X, Phone, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useSite } from '@/lib/siteContext';
import { detectNovaSegment, buildNovaPrompt, NOVA_SEGMENTS } from '@/lib/nova/segments';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/contactConfig';
import NovaAvatar from './NovaAvatar';

/**
 * Segment-aware Nova widget. Mounted by the consumer layout, the partner layout and
 * every portal, so the assistant always matches the audience of the page it sits on.
 */
export default function NovaWidget({ segment: forcedSegment, context }) {
  const location = useLocation();
  const { site } = useSite();
  const segment = forcedSegment || detectNovaSegment(location.pathname, site);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);

  // A different segment or page resets the conversation to that agent's greeting.
  useEffect(() => {
    setMessages([{ role: 'assistant', text: segment.greeting }]);
    setError('');
  }, [segment.id, location.pathname]);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, open, busy]);

  const send = async (text) => {
    const question = (text || input).trim();
    if (!question || busy) return;
    setInput('');
    setError('');
    setMessages((m) => [...m, { role: 'user', text: question }]);
    setBusy(true);
    try {
      const reply = await base44.integrations.Core.InvokeLLM({
        prompt: buildNovaPrompt(segment, `${question}\n\n(Current page: ${context || location.pathname})`),
      });
      setMessages((m) => [...m, { role: 'assistant', text: String(reply || '').trim() }]);
    } catch {
      setError('Nova is unavailable right now. You can still reach a person.');
    } finally {
      setBusy(false);
    }
  };

  // Hanu's pages only — never overlap Hanu. Checked after every hook so hook order never changes.
  if (location.pathname.startsWith('/visitor-care')) return null;

  return (
    <>
      <div className={'fixed z-[60] ' + (location.pathname.startsWith('/care/') || location.pathname.startsWith('/assessment/') ? 'bottom-3 right-3 scale-90 opacity-95 sm:bottom-6 sm:right-6 sm:scale-100' : 'bottom-5 right-4 sm:bottom-6 sm:right-6')}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? `Close ${segment.name}` : `Open ${segment.name} assistant`}
          aria-expanded={open}
          className="flex items-center gap-2.5 rounded-full border border-white/25 bg-site-moss py-2 pl-2 pr-4 text-site-cream shadow-2xl transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-rust focus-visible:ring-offset-2"
        >
          <NovaAvatar segment={segment} size={38} />
          <span className={'text-left ' + (location.pathname.startsWith('/care/') || location.pathname.startsWith('/assessment/') ? 'hidden sm:block' : '')}>
            <span className="block text-[12px] font-semibold leading-tight">{segment.short}</span>
            <span className="block text-[10px] leading-tight text-site-cream/60">Ask anything</span>
          </span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-3 bottom-24 z-[60] flex max-h-[72vh] flex-col overflow-hidden rounded-3xl border border-site-line bg-white shadow-2xl sm:inset-x-auto sm:right-6 sm:w-[400px]"
            role="dialog"
            aria-label={`${segment.name} assistant`}
          >
            <header className="flex items-start gap-3 border-b border-site-line bg-site-cream px-4 py-3.5">
              <NovaAvatar segment={segment} size={42} />
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold leading-tight text-site-moss">{segment.name}</p>
                <p className="mt-0.5 text-[11px] leading-tight text-site-greige">{segment.role}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="grid h-8 w-8 place-items-center rounded-full text-site-greige hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              <p className="mb-3 rounded-xl bg-site-cream px-3 py-2 text-[11px] leading-relaxed text-site-greige">
                {segment.scope}
              </p>

              <div className="space-y-3">
                {messages.map((m, i) => (
                  <div key={i} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                    <p
                      className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                        m.role === 'user'
                          ? 'bg-site-moss text-site-cream'
                          : 'bg-site-surface text-site-moss'
                      }`}
                    >
                      {m.text}
                    </p>
                  </div>
                ))}
                {busy && (
                  <div className="flex items-center gap-2 text-[12px] text-site-greige">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> {segment.short} is reading…
                  </div>
                )}
                {error && <p className="text-[12px] font-medium text-site-rust">{error}</p>}
              </div>

              <div className="mt-4">
                <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-site-greige">
                  Next steps
                </p>
                <div className="mt-2 grid gap-1.5">
                  {segment.quickActions.map((a) => (
                    <Link
                      key={a.label}
                      to={a.to}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between rounded-xl border border-site-line px-3 py-2 text-[12.5px] font-medium text-site-moss hover:border-site-moss/40"
                    >
                      {a.label}
                      <ArrowUpRight className="h-3.5 w-3.5 text-site-greige" />
                    </Link>
                  ))}
                </div>
              </div>

              <a
                href={PHONE_TEL}
                className="mt-3 flex items-center gap-2 rounded-xl bg-site-cream px-3 py-2.5 text-[12.5px] font-semibold text-site-moss"
              >
                <Phone className="h-3.5 w-3.5" /> Talk to a person · {PHONE_DISPLAY}
              </a>
              <div ref={endRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="flex items-center gap-2 border-t border-site-line bg-white px-3 py-2.5"
            >
              <label htmlFor="nova-input" className="sr-only">
                Message {segment.name}
              </label>
              <input
                id="nova-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question…"
                className="min-w-0 flex-1 rounded-full border border-site-line bg-site-cream px-3.5 py-2 text-[13px] text-site-moss placeholder:text-site-greige/70 focus:outline-none focus:ring-2 focus:ring-site-moss/30"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label="Send message"
                className="grid h-9 w-9 place-items-center rounded-full bg-site-moss text-site-cream disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export { NOVA_SEGMENTS };