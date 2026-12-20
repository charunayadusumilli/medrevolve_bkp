import React, { useState } from 'react';
import { Cloud, Globe, Network, Boxes, Mail, Headphones, CreditCard } from 'lucide-react';

const PARENT = [
  {
    id: 'org',
    icon: Cloud,
    label: 'Parent AWS Organizations management account',
    detail: 'One management account holds the organization, billing and guardrails. Each brand tenant is its own child account inside the organization, never a folder inside a shared one.',
  },
  {
    id: 'dns',
    icon: Globe,
    label: 'medrevolve.com domain zone + ACM certificates',
    detail: 'DNS records and certificates are issued per brand domain. A brand’s domain work never touches another brand’s zone.',
  },
  {
    id: 'edge',
    icon: Network,
    label: 'CloudFront / edge routing',
    detail: 'Edge routing maps each hostname to that brand’s own tenant. Traffic for one brand is never served from another brand’s origin.',
  },
];

const CHILD = [
  {
    id: 'tenant',
    icon: Boxes,
    label: 'Child brand tenant OU / partition',
    detail: 'Every brand runs in its own child account inside a tenant OU, with its own limits, budgets and access boundary.',
  },
  {
    id: 'ses',
    icon: Mail,
    label: 'Child dedicated SES email identity',
    detail: 'Sending identity is per brand, with its own domain verification and reputation. There is no shared sending pool between brands.',
  },
  {
    id: 'queue',
    icon: Headphones,
    label: 'Child dedicated contact-center queue',
    detail: 'Status updates and secure links only. No clinical detail and no PHI travel in an SMS or email body.',
  },
  {
    id: 'mid',
    icon: CreditCard,
    label: 'Child clinic / PC own merchant account',
    detail: 'Card payments settle to the clinic or PC’s own merchant account under its own entity. Patient payments are never pooled under MedRevolve.',
  },
];

const ALL = [...PARENT, ...CHILD];

function NodeButton({ node, active, onSelect }) {
  const Icon = node.icon;
  return (
    <button
      type="button"
      onClick={() => onSelect(node.id)}
      aria-pressed={active}
      className={`flex w-full items-start gap-3 border p-4 text-left transition-colors ${
        active
          ? 'border-site-rust bg-site-cream'
          : 'border-site-line bg-site-surface hover:border-site-moss/40'
      }`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${active ? 'text-site-rust' : 'text-site-greige'}`} />
      <span className={`text-[13px] font-semibold leading-snug ${active ? 'text-site-moss' : 'text-site-greige'}`}>
        {node.label}
      </span>
    </button>
  );
}

export default function PharmacyArchitecture() {
  const [selected, setSelected] = useState('tenant');
  const node = ALL.find((item) => item.id === selected) || CHILD[0];

  return (
    <section className="bg-site-cream">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">
          Architecture
        </p>
        <h2 className="mt-3 max-w-2xl font-display text-[30px] leading-tight tracking-tight text-site-moss sm:text-[40px]">
          One parent platform. A separate lane for every brand.
        </h2>
        <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-site-greige">
          Select any node to see what it holds. Each brand tenant is isolated: its own email identity, its own
          contact queue and its own merchant account.
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1fr_1.1fr]">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-site-greige">Parent platform</p>
            <div className="mt-3 space-y-2">
              {PARENT.map((item) => (
                <NodeButton key={item.id} node={item} active={selected === item.id} onSelect={setSelected} />
              ))}
            </div>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-site-greige">
              <span className="mr-1.5 text-site-rust">↳</span>Child brand tenant
            </p>
            <div className="mt-3 space-y-2">
              {CHILD.map((item) => (
                <NodeButton key={item.id} node={item} active={selected === item.id} onSelect={setSelected} />
              ))}
            </div>
          </div>

          <div className="h-fit border border-site-line bg-site-surface p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-site-rust">Selected node</p>
            <h3 className="mt-2 text-[15px] font-semibold leading-snug text-site-moss">{node.label}</h3>
            <p className="mt-3 text-[13px] leading-relaxed text-site-greige">{node.detail}</p>
            <p className="mt-6 border-t border-site-line pt-4 text-[11px] leading-relaxed text-site-greige">
              Hosting today runs on the current site platform. The AWS tenant architecture is the target build for
              operator brands; exact setup is confirmed in your written scope after intake.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}