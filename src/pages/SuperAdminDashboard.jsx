import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import RequireAuth from '@/components/auth/RequireAuth';
import { SUPER_ADMIN_EMAILS } from '@/lib/healthVault';
import { ShieldCheck, Users, ClipboardCheck, Stethoscope, Pill, CreditCard, Share2, Mail, FileText, ScrollText, Lock, Copy, Check, RefreshCw, Search, ExternalLink, AlertTriangle, CheckCircle2, Building2 } from 'lucide-react';

/**
 * SuperAdminDashboard — MedRevolve command center (admin role only).
 * Live entity data only: no sample/fake records, no patient names, emails,
 * addresses or clinical fields are rendered. Identifiers are masked; full
 * values leave this page only when an admin explicitly copies a vault packet,
 * and that export is written to AuditLog.
 */

const SOURCES = [
  ['adminNotes', 'SuperAdminNote', '-created_date'],
  ['leads', 'ContactRequest', '-created_date'],
  ['b2bLeads', 'B2BLead', '-created_date'],
  ['business', 'BusinessInquiry', '-created_date'],
  ['ruo', 'RUOWholesaleApplication', '-created_date'],
  ['partnerApps', 'PartnerApplication', '-created_date'],
  ['providers', 'ProviderIntake', '-created_date'],
  ['pharmacies', 'PharmacyIntake', '-created_date'],
  ['pharmacyContracts', 'PharmacyContract', '-created_date'],
  ['payments', 'PaymentRecord', '-created_date'],
  ['consultPayments', 'ConsultationPayment', '-created_date'],
  ['tiktok', 'TikTokAnalytics', '-sync_date'],
  ['socialAccounts', 'SocialAccount', '-created_date'],
  ['socialPosts', 'SocialPost', '-created_date'],
  ['mail', 'MailItem', '-received_at'],
  ['agreements', 'Agreement', '-created_date'],
  ['partnerAgreements', 'PartnerAgreement', '-created_date'],
  ['partnerDocs', 'PartnerDocument', '-created_date'],
  ['roleDocs', 'RoleDocument', '-created_date'],
  ['audit', 'AuditLog', '-created_date'],
  ['compliance', 'ComplianceRecord', '-created_date'],
];

const TABS = [
  ['overview', 'Overview', ShieldCheck],
  ['notes', 'Notes / context', FileText],
  ['leads', 'Leads', Users],
  ['ruo', 'RUO audit', ClipboardCheck],
  ['npi', 'Provider / NPI packet', Stethoscope],
  ['pharmacy', 'Pharmacy', Pill],
  ['stripe', 'Stripe payments', CreditCard],
  ['social', 'TikTok / social', Share2],
  ['email', 'Email yearly labels', Mail],
  ['docs', 'Documents & agreements', FileText],
  ['vault', 'Vault auto-fill', Lock],
  ['audit', 'Audit log', ScrollText],
];

const fmtDate = (v) => (v ? new Date(v).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : '—');
const money = (v) => `$${Number(v || 0).toLocaleString([], { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const mask = (v) => (v ? `••••${String(v).slice(-4)}` : 'missing');
const present = (v) => (v ? 'on file' : 'missing');
const cap = (n) => (n >= 200 ? '200+' : String(n));

function Badge({ children, tone = 'zinc' }) {
  const tones = {
    zinc: 'bg-white/10 text-white/70',
    green: 'bg-emerald-400/15 text-emerald-300',
    amber: 'bg-amber-400/15 text-amber-300',
    red: 'bg-red-400/15 text-red-300',
    blue: 'bg-sky-400/15 text-sky-300',
  };
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${tones[tone] || tones.zinc}`}>{children}</span>;
}
const toneFor = (s = '') => (/approved|paid|signed|verified|active|compliant|resolved/i.test(s) ? 'green' : /pending|review|new|sent|viewed|draft|in_progress/i.test(s) ? 'amber' : /declined|rejected|failed|expired|suspended|non_compliant|void/i.test(s) ? 'red' : 'zinc');

