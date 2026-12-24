import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { ArrowUpRight, Smartphone } from 'lucide-react';

// One link per parent card. The parent opens their own large-text page — no signup, no password.
export default function ParentViewLink({ recordId, parent = 1 }) {
  const [state, setState] = useState({ loading: true, url: '', error: '' });

  useEffect(() => {
    let cancelled = false;
    // A third traveler on a shared ticket has their own family file — never fetch Parent 1 or 2's view for them.
    if (!recordId || parent > 2) return () => {};
    (async () => {
      try {
        const res = await base44.functions.invoke('visitorCareFamily', { action: 'link', record_id: recordId });
        const token = res?.data?.token;
        if (!token) throw new Error(res?.data?.error || 'No link');
        if (!cancelled) {
          setState({
            loading: false,
            url: `/visitor-care/parent/${recordId}?k=${encodeURIComponent(token)}&p=${parent}`,
            error: '',
          });
        }
      } catch (e) {
        if (!cancelled) setState({ loading: false, url: '', error: 'Sign in again to open the parent view.' });
      }
    })();
    return () => { cancelled = true; };
  }, [recordId, parent]);

  // Checked after every hook so hook order never changes.
  if (parent > 2) {
    return (<p className="mt-4 rounded-xl bg-[#F7F5F0] p-3 text-sm text-[#5A6B5A]">Also travelling on this ticket — passport pending. This traveler has their own family file; their parent view opens from that file.</p>);
  }

  if (state.loading) {
    return <p className="text-sm text-gray-400">Preparing the parent view…</p>;
  }

  if (state.error) {
    return <p className="text-sm text-amber-700">{state.error}</p>;
  }

  return (
    <div className="rounded-2xl border border-[#E8E0D5] bg-[#F7F5F0] p-4">
      <div className="flex items-start gap-3">
        <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-[#4A6741]" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-[#2D3A2D]">Parent view</p>
          <p className="text-sm text-[#5A6B5A]">Their own simple page: big words, one thing at a time. No signup for them.</p>
        </div>
      </div>
      <a
        href={state.url}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#4A6741] px-5 py-3 font-semibold text-white transition-colors hover:bg-[#3D5636]"
      >
        Open parent view <ArrowUpRight className="h-4 w-4" />
      </a>
      <p className="mt-2 break-all text-[11px] leading-relaxed text-gray-500">
        Send this link to your parent, or open it on their phone. It only shows their trip, never the passport.
      </p>
    </div>
  );
}