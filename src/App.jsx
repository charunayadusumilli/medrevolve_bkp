import { Toaster } from "@/components/ui/toaster"
import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import NavigationTracker from '@/lib/NavigationTracker'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
// ── ADMIN-ONLY INTERNAL TOOLS (auth-gated) ────────────────────────────────────
import AdminDashboard from './pages/AdminDashboard';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import HealthVault from './pages/HealthVault';
import HealthVaultGate from './components/auth/HealthVaultGate';
import ComplianceDashboard from './pages/ComplianceDashboard';
import PartnershipHub from './pages/PartnershipHub';
import PaymentsDashboard from './pages/PaymentsDashboard';
import InboxDashboard from './pages/InboxDashboard';
import MailboxBoard from './pages/MailboxBoard';
import GrowthDashboard from './pages/GrowthDashboard';
import GodModeAds from './pages/GodModeAds';
import AdsManager from './pages/AdsManager';
import CampaignStudio from './pages/CampaignStudio';
import GoLink from './pages/GoLink';
import { base44 } from '@/api/base44Client';
import { detectDomain } from '@/lib/domainConfig';
import DTCHome from './pages/dtc/DTCHome'; import Unsubscribe from './pages/consumer/Unsubscribe';
import Shop from './pages/dtc/Shop';
import ProductDetail from './pages/dtc/ProductDetail';
import DTCCart from './pages/dtc/DTCCart';
import GetStarted from './pages/dtc/GetStarted';
import SystemArchitecture from './pages/SystemArchitecture';
import ComplianceAuditReport from './pages/ComplianceAuditReport';
import ProjectManagement from './pages/ProjectManagement';
import MarketingDashboard from './pages/MarketingDashboard';
import SocialMediaDashboard from './pages/SocialMediaDashboard';
import SocialMediaManagement from './pages/SocialMediaManagement';
import TelephonyDashboard from './pages/TelephonyDashboard';
import PhoneIntake from './pages/PhoneIntake';
import PatientPortal from './pages/PatientPortal';
import MerchantInventoryPage from './pages/MerchantInventoryPage';
import MerchantDomainPage from './pages/MerchantDomainPage';
import ProviderDashboard from './pages/ProviderDashboard';
import ProviderContracts from './pages/ProviderContracts';
import PharmacyContracts from './pages/PharmacyContracts';
import ProviderOutreach from './pages/ProviderOutreach';
import PartnerPortal from './pages/PartnerPortal';
import PartnerCompliance from './pages/PartnerCompliance';
import PartnerProgram from './pages/PartnerProgram';
import PartnerSignup from './pages/PartnerSignup';
import EmailAudit from './pages/EmailAudit';
import IntegrationsDashboard from './pages/IntegrationsDashboard';
import MDIntegrationsDashboard from './pages/MDIntegrationsDashboard';
import BelugaIntegration from './pages/BelugaIntegration';
import Cart from './pages/Cart';
import MerchantOnboardingIntake from './pages/MerchantOnboardingIntake';
import MerchantDocuments from './pages/MerchantDocuments';
import PatientFAQ from './pages/PatientFAQ';
import WhiteLabelTelehealthPlatform from './pages/lp/WhiteLabelTelehealthPlatform';
import UnifiedCRM from './pages/lp/UnifiedCRM';
import PaymentProcessing from './pages/lp/PaymentProcessing';
import ForCreatorsLP from './pages/lp/ForCreatorsLP';
import ForEntrepreneurs from './pages/lp/ForEntrepreneurs';
import TelehealthServicesForMedSpa from './pages/lp/TelehealthServicesForMedSpa';
import Partnerships from './pages/Partnerships';
import Blog from './pages/Blog';
import OperatorFAQ from './pages/OperatorFAQ';
import ForBusiness from './pages/ForBusiness';
// ── B2B DOMAIN PAGES (medrevolveb2b.com) ─────────────────────────────────────
import PartnerLayout from './components/partner/PartnerLayout';

