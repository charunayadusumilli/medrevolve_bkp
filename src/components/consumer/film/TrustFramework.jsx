import React from 'react';

const ITEMS = [
  {
    n: '01',
    title: 'A clinician decides',
    body: 'A provider licensed in your state reviews your history before anything is charged. Approval is not guaranteed, and a decline is a real answer.',
  },
  {
    n: '02',
    title: 'Only the tests that change the decision',
    body: 'Labs and exams are ordered when they would change what happens next, not because they fill a package.',
  },
  {
    n: '03',
    title: 'No approval, no payment',
    body: 'Checkout stays closed until a current approval exists for you and the specific items. This is enforced on the server, not in the browser.',
  },
  {
    n: '04',
    title: 'Your record stays clinical',
    body: 'Health answers go to the care team. They are never sent to analytics, CRM or email bodies.',
  },
];

/** Numbered trust framework. Hairlines, no boxes. */
export default function TrustFramework({ tone = 'light' }) {
  const dark = tone === 'dark';
  return (
    <section className={dark ? 'bg-site-moss text-site-cream' : 'bg-site-cream text-site-moss'}>
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-24">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className={`font-display text-[32px] font-light leading-[1.05] tracking-tight sm:text-[46px] ${dark ? 'text-site-cream' : 'text-site-moss'}`}>
            How this works, in four lines
          </h2>
          <p className={`max-w-xs text-[12px] leading-relaxed ${dark ? 'text-site-cream/55' : 'text-site-greige'}`}>
            The same four rules in every lane, and on every clinic platform we run.
          </p>
        </div>

        <ol className={`mt-10 border-t ${dark ? 'border-site-cream/20' : 'border-site-line'}`}>
          {ITEMS.map((item) => (
            <li
              key={item.n}
              className={`grid gap-3 border-b py-6 sm:grid-cols-[auto_1fr_1.2fr] sm:items-baseline sm:gap-8 ${
                dark ? 'border-site-cream/20' : 'border-site-line'
              }`}
            >
              <span className={`font-mono text-[11px] font-semibold tracking-[0.18em] ${dark ? 'text-site-cream/45' : 'text-site-rust'}`}>
                {item.n}
              </span>
              <h3 className={`text-[16px] font-medium leading-snug ${dark ? 'text-site-cream' : 'text-site-moss'}`}>{item.title}</h3>
              <p className={`text-[13px] leading-relaxed ${dark ? 'text-site-cream/60' : 'text-site-greige'}`}>{item.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}