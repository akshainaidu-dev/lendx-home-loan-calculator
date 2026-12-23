'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Building2,
  CalendarClock,
  IndianRupee,
  Percent,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { HOME_LOAN_RULES } from '@/config/homeLoanRules';
import {
  calculateEligibleTenureYears,
  calculateHomeLoanEligibility,
  formatCurrency,
  formatINR,
  formatINRCompact,
  numberToIndianWords,
} from '@/lib/homeLoanCalculator';
import {
  DetailedFinancialInsights,
  EligibilitySummaryCharts,
} from '@/components/EligibilityCharts';

const DEFAULT_VALUES = {
  monthlyNetSalary: '',
  age: '',
  existingMonthlyEmis: '',
  estimatedPropertyValue: '',
  annualInterestRate: '',
};

function parsePositiveNumber(raw: string): number {
  const cleaned = raw.replace(/,/g, '').trim();
  if (!cleaned) return NaN;
  return Number(cleaned);
}

function formatIndianInput(raw: string): string {
  const num = parsePositiveNumber(raw);
  if (!Number.isFinite(num) || raw.trim() === '') return '';
  return new Intl.NumberFormat('en-IN').format(Math.round(num));
}

export function HomeLoanEligibilityCalculator() {
  const [salaryRaw, setSalaryRaw] = useState(DEFAULT_VALUES.monthlyNetSalary);
  const [ageRaw, setAgeRaw] = useState(DEFAULT_VALUES.age);
  const [emisRaw, setEmisRaw] = useState(DEFAULT_VALUES.existingMonthlyEmis);
  const [propertyRaw, setPropertyRaw] = useState(DEFAULT_VALUES.estimatedPropertyValue);
  const [rateRaw, setRateRaw] = useState(DEFAULT_VALUES.annualInterestRate);

  const monthlyNetSalary = parsePositiveNumber(salaryRaw);
  const age = parsePositiveNumber(ageRaw);
  const existingMonthlyEmis = emisRaw.trim() === '' ? 0 : parsePositiveNumber(emisRaw);
  const estimatedPropertyValue = parsePositiveNumber(propertyRaw);
  const annualInterestRate = parsePositiveNumber(rateRaw);

  const validationErrors = useMemo(() => {
    const errors: Record<string, string> = {};

    if (!Number.isFinite(monthlyNetSalary) || monthlyNetSalary <= 0) {
      errors.salary = 'Please enter a valid monthly net salary greater than ₹0.';
    }

    if (
      !Number.isFinite(age) ||
      !Number.isInteger(age) ||
      age < HOME_LOAN_RULES.minAge ||
      age > HOME_LOAN_RULES.maxAge
    ) {
      errors.age = `Age must be between ${HOME_LOAN_RULES.minAge} and ${HOME_LOAN_RULES.maxAge} years (max repayment age ${HOME_LOAN_RULES.maxRepaymentAge}).`;
    }

    if (!Number.isFinite(existingMonthlyEmis) || existingMonthlyEmis < 0) {
      errors.emis = 'Existing monthly EMIs cannot be negative.';
    }

    if (!Number.isFinite(estimatedPropertyValue) || estimatedPropertyValue <= 0) {
      errors.property = 'Please enter a valid estimated property value greater than ₹0.';
    }

    if (
      !Number.isFinite(annualInterestRate) ||
      annualInterestRate < HOME_LOAN_RULES.minInterestRate ||
      annualInterestRate > HOME_LOAN_RULES.maxInterestRate
    ) {
      errors.rate = `Interest rate must be between ${HOME_LOAN_RULES.minInterestRate}% and ${HOME_LOAN_RULES.maxInterestRate}%.`;
    }

    return errors;
  }, [monthlyNetSalary, age, existingMonthlyEmis, estimatedPropertyValue, annualInterestRate]);

  const result = useMemo(
    () =>
      calculateHomeLoanEligibility({
        monthlyNetSalary: Number.isFinite(monthlyNetSalary) ? monthlyNetSalary : 0,
        age: Number.isFinite(age) ? age : 0,
        existingMonthlyEmis: Number.isFinite(existingMonthlyEmis) ? existingMonthlyEmis : 0,
        estimatedPropertyValue: Number.isFinite(estimatedPropertyValue)
          ? estimatedPropertyValue
          : 0,
        annualInterestRate: Number.isFinite(annualInterestRate) ? annualInterestRate : 0,
      }),
    [monthlyNetSalary, age, existingMonthlyEmis, estimatedPropertyValue, annualInterestRate]
  );

  const liveTenureYears = calculateEligibleTenureYears(age);

  const handleReset = () => {
    setSalaryRaw(DEFAULT_VALUES.monthlyNetSalary);
    setAgeRaw(DEFAULT_VALUES.age);
    setEmisRaw(DEFAULT_VALUES.existingMonthlyEmis);
    setPropertyRaw(DEFAULT_VALUES.estimatedPropertyValue);
    setRateRaw(DEFAULT_VALUES.annualInterestRate);
  };

  const getLimitingExplanation = () => {
    if (!result.isValid) {
      return 'Enter valid details to calculate your home loan eligibility.';
    }
    if (result.limitingFactor === 'insufficient_capacity') {
      return 'Your existing monthly EMIs exceed your maximum permissible FOIR limit, resulting in ₹0 available repayment capacity.';
    }
    if (result.limitingFactor === 'property') {
      return `Capped by the ${result.ltvPercentage}% LTV limit on your property value (income supports up to ${formatINRCompact(result.incomeBasedEligibility)}).`;
    }
    if (result.limitingFactor === 'income') {
      return `Based on your ${result.foirPercentage}% FOIR repayment capacity (property supports up to ${formatINRCompact(result.propertyBasedEligibility)}).`;
    }
    return 'Your income-based eligibility and property-based LTV limit match closely.';
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left Column: Customer Input Fields */}
        <section
          aria-label="Loan Eligibility Inputs"
          className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-6 lg:col-span-5"
        >
          <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
                Your Financial Details
              </h2>
              <p className="text-xs text-slate-500">
                Values update your eligibility instantly
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <div className="space-y-5">
            {/* Monthly Net Salary */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="monthly-net-salary"
                  className="text-sm font-medium text-slate-800"
                >
                  Monthly Net Salary
                </label>
                {Number.isFinite(monthlyNetSalary) && monthlyNetSalary > 0 && (
                  <span className="text-xs font-semibold text-teal-700">
                    {formatINR(monthlyNetSalary)}
                  </span>
                )}
              </div>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <IndianRupee className="h-4 w-4" />
                </span>
                <input
                  id="monthly-net-salary"
                  type="text"
                  inputMode="numeric"
                  value={salaryRaw}
                  onChange={(e) => setSalaryRaw(e.target.value.replace(/[^\d]/g, ''))}
                  onBlur={() => {
                    if (salaryRaw) setSalaryRaw(formatIndianInput(salaryRaw));
                  }}
                  onFocus={() => {
                    setSalaryRaw(salaryRaw.replace(/,/g, ''));
                  }}
                  placeholder="98,000"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50/40 py-2.5 pl-10 pr-4 text-sm font-medium text-slate-900 transition-colors focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Enter your monthly take-home salary after deductions.
              </p>
              {validationErrors.salary && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {validationErrors.salary}
                </p>
              )}
            </div>

            {/* Your Age */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="customer-age" className="text-sm font-medium text-slate-800">
                  Your Age
                </label>
                {liveTenureYears > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800">
                    <CalendarClock className="h-3 w-3" />
                    Tenure: {liveTenureYears} yrs
                  </span>
                )}
              </div>
              <div className="relative mt-1.5">
                <input
                  id="customer-age"
                  type="number"
                  min={HOME_LOAN_RULES.minAge}
                  max={HOME_LOAN_RULES.maxAge}
                  step={1}
                  value={ageRaw}
                  onChange={(e) => setAgeRaw(e.target.value)}
                  placeholder="35"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50/40 px-3.5 py-2.5 pr-16 text-sm font-medium text-slate-900 transition-colors focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-xs font-medium text-slate-500">
                  Years
                </span>
              </div>
              {validationErrors.age && (
                <p className="mt-1 text-xs font-medium text-rose-600">{validationErrors.age}</p>
              )}
            </div>

            {/* Existing Monthly EMIs */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="existing-emis" className="text-sm font-medium text-slate-800">
                  Existing Monthly EMIs
                </label>
                <span className="text-xs font-medium text-slate-500">
                  {formatINR(Number.isFinite(existingMonthlyEmis) ? existingMonthlyEmis : 0)}
                </span>
              </div>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <IndianRupee className="h-4 w-4" />
                </span>
                <input
                  id="existing-emis"
                  type="text"
                  inputMode="numeric"
                  value={emisRaw}
                  onChange={(e) => setEmisRaw(e.target.value.replace(/[^\d]/g, ''))}
                  onBlur={() => {
                    if (emisRaw === '') setEmisRaw('0');
                    else setEmisRaw(formatIndianInput(emisRaw));
                  }}
                  onFocus={() => {
                    setEmisRaw(emisRaw.replace(/,/g, ''));
                  }}
                  placeholder="0"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50/40 py-2.5 pl-10 pr-4 text-sm font-medium text-slate-900 transition-colors focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Enter the total amount you currently pay towards monthly loan repayments.
              </p>
              {validationErrors.emis && (
                <p className="mt-1 text-xs font-medium text-rose-600">{validationErrors.emis}</p>
              )}
            </div>

            {/* Estimated Property Value */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="property-value" className="text-sm font-medium text-slate-800">
                  Estimated Property Value
                </label>
              </div>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <IndianRupee className="h-4 w-4" />
                </span>
                <input
                  id="property-value"
                  type="text"
                  inputMode="numeric"
                  value={propertyRaw}
                  onChange={(e) => setPropertyRaw(e.target.value.replace(/[^\d]/g, ''))}
                  onBlur={() => {
                    if (propertyRaw) setPropertyRaw(formatIndianInput(propertyRaw));
                  }}
                  onFocus={() => {
                    setPropertyRaw(propertyRaw.replace(/,/g, ''));
                  }}
                  placeholder="1,00,00,000"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50/40 py-2.5 pl-10 pr-4 text-sm font-medium text-slate-900 transition-colors focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>
              {Number.isFinite(estimatedPropertyValue) && estimatedPropertyValue > 0 && (
                <p className="mt-1 text-xs text-slate-500">
                  {numberToIndianWords(estimatedPropertyValue)}
                </p>
              )}
              {validationErrors.property && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {validationErrors.property}
                </p>
              )}
            </div>

            {/* Expected Interest Rate */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="interest-rate" className="text-sm font-medium text-slate-800">
                  Expected Interest Rate
                </label>
                <div className="relative w-24">
                  <input
                    id="interest-rate"
                    type="number"
                    min={HOME_LOAN_RULES.minInterestRate}
                    max={HOME_LOAN_RULES.maxInterestRate}
                    step={0.1}
                    value={rateRaw}
                    onChange={(e) => setRateRaw(e.target.value)}
                    className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-slate-50/40 py-1.5 pl-2.5 pr-7 text-right text-sm font-semibold text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                  />
                  <Percent className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
              <input
                type="range"
                aria-label="Expected Interest Rate Slider"
                min={HOME_LOAN_RULES.sliderMinInterestRate}
                max={HOME_LOAN_RULES.sliderMaxInterestRate}
                step={HOME_LOAN_RULES.sliderStepInterestRate}
                value={
                  Number.isFinite(annualInterestRate)
                    ? Math.min(
                      HOME_LOAN_RULES.sliderMaxInterestRate,
                      Math.max(HOME_LOAN_RULES.sliderMinInterestRate, annualInterestRate)
                    )
                    : HOME_LOAN_RULES.defaultInterestRate
                }
                onChange={(e) => setRateRaw(e.target.value)}
                className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-teal-700"
              />
              <div className="mt-1.5 flex justify-between text-[11px] font-medium text-slate-400">
                <span>6% p.a.</span>
                <span>10.5% p.a.</span>
                <span>15% p.a.</span>
              </div>
              {validationErrors.rate && (
                <p className="mt-1 text-xs font-medium text-rose-600">{validationErrors.rate}</p>
              )}
            </div>
          </div>
        </section>

        {/* Right Column: Live Eligibility Results */}
        <section
          aria-label="Loan Eligibility Output"
          className="lg:sticky lg:top-6 lg:col-span-7"
        >
          <motion.div
            key={`${Math.round(result.finalLoanEligibility)}-${result.limitingFactor}`}
            initial={{ opacity: 0.94, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            {/* Hero Result Banner */}
            <div className="bg-slate-900 p-5 text-white sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-300">
                  <ShieldCheck className="h-4 w-4" />
                  Live Eligibility Summary
                </span>
                {result.isValid && (
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200">
                    FOIR {result.foirPercentage}% &bull; LTV {result.ltvPercentage}%
                  </span>
                )}
              </div>

              <div className="mt-5">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-300 sm:text-sm">
                  Maximum Eligible Home Loan
                </p>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <p className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
                    {formatCurrency(result.finalLoanEligibility)}
                  </p>
                  {result.finalLoanEligibility > 0 && (
                    <span className="text-base font-semibold text-teal-300 sm:text-xl">
                      ({formatINRCompact(result.finalLoanEligibility)})
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Body: Explanation + Key Metrics */}
            <div className="p-5 sm:p-8">
              <div
                className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed sm:text-sm ${result.limitingFactor === 'insufficient_capacity'
                  ? 'border-amber-200 bg-amber-50 text-amber-900'
                  : 'border-teal-100 bg-teal-50/70 text-teal-900'
                  }`}
              >
                {result.limitingFactor === 'insufficient_capacity' ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                ) : (
                  <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                )}
                <span>{getLimitingExplanation()}</span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4">
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 sm:p-4">
                  <p className="text-xs text-slate-500">Estimated Monthly EMI</p>
                  <p className="mt-1 text-base font-bold text-slate-900 sm:text-xl">
                    {formatCurrency(result.estimatedMonthlyEmi)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 sm:p-4">
                  <p className="text-xs text-slate-500">Eligible Loan Tenure</p>
                  <p className="mt-1 text-base font-bold text-slate-900 sm:text-xl">
                    {result.eligibleTenureYears} Years
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 sm:p-4">
                  <p className="text-xs text-slate-500">Applicable Interest Rate</p>
                  <p className="mt-1 text-base font-bold text-slate-900 sm:text-xl">
                    {Number.isFinite(annualInterestRate) ? annualInterestRate.toFixed(1) : '0.0'}% p.a.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 sm:p-4">
                  <p className="text-xs text-slate-500">Required Own Contribution</p>
                  <p className="mt-1 text-base font-bold text-slate-900 sm:text-xl">
                    {formatCurrency(result.requiredOwnContribution)}
                    {result.requiredOwnContribution > 0 && (
                      <span className="ml-1.5 text-xs font-semibold text-teal-700 sm:text-sm">
                        ({formatINRCompact(result.requiredOwnContribution)})
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          <EligibilitySummaryCharts
            result={result}
            monthlyNetSalary={Number.isFinite(monthlyNetSalary) ? monthlyNetSalary : 0}
            existingMonthlyEmis={Number.isFinite(existingMonthlyEmis) ? existingMonthlyEmis : 0}
            estimatedPropertyValue={
              Number.isFinite(estimatedPropertyValue) ? estimatedPropertyValue : 0
            }
          />
        </section>
      </div>

      <DetailedFinancialInsights
        result={result}
        annualInterestRate={Number.isFinite(annualInterestRate) ? annualInterestRate : 0}
      />
    </div>
  );
}