import B2BServices from './pages/b2b/Services';
import B2BPartners from './pages/b2b/Partners';
import B2BAudit from './pages/b2b/Audit';
// ── TARGETING LANDING PAGES (Dec 23, 2026 demand-vs-supply launch) ───────────
import ConcordLabsPage from './pages/consumer/ConcordLabsPage';
import ConcordMenopausePage from './pages/consumer/ConcordMenopausePage';
import FayettevilleLabsPage from './pages/consumer/FayettevilleLabsPage';
import FayettevilleMenopausePage from './pages/consumer/FayettevilleMenopausePage';
import WhiteLabelLabTestingMedSpas from './pages/b2b/WhiteLabelLabTestingMedSpas';
import TelehealthPaymentLegitScriptReadiness from './pages/b2b/TelehealthPaymentLegitScriptReadiness';
import B2BServiceDetail from './pages/b2b/ServiceDetail';
import PharmacyIntegration from './pages/b2b/PharmacyIntegration';
import B2BLaunch from './pages/b2b/Launch';
import B2BPricing from './pages/b2b/Pricing';
import B2BQuote from './pages/b2b/Quote';
import B2BPaymentIntake from './pages/b2b/PaymentIntake';
import B2BLaunchSuccess from './pages/b2b/LaunchSuccess';
import FreeAudit from './pages/b2b/FreeAudit';
import FreeAuditQueue from './pages/admin/FreeAuditQueue';
import TelehealthMarketingServices from './pages/TelehealthMarketingServices';
import MediaKitIndex from './pages/b2b/MediaKitIndex';
import MediaKitPage from './pages/b2b/MediaKitPage';
import TrafficTracker from './components/analytics/TrafficTracker';
import GoogleTagB2B from './components/analytics/GoogleTagB2B';
// ── THREE-DOMAIN ROUTING (consumer / partner HQ / RUO) ───────────────────────
import { SiteProvider, detectSite } from './lib/siteContext';
import {
  SiteHome, SiteCart, SiteCheckout, SiteCheckoutSuccess, SiteContact, ConsumerShell,
} from './components/site/VariantRoutes';
// Research-use wholesale pages retired with the research rail.
import UgcRegistry from './pages/admin/UgcRegistry';
import ConnectorsRegistry from './pages/admin/ConnectorsRegistry';
import RuoSunset from './pages/RuoSunset';
import SiteBoundary from './components/site/SiteBoundary';
import SiteShell from './components/site/SiteShell';
import { injectSEO } from '@/lib/seoMeta';
// ── CONSUMER STOREFRONT (medrevolve.com shop, product, intake) ────────────────
import StoreShop from './pages/storefront/StoreShop';
import StoreProduct from './pages/storefront/StoreProduct';
import ProductDetailRedirect from './pages/storefront/ProductDetailRedirect';
import AdminOrderQueue from './pages/AdminOrderQueue';
import IntakeStart from './pages/storefront/IntakeStart';
import CareCategory from './pages/consumer/CareCategory';
import CareIndex from './pages/consumer/CareIndex';
import PatientJourneyDashboard from './pages/portal/PatientJourneyDashboard';
import ClinicDashboard from './pages/portal/ClinicDashboard';
import FounderDashboard from './pages/portal/FounderDashboard';
import ProviderConsole from './pages/portal/ProviderConsole';
import VendorConsole from './pages/portal/VendorConsole';
import PersonaRouter from './pages/choose/PersonaRouter';
import AskAnything from './pages/ask/AskAnything';
import QueueConsole from './pages/admin/QueueConsole';
import ContactCenter from './pages/contact-center/ContactCenter';
import SecureMessagePage from './pages/contact/SecureMessagePage';
import PartnerApply from './pages/partner/PartnerApply';
import PartnerWorkspace from './pages/partner/PartnerWorkspace';
import PartnerReview from './pages/partner/PartnerReview';
import PortalHome from './pages/portal/PortalHome';
import PharmacyConsole from './pages/portal/PharmacyConsole';
import CreatorConsole from './pages/portal/CreatorConsole';
import Assessment from './pages/consumer/Assessment';
import VisitorParentView from './pages/visitor/VisitorParentView';
import VisitorFamilyDashboard from './pages/visitor/VisitorFamilyDashboard';
import ToolsPage from './pages/storefront/ToolsPage';
import Subscribe from './pages/Subscribe';
import AudienceCRM from './pages/AudienceCRM';
// ── PROVIDER / PATIENT FLOWS (auth-gated) ─────────────────────────────────────
import BookAppointment from './pages/BookAppointment';
import MyAppointments from './pages/MyAppointments';
import Messages from './pages/Messages';
import Consultations from './pages/Consultations';
import VideoCall from './pages/VideoCall';
import WaitingRoom from './pages/WaitingRoom';
import QualiphyConsult from './pages/QualiphyConsult';
import VisitTypeSelector from './pages/VisitTypeSelector';
import PatientOnboarding from './pages/PatientOnboarding';
import AutoRxFollowup from './pages/AutoRxFollowup';
import Questionnaire from './pages/Questionnaire';
import ProviderProfile from './pages/ProviderProfile';
import ProviderIntake from './pages/ProviderIntake';
import ProviderOnboarding from './pages/ProviderOnboarding';
import PharmacyIntake from './pages/PharmacyIntake';
import CustomerIntake from './pages/CustomerIntake';
import VisitorCare from './pages/VisitorCare';
// ── PERSONALIZED DEMO ─────────────────────────────────────────────────────────
import PersonalizedDemo from './pages/PersonalizedDemo';
import OAuthConsent from './pages/OAuthConsent';
// ── SEO LANDING PAGES ─────────────────────────────────────────────────────────
import ForMedSpas from './pages/ForMedSpas';
import TRTClinicPlatform from './pages/TRTClinicPlatform';
import WeightLossClinicPlatform from './pages/WeightLossClinicPlatform';
import OpenLoopAlternative from './pages/OpenLoopAlternative';
import MyTelemedicineAlternative from './pages/MyTelemedicineAlternative';
import TelehealthFranchise from './pages/TelehealthFranchise';
import IVTherapyClinicPlatform from './pages/IVTherapyClinicPlatform';
// B2C commerce pages removed per B2B repositioning cleanup

