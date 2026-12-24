import { BOOKING_URL } from '@/lib/contactConfig';
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { detectDomain } from '@/lib/domainConfig';
// domainConfig simplified — BRAND/NAV_CONFIG no longer exported separately
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, User, LogOut, Settings, LayoutDashboard, ChevronDown, FileCheck, CalendarCheck, MessageCircle, Heart } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { signInWithGoogle } from '@/lib/medrevolveAuth';
import AnalyticsTracker from '@/components/analytics/AnalyticsTracker';
import AnswerEngine from '@/components/chat/AnswerEngine';
import BookDemoLink from '@/components/BookDemoLink';
import WhatsAppLink from '@/components/WhatsAppLink';
import ConnectNow from '@/components/ConnectNow';
import ThemeToggle from '@/components/dtc/ThemeToggle';
import MedRevolveLogo from '@/components/MedRevolveLogo';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

const B2B_NAV = [
  { label: 'Home',           path: '/' },
  { label: 'Platform modules', path: '/services' },
  { label: 'Partners',       path: '/partners' },
  { label: 'Blog',           path: '/Blog' },
  { label: 'Contact',        path: '/Contact' },
];

// Patient app navigation — only shown on app.medrevolve.com
const DTC_NAV = [
  { label: 'Weight Loss',    path: '/start?goal=weight_loss' },
  { label: 'Men',            path: '/start?goal=mens_health' },
  { label: 'Women',          path: '/start?goal=womens_health' },
  { label: 'Longevity',      path: '/start?goal=longevity' },
  { label: 'Shop All',       path: '/shop' },
  { label: 'FAQ',            path: '/patient-faq' },
];

