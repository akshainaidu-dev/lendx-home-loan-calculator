'use client';

import { FormEvent, useState } from 'react';
import { ArrowRight, CheckCircle2, AlertCircle, PhoneCall } from 'lucide-react';
import { HomeLoanInput, HomeLoanResult } from '@/lib/homeLoanCalculator';
import {
  HomeLoanLeadPayload,
  submitHomeLoanLead,
} from '@/services/leadSubmission';

interface LeadEnquirySectionProps {
  inputs: HomeLoanInput;
  result: HomeLoanResult;
}

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LeadEnquirySection({ inputs, result }: LeadEnquirySectionProps) {
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    const cleanedMobile = mobileNumber.replace(/\D/g, '');
    if (!INDIAN_MOBILE_REGEX.test(cleanedMobile)) {
      nextErrors.mobileNumber = 'Enter a valid 10-digit Indian mobile number starting with 6-9.';
    }

    if (email.trim() && !EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!consentGiven) {
      nextErrors.consentGiven = 'Please provide consent to be contacted by our loan specialists.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitStatus(null);

    if (!validate()) return;

    const payload: HomeLoanLeadPayload = {
      contact: {
        fullName: fullName.trim(),
        mobileNumber: mobileNumber.replace(/\D/g, ''),
        email: email.trim() || undefined,
        city: city.trim() || undefined,
        consentGiven,
      },
      inputs: {
        monthlyNetSalary: inputs.monthlyNetSalary,
        age: inputs.age,
        existingObligations: inputs.existingMonthlyEmis,
        estimatedPropertyValue: inputs.estimatedPropertyValue,
        interestRate: inputs.annualInterestRate,
      },
      calculations: {
        calculatedFoirPercentage: result.foirPercentage,
        calculatedLtvPercentage: result.ltvPercentage,
        eligibleTenureYears: result.eligibleTenureYears,
        incomeBasedEligibility: Math.round(result.incomeBasedEligibility),
        propertyBasedEligibility: Math.round(result.propertyBasedEligibility),
        finalEligibleLoanAmount: Math.round(result.finalLoanEligibility),
        estimatedMonthlyEmi: Math.round(result.estimatedMonthlyEmi),
      },
      submittedAt: new Date().toISOString(),
      leadSource: 'Home Loan Eligibility Calculator',
    };

    setIsSubmitting(true);
    const response = await submitHomeLoanLead(payload);
    setIsSubmitting(false);

    if (response.success) {
      setSubmitStatus({ type: 'success', message: response.message });
    } else {
      setSubmitStatus({ type: 'error', message: response.message });
    }
  };

  return (
    <section
      aria-labelledby="lead-enquiry-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">
            <PhoneCall className="h-3.5 w-3.5" />
            Personalised Loan Guidance
          </div>
          <h2
            id="lead-enquiry-heading"
            className="mt-4 text-2xl font-bold tracking-tight text-slate-900"
          >
            Ready to Take the Next Step Towards Your Dream Home?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Connect with our loan specialists to explore suitable home loan options and receive
            personalised assistance.
          </p>

          <ul className="mt-6 space-y-2.5 text-xs text-slate-600">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
              Compare tailored offers based on your exact FOIR &amp; LTV profile
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
              Zero-obligation consultation with transparent fee breakdown
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
              Fast-track documentation and sanction support
            </li>
          </ul>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="lead-full-name" className="block text-xs font-medium text-slate-700">
                Full Name <span className="text-rose-600">*</span>
              </label>
              <input
                id="lead-full-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-rose-600">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label htmlFor="lead-mobile" className="block text-xs font-medium text-slate-700">
                Mobile Number <span className="text-rose-600">*</span>
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-medium text-slate-500">
                  +91
                </span>
                <input
                  id="lead-mobile"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="9876543210"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-12 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>
              {errors.mobileNumber && (
                <p className="mt-1 text-xs text-rose-600">{errors.mobileNumber}</p>
              )}
            </div>

            <div>
              <label htmlFor="lead-email" className="block text-xs font-medium text-slate-700">
                Email Address <span className="text-slate-400">(Optional)</span>
              </label>
              <input
                id="lead-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rahul@example.com"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="lead-city" className="block text-xs font-medium text-slate-700">
                City <span className="text-slate-400">(Optional)</span>
              </label>
              <input
                id="lead-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Bengaluru"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>
          </div>

          <div>
            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              <span>
                I consent to be contacted via phone, SMS, or email by our loan specialists
                regarding my home loan eligibility enquiry.
              </span>
            </label>
            {errors.consentGiven && (
              <p className="mt-1 text-xs text-rose-600">{errors.consentGiven}</p>
            )}
          </div>

          {submitStatus && (
            <div
              role="status"
              className={`flex items-start gap-2.5 rounded-lg border p-3.5 text-xs ${
                submitStatus.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              {submitStatus.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              )}
              <span>{submitStatus.message}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600/40 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isSubmitting ? 'Submitting...' : 'Get Expert Assistance'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </section>
  );
}
