import React, { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, Stethoscope, FileText, Award, Calendar, ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import PhoneInput from '@/components/ui/PhoneInput';
import { applyStoreSeo } from '@/lib/storefront/seo';
import IntakeHero from '@/components/site/IntakeHero';

const STEPS = [
  { id: 1, title: 'Personal Info', icon: Stethoscope },
  { id: 2, title: 'Credentials', icon: Award },
  { id: 3, title: 'Experience', icon: FileText },
  { id: 4, title: 'Availability', icon: Calendar }
];

export default function ProviderIntake() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    title: '',
    specialty: '',
    npi_number: '',
    license_number: '',
    states_licensed: [],
    years_experience: '',
    practice_type: '',
    availability: '',
    bio: '',
    education: '',
    certifications: ''
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    applyStoreSeo({
      title: 'Join the provider network | MedRevolve',
      description:
        'Apply to join the MedRevolve provider network: credentials, experience and availability reviewed by our team. Licensing and state coverage are confirmed before any patient is booked.',
      path: '/ProviderIntake',
      robots: 'index, follow',
    });
  }, []);

  const submitMutation = useMutation({
    mutationFn: (data) => base44.functions.invoke('submitProviderIntake', data),
    onSuccess: () => setSubmitted(true),
    onError: (err) => alert('Submission failed: ' + (err?.message || 'Please try again.')),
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
            <h2 className="mt-6 font-display text-[30px] leading-tight text-site-moss">Application submitted.</h2>
            <p className="mt-3 text-[14px] leading-relaxed text-site-greige">
              Our credentialing team reviews every application and will contact you with next steps and what to
              expect.
            </p>
            <p className="mt-6 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-site-rust">
              <Sparkles className="h-3.5 w-3.5" /> Review timing is confirmed in writing
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-site-cream">
      <IntakeHero
        eyebrow="MedRevolve · Provider network"
        title="Join the provider network."
        accent="Four steps, no payment."
        sub="Tell us about your credentials, experience and availability. Our team reviews every application. Licensing and state coverage are confirmed before any patient is booked."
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
                      <h2 className="text-2xl font-medium text-site-moss mb-2">Tell us about yourself</h2>
                      <p className="text-site-greige">Your professional journey starts here</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <Label>Full Name *</Label>
                        <Input
                          autoComplete="name"
                          value={formData.full_name}
                          onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                          placeholder="Dr. Jane Smith"
                          required
                          className="mt-2 h-12"
                        />
                      </div>
                      <div>
                        <Label>Email *</Label>
                        <Input
                          type="email"
                          autoComplete="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="jane@example.com"
                          required
                          className="mt-2 h-12"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <Label>Phone</Label>
                        <PhoneInput
                          value={formData.phone}
                          onChange={(v) => setFormData({ ...formData, phone: v })}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label>Title *</Label>
                        <Select value={formData.title} onValueChange={(val) => setFormData({ ...formData, title: val })}>
                          <SelectTrigger className="mt-2 h-12">
                            <SelectValue placeholder="Select title" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="MD">MD - Doctor of Medicine</SelectItem>
                            <SelectItem value="DO">DO - Doctor of Osteopathic Medicine</SelectItem>
                            <SelectItem value="NP">NP - Nurse Practitioner</SelectItem>
                            <SelectItem value="PA">PA - Physician Assistant</SelectItem>
                            <SelectItem value="PharmD">PharmD - Doctor of Pharmacy</SelectItem>
                            <SelectItem value="RN">RN - Registered Nurse</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label>Specialty *</Label>
                      <Input
                        value={formData.specialty}
                        onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                        placeholder="e.g., Family Medicine, Endocrinology, Internal Medicine"
                        required
                        className="mt-2 h-12"
                      />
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
                      <h2 className="text-2xl font-medium text-site-moss mb-2">Credentials & Licensing</h2>
                      <p className="text-site-greige">We verify all credentials to ensure quality care</p>
                    </div>

                    <div>
                      <Label>Medical License Number *</Label>
                      <Input
                        value={formData.license_number}
                        onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                        placeholder="License #"
                        required
                        className="mt-2 h-12"
                      />
                    </div>

                    <div>
                      <Label>Education</Label>
                      <Textarea
                        value={formData.education}
                        onChange={(e) => setFormData({ ...formData, education: e.target.value })}
                        placeholder="Medical school, residency, fellowships..."
                        className="mt-2 min-h-[100px]"
                      />
                    </div>

                    <div>
                      <Label>Certifications</Label>
                      <Textarea
                        value={formData.certifications}
                        onChange={(e) => setFormData({ ...formData, certifications: e.target.value })}
                        placeholder="Board certifications, additional training..."
                        className="mt-2 min-h-[100px]"
                      />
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
                      <h2 className="text-2xl font-medium text-site-moss mb-2">Your Experience</h2>
                      <p className="text-site-greige">Help patients learn about you</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <Label>Years of Experience</Label>
                        <Input
                          type="number"
                          value={formData.years_experience}
                          onChange={(e) => setFormData({ ...formData, years_experience: e.target.value })}
                          placeholder="10"
                          className="mt-2 h-12"
                        />
                      </div>
                      <div>
                        <Label>Practice Type</Label>
                        <Select value={formData.practice_type} onValueChange={(val) => setFormData({ ...formData, practice_type: val })}>
                          <SelectTrigger className="mt-2 h-12">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Telehealth">Telehealth Only</SelectItem>
                            <SelectItem value="In-Person">In-Person Only</SelectItem>
                            <SelectItem value="Both">Both Telehealth & In-Person</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label>Professional Bio</Label>
                      <Textarea
                        value={formData.bio}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                        placeholder="Tell patients about your approach to care, areas of expertise, and what makes you unique..."
                        className="mt-2 min-h-[140px]"
                      />
                      <p className="text-xs text-site-greige mt-2">This will be displayed on your provider profile</p>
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
                      <h2 className="text-2xl font-medium text-site-moss mb-2">Almost done!</h2>
                      <p className="text-site-greige">Let us know when you're available</p>
                    </div>

                    <div>
                      <Label>Typical Weekly Availability</Label>
                      <Textarea
                        value={formData.availability}
                        onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
                        placeholder="Example: Monday-Friday 9am-5pm, flexible evenings on Tuesday/Thursday"
                        className="mt-2 min-h-[100px]"
                      />
                      <p className="text-xs text-site-greige mt-2">You'll set your exact schedule after approval</p>
                    </div>

                    <div className="bg-site-cream rounded-xl p-6">
                      <h3 className="font-medium text-site-moss mb-3">What happens next?</h3>
                      <ul className="space-y-2 text-sm text-site-greige">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-site-rust flex-shrink-0 mt-0.5" />
                          <span>Credential verification (2-3 business days)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-site-rust flex-shrink-0 mt-0.5" />
                          <span>Interview with our medical director</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-site-rust flex-shrink-0 mt-0.5" />
                          <span>Platform training and orientation</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-site-rust flex-shrink-0 mt-0.5" />
                          <span>Start accepting patients!</span>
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
                    disabled={submitMutation.isPending || !formData.full_name || !formData.email || !formData.title || !formData.specialty || !formData.license_number}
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