export default function Layout({ children }) {
  const [scrolled, setScrolled]       = useState(false);
  const [mobileOpen, setMobileOpen]   = useState(false);
  const [user, setUser]               = useState(null);
  const location                      = useLocation();
  const domain                        = detectDomain();
  // On Visitor Care pages the sticky site header / top bar can clip the flow's own buttons (e.g. Continue with Google), and the floating specialist pill overlaps Hanu / Talk to Hanu — so both are static / hidden there.
  const isVisitorCare = location.pathname.startsWith('/visitor-care');

  useEffect(() => {
    // Cookiebot
    if (!document.getElementById('Cookiebot')) {
      const s = document.createElement('script');
      s.id = 'Cookiebot';
      s.src = 'https://consent.cookiebot.com/uc.js';
      s.setAttribute('data-cbid', 'f872245e-106f-4258-bb1a-084567404e79');
      s.type = 'text/javascript';
      s.async = true;
      document.head.insertBefore(s, document.head.firstChild);
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const ok = await base44.auth.isAuthenticated();
        if (!ok || cancelled) return;
        const me = await base44.auth.me();
        if (!cancelled) setUser(me);
      } catch { if (!cancelled) setUser(null); }
    })();
    return () => { cancelled = true; };
  }, [location.pathname]);

  const closeMenu = () => { setMobileOpen(false); window.scrollTo({ top: 0 }); };

  const isApp = domain === 'APP';
  const NAV_LINKS = isApp ? DTC_NAV : B2B_NAV;
  const ctaLabel = isApp ? 'Get started' : 'Book a Demo';
  const ctaColor = isApp ? '#4A6741' : '#A66B3C'; // Visitor Care / medrevolve.com brand: forest green, gold accent

  // All non-medrevolve.com domains — show nothing, no branding, no links
  if (domain === 'DOWN') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-300 text-6xl font-black mb-3">404</p>
          <p className="text-gray-300 text-sm">Not Found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#0E1512] transition-colors">
      <AnalyticsTracker />
      <AnswerEngine />
      {!isVisitorCare && <ConnectNow floating />}

      {/* Top bar — demo booking (phone line retired) */}
      <div className={`bg-[#22302A] border-b border-[#C9A46A]/30 text-white py-2 px-4 ${isVisitorCare ? '' : 'sticky top-0 z-[60]'}`} >
        <div className="flex items-center justify-center gap-x-5 gap-y-1 flex-wrap text-center">
          <BookDemoLink
            className="inline-flex items-center gap-2 text-sm font-semibold hover:opacity-80 transition-opacity">
            <CalendarCheck className="w-3.5 h-3.5 text-green-400" />
            <span className="font-bold tracking-wide">{ctaLabel}</span>
            <span className="hidden sm:inline text-white/50 font-medium">— 20-minute call, Google Meet</span>
          </BookDemoLink>
          <WhatsAppLink
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/60 hover:text-white transition-colors">
            <MessageCircle className="w-3.5 h-3.5 text-green-400" />
            <span>Message us on WhatsApp</span>
          </WhatsAppLink>
        </div>
      </div>

      {/* Header */}
      <motion.header
        className={`${isVisitorCare ? '' : 'sticky top-[37px]'} left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? 'bg-white/95 dark:bg-[#0E1512]/95 backdrop-blur-lg shadow-sm border-b border-gray-100 dark:border-white/10' : 'bg-white dark:bg-[#0E1512] border-b border-gray-100 dark:border-white/10'
        }`}
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.35 }}>

        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 flex-shrink-0" aria-label="MedRevolve home">
              <MedRevolveLogo size={32} />
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-7">
              {NAV_LINKS.map(item => (
                <Link key={item.path} to={item.path}
                  className={`text-sm font-medium transition-colors ${
                    location.pathname === item.path
                      ? 'text-[#0A0A0A] dark:text-white'
                      : 'text-gray-500 hover:text-[#0A0A0A] dark:text-white/60 dark:hover:text-white'
                  }`}>
                  {item.label}
                </Link>
              ))}

            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-3">
              {isApp && <ThemeToggle />}
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="hidden sm:flex items-center gap-2 text-gray-600 hover:text-gray-900">
                      <div className="w-7 h-7 rounded-full bg-[#4A6741] flex items-center justify-center text-white text-xs font-bold">
                        {(user.full_name || user.email)?.[0]?.toUpperCase() || 'U'}
                      </div>
                      <ChevronDown className="w-3 h-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-white border border-gray-200 rounded-xl shadow-xl p-2 min-w-[190px]" align="end">
                    <div className="px-3 py-2 mb-1">
                      <p className="text-sm font-semibold text-gray-900">{user.full_name}</p>
                      <p className="text-xs text-gray-400 truncate">{user.email}</p>
                    </div>
                    <DropdownMenuSeparator className="bg-gray-100" />
                    <DropdownMenuItem asChild>
                      <Link to="/PatientPortal" className="cursor-pointer rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                        <LayoutDashboard className="w-4 h-4" /> My Portal
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/visitor-care/dashboard" className="cursor-pointer rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                        <Heart className="w-4 h-4" /> My family dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/MerchantOnboardingIntake" className="cursor-pointer rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                        <FileCheck className="w-4 h-4" /> Onboarding & Documents
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl('AccountSettings')} className="cursor-pointer rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                        <User className="w-4 h-4" /> Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-gray-100" />
                    <DropdownMenuItem
                      className="cursor-pointer rounded-lg px-3 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2"
                      onClick={() => base44.auth.logout('/')}>
                      <LogOut className="w-4 h-4" /> Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button variant="ghost" size="sm"
                  className="hidden sm:flex text-sm text-gray-500 hover:text-gray-900"
                  onClick={() => signInWithGoogle(window.location.href)}>
                  <User className="w-4 h-4 mr-1" /> Sign In
                </Button>
              )}

              <Link to="/services" className="hidden sm:block">
                <Button className="hover:opacity-90 text-white rounded-sm px-5 text-sm font-semibold"
                  style={{ backgroundColor: ctaColor }}>
                  See pricing
                </Button>
              </Link>

              {/* Mobile menu */}
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild className="lg:hidden">
                  <Button variant="ghost" size="icon" className="text-gray-700">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-full max-w-sm bg-white border-l border-gray-100 p-0">
                  <div className="flex flex-col h-full">
                    <div className="flex items-center p-5 border-b border-gray-100">
                      <Link to="/" className="flex items-center gap-2.5" onClick={closeMenu} aria-label="MedRevolve home">
                        <MedRevolveLogo size={28} />
                      </Link>
                    </div>
                    <nav className="flex-1 p-5 space-y-1">
                      {NAV_LINKS.map(item => (
                        <Link key={item.path} to={item.path}
                          className="block py-3 px-3 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                          onClick={closeMenu}>
                          {item.label}
                        </Link>
                      ))}
                      {user && (
                        <div className="pt-4 border-t border-gray-100 mt-2 space-y-1">
                          <Link to="/PatientPortal" className="block py-3 px-3 rounded-lg text-sm text-gray-600 hover:bg-gray-50" onClick={closeMenu}>My Portal</Link>
                          <Link to="/visitor-care/dashboard" className="block py-3 px-3 rounded-lg text-sm text-gray-600 hover:bg-gray-50" onClick={closeMenu}>My family dashboard</Link>
                        </div>
                      )}
                    </nav>
                    <div className="p-5 border-t border-gray-100 space-y-3">
                      <BookDemoLink onClick={closeMenu}
                        className="flex items-center justify-center gap-2 w-full bg-[#4A6741] text-white font-semibold rounded-xl py-3 text-sm">
                        <CalendarCheck className="w-4 h-4" /> {ctaLabel}
                      </BookDemoLink>
                      {user ? (
                        <Button variant="outline" className="w-full rounded-sm border-red-200 text-red-500"
                          onClick={() => { base44.auth.logout('/'); closeMenu(); }}>Sign Out</Button>
                      ) : (
                        <>
                          <Button variant="outline" className="w-full rounded-sm"
                            onClick={() => { signInWithGoogle(window.location.href); closeMenu(); }}>Sign In</Button>
                          <BookDemoLink onClick={closeMenu}>
                            <Button className="w-full text-white rounded-sm font-semibold" style={{ backgroundColor: ctaColor }}>{ctaLabel}</Button>
                          </BookDemoLink>
                        </>
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>

          </div>
        </div>
      </motion.header>

      {/* Page content */}
      <main>{children}</main>

      {/* Footer */}
      <footer className="bg-[#22302A] text-white border-t border-[#C9A46A]/30">
        <div className="max-w-7xl mx-auto px-6 lg:px-16 py-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">

            {/* Brand */}
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <MedRevolveLogo size={28} tone="dark" />
              </div>
              <p className="text-sm text-white/40 leading-relaxed">
                {isApp
                  ? 'Physician-supervised telehealth for weight loss, hormones and longevity. Delivered by independently licensed US providers and pharmacies onboarded through credentialing, subject to state licensing and approvals.'
                  : 'Full-service B2B telehealth infrastructure. Website setup, provider integration, pharmacy network, compliance, and payments — all under your brand.'}
              </p>
            </div>

            {/* Platform links */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-white/20 mb-4">{isApp ? 'Treatments' : 'Platform'}</p>
              <ul className="space-y-2.5">
                {isApp ? (
                  <>
                    <li><Link to="/shop" className="text-sm text-white/40 hover:text-white transition-colors">Shop All</Link></li>
                    <li><Link to="/shop?cat=weight_loss" className="text-sm text-white/40 hover:text-white transition-colors">Weight Loss</Link></li>
                    <li><Link to="/shop?cat=mens_health" className="text-sm text-white/40 hover:text-white transition-colors">Men's Health</Link></li>
                    <li><Link to="/shop?cat=womens_health" className="text-sm text-white/40 hover:text-white transition-colors">Women's Health</Link></li>
                    <li><Link to="/patient-faq" className="text-sm text-white/40 hover:text-white transition-colors">FAQ</Link></li>
                  </>
                ) : (
                  <>
                    <li><Link to="/services" className="text-sm text-white/40 hover:text-white transition-colors">Platform modules &amp; pricing</Link></li>
                    <li><Link to="/partners" className="text-sm text-white/40 hover:text-white transition-colors">Partners</Link></li>
                    <li><Link to="/Blog" className="text-sm text-white/40 hover:text-white transition-colors">Blog</Link></li>
                    <li><Link to="/faq" className="text-sm text-white/40 hover:text-white transition-colors">FAQ</Link></li>
                    <li><Link to="/Contact" className="text-sm text-white/40 hover:text-white transition-colors">Contact</Link></li>
                  </>
                )}
                <li><BookDemoLink className="text-sm text-white/40 hover:text-white transition-colors">{ctaLabel}</BookDemoLink></li>
                <li><WhatsAppLink className="text-sm text-white/40 hover:text-white transition-colors">Message us on WhatsApp</WhatsAppLink></li>
              </ul>
            </div>

            {/* Legal links */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-white/20 mb-4">Legal & Compliance</p>
              <ul className="space-y-2.5">
                <li><Link to="/Privacy" className="text-sm text-white/40 hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link to="/Terms" className="text-sm text-white/40 hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link to="/HIPAANotice" className="text-sm text-white/40 hover:text-white transition-colors">HIPAA Notice</Link></li>
                <li><Link to="/TelehealthConsent" className="text-sm text-white/40 hover:text-white transition-colors">Telehealth Consent</Link></li>
                <li><Link to="/RefundPolicy" className="text-sm text-white/40 hover:text-white transition-colors">Refund Policy</Link></li>
                <li><Link to="/MedicalDisclaimer" className="text-sm text-white/40 hover:text-white transition-colors">Medical Disclaimer</Link></li>
                <li><Link to="/CookiePolicy" className="text-sm text-white/40 hover:text-white transition-colors">Cookie Policy</Link></li>
              </ul>
            </div>

          </div>

          <div className="border-t border-white/5 pt-8 flex flex-col gap-3">
            <p className="text-xs text-white/20">© {new Date().getFullYear()} MedRevolve Corporation. All rights reserved. US residents only.</p>
            <p className="text-xs text-white/15 max-w-3xl leading-relaxed">
              {isApp
                ? 'MedRevolve connects patients with independently licensed US providers and pharmacies onboarded through credentialing. Compounded medications are not FDA-approved and are prepared by a licensed pharmacy under a patient-specific prescription.'
                : 'MedRevolve is a B2B infrastructure and services company. We build and operate white-label telehealth platforms for licensed business operators. All clinical services on operator platforms are delivered by independently licensed providers and state-licensed pharmacies.'}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}