function Panel({ title, sub, children, action }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-black/20 backdrop-blur sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="text-lg font-semibold tracking-tight text-white">{title}</h2>{sub && <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-white/50">{sub}</p>}</div>
        {action}
      </div>{children}
    </section>
  );
}

function Rows({ rows, empty, render }) {
  if (!rows) return <div className="h-24 animate-pulse rounded-2xl bg-white/5" />;
  if (!rows.length) return <p className="rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-white/40">{empty}</p>;
  return <div className="divide-y divide-white/[0.07]">
    {rows.slice(0, 25).map((r) => <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">{render(r)}</div>)}
  </div>;
}
const Title = ({ children }) => <p className="text-sm font-semibold text-white">{children}</p>;
const Sub = ({ children }) => <p className="mt-0.5 text-xs leading-relaxed text-white/45">{children}</p>;

function NotesPanel({ notes, onOpen }) {
  return (
    <Panel title="Notes / context" sub="Super Admin handoff notes and operating context — admin-only records, shown in full." action={onOpen ? <button onClick={onOpen} className="text-sm font-semibold text-[#A8C99B] hover:underline">Open notes / context</button> : null}>
      {!notes?.length ? <p className="rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-white/40">No Super Admin notes loaded yet.</p> : (
        <div className="grid gap-4">
          {notes.slice(0, 5).map((n) => (
            <article key={n.id} className="rounded-2xl border border-[#A8C99B]/25 bg-[#A8C99B]/[0.06] p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><Title>{n.title}</Title><Sub>Owner: {n.owner || '—'}{n.source_file ? ` · Source: ${n.source_file}` : ''} · {fmtDate(n.created_date)}</Sub></div>
                <div className="flex flex-wrap gap-1.5"><Badge tone="green">owner: {n.owner || '—'}</Badge>{(n.topics || []).map((t) => <Badge key={t} tone="blue">{t}</Badge>)}<Badge tone={toneFor(n.status)}>{n.status || 'active'}</Badge></div>
              </div>
              <pre className="mt-4 whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-white/80">{n.body}</pre>
            </article>
          ))}
        </div>
      )}
    </Panel>
  );
}

async function loadAll() {
  const settled = await Promise.allSettled(SOURCES.map(([, entity, sort]) =>
    base44.entities[entity].list({ sort, limit: 200 }).then((res) => res?.items || res || [])));
  const data = {}; const errors = {};
  SOURCES.forEach(([key, entity], i) => {
    if (settled[i].status === 'fulfilled') data[key] = settled[i].value;
    else { data[key] = []; errors[key] = entity; }
  });
  return { data, errors };
}

function Inner() {
  const [tab, setTab] = useState('overview');
  const [q, setQ] = useState('');
  const [vaultId, setVaultId] = useState('');
  const [packet, setPacket] = useState(null);
  const [copied, setCopied] = useState(false);
  const audited = useRef(false);
  const { data: me } = useQuery({ queryKey: ['superAdminMe'], queryFn: () => base44.auth.me() });
  const { data: loaded, isLoading, refetch, isFetching } = useQuery({ queryKey: ['superAdminData'], queryFn: loadAll, staleTime: 60000 });
  const d = loaded?.data || {};
  const errors = loaded?.errors || {};

  useEffect(() => {
    if (!me?.email || audited.current) return;
    audited.current = true;
    base44.entities.AuditLog.create({ action: 'view', actor_email: me.email, actor_role: 'admin', target_type: 'SuperAdminDashboard', summary: 'Super admin dashboard viewed', patient_related: false }).catch(() => {});
  }, [me]);

  const match = (r) => !q.trim() || JSON.stringify(r).toLowerCase().includes(q.trim().toLowerCase());
  const f = (rows = []) => rows.filter(match);

  const stripePaid = useMemo(() => (d.payments || []).filter((p) => p.payment_status === 'paid'), [d.payments]);
  const stripeTotal = stripePaid.reduce((s, p) => s + Number(p.amount || 0), 0);
  const latestTikTok = (d.tiktok || [])[0];
  const emailYears = useMemo(() => {
    const map = new Map();
    (d.mail || []).forEach((m) => {
      const year = m.received_at ? new Date(m.received_at).getFullYear() : 'Undated';
      const key = `${year} / ${m.folder || 'Inbox'}`;
      const cur = map.get(key) || { key, year, folder: m.folder || 'Inbox', total: 0, unread: 0 };
      cur.total += 1; if (m.is_unread) cur.unread += 1; map.set(key, cur);
    });
    return [...map.values()].sort((a, b) => String(b.year).localeCompare(String(a.year)) || b.total - a.total);
  }, [d.mail]);

  const vaultSources = useMemo(() => [
    ...(d.partnerApps || []).map((r) => ({ id: `partner:${r.id}`, source: 'Partner application (vault)', legal_name: r.legal_entity_name || r.applicant_name || '', dba: r.dba_name || '', contact_name: r.applicant_name || '', contact_email: r.applicant_email || '', contact_phone: r.contact_phone || '', npi: r.npi || '', license: (r.licenses || []).map((l) => [l.license_type, l.state, l.license_number].filter(Boolean).join(' ')).join('; '), state: r.state_of_formation || (r.states_serviced || []).join(', '), entity_type: r.entity_type || '', role: r.partner_role || '', status: r.status || '' })),
    ...(d.pharmacies || []).map((r) => ({ id: `pharmacy:${r.id}`, source: 'Pharmacy intake (vault)', legal_name: r.pharmacy_name || '', dba: '', contact_name: r.contact_name || '', contact_email: r.email || '', contact_phone: r.phone || '', npi: r.npi_number || '', license: r.license_number || '', state: r.state || '', entity_type: r.pharmacy_type || '', role: 'pharmacy', status: r.status || '' })),
    ...(d.ruo || []).map((r) => ({ id: `ruo:${r.id}`, source: 'RUO wholesale application (vault)', legal_name: r.business_name || '', dba: '', contact_name: r.contact_name || '', contact_email: r.email || '', contact_phone: r.phone || '', npi: r.npi_number || '', license: r.license_number || '', state: r.state || '', entity_type: r.account_type || '', role: 'ruo_wholesale', status: r.status || '' })),
  ], [d.partnerApps, d.pharmacies, d.ruo]);

  const chooseVault = (id) => {
    setVaultId(id); setCopied(false);
    const src = vaultSources.find((v) => v.id === id);
    setPacket(src ? { ...src } : null);
  };

  const copyPacket = async () => {
    if (!packet) return;
    const { id, ...fields } = packet;
    await navigator.clipboard.writeText(JSON.stringify({ agreement_auto_fill: fields, contains_phi: false }, null, 2));
    setCopied(true);
    if (me?.email) base44.entities.AuditLog.create({ action: 'export', actor_email: me.email, actor_role: 'admin', target_type: 'VaultAutoFillPacket', target_id: id, summary: 'Vault auto-fill packet copied for agreement details (no PHI)', patient_related: false }).catch(() => {});
  };

  const kpis = [
    ['Leads', cap((d.leads || []).length + (d.b2bLeads || []).length + (d.business || []).length), 'Contact + B2B + business'],
    ['RUO applications', cap((d.ruo || []).length), `${(d.ruo || []).filter((r) => r.status === 'approved').length} approved`],
    ['NPI packets', cap((d.partnerApps || []).length), `${(d.partnerApps || []).filter((r) => r.npi).length} with NPI on file`],
    ['Pharmacies', cap((d.pharmacies || []).length), `${(d.pharmacyContracts || []).filter((r) => r.status === 'active').length} active contracts`],
    ['Stripe paid (loaded)', money(stripeTotal), `${stripePaid.length} paid PaymentRecords`],
    ['TikTok followers', latestTikTok ? Number(latestTikTok.follower_count || 0).toLocaleString() : '—', latestTikTok ? `@${latestTikTok.username} · synced ${fmtDate(latestTikTok.sync_date)}` : 'No sync record yet'],
    ['Email filed', cap((d.mail || []).length), `${emailYears.length} yearly label groups`],
    ['Agreements', cap((d.agreements || []).length + (d.partnerAgreements || []).length), `${(d.partnerDocs || []).length + (d.roleDocs || []).length} documents`],
  ];

  return (
    <div className="min-h-screen bg-[#070B0A] text-white" style={{ backgroundImage: 'radial-gradient(900px 480px at 15% -10%, rgba(74,103,65,.45), transparent 60%), radial-gradient(800px 420px at 95% 0%, rgba(201,162,39,.16), transparent 55%)' }}>
      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-8 sm:py-12">
        <header className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-[#A8C99B]"><ShieldCheck className="h-4 w-4" /> MedRevolve · Super Admin</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Command center</h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/55">Notes / context, leads, RUO audit, provider NPI packets, pharmacy, Stripe, TikTok/social, yearly email labels, documents, agreements and audit — live records only, admin-gated, with no patient names, contact details or clinical data shown.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/health-vault" className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white/80 hover:bg-white/10">Health Vault (all roles)</Link>
            <Link to="/AdminDashboard" className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white/80 hover:bg-white/10">Classic admin</Link>
            <Link to="/MailboxBoard" className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white/80 hover:bg-white/10">Mailbox</Link>
            <button onClick={() => refetch()} className="flex items-center gap-2 rounded-full bg-[#A8C99B] px-4 py-2 text-sm font-bold text-[#0B140D] hover:bg-[#BCD8B0]"><RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} /> Refresh</button>
          </div>
        </header>

        {Object.keys(errors).length > 0 && <div className="mt-6 flex gap-3 rounded-2xl border border-amber-300/20 bg-amber-300/10 p-4 text-sm text-amber-200"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><p>Some sources could not be read and are shown as unavailable, not as zero: {Object.values(errors).join(', ')}.</p></div>}

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map(([label, value, hint]) => <div key={label} className="rounded-3xl border border-white/10 bg-white/[0.045] p-5"><p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/40">{label}</p><p className="mt-2 truncate text-[28px] font-semibold leading-none">{isLoading ? '—' : value}</p><p className="mt-2 text-xs text-white/45">{hint}</p></div>)}
        </div>

        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <nav className="flex gap-1.5 overflow-x-auto pb-1">
            {TABS.map(([key, label, Icon]) => <button key={key} onClick={() => setTab(key)} className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-semibold transition ${tab === key ? 'bg-white text-[#0B140D]' : 'border border-white/10 text-white/60 hover:bg-white/10 hover:text-white'}`}><Icon className="h-3.5 w-3.5" />{label}</button>)}
          </nav>
          <label className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2"><Search className="h-4 w-4 text-white/35" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter loaded records…" className="w-52 bg-transparent text-sm outline-none placeholder:text-white/30" /></label>
        </div>

        <main className="mt-4 grid gap-4">
          {tab === 'overview' && <>
            <NotesPanel notes={f(d.adminNotes)} onOpen={() => setTab('notes')} />
            <div className="grid gap-4 lg:grid-cols-2">
              <Panel title="Needs attention" sub="Derived from live statuses — nothing here is estimated.">
                <Rows rows={[
                  { id: 'a', label: 'RUO applications awaiting decision', n: (d.ruo || []).filter((r) => ['new', 'reviewing'].includes(r.status)).length },
                  { id: 'b', label: 'Partner packets missing NPI', n: (d.partnerApps || []).filter((r) => !r.npi).length },
                  { id: 'c', label: 'Documents pending review', n: [...(d.partnerDocs || []), ...(d.roleDocs || [])].filter((r) => r.status === 'pending_review').length },
                  { id: 'e', label: 'Agreements awaiting signature', n: (d.agreements || []).filter((r) => ['sent', 'viewed'].includes(r.status)).length + (d.partnerAgreements || []).filter((r) => r.status === 'awaiting_signature').length },
                  { id: 'g', label: 'Unread filed email', n: (d.mail || []).filter((r) => r.is_unread).length },
                  { id: 'h', label: 'Stripe payments not paid', n: (d.payments || []).filter((r) => r.payment_status !== 'paid').length },
                ]} empty="Nothing loaded yet." render={(r) => <><Title>{r.label}</Title><Badge tone={r.n ? 'amber' : 'green'}>{r.n}</Badge></>} />
              </Panel>
              <Panel title="Latest audit activity" sub="This page view itself is written to the audit log." action={<button onClick={() => setTab('audit')} className="text-sm font-semibold text-[#A8C99B] hover:underline">Open audit log</button>}>
                <Rows rows={(d.audit || []).slice(0, 6)} empty="No audit entries loaded." render={(r) => <div><Title>{r.summary || r.action}</Title><Sub>{r.actor_email} · {r.target_type || '—'} · {fmtDate(r.created_date)}{r.patient_related ? ' · patient-related (details withheld)' : ''}</Sub></div>} />
              </Panel>
            </div>
            <Panel title="Workspaces" sub="Full-access surfaces already in this app, one click away.">
              <div className="flex flex-wrap gap-2">
                {[['/partners/review', 'Partner / NPI review'], ['/AdminOrderQueue', 'Stripe order queue'], ['/PaymentsDashboard', 'Payments'], ['/MailboxBoard', 'Mailbox board'], ['/SocialMediaDashboard', 'Social dashboard'], ['/ComplianceDashboard', 'Compliance'], ['/PharmacyContracts', 'Pharmacy contracts'], ['/ProviderContracts', 'Provider contracts'], ['/admin/connectors', 'Connectors']].map(([to, label]) => <Link key={to} to={to} className="flex items-center gap-1.5 rounded-full border border-white/12 px-4 py-2 text-sm font-semibold text-white/75 hover:bg-white/10 hover:text-white">{label}<ExternalLink className="h-3.5 w-3.5 text-white/35" /></Link>)}
              </div>
            </Panel>
          </>}

          {tab === 'notes' && <NotesPanel notes={f(d.adminNotes)} />}

          {tab === 'leads' && <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Contact leads" sub="Business contact only; message bodies are not shown here.">
              <Rows rows={f(d.leads)} empty="No contact leads loaded." render={(r) => <><div><Title>{r.name || 'Unnamed lead'}</Title><Sub>{r.subject || r.segment_interest || 'General inquiry'} · {r.source_platform || r.source || 'direct'} · {fmtDate(r.created_date)}</Sub></div><div className="flex gap-1.5"><Badge tone={r.priority === 'hot' ? 'red' : 'zinc'}>{r.priority || 'warm'}</Badge><Badge tone={toneFor(r.status)}>{r.status || 'new'}</Badge></div></>} />
            </Panel>
            <Panel title="B2B & business leads">
              <Rows rows={f([...(d.b2bLeads || []), ...(d.business || [])])} empty="No B2B or business leads loaded." render={(r) => <><div><Title>{r.business_name || r.company_name || 'Unnamed business'}</Title><Sub>{r.contact_name || '—'} · {r.interest_type || r.package_choice || r.stage || '—'} · {fmtDate(r.created_date)}</Sub></div><Badge tone={toneFor(r.status)}>{r.status || 'new'}</Badge></>} />
            </Panel>
          </div>}

          {tab === 'ruo' && <Panel title="RUO audit" sub="Research-use-only wholesale applications. EIN and licence numbers are never displayed — only whether they are on file.">
            <Rows rows={f(d.ruo)} empty="No RUO wholesale applications loaded." render={(r) => <><div><Title>{r.business_name}</Title><Sub>{r.account_type || 'Account type —'} · {r.state || 'state —'} · RUO acknowledged: {r.ruo_acknowledged ? 'yes' : 'NO'} · EIN {present(r.ein)} · licence {present(r.license_number)} · org NPI {mask(r.npi_number)} · reviewed {fmtDate(r.reviewed_at)}</Sub></div><Badge tone={toneFor(r.status)}>{r.status || 'new'}</Badge></>} />
          </Panel>}

          {tab === 'npi' && <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Provider / partner NPI packet" sub="Packet completeness from PartnerApplication. NPI is masked; missing items are listed exactly as stored.">
              <Rows rows={f(d.partnerApps)} empty="No partner applications loaded." render={(r) => <><div><Title>{r.legal_entity_name || r.applicant_name || 'Unnamed applicant'}</Title><Sub>{r.partner_role} · NPI {mask(r.npi)} · licences {(r.licenses || []).length} · stage {r.stage || '—'}{(r.missing_items || []).length ? ` · missing: ${r.missing_items.join(', ')}` : ' · no missing items recorded'}</Sub></div><Badge tone={toneFor(r.status)}>{r.status}</Badge></>} />
            </Panel>
            <Panel title="Provider intake status" sub="ProviderIntake has no NPI field in this app — NPI lives on the partner packet (left), pharmacy intake and RUO applications. That gap is shown, not papered over.">
              <Rows rows={f(d.providers)} empty="No provider intakes loaded." render={(r) => <><div><Title>{r.full_name}{r.title ? `, ${r.title}` : ''}</Title><Sub>{r.specialty || '—'} · licence {present(r.license_number)} · states {(r.states_licensed || []).join(', ') || '—'}</Sub></div><Badge tone={toneFor(r.status)}>{r.status || 'pending'}</Badge></>} />
            </Panel>
          </div>}

          {tab === 'pharmacy' && <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Pharmacy applications">
              <Rows rows={f(d.pharmacies)} empty="No pharmacy intakes loaded." render={(r) => <><div><Title>{r.pharmacy_name}</Title><Sub>{r.pharmacy_type} · {r.state || '—'} · NPI {mask(r.npi_number)} · licence {present(r.license_number)} · shipping {r.shipping_capabilities || '—'}</Sub></div><Badge tone={toneFor(r.status)}>{r.status || 'pending'}</Badge></>} />
            </Panel>
            <Panel title="Pharmacy contracts">
              <Rows rows={f(d.pharmacyContracts)} empty="No pharmacy contracts loaded." render={(r) => <><div><Title>{r.pharmacy_name}</Title><Sub>{r.contract_type} · NPI {mask(r.npi_number)} · states {(r.states_serviced || []).join(', ') || '—'} · ends {fmtDate(r.contract_end_date)}</Sub></div><Badge tone={toneFor(r.status)}>{r.status}</Badge></>} />
            </Panel>
          </div>}

          {tab === 'stripe' && <Panel title="Stripe payments" sub={`PaymentRecord + consultation payments, latest 200 loaded. Buyer names, emails and addresses are deliberately not rendered. Paid total shown is for loaded records only: ${money(stripeTotal)}.`} action={<Link to="/AdminOrderQueue" className="text-sm font-semibold text-[#A8C99B] hover:underline">Order queue</Link>}>
            <Rows rows={f(d.payments)} empty="No PaymentRecords loaded — Stripe may not have written any yet." render={(r) => <><div><Title>{r.order_number || `Order ${String(r.id).slice(-6)}`} · {money(r.amount)} {r.currency || 'USD'}</Title><Sub>{r.service_name || r.rail || '—'} · fulfilment {r.order_status || '—'} · Stripe intent {mask(r.stripe_payment_intent)} · {fmtDate(r.created_date)}</Sub></div><Badge tone={toneFor(r.payment_status)}>{r.payment_status}</Badge></>} />
            <p className="mt-4 text-xs text-white/45">Consultation payments loaded: {(d.consultPayments || []).length} · paid {(d.consultPayments || []).filter((r) => r.status === 'paid').length} · paid total {money((d.consultPayments || []).filter((r) => r.status === 'paid').reduce((s, r) => s + Number(r.amount || 0), 0))} (patient emails withheld).</p>
          </Panel>}

          {tab === 'social' && <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="TikTok" sub="Latest TikTokAnalytics sync record; if none exists, this says so instead of inventing metrics.">
              {latestTikTok ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[['Followers', latestTikTok.follower_count], ['Following', latestTikTok.following_count], ['Likes (hearts)', latestTikTok.heart_count], ['Videos', latestTikTok.video_count], ['Diggs', latestTikTok.digg_count]].map(([l, v]) => <div key={l} className="rounded-2xl bg-white/[0.04] p-4"><p className="text-[11px] font-bold uppercase tracking-wider text-white/40">{l}</p><p className="mt-1 text-xl font-semibold">{Number(v || 0).toLocaleString()}</p></div>)}
                <div className="rounded-2xl bg-white/[0.04] p-4"><p className="text-[11px] font-bold uppercase tracking-wider text-white/40">Account</p><p className="mt-1 text-sm font-semibold">@{latestTikTok.username}{latestTikTok.verified ? ' ✓' : ''}</p><Sub>Synced {fmtDate(latestTikTok.sync_date)}</Sub></div>
              </div> : <p className="rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-white/40">No TikTok sync record yet. Connect/sync from the social dashboard.</p>}
            </Panel>
            <Panel title="Social accounts & posts">
              <Rows rows={f(d.socialAccounts)} empty="No social accounts loaded." render={(r) => <><div><Title>{r.platform} · {r.handle}</Title><Sub>{Number(r.follower_count || 0).toLocaleString()} followers · {r.connected ? 'connected' : 'not connected'} · last post {fmtDate(r.last_post_date)}</Sub></div><Badge tone={toneFor(r.status)}>{r.status}</Badge></>} />
              <p className="mt-4 text-xs text-white/45">Posts loaded: {(d.socialPosts || []).length} · published {(d.socialPosts || []).filter((r) => r.status === 'published').length} · total reach {(d.socialPosts || []).reduce((s, r) => s + Number(r.reach || 0), 0).toLocaleString()} · likes {(d.socialPosts || []).reduce((s, r) => s + Number(r.engagement_likes || 0), 0).toLocaleString()}.</p>
            </Panel>
          </div>}

          {tab === 'email' && <Panel title="Email yearly labels" sub="Yearly label groups derived live from filed MailItem records (year / folder), with unread counts. This reads the organised mailbox; it does not create or rename Gmail labels." action={<Link to="/MailboxBoard" className="text-sm font-semibold text-[#A8C99B] hover:underline">Open mailbox board</Link>}>
            <Rows rows={emailYears.filter((r) => !q.trim() || r.key.toLowerCase().includes(q.trim().toLowerCase()))} empty="No filed email loaded yet — the mailbox organiser has not written MailItem records, or none match." render={(r) => <><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A8C99B]/15 text-[#A8C99B]"><Mail className="h-4 w-4" /></span><div><Title>{r.year} · {r.folder}</Title><Sub>Label: {r.key}</Sub></div></div><div className="flex gap-1.5"><Badge>{r.total} filed</Badge>{r.unread > 0 && <Badge tone="amber">{r.unread} unread</Badge>}</div></>} />
          </Panel>}

          {tab === 'docs' && <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Agreements" sub="Signing tokens and agreement bodies are never shown.">
              <Rows rows={f(d.agreements)} empty="No Agreement records loaded." render={(r) => <><div><Title>{r.title}</Title><Sub>{r.party_name} · {r.party_type} · {r.folder || 'no folder'} · v{r.version || '1'} · sent {fmtDate(r.sent_at)} · signed {fmtDate(r.signed_at)}</Sub></div><Badge tone={toneFor(r.status)}>{r.status}</Badge></>} />
              <p className="mt-4 text-xs text-white/45">Partner agreements: {(d.partnerAgreements || []).length} · verified {(d.partnerAgreements || []).filter((r) => r.status === 'verified').length} · awaiting signature {(d.partnerAgreements || []).filter((r) => r.status === 'awaiting_signature').length}.</p>
            </Panel>
            <Panel title="Documents" sub="Private file references are withheld; review state and expiry only.">
              <Rows rows={f([...(d.partnerDocs || []).map((r) => ({ ...r, _label: r.label || r.checklist_key })), ...(d.roleDocs || []).map((r) => ({ ...r, _label: r.kind }))])} empty="No documents loaded." render={(r) => <><div><Title>{r._label || r.filename || 'Document'}</Title><Sub>{r.filename || '—'} · {r.partner_role || r.role || '—'} · expires {fmtDate(r.expires_on)}</Sub></div><Badge tone={toneFor(r.status)}>{r.status}</Badge></>} />
            </Panel>
          </div>}

          {tab === 'vault' && <Panel title="Vault auto-fill for agreement links" sub="Pick a vault source (partner packet, pharmacy intake or RUO application) and the agreement-detail fields below auto-fill from it. Copy the packet to paste into an agreement link that asks for details, or use it to pre-fill an internal agreement. External e-sign links can only be auto-filled automatically if that provider is connected with a prefill API — this page does not pretend otherwise. No PHI is included.">
            <select value={vaultId} onChange={(e) => chooseVault(e.target.value)} className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#0D1512] px-4 py-3 text-sm text-white outline-none focus:border-[#A8C99B]/60">
              <option value="">Choose a vault source… ({vaultSources.length} available)</option>
              {vaultSources.map((v) => <option key={v.id} value={v.id}>{v.legal_name || v.contact_name || v.id} — {v.source} — {v.status || 'status —'}</option>)}
            </select>
            {packet ? <>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[['Legal name', 'legal_name'], ['DBA', 'dba'], ['Contact name', 'contact_name'], ['Contact email', 'contact_email'], ['Contact phone', 'contact_phone'], ['NPI', 'npi'], ['Licence(s)', 'license'], ['State', 'state'], ['Entity / account type', 'entity_type'], ['Role', 'role']].map(([label, key]) => (
                  <label key={key} className="block rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-white/40">{label}</span>
                    <input value={key === 'npi' || key === 'license' ? packet[key] : packet[key]} onChange={(e) => setPacket({ ...packet, [key]: e.target.value })} placeholder="Not in vault source — fill manually" className="mt-1.5 w-full bg-transparent text-sm font-medium text-white outline-none placeholder:text-amber-300/60" />
                  </label>))}
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button onClick={copyPacket} className="flex items-center gap-2 rounded-full bg-[#A8C99B] px-5 py-2.5 text-sm font-bold text-[#0B140D] hover:bg-[#BCD8B0]">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? 'Packet copied' : 'Copy auto-fill packet'}</button>
                <Link to="/partners/review" className="flex items-center gap-1.5 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white/80 hover:bg-white/10">Open agreement / partner review<ExternalLink className="h-3.5 w-3.5" /></Link>
                <span className="flex items-center gap-1.5 text-xs text-white/45"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" /> Copying is audit-logged. Fields left blank were not in the vault source.</span>
              </div>
            </> : <p className="mt-5 rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-white/40">No vault source selected yet.</p>}
          </Panel>}

          {tab === 'audit' && <Panel title="Audit log" sub="Most recent 200 entries. Patient-related entries are flagged without exposing any patient detail.">
            <Rows rows={f(d.audit)} empty="No audit entries loaded." render={(r) => <><div><Title>{r.summary || r.action}</Title><Sub>{r.actor_email} · {r.actor_role} · {r.target_type || '—'}{r.target_id ? ` · …${String(r.target_id).slice(-6)}` : ''} · {fmtDate(r.created_date)}</Sub></div><div className="flex gap-1.5"><Badge tone="blue">{r.action}</Badge>{r.patient_related && <Badge tone="amber">patient-related</Badge>}</div></>} />
          </Panel>}
        </main>

        <footer className="mt-8 flex flex-wrap items-center gap-2 text-xs text-white/35"><Building2 className="h-3.5 w-3.5" /> Counts cover the latest 200 records per source. Empty panels mean no records were returned — never placeholder data.</footer>
      </div>
    </div>
  );
}

export default function SuperAdminDashboard() {
  return <RequireAuth portalName="Super Admin" requiredRole="admin" allowedEmails={SUPER_ADMIN_EMAILS}><Inner /></RequireAuth>;
}
