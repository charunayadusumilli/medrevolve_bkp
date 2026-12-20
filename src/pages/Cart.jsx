import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ClipboardList, FileText, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

const STEPS = [
  { icon: ClipboardList, title: 'Complete the intake', desc: 'Tell us your entity, states and services so the scope is real.' },
  { icon: FileText, title: 'Receive a written quote', desc: 'Approved service rates, itemised — no card required.' },
  { icon: ShieldCheck, title: 'Approve, then build', desc: 'Work starts only after you accept the quote in writing.' },
];

export default function Cart() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white pt-28 pb-20 px-6">
      <div className="max-w-3xl mx-auto">
        <Link to="/" className="inline-flex items-center text-white/40 hover:text-white text-sm mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Home
        </Link>

        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-8 sm:p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#4A6741]/20 flex items-center justify-center mx-auto mb-6">
            <ClipboardList className="w-7 h-7 text-[#A8C99B]" />
          </div>
          <h1 className="text-3xl font-black text-white mb-3">Pricing is confirmed after intake</h1>
          <p className="text-white/50 text-sm leading-relaxed max-w-xl mx-auto mb-8">
            B2B services are scoped on a completed intake and a written quote. No card is required to start,
            and no payment is taken before your quote is confirmed in writing.
          </p>

          <div className="grid sm:grid-cols-3 gap-3 text-left mb-8">
            {STEPS.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.title} className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
                  <Icon className="w-5 h-5 text-[#A8C99B] mb-2" />
                  <p className="font-bold text-white text-sm mb-1">{s.title}</p>
                  <p className="text-white/40 text-xs leading-snug">{s.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/quote">
              <Button className="bg-[#4A6741] hover:bg-[#3D5636] text-white rounded-lg font-bold px-8 w-full sm:w-auto">
                Start Intake & Get a Quote <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link to="/services">
              <Button variant="ghost" className="text-white border border-white/20 hover:bg-white/10 rounded-lg px-8 w-full sm:w-auto">
                See Services
              </Button>
            </Link>
          </div>

          <p className="text-white/25 text-xs mt-6">
            Approved service rates are listed on the services page. Whole-platform bundle pricing is optional and never required.
          </p>
        </div>
      </div>
    </div>
  );
}