// Auth gate — redirects unauthenticated users to login
function AuthGate({ children }) {
  const [checked, setChecked] = React.useState(false);
  const [authed, setAuthed] = React.useState(false);
  React.useEffect(() => {
    base44.auth.isAuthenticated().then(ok => {
      if (!ok) { base44.auth.redirectToLogin(window.location.href); }
      else { setAuthed(true); }
      setChecked(true);
    });
  }, []);
  if (!checked) return <div className="flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" /></div>;
  return authed ? children : null;
}

function RouteSeo() { const location = useLocation(); React.useEffect(() => { injectSEO(location.pathname); }, [location.pathname]); return null; }
const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

// Domain-aware home: patient app on app.medrevolve.com, B2B platform site everywhere else
const DomainHome = () => detectDomain() === 'APP' ? <DTCHome /> : <MainPage />;

// medrevolveruo.com is sunset: the research store is not served on any domain.
const isRuoHost = () => (typeof window === 'undefined' ? false : detectSite() === 'RUO');

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    }
    // For auth_required, don't redirect globally — let individual pages handle their own auth gates
  }

  // medrevolveruo.com no longer serves anything.
  if (isRuoHost()) return <RuoSunset />;

  // Render the main app
  return (
    <><RouteSeo /><SiteBoundary pathname={location.pathname}>
    <Routes>
      {/* ── HOME — hostname decides: patient site or operator site ── */}
      <Route path="/" element={<SiteHome />} />

      {/* ── CONSUMER CATALOG (medrevolve.com) ─────────────────────────────── */}
      <Route path="/shop" element={<ConsumerShell><StoreShop /></ConsumerShell>} />
      <Route path="/shop/:category" element={<ConsumerShell><StoreShop /></ConsumerShell>} />
      <Route path="/product/:slug" element={<ConsumerShell><StoreProduct /></ConsumerShell>} />
      <Route path="/choose" element={<ConsumerShell><PersonaRouter /></ConsumerShell>} />
      <Route path="/ask" element={<ConsumerShell><AskAnything /></ConsumerShell>} />
      <Route path="/subscribe" element={<ConsumerShell><Subscribe /></ConsumerShell>} /> <Route path="/unsubscribe" element={<ConsumerShell><Unsubscribe /></ConsumerShell>} />
      <Route path="/AudienceCRM" element={<LayoutWrapper currentPageName="AudienceCRM"><AuthGate><AudienceCRM /></AuthGate></LayoutWrapper>} />
      <Route path="/message" element={<ConsumerShell><SecureMessagePage /></ConsumerShell>} />
      <Route path="/care" element={<ConsumerShell><CareIndex /></ConsumerShell>} />
      <Route path="/care/:slug" element={<ConsumerShell><CareCategory /></ConsumerShell>} />
      <Route path="/weight-loss" element={<Navigate to="/care/weight-loss" replace />} />
      <Route path="/assessment/:slug" element={<ConsumerShell><Assessment /></ConsumerShell>} />
      {/* The parent's own simple view of the same family record — no signup, no layout */}
      <Route path="/visitor-care/parent/:id" element={<VisitorParentView />} />
      <Route path="/visitor-care/dashboard" element={<LayoutWrapper currentPageName="VisitorCare"><VisitorFamilyDashboard /></LayoutWrapper>} />
      <Route path="/intake/:category" element={<ConsumerShell><IntakeStart /></ConsumerShell>} />
      <Route path="/portal" element={<AuthGate><PortalHome /></AuthGate>} />
      {/* Health Vault: role-based login routing. Each role sees only its
          configured channels/screens; super admin is cumulative (all). */}
      <Route path="/health-vault" element={<HealthVault />} />
      <Route path="/health-vault/:role" element={<HealthVault />} />
      <Route path="/HealthVault" element={<Navigate to="/health-vault" replace />} />
      <Route path="/portal/patient" element={<ConsumerShell><HealthVaultGate role="patient"><PatientJourneyDashboard /></HealthVaultGate></ConsumerShell>} />
      <Route path="/portal/clinic" element={<HealthVaultGate role="clinic"><PartnerLayout><ClinicDashboard /></PartnerLayout></HealthVaultGate>} />
      <Route path="/portal/provider" element={<HealthVaultGate role="provider"><PartnerLayout><ProviderConsole /></PartnerLayout></HealthVaultGate>} />
      <Route path="/portal/pharmacy" element={<HealthVaultGate role="pharmacy"><PharmacyConsole /></HealthVaultGate>} />
      <Route path="/portal/creator" element={<AuthGate><CreatorConsole /></AuthGate>} />
      <Route path="/portal/admin" element={<LayoutWrapper currentPageName="FounderDashboard"><HealthVaultGate role="admin"><FounderDashboard /></HealthVaultGate></LayoutWrapper>} />
      <Route path="/provider" element={<ConsumerShell><HealthVaultGate role="provider"><ProviderConsole /></HealthVaultGate></ConsumerShell>} />
      <Route path="/tools/:slug" element={<ConsumerShell><ToolsPage /></ConsumerShell>} />

      {/* ── CART + CHECKOUT — rail-scoped by hostname ─────────────────────── */}
      <Route path="/cart" element={<SiteCart />} />
      <Route path="/checkout" element={<SiteCheckout />} />
      <Route path="/checkout/success" element={<SiteCheckoutSuccess />} />

      {/* ── RESEARCH STORE — retired. Legacy paths redirect home. ────────── */}
      {['/ruo', '/ruo/catalog', '/ruo/verify', '/ruo/coas', '/ruo/wholesale', '/ruo/documentation',
        '/ruo/contact', '/ruo/cart', '/ruo/checkout', '/catalog', '/lab-results',
        '/bulk-orders', '/how-to-order', '/track-order', '/compliance',
        '/ResearchProducts', '/research-products', '/RuoOverview', '/RuoCatalog',
        '/RuoProduct', '/RuoCart', '/RuoCheckout', '/RuoContact', '/RuoInfo'].map((p) => (
        <Route key={p} path={p} element={<Navigate to="/" replace />} />
      ))}
      <Route path="/ruo/*" element={<Navigate to="/" replace />} />
      <Route path="/catalog/:category" element={<Navigate to="/" replace />} />
      {/* Research-use wholesale retired with the rest of the research rail. */}
      <Route path="/wholesale" element={<Navigate to="/services" replace />} />
      <Route path="/wholesale/*" element={<Navigate to="/services" replace />} />
      <Route path="/admin/ugc" element={<LayoutWrapper currentPageName="UgcRegistry"><AuthGate><UgcRegistry /></AuthGate></LayoutWrapper>} />
      <Route path="/admin/connectors" element={<LayoutWrapper currentPageName="ConnectorsRegistry"><AuthGate><ConnectorsRegistry /></AuthGate></LayoutWrapper>} />
      <Route path="/contact" element={<SiteContact />} />
      <Route path="/dtc-cart" element={<LayoutWrapper currentPageName="DTCCart"><DTCCart /></LayoutWrapper>} />
      <Route path="/start" element={<LayoutWrapper currentPageName="GetStarted"><GetStarted /></LayoutWrapper>} />
      {Object.entries(Pages).map(([path, Page]) => (
        <Route
          key={path}
          path={`/${path}`}
          element={
            <LayoutWrapper currentPageName={path}>{(path==='AccountSettings' || path==='MerchantDashboard') ? <AuthGate><Page /></AuthGate> : <Page />}</LayoutWrapper>
          }
        />
      ))}
      {/* ── ADMIN-ONLY INTERNAL TOOLS (auth-gated) ────────────────────────────── */}
      <Route path="/AdminDashboard" element={<LayoutWrapper currentPageName="AdminDashboard"><AuthGate><AdminDashboard /></AuthGate></LayoutWrapper>} />
      <Route path="/admin/super" element={<SuperAdminDashboard />} />
      <Route path="/SuperAdminDashboard" element={<SuperAdminDashboard />} />
      <Route path="/ComplianceDashboard" element={<LayoutWrapper currentPageName="ComplianceDashboard"><AuthGate><ComplianceDashboard /></AuthGate></LayoutWrapper>} />
      <Route path="/PartnershipHub" element={<LayoutWrapper currentPageName="PartnershipHub"><AuthGate><PartnershipHub /></AuthGate></LayoutWrapper>} />
      <Route path="/PaymentsDashboard" element={<LayoutWrapper currentPageName="PaymentsDashboard"><AuthGate><PaymentsDashboard /></AuthGate></LayoutWrapper>} />
      <Route path="/AdminOrderQueue" element={<LayoutWrapper currentPageName="AdminOrderQueue"><AuthGate><AdminOrderQueue /></AuthGate></LayoutWrapper>} />
      <Route path="/founder" element={<LayoutWrapper currentPageName="FounderDashboard"><FounderDashboard /></LayoutWrapper>} />
      <Route path="/admin/queries" element={<LayoutWrapper currentPageName="QueueConsole"><AuthGate><QueueConsole /></AuthGate></LayoutWrapper>} />
      <Route path="/admin/free-audit" element={<AuthGate><FreeAuditQueue /></AuthGate>} />
      <Route path="/contact-center" element={<LayoutWrapper currentPageName="ContactCenter"><AuthGate><ContactCenter /></AuthGate></LayoutWrapper>} />
      <Route path="/InboxDashboard" element={<LayoutWrapper currentPageName="InboxDashboard"><AuthGate><InboxDashboard /></AuthGate></LayoutWrapper>} />
      <Route path="/MailboxBoard" element={<LayoutWrapper currentPageName="MailboxBoard"><AuthGate><MailboxBoard /></AuthGate></LayoutWrapper>} />
      <Route path="/GrowthDashboard" element={<LayoutWrapper currentPageName="GrowthDashboard"><AuthGate><GrowthDashboard /></AuthGate></LayoutWrapper>} />
      <Route path="/GodModeAds" element={<LayoutWrapper currentPageName="GodModeAds"><AuthGate><GodModeAds /></AuthGate></LayoutWrapper>} />
      <Route path="/AdsManager" element={<LayoutWrapper currentPageName="AdsManager"><AuthGate><AdsManager /></AuthGate></LayoutWrapper>} />
      <Route path="/CampaignStudio" element={<LayoutWrapper currentPageName="CampaignStudio"><AuthGate><CampaignStudio /></AuthGate></LayoutWrapper>} />
      {/* ── TRACKED CAMPAIGN LINK — public, records the click then redirects ── */}
      <Route path="/go/:code" element={<GoLink />} />
      <Route path="/SystemArchitecture" element={<LayoutWrapper currentPageName="SystemArchitecture"><AuthGate><SystemArchitecture /></AuthGate></LayoutWrapper>} />
      <Route path="/ComplianceAuditReport" element={<LayoutWrapper currentPageName="ComplianceAuditReport"><AuthGate><ComplianceAuditReport /></AuthGate></LayoutWrapper>} />
      <Route path="/ProjectManagement" element={<LayoutWrapper currentPageName="ProjectManagement"><AuthGate><ProjectManagement /></AuthGate></LayoutWrapper>} />
      <Route path="/MarketingDashboard" element={<LayoutWrapper currentPageName="MarketingDashboard"><AuthGate><MarketingDashboard /></AuthGate></LayoutWrapper>} />
      <Route path="/SocialMediaDashboard" element={<LayoutWrapper currentPageName="SocialMediaDashboard"><AuthGate><SocialMediaDashboard /></AuthGate></LayoutWrapper>} />
      <Route path="/SocialMediaManagement" element={<LayoutWrapper currentPageName="SocialMediaManagement"><AuthGate><SocialMediaManagement /></AuthGate></LayoutWrapper>} />
      <Route path="/TelephonyDashboard" element={<LayoutWrapper currentPageName="TelephonyDashboard"><AuthGate><TelephonyDashboard /></AuthGate></LayoutWrapper>} />
      <Route path="/MerchantInventoryPage" element={<LayoutWrapper currentPageName="MerchantInventoryPage"><AuthGate><MerchantInventoryPage /></AuthGate></LayoutWrapper>} />
      <Route path="/MerchantDomainPage" element={<LayoutWrapper currentPageName="MerchantDomainPage"><AuthGate><MerchantDomainPage /></AuthGate></LayoutWrapper>} />
      <Route path="/ProviderDashboard" element={<LayoutWrapper currentPageName="ProviderDashboard"><AuthGate><ProviderDashboard /></AuthGate></LayoutWrapper>} />
      <Route path="/ProviderContracts" element={<LayoutWrapper currentPageName="ProviderContracts"><AuthGate><ProviderContracts /></AuthGate></LayoutWrapper>} />
      <Route path="/PharmacyContracts" element={<LayoutWrapper currentPageName="PharmacyContracts"><AuthGate><PharmacyContracts /></AuthGate></LayoutWrapper>} />
      <Route path="/ProviderOutreach" element={<LayoutWrapper currentPageName="ProviderOutreach"><AuthGate><ProviderOutreach /></AuthGate></LayoutWrapper>} />
      <Route path="/PartnerPortal" element={<LayoutWrapper currentPageName="PartnerPortal"><AuthGate><PartnerPortal /></AuthGate></LayoutWrapper>} />
      <Route path="/PartnerCompliance" element={<LayoutWrapper currentPageName="PartnerCompliance"><AuthGate><PartnerCompliance /></AuthGate></LayoutWrapper>} />
      <Route path="/PartnerProgram" element={<Navigate to="/services" replace />} />
      <Route path="/PartnerSignup" element={<LayoutWrapper currentPageName="PartnerSignup"><PartnerSignup /></LayoutWrapper>} />
      <Route path="/EmailAudit" element={<LayoutWrapper currentPageName="EmailAudit"><AuthGate><EmailAudit /></AuthGate></LayoutWrapper>} />
      <Route path="/IntegrationsDashboard" element={<LayoutWrapper currentPageName="IntegrationsDashboard"><AuthGate><IntegrationsDashboard /></AuthGate></LayoutWrapper>} />
      <Route path="/MDIntegrationsDashboard" element={<LayoutWrapper currentPageName="MDIntegrationsDashboard"><AuthGate><MDIntegrationsDashboard /></AuthGate></LayoutWrapper>} />
      <Route path="/BelugaIntegration" element={<LayoutWrapper currentPageName="BelugaIntegration"><AuthGate><BelugaIntegration /></AuthGate></LayoutWrapper>} />

      {/* ── PROVIDER FLOWS (internal/staff-facing — kept on domain) ─────────── */}
      <Route path="/Messages" element={<LayoutWrapper currentPageName="Messages"><AuthGate><Messages /></AuthGate></LayoutWrapper>} />
      <Route path="/Consultations" element={<LayoutWrapper currentPageName="Consultations"><AuthGate><Consultations /></AuthGate></LayoutWrapper>} />
      <Route path="/QualiphyConsult" element={<LayoutWrapper currentPageName="QualiphyConsult"><QualiphyConsult /></LayoutWrapper>} />
      <Route path="/AutoRxFollowup" element={<LayoutWrapper currentPageName="AutoRxFollowup"><AuthGate><AutoRxFollowup /></AuthGate></LayoutWrapper>} />
      <Route path="/ProviderProfile" element={<LayoutWrapper currentPageName="ProviderProfile"><ProviderProfile /></LayoutWrapper>} />
      <Route path="/ProviderIntake" element={<SiteShell><ProviderIntake /></SiteShell>} />
      <Route path="/ProviderOnboarding" element={<LayoutWrapper currentPageName="ProviderOnboarding"><ProviderOnboarding /></LayoutWrapper>} />
      <Route path="/PharmacyIntake" element={<SiteShell><PharmacyIntake /></SiteShell>} />

      {/* ── MCP OAUTH CONSENT — must stay outside every auth guard & layout ── */}
      <Route path="/oauth/consent" element={<OAuthConsent />} />

      {/* ── PERSONALIZED DEMO (no layout — standalone branded page) ────────── */}
      <Route path="/PersonalizedDemo" element={<PersonalizedDemo />} />

      {/* ── SEO LANDING PAGES ─────────────────────────────────────────────── */}
      <Route path="/for-med-spas" element={<LayoutWrapper currentPageName="ForMedSpas"><ForMedSpas /></LayoutWrapper>} />
      <Route path="/trt-clinic-platform" element={<LayoutWrapper currentPageName="TRTClinicPlatform"><TRTClinicPlatform /></LayoutWrapper>} />
      <Route path="/weight-loss-clinic-platform" element={<LayoutWrapper currentPageName="WeightLossClinicPlatform"><WeightLossClinicPlatform /></LayoutWrapper>} />
      <Route path="/openloop-alternative" element={<Navigate to="/services" replace />} />
      <Route path="/mytelemedicine-alternative" element={<Navigate to="/services" replace />} />
      <Route path="/telehealth-franchise" element={<Navigate to="/services" replace />} />
      <Route path="/iv-therapy-clinic-platform" element={<LayoutWrapper currentPageName="IVTherapyClinicPlatform"><IVTherapyClinicPlatform /></LayoutWrapper>} />

      {/* ── PATIENT-FACING ROUTES — rendered in-app, never redirected off-site ── */}
      <Route path="/PatientPortal" element={<LayoutWrapper currentPageName="PatientPortal"><AuthGate><PatientPortal /></AuthGate></LayoutWrapper>} />
      <Route path="/PatientOnboarding" element={<LayoutWrapper currentPageName="PatientOnboarding"><PatientOnboarding /></LayoutWrapper>} />
      <Route path="/CustomerIntake" element={<LayoutWrapper currentPageName="CustomerIntake"><CustomerIntake /></LayoutWrapper>} />
      <Route path="/visitor-care" element={<LayoutWrapper currentPageName="VisitorCare"><VisitorCare /></LayoutWrapper>} />
      <Route path="/BookAppointment" element={<LayoutWrapper currentPageName="BookAppointment"><BookAppointment /></LayoutWrapper>} />
      <Route path="/MyAppointments" element={<LayoutWrapper currentPageName="MyAppointments"><AuthGate><MyAppointments /></AuthGate></LayoutWrapper>} />
      <Route path="/VisitTypeSelector" element={<LayoutWrapper currentPageName="VisitTypeSelector"><VisitTypeSelector /></LayoutWrapper>} />
      <Route path="/WaitingRoom" element={<LayoutWrapper currentPageName="WaitingRoom"><AuthGate><WaitingRoom /></AuthGate></LayoutWrapper>} />
      <Route path="/VideoCall" element={<LayoutWrapper currentPageName="VideoCall"><AuthGate><VideoCall /></AuthGate></LayoutWrapper>} />
      <Route path="/Questionnaire" element={<LayoutWrapper currentPageName="Questionnaire"><AuthGate><Questionnaire /></AuthGate></LayoutWrapper>} />
      <Route path="/PhoneIntake" element={<LayoutWrapper currentPageName="PhoneIntake"><AuthGate><PhoneIntake /></AuthGate></LayoutWrapper>} />

      {/* ── CART + FLEXIBLE CHECKOUT ──────────────────────────────────────── */}
      <Route path="/Cart" element={<LayoutWrapper currentPageName="Cart"><Cart /></LayoutWrapper>} />
      <Route path="/Checkout" element={<LayoutWrapper currentPageName="Cart"><Cart /></LayoutWrapper>} />

      {/* ── MERCHANT ONBOARDING INTAKE + DOCUMENT E-SIGNATURE ─────────────── */}
      <Route path="/MerchantOnboardingIntake" element={<LayoutWrapper currentPageName="MerchantOnboardingIntake"><MerchantOnboardingIntake /></LayoutWrapper>} />
      <Route path="/MerchantDocuments" element={<LayoutWrapper currentPageName="MerchantDocuments"><MerchantDocuments /></LayoutWrapper>} />
      {/* ── B2B FOR BUSINESS — explicit route, never left to the stale pagesConfig loop ── */}
      <Route path="/ForBusiness" element={<Navigate to="/services" replace />} />
      <Route path="/faq" element={<PartnerLayout><OperatorFAQ /></PartnerLayout>} />
      <Route path="/patient-faq" element={<ConsumerShell><PatientFAQ /></ConsumerShell>} />
      <Route path="/Blog" element={<LayoutWrapper currentPageName="Blog"><Blog /></LayoutWrapper>} />
      <Route path="/white-label-telehealth-platform" element={<Navigate to="/services" replace />} />
      <Route path="/unified-crm" element={<Navigate to="/services" replace />} />
      <Route path="/payment-processing" element={<Navigate to="/services" replace />} />
      <Route path="/for-creators" element={<LayoutWrapper currentPageName="ForCreatorsLP"><ForCreatorsLP /></LayoutWrapper>} />
      <Route path="/for-entrepreneurs" element={<LayoutWrapper currentPageName="ForEntrepreneurs"><ForEntrepreneurs /></LayoutWrapper>} />
      <Route path="/telehealth-services-for-medspa" element={<LayoutWrapper currentPageName="TelehealthServicesForMedSpa"><TelehealthServicesForMedSpa /></LayoutWrapper>} />
      <Route path="/Partnerships" element={<Navigate to="/services" replace />} />
      <Route path="/OrderSuccess" element={<PageNotFound />} />
      <Route path="/ProductDetail" element={<ProductDetailRedirect />} />
      <Route path="/ProductsAndServices" element={<PageNotFound />} />
      <Route path="/Programs" element={<PageNotFound />} />
      <Route path="/WaterHome" element={<PageNotFound />} />


      {/* ── B2B DOMAIN (medrevolveb2b.com) — RUO, services, referral, audit ── */}
      <Route path="/services" element={<PartnerLayout><B2BServices /></PartnerLayout>} />
      <Route path="/services/pharmacy-integration" element={<PartnerLayout><PharmacyIntegration /></PartnerLayout>} />
      <Route path="/services/:slug" element={<PartnerLayout><B2BServiceDetail /></PartnerLayout>} />
      <Route path="/pharmacy-integration" element={<Navigate to="/services/pharmacy-integration" replace />} />
      <Route path="/launch" element={<PartnerLayout><B2BLaunch /></PartnerLayout>} />
      <Route path="/pricing" element={<PartnerLayout><B2BPricing /></PartnerLayout>} />
      <Route path="/quote" element={<PartnerLayout><B2BQuote /></PartnerLayout>} />
      <Route path="/payment-intake" element={<PartnerLayout><B2BPaymentIntake /></PartnerLayout>} />
      <Route path="/free-audit" element={<PartnerLayout><FreeAudit /></PartnerLayout>} />
      <Route path="/launch/success" element={<PartnerLayout><B2BLaunchSuccess /></PartnerLayout>} />
      <Route path="/marketing" element={<PartnerLayout><TelehealthMarketingServices /></PartnerLayout>} />
      <Route path="/media-kit" element={<PartnerLayout><MediaKitIndex /></PartnerLayout>} />
      <Route path="/media-kit/:slug" element={<PartnerLayout><MediaKitPage /></PartnerLayout>} />

      {/* ── CONSOLIDATED SERVICE-INTENT ROUTES → /services ─────────────────── */}
      <Route path="/Services" element={<Navigate to="/services" replace />} />
      <Route path="/HowItWorks" element={<Navigate to="/services" replace />} />
      <Route path="/BusinessInquiry" element={<Navigate to="/services" replace />} />
      <Route path="/partners" element={<PartnerLayout><B2BPartners /></PartnerLayout>} />
      <Route path="/partners/apply" element={<PartnerLayout><PartnerApply /></PartnerLayout>} />
      <Route path="/partners/workspace" element={<PartnerLayout><AuthGate><PartnerWorkspace /></AuthGate></PartnerLayout>} />
      <Route path="/partners/review" element={<PartnerLayout><AuthGate><PartnerReview /></AuthGate></PartnerLayout>} />
      <Route path="/clinic" element={<HealthVaultGate role="clinic"><PartnerLayout><ClinicDashboard /></PartnerLayout></HealthVaultGate>} />
      <Route path="/vendor" element={<PartnerLayout><AuthGate><VendorConsole /></AuthGate></PartnerLayout>} />
      <Route path="/audit" element={<PartnerLayout><B2BAudit /></PartnerLayout>} />

      {/* ── TARGETING LANDING PAGES — consumer (/labs/*, /menopause/*) + B2B ── */}
      <Route path="/labs/concord-nc" element={<ConsumerShell><ConcordLabsPage /></ConsumerShell>} />
      <Route path="/menopause/concord-nc" element={<ConsumerShell><ConcordMenopausePage /></ConsumerShell>} />
      <Route path="/labs/fayetteville-nc" element={<ConsumerShell><FayettevilleLabsPage /></ConsumerShell>} />
      <Route path="/menopause/fayetteville-nc" element={<ConsumerShell><FayettevilleMenopausePage /></ConsumerShell>} />
      <Route path="/white-label-lab-testing-med-spas" element={<PartnerLayout><WhiteLabelLabTestingMedSpas /></PartnerLayout>} />
      <Route path="/telehealth-payment-legitscript-readiness" element={<PartnerLayout><TelehealthPaymentLegitScriptReadiness /></PartnerLayout>} />

      {/* ── CATCH-ALL — removed/consumer pages → 404 ──────────────────────── */}
      <Route path="*" element={<PageNotFound />} />
    </Routes>
    </SiteBoundary></>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <SiteProvider>
            <NavigationTracker />
            <TrafficTracker />
            <GoogleTagB2B />
            <AuthenticatedApp />
          </SiteProvider>
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App