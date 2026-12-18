import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Loader2, Upload } from 'lucide-react';

const DEFAULT_KINDS = ['State licence', 'W-9', 'Certificate of insurance', 'Other'];

const STATUS_STYLE = {
  pending_review: 'text-amber-900 border-amber-300 bg-amber-50',
  approved: 'text-emerald-900 border-emerald-300 bg-emerald-50',
  rejected: 'text-red-800 border-red-300 bg-red-50',
};

/**
 * Secure document upload for a role. Files go to private storage (stored privately)
 * and only the owner and an admin can read the record.
 */
export default function SecureUpload({ role, kinds = DEFAULT_KINDS, title = 'Documents' }) {
  const [me, setMe] = useState(null);
  const [docs, setDocs] = useState(null);
  const [kind, setKind] = useState(kinds[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = async (email) => {
    const page = await base44.entities.RoleDocument.filter({ owner_email: email }, { sort: '-created_date', limit: 20 });
    setDocs(page.items || []);
  };

  useEffect(() => {
    (async () => {
      const user = await base44.auth.me();
      setMe(user);
      await load(user.email);
    })();
  }, []);

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      await base44.entities.RoleDocument.create({
        owner_email: me.email,
        role,
        kind,
        filename: file.name,
        file_uri,
      });
      await load(me.email);
      e.target.value = '';
    } catch {
      setError('That upload did not go through. Try a smaller file, or send it to the team another way.');
    } finally {
      setBusy(false);
    }
  };

  const open = async (doc) => {
    const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: doc.file_uri });
    window.open(signed_url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="border-t border-site-line pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-[22px] font-light tracking-tight text-site-moss">{title}</h2>
        <span className="text-[11px] text-site-greige">Administrative documents only · stored privately</span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="sr-only" htmlFor="doc-kind">Document type</label>
        <select
          id="doc-kind"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
          className="border-b border-site-line bg-transparent py-2 text-[13px] text-site-moss outline-none focus:border-site-rust"
        >
          {kinds.map((k) => <option key={k} value={k}>{k}</option>)}
        </select>

        <label className="inline-flex cursor-pointer items-center gap-2 border-b border-site-moss pb-1 text-[12.5px] font-semibold text-site-moss">
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          {busy ? 'Uploading' : 'Upload a file'}
          <input type="file" className="sr-only" onChange={upload} disabled={busy} accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx" />
        </label>
      </div>

      {error && <p className="mt-3 text-[12px] text-red-600">{error}</p>}

      <div className="mt-5 divide-y divide-site-line border-t border-site-line">
        {docs === null && <div className="h-14 animate-pulse" />}
        {docs && docs.length === 0 && (
          <p className="py-4 text-[12.5px] text-site-greige">Nothing uploaded yet. Review starts once a document is on file.</p>
        )}
        {docs?.map((d) => (
          <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <div>
              <p className="text-[13px] font-medium text-site-moss">{d.kind} · {d.filename || 'file'}</p>
              <p className="text-[11px] text-site-greige">{new Date(d.created_date).toLocaleDateString()}</p>
            </div>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => open(d)} className="text-[11.5px] font-semibold text-site-moss underline underline-offset-4">
                Open
              </button>
              <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${STATUS_STYLE[d.status] || STATUS_STYLE.pending_review}`}>
                {String(d.status || 'pending_review').replace('_', ' ')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}