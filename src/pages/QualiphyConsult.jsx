import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { CheckCircle2, XCircle, Clock, Video, ShieldCheck, ArrowRight } from 'lucide-react';
import ConsultModePicker from '@/components/consult/ConsultModePicker';
import ConsultLaunch, { ConsultStatusPill } from '@/components/consult/ConsultLaunch';
import QualiphyWidget from '@/components/consult/QualiphyWidget';

const OUTCOMES = {
  approved: {
    icon: CheckCircle2,
    tone: 'border-[#4A6741]/30 bg-[#4A6741]/5 text-[#2D3A2D]',
    title: 'Your consultation is complete',
    body: 'A licensed provider reviewed your visit. Anything prescribed is confirmed separately, and no prescription is guaranteed.',
  },
  rejected: {
    icon: XCircle,
    tone: 'border-[#9A6B3F]/30 bg-[#9A6B3F]/5 text-[#2D3A2D]',
    title: 'A prescription was not issued',
    body: 'The provider could not approve treatment from this visit. You can start a new consultation or contact us with questions.',
  },
  missed: {
    icon: Clock,
    tone: 'border-[#E8E0D5] bg-white text-[#2D3A2D]',
    title: 'The visit was not completed',
    body: 'Your consultation link is still available below, or you can create a fresh one.',
  },
};

export default function QualiphyConsult() {
  const [params] = useSearchParams();
  const outcome = params.get('outcome') || '';
  const [consultMode, setConsultMode] = useState('sync');
  const [testMode, setTestMode] = useState(true);
  const [invite, setInvite] = useState(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const { data: me } = useQuery({
    queryKey: ['qualiphyCurrentUser'],
    queryFn: () => base44.auth.me().catch(() => null),
    retry: false,
  });

  const { data: intake, isLoading } = useQuery({
    queryKey: ['qualiphyConsultIntake', me?.email],
    queryFn: async () => {
      const result = await base44.entities.PatientIntake.filter(
        { email: me.email },
        { sort: '-created_date', limit: 1 }
      );
      const items = Array.isArray(result) ? result : result?.items || [];
      return items[0] || null;
    },
    enabled: !!me?.email,
    refetchInterval: 15000,
  });

  useEffect(() => {
    if (intake?.consult_mode) setConsultMode(intake.consult_mode === 'async' ? 'async' : 'sync');
    if (typeof intake?.test_mode === 'boolean') setTestMode(intake.test_mode);
  }, [intake?.id, intake?.consult_mode, intake?.test_mode]);

  async function createLink() {
    if (!intake?.id) return;
    setBusy(true);
    setError('');
    try {
      const response = await base44.functions.invoke('qualiphySendInvite', {
        first_name: intake.first_name,
        last_name: intake.last_name,
        email: intake.email,
        dob: intake.dob,
        phone_number: intake.phone_number,
        tele_state: intake.tele_state,
        state: intake.tele_state,
        exams: Array.isArray(intake.selected_exam_ids) ? intake.selected_exam_ids : [],
        consult_mode: consultMode,
        patient_intake_id: intake.id,
        order_reference: intake.order_reference,
        quoted_amount_usd: intake.quoted_amount_usd,
        test_mode: testMode,
      });
      const data = response?.data;
      if (!data?.success) throw new Error(data?.error || 'The consultation link could not be created.');
      setInvite(data);
      setStatus('invited');
    } catch (requestError) {
      setError(
        requestError?.response?.data?.error ||
          requestError?.message ||
          'The consultation link could not be created. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  }

  const banner = OUTCOMES[outcome];
  const BannerIcon = banner?.icon;
  const liveStatus = status || intake?.qualiphy_status || '';
  const meetingInvite = invite || (intake?.qualiphy_meeting_url ? { meeting_url: intake.qualiphy_meeting_url } : null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FDFBF7] to-[#F5F0E8]">
      <div className="bg-[#2D3A2D] px-6 py-14 text-white">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em]">
            <Video className="h-4 w-4" />
            MedRevolve consultation
          </div>
          <h1 className="font-light text-3xl md:text-4xl">Your licensed provider visit</h1>
          <p className="mx-auto mt-3 max-w-xl text-white/70">
            Your intake comes first. A licensed provider reviews it and decides what care is appropriate — a prescription
            is never guaranteed.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-6 py-10">
        {banner && (
          <div className={`mb-6 flex items-start gap-3 rounded-2xl border p-5 ${banner.tone}`}>
            <BannerIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#4A6741]" />
            <div>
              <p className="font-semibold">{banner.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-[#5A6B5A]">{banner.body}</p>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6 text-sm text-[#5A6B5A]">
            Loading your consultation…
          </div>
        )}

        {!isLoading && !me && (
          <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6">
            <h2 className="text-lg font-semibold text-[#2D3A2D]">Start with your intake</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5A6B5A]">
              Complete your patient intake first. You can then join your consultation from here, or sign in to pick up
              where you left off.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to="/PatientOnboarding"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#4A6741] px-6 text-sm font-semibold text-white"
              >
                Complete my intake <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/PatientPortal"
                className="inline-flex min-h-[48px] items-center rounded-full border border-[#4A6741] px-6 text-sm font-semibold text-[#4A6741]"
              >
                Sign in to my portal
              </Link>
            </div>
          </div>
        )}

        {!isLoading && me && !intake && (
          <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6">
            <h2 className="text-lg font-semibold text-[#2D3A2D]">No consultation intake yet</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5A6B5A]">
              Your intake has to be saved before a provider can review anything. It takes a few minutes and no card is
              required.
            </p>
            <Link
              to="/PatientOnboarding"
              className="mt-4 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#4A6741] px-6 text-sm font-semibold text-white"
            >
              Complete my intake <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {!isLoading && intake && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-[#2D3A2D]">Consultation status</h2>
                  <p className="mt-1 text-sm text-[#5A6B5A]">
                    {intake.consult_mode === 'async'
                      ? 'Remote provider review — asynchronous'
                      : 'Immediate live provider consult — synchronous'}
                    {intake.tele_state ? ` · ${intake.tele_state}` : ''}
                  </p>
                </div>
                <ConsultStatusPill status={liveStatus} testMode={intake.test_mode} />
              </div>

              <div className="mt-5">
                <ConsultModePicker
                  value={consultMode}
                  onChange={setConsultMode}
                  testMode={testMode}
                  onTestMode={setTestMode}
                />
              </div>

              <div className="mt-5">
                <ConsultLaunch
                  invite={meetingInvite}
                  status={liveStatus}
                  testMode={testMode}
                  busy={busy}
                  error={error}
                  onRetry={createLink}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8E0D5] bg-white p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-[#2D3A2D]">
                <ShieldCheck className="h-5 w-5 text-[#4A6741]" />
                Prefer the on-page consult form?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5A6B5A]">
                Use this form if your consultation link does not open. It is the same MedRevolve clinic.
              </p>
              <QualiphyWidget className="mt-5" />
            </div>
          </div>
        )}

        <p className="mt-8 text-center text-xs leading-relaxed text-[#5A6B5A]">
          Care is delivered by state-licensed providers. Prescriptions are issued only when clinically appropriate and are
          never guaranteed. Questions?{' '}
          <Link to="/PatientFAQ" className="underline">
            Read the patient FAQ
          </Link>
          .
        </p>
      </div>
    </div>
  );
}