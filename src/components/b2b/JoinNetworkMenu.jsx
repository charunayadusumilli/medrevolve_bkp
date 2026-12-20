import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

/** Compact "Join the network" menu — shown only when the header nav is crowded (below 1280px). */
export default function JoinNetworkMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        className="inline-flex items-center gap-1 text-[13px] text-site-greige transition-colors duration-200 hover:text-site-moss"
      >
        Join the network
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-3 w-48 border border-site-line bg-site-surface p-2 shadow-sm">
          <Link to="/ProviderIntake" onClick={() => setOpen(false)} className="block px-3 py-2 text-[13px] text-site-moss hover:bg-site-cream">
            For providers
          </Link>
          <Link to="/PharmacyIntake" onClick={() => setOpen(false)} className="block px-3 py-2 text-[13px] text-site-moss hover:bg-site-cream">
            For pharmacies
          </Link>
        </div>
      )}
    </div>
  );
}