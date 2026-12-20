import React from 'react';
import { Plug, RefreshCw, Route, Boxes } from 'lucide-react';

const COVERS = [
  {
    icon: Plug,
    title: 'Pharmacy connectivity',
    body: 'A documented connection to the licensed pharmacy your scope names, with credentials handled server-side and a test path before go-live.',
  },
  {
    icon: RefreshCw,
    title: 'Catalog and pricing sync',
    body: 'Catalog and pricing are displayed only with the pharmacy’s written permission. Nothing is republished without that permission on file.',
  },
  {
    icon: Route,
    title: 'Order routing and status callbacks',
    body: 'An approved order routes to the pharmacy, and status callbacks return to your order record so patients and staff see one state.',
  },
  {
    icon: Boxes,
    title: 'Lot and inventory visibility',
    body: 'Lot and inventory signals surface inside the platform, so a short fill is visible before a patient is told it shipped.',
  },
];

const TIERS = ['Tracked form', 'Hosted link', 'CSV / SFTP', 'API + webhooks', 'eRx / EPCS'];

export default function PharmacyCoverage() {
  return (
    <>
      <section className="bg-site-cream">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">
            What $799 covers
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-[30px] leading-tight tracking-tight text-site-moss sm:text-[40px]">
            One fixed setup fee, four things that have to work.
          </h2>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COVERS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="border border-site-line bg-site-surface p-6">
                  <Icon className="h-5 w-5 text-site-rust" />
                  <h3 className="mt-4 text-[15px] font-semibold leading-snug text-site-moss">{item.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-site-greige">{item.body}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 border border-site-line bg-site-surface p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-site-greige">Integration tiers</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {TIERS.map((tier, i) => (
                <React.Fragment key={tier}>
                  <span className="border border-site-line px-3 py-1.5 font-mono text-[11px] text-site-moss">{tier}</span>
                  {i < TIERS.length - 1 && <span className="text-site-rust">→</span>}
                </React.Fragment>
              ))}
            </div>
            <p className="mt-3 max-w-3xl text-[12.5px] leading-relaxed text-site-greige">
              The tier your pharmacy supports is confirmed in your written scope. The $799 covers the setup work
              for the tier agreed, and nothing is charged before that scope is signed.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-site-line bg-site-surface">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-16">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">
            503A / 503B scope
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-[28px] leading-tight tracking-tight text-site-moss sm:text-[36px]">
            Built around licensed pharmacies, not around us.
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <ul className="space-y-3 text-[13.5px] leading-relaxed text-site-greige">
              <li className="border-l-2 border-site-rust pl-4">
                Built around licensed 503A compounding pharmacies and, where supported by a partner agreement,
                503B outsourcing facilities.
              </li>
              <li className="border-l-2 border-site-line pl-4">
                MedRevolve is not a pharmacy and does not dispense. Prescribing belongs to the licensed clinician;
                dispensing belongs to the licensed pharmacy.
              </li>
            </ul>
            <ul className="space-y-3 text-[13.5px] leading-relaxed text-site-greige">
              <li className="border-l-2 border-site-line pl-4">
                Compounded medications are not FDA-approved. Nothing on this page is a claim of approval.
              </li>
              <li className="border-l-2 border-site-rust pl-4">
                Routing goes live only after an executed partner agreement and formulary permission are on file.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}