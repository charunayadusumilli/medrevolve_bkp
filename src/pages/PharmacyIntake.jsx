import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, Pill, Building, MapPin, FileText, ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import PhoneInput from '@/components/ui/PhoneInput';
import IntakeHero from '@/components/site/IntakeHero';

const STEPS = [
  { id: 1, title: 'Pharmacy Info', icon: Pill },
  { id: 2, title: 'Location', icon: MapPin },
  { id: 3, title: 'Licensing', icon: Building },
  { id: 4, title: 'Services', icon: FileText }
];

export default function PharmacyIntake() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    pharmacy_name: '',
    contact_name: '',
    email: '',
    phone: '',
    license_number: '',
    npi_number: '',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    pharmacy_type: '',
    services_offered: [],
    shipping_capabilities: '',
    partnership_interest: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const submitMutation = useMutation({
    mutationFn: (data) => base44.functions.invoke('submitPharmacyIntake', data),
    onSuccess: () => setSubmitted(true),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // Enter in an early-step field implicitly submits the form; only the
    // final step's Submit button may send the application.
    if (currentStep < STEPS.length) return;
    submitMutation.mutate(formData);
  };

  const nextStep = () => {
    if (currentStep < STEPS.length) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const progress = (currentStep / STEPS.length) * 100;

  if (submitted) {
    return (
      <div className="bg-site-cream px-5 py-16 sm:px-8 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mx-auto max-w-2xl"
        >
          <div className="border border-site-line bg-white p-8 text-center sm:p-10">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-site-moss">
              <CheckCircle2 className="h-7 w-7 text-site-cream" />
            </div>
            <h2 className="mt-6 font-display text-[30px] leading-tight text-site-moss">Partnership request received.</h2>
            <p className="mt-3 text-[14px] leading-relaxed text-site-greige">
              Our pharmacy partnerships team reviews every submission and will contact you to discuss next steps.
              Routing is set up only after a written partner agreement.
            </p>
            <p className="mt-6 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-site-rust">
              <Sparkles className="h-3.5 w-3.5" /> Timing is confirmed in writing
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-site-cream">
      <IntakeHero
        eyebrow="MedRevolve · Pharmacy partners"
        title="Pharmacy partnership."
        accent="Start with your details."
        sub="Share your pharmacy information, location, licensing and services. Routing is set up only after a written partner agreement."
      />

      <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8 md:py-14">
        {/* Step progress — one thin bronze line */}
        <div className="mb-8">
          <div className="flex items-baseline justify-between">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-site-greige">
              Step {currentStep} of {STEPS.length} · {STEPS[currentStep - 1].title}
            </p>
            <p className="font-mono text-[10px] text-site-rust">{Math.round(progress)}%</p>
          </div>
          <div className="relative mt-3 h-px w-full bg-site-line">
            <div
              className="absolute left-0 top-0 h-px bg-site-rust transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
            <div
              className="absolute -top-[3px] h-[7px] w-[7px] rounded-full bg-site-rust transition-all duration-500"
              style={{ left: `calc(${progress}% - 3px)` }}
            />
          </div>
          <div className="mt-3 flex justify-between gap-2">
            {STEPS.map((step) => (
              <span
                key={step.id}
                className={`text-[10px] uppercase tracking-[0.1em] ${currentStep >= step.id ? 'text-site-moss' : 'text-site-greige/60'}`}
              >
                {step.title}
              </span>
            ))}
          </div>
        </div>

        {/* Form Card */}
        <Card className="border border-site-line bg-white shadow-none">
          <CardContent className="p-6 sm:p-8">
            <form onSubmit={handleSubmit}>
              <AnimatePresence mode="wait">
                {currentStep === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-6">
                      <h2 className="text-2xl font-medium text-site-moss mb-2">Pharmacy Information</h2>
                      <p className="text-site-greige">Tell us about your pharmacy</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <Label>Pharmacy Name *</Label>
                        <Input
                          autoComplete="organization"
                          value={formData.pharmacy_name}
                          onChange={(e) => setFormData({ ...formData, pharmacy_name: e.target.value })}
                          placeholder="ABC Pharmacy"
                          required
                          className="mt-2 h-12"
                        />
                      </div>
                      <div>
                        <Label>Contact Name *</Label>
                        <Input
                          autoComplete="name"
                          value={formData.contact_name}
                          onChange={(e) => setFormData({ ...formData, contact_name: e.target.value })}
                          placeholder="John Smith"
                          required
                          className="mt-2 h-12"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <Label>Email *</Label>
                        <Input
                          type="email"
                          autoComplete="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="contact@pharmacy.com"
                          required
                          className="mt-2 h-12"
                        />
                      </div>
                      <div>
                        <Label>Phone</Label>
                        <PhoneInput
                          value={formData.phone}
                          onChange={(v) => setFormData({ ...formData, phone: v })}
                          className="mt-2"
                        />
                      </div>
                    </div>

                    <div>
                      <Label>Pharmacy Type *</Label>
                      <Select value={formData.pharmacy_type} onValueChange={(val) => setFormData({ ...formData, pharmacy_type: val })}>
                        <SelectTrigger className="mt-2 h-12">
                          <SelectValue placeholder="Select pharmacy type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Compounding">Compounding Pharmacy</SelectItem>
                          <SelectItem value="Retail">Retail Pharmacy</SelectItem>
                          <SelectItem value="Mail Order">Mail Order Pharmacy</SelectItem>
                          <SelectItem value="Specialty">Specialty Pharmacy</SelectItem>
                          <SelectItem value="Hospital">Hospital Pharmacy</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </motion.div>
                )}

                {currentStep === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-6">
                      <h2 className="text-2xl font-medium text-site-moss mb-2">Location Details</h2>
                      <p className="text-site-greige">Where is your pharmacy located?</p>
                    </div>

                    <div>
                      <Label>Street Address</Label>
                      <Input
                        autoComplete="street-address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        placeholder="123 Main Street"
                        className="mt-2 h-12"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>City</Label>
                        <Input
                          autoComplete="address-level2"
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          placeholder="Los Angeles"
                          className="mt-2 h-12"
                        />
                      </div>
                      <div>
                        <Label>State</Label>
                        <Input
                          autoComplete="address-level1"
                          value={formData.state}
                          onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                          placeholder="CA"
                          className="mt-2 h-12"
                        />
                      </div>
                    </div>

                    <div>
                      <Label>ZIP Code</Label>
                      <Input
                        autoComplete="postal-code"
                        value={formData.zip_code}
                        onChange={(e) => setFormData({ ...formData, zip_code: e.target.value })}
                        placeholder="90001"
                        className="mt-2 h-12"
                      />
                    </div>

                    <div>
                      <Label>Shipping Capabilities</Label>
                      <Select value={formData.shipping_capabilities} onValueChange={(val) => setFormData({ ...formData, shipping_capabilities: val })}>
                        <SelectTrigger className="mt-2 h-12">
                          <SelectValue placeholder="Select shipping reach" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Local Only">Local Only</SelectItem>
                          <SelectItem value="State-Wide">State-Wide</SelectItem>
                          <SelectItem value="National">National</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </motion.div>
                )}

                {currentStep === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-6">
                      <h2 className="text-2xl font-medium text-site-moss mb-2">Licensing & Credentials</h2>
                      <p className="text-site-greige">Verify your pharmacy's credentials</p>
                    </div>

                    <div>
                      <Label>Pharmacy License Number *</Label>
                      <Input
                        value={formData.license_number}
                        onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                        placeholder="License #"
                        required
                        className="mt-2 h-12"
                      />
                    </div>

                    <div>
                      <Label>NPI Number</Label>
                      <Input
                        value={formData.npi_number}
                        onChange={(e) => setFormData({ ...formData, npi_number: e.target.value })}
                        placeholder="National Provider Identifier"
                        className="mt-2 h-12"
                      />
                    </div>

                    <div className="bg-site-cream rounded-xl p-6">
                      <h3 className="font-medium text-site-moss mb-3">What we verify:</h3>
                      <ul className="space-y-2 text-sm text-site-greige">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-site-rust flex-shrink-0 mt-0.5" />
                          <span>Active pharmacy license</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-site-rust flex-shrink-0 mt-0.5" />
                          <span>NABP accreditation status</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-site-rust flex-shrink-0 mt-0.5" />
                          <span>Compliance and quality standards</span>
                        </li>
                      </ul>
                    </div>
                  </motion.div>
                )}

                {currentStep === 4 && (
                  <motion.div
                    key="step4"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-6">
                      <h2 className="text-2xl font-medium text-site-moss mb-2">Final Step!</h2>
                      <p className="text-site-greige">Tell us why you want to partner</p>
                    </div>

                    <div>
                      <Label>Why Partner With MedRevolve?</Label>
                      <Textarea
                        value={formData.partnership_interest}
                        onChange={(e) => setFormData({ ...formData, partnership_interest: e.target.value })}
                        placeholder="Tell us about your interest in partnering with us, your capacity, and what makes your pharmacy a great fit..."
                        className="mt-2 min-h-[140px]"
                      />
                    </div>

                    <div className="bg-site-cream rounded-xl p-6">
                      <h3 className="font-medium text-site-moss mb-3">Partnership Benefits:</h3>
                      <ul className="space-y-2 text-sm text-site-greige">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-site-rust flex-shrink-0 mt-0.5" />
                          <span>Steady prescription volume</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-site-rust flex-shrink-0 mt-0.5" />
                          <span>Streamlined fulfillment process</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-site-rust flex-shrink-0 mt-0.5" />
                          <span>Competitive pricing structure</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-site-rust flex-shrink-0 mt-0.5" />
                          <span>Dedicated support team</span>
                        </li>
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-site-line">
                {currentStep > 1 ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={prevStep}
                    className="rounded-full border-site-line px-6 text-site-moss"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                ) : <div />}

                {currentStep < STEPS.length ? (
                  <Button
                    type="button"
                    onClick={nextStep}
                    className="ml-auto rounded-full bg-site-moss px-8 text-site-cream hover:opacity-90"
                  >
                    Continue
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={submitMutation.isPending || !formData.pharmacy_name || !formData.contact_name || !formData.email || !formData.license_number || !formData.pharmacy_type}
                    className="ml-auto rounded-full bg-site-moss px-8 text-site-cream hover:opacity-90"
                  >
                    {submitMutation.isPending ? 'Submitting...' : 'Submit Application'}
                    <Sparkles className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}