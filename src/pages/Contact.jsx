import { BOOKING_URL, WHATSAPP_URL } from '@/lib/contactConfig';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { base44 } from '@/api/base44Client';
import ConnectNow from '@/components/ConnectNow';
import { useSite } from '@/lib/siteContext';
import { captureAttribution, trackConversion } from '@/lib/tracking';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/contactConfig';
import { 
  Mail, Phone, MapPin, Clock, Send, MessageCircle, 
  HelpCircle, ArrowRight, Users, Building2,
  CreditCard, Shield, Stethoscope, Pill, HeartPulse
} from 'lucide-react';

const contactMethods = [
  {
    icon: Mail,
    title: 'General Support',
    description: 'Questions & general inquiries',
    value: 'support@medrevolve.com',
    action: 'mailto:support@medrevolve.com'
  },
  {
    icon: Phone,
    title: 'Book a Demo',
    description: '20 minutes, Google Meet',
    value: 'Pick a time',
    action: BOOKING_URL
  },
  {
    icon: MessageCircle,
    title: 'Live Chat',
    description: 'Available 24/7',
    value: 'Start a conversation',
    action: '#'
  },
  ...(WHATSAPP_URL ? [{
    icon: MessageCircle,
    title: 'WhatsApp',
    description: 'Message us directly',
    value: 'Start a chat',
    action: WHATSAPP_URL,
    external: true
  }] : [])
];

const departmentEmails = [
  {
    icon: HeartPulse,
    dept: 'General Support',
    desc: 'General questions, account help, platform issues',
    email: 'support@medrevolve.com',
    color: '#4A6741',
  },
  {
    icon: Mail,
    dept: 'General Info',
    desc: 'Learn about MedRevolve, new inquiries',
    email: 'info@medrevolve.com',
    color: '#4A6741',
  },
  {
    icon: Building2,
    dept: 'Partnerships & B2B',
    desc: 'White-label, merchant onboarding, B2B deals',
    email: 'partnerships@medrevolve.com',
    color: '#2D6A9F',
  },
  {
    icon: Users,
    dept: 'Merchants',
    desc: 'Merchant accounts, platform setup, modules',
    email: 'merchants@medrevolve.com',
    color: '#2D6A9F',
  },
  {
    icon: CreditCard,
    dept: 'Payments & Billing',
    desc: 'Invoices, charges, refunds, subscriptions',
    email: 'payments@medrevolve.com',
    color: '#dc2626',
  },
  {
    icon: Stethoscope,
    dept: 'Provider Network',
    desc: 'Provider applications, credentialing, scheduling',
    email: 'providers@medrevolve.com',
    color: '#0891b2',
  },
  {
    icon: Pill,
    dept: 'Pharmacy Network',
    desc: 'Pharmacy partnerships, Rx routing, compounding',
    email: 'pharmacy@medrevolve.com',
    color: '#be185d',
  },
  {
    icon: Shield,
    dept: 'Compliance & Legal',
    desc: 'Regulatory questions, audits, legal notices',
    email: 'compliance@medrevolve.com',
    color: '#7c3aed',
  },
  {
    icon: Users,
    dept: 'Operator Partnerships',
    desc: 'Referral programs, affiliate operator deals, co-branded launches',
    email: 'partners@medrevolve.com',
    color: '#db2777',
  },
];

const quickLinks = [
  { icon: HelpCircle, title: 'FAQs', description: 'Common questions about the platform and launch process', href: '/University' },
  { icon: Building2, title: 'Book a Demo', description: 'See the platform live — 20-minute walkthrough, Google Meet', href: BOOKING_URL }
];

export default function Contact() {
  const { site } = useSite(); const partner = site === 'PARTNER';
  const methods = partner ? contactMethods : [{ icon: Phone, title: 'Call or text', description: 'Monday to Friday, 9 AM to 5 PM ET', value: PHONE_DISPLAY, action: PHONE_TEL }, { icon: MessageCircle, title: 'Ask Nova', description: 'Assistant on every page', value: 'Ask a question', action: '/ask' }, contactMethods[0]];
  const departments = partner ? departmentEmails : departmentEmails.slice(0, 2);
  const links = partner ? quickLinks : [{ icon: HelpCircle, title: 'Patient FAQ', description: 'How online care, pricing and delivery work', href: '/patient-faq' }, { icon: HeartPulse, title: 'Sign up', description: 'Create your patient account', href: '/portal/patient' }];
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Use the backend function — handles DB save + Gmail notifications to any email
      const response = await base44.functions.invoke('submitContactRequest', {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        subject: formData.subject,
        message: formData.message,
        attribution: captureAttribution(),
      });

      if (response.data?.error) throw new Error(response.data.error);
      trackConversion('lead', { service_interest: 'contact_page' });
      setSubmitted(true);
    } catch (error) {
      console.error('Error submitting contact form:', error);
      alert('Failed to submit. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7]">
      {/* Hero */}
      <section className="pt-12 pb-20 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <h1 className="text-4xl md:text-5xl font-light text-[#2D3A2D] mb-4">
              {partner ? <>Talk to a <span className="font-medium text-[#4A6741]">platform specialist</span></> : <>Talk to <span className="font-medium text-[#4A6741]">a person</span></>}
            </h1>
            <p className="text-lg text-[#5A6B5A]">
              {partner ? 'Exploring the platform, ready to launch, or have a partnership inquiry? Reach the right team directly.' : 'Questions about care, pricing, delivery or your account? Call ' + PHONE_DISPLAY + ', ask Nova, or send a message.'}
            </p>
          </motion.div>

          {/* Live: talk to Raj now */}
          <div className="flex justify-center mb-16">
            <ConnectNow />
          </div>

          {/* Contact Methods */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {methods.map((method, index) => {
              const Icon = method.icon;
              return (
                <motion.a
                  key={method.title}
                  href={method.action}
                  target={method.external ? '_blank' : undefined}
                  rel={method.external ? 'noopener noreferrer' : undefined}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-3xl p-8 text-center hover:shadow-xl transition-all duration-300 group"
                >
                  <div className="w-14 h-14 rounded-2xl bg-[#4A6741]/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-[#4A6741] transition-colors">
                    <Icon className="w-7 h-7 text-[#4A6741] group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="text-lg font-medium text-[#2D3A2D] mb-1">{method.title}</h3>
                  <p className="text-sm text-[#5A6B5A] mb-3">{method.description}</p>
                  <p className="text-[#4A6741] font-medium">{method.value}</p>
                </motion.a>
              );
            })}
          </div>

          {/* Department Email Directory */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mb-16"
          >
            <h2 className="text-2xl font-medium text-[#2D3A2D] mb-2 text-center">Contact the Right Team</h2>
            <p className="text-sm text-[#5A6B5A] text-center mb-8">For faster responses, reach out directly to the relevant department.</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {departments.map((d, i) => {
                const Icon = d.icon;
                return (
                  <motion.a
                    key={d.dept}
                    href={`mailto:${d.email}`}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * i }}
                    className="bg-white rounded-2xl p-5 border border-[#E8E0D5] hover:shadow-lg hover:border-[#4A6741]/30 transition-all group flex gap-4 items-start"
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors"
                      style={{ background: d.color + '15' }}>
                      <Icon className="w-5 h-5" style={{ color: d.color }} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-[#2D3A2D] text-sm">{d.dept}</p>
                      <p className="text-xs text-[#5A6B5A] mt-0.5 mb-1.5 leading-snug">{d.desc}</p>
                      <p className="text-xs font-medium truncate" style={{ color: d.color }}>{d.email}</p>
                    </div>
                  </motion.a>
                );
              })}
            </div>
          </motion.div>

          {/* Form and Info */}
          <div className="grid lg:grid-cols-5 gap-12">
            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-3"
            >
              <div className="bg-white rounded-3xl p-8 md:p-10">
                <h2 className="text-2xl font-medium text-[#2D3A2D] mb-6">Send Us a Message</h2>
                
                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-12"
                  >
                    <div className="w-16 h-16 rounded-full bg-[#D4E5D7] flex items-center justify-center mx-auto mb-4">
                      <Send className="w-8 h-8 text-[#4A6741]" />
                    </div>
                    <h3 className="text-xl font-medium text-[#2D3A2D] mb-2">Message Sent!</h3>
                    <p className="text-[#5A6B5A]">We'll get back to you within 24 hours.</p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid sm:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="name" className="text-[#2D3A2D]">Full Name</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="mt-2 rounded-xl border-[#E8E0D5]"
                          placeholder="John Doe"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="email" className="text-[#2D3A2D]">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="mt-2 rounded-xl border-[#E8E0D5]"
                          placeholder="john@example.com"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="phone" className="text-[#2D3A2D]">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="mt-2 rounded-xl border-[#E8E0D5]"
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>
                    <div>
                      <Label htmlFor="subject" className="text-[#2D3A2D]">Subject</Label>
                      <Input
                        id="subject"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className="mt-2 rounded-xl border-[#E8E0D5]"
                        placeholder="How can we help?"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="message" className="text-[#2D3A2D]">Message</Label>
                      <Textarea
                        id="message"
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className="mt-2 rounded-xl border-[#E8E0D5] min-h-[150px]"
                        placeholder="Tell us more about your inquiry..."
                        required
                      />
                    </div>
                    <Button 
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-[#4A6741] hover:bg-[#3D5636] text-white rounded-full py-6"
                    >
                      {isSubmitting ? 'Sending...' : 'Send Message'}
                      <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  </form>
                )}
              </div>
            </motion.div>

            {/* Side Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-2 space-y-6"
            >
              {/* Quick Links */}
              {links.map((link, index) => {
                const Icon = link.icon;
                const isExternal = link.href.startsWith('http');
                const CardLink = isExternal ? 'a' : Link;
                const linkProps = isExternal
                  ? { href: link.href, target: '_blank', rel: 'noopener noreferrer' }
                  : { to: link.href };
                return (
                  <CardLink
                    key={link.title}
                    {...linkProps}
                    className="bg-white rounded-2xl p-6 flex items-center gap-4 hover:shadow-lg transition-shadow group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#4A6741]/10 flex items-center justify-center flex-shrink-0 group-hover:bg-[#4A6741] transition-colors">
                      <Icon className="w-6 h-6 text-[#4A6741] group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-medium text-[#2D3A2D]">{link.title}</h3>
                      <p className="text-sm text-[#5A6B5A]">{link.description}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-300 ml-auto group-hover:text-[#4A6741] transition-colors" />
                  </CardLink>
                );
              })}

              {/* Hours */}
              <div className="bg-[#4A6741] rounded-2xl p-6 text-white">
                <div className="flex items-center gap-3 mb-4">
                  <Clock className="w-5 h-5" />
                  <h3 className="font-medium">Business Hours</h3>
                </div>
                <div className="space-y-2 text-sm text-white/80">
                  <div className="flex justify-between">
                    <span>Monday - Friday</span>
                    <span>8:00 AM - 6:00 PM ET</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Saturday</span>
                    <span>9:00 AM - 2:00 PM ET</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sunday</span>
                    <span>Closed</span>
                  </div>
                </div>
              </div>

              {/* Location */}
              <div className="bg-white rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <MapPin className="w-5 h-5 text-[#4A6741]" />
                  <h3 className="font-medium text-[#2D3A2D]">Our Location</h3>
                </div>
                <p className="text-[#5A6B5A]">
                  Charlotte, North Carolina<br />
                  United States
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}