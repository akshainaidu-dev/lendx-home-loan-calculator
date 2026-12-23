import type { Metadata } from 'next';
import { HomeLoanEligibilityCalculator } from '@/components/HomeLoanEligibilityCalculator';

export const metadata: Metadata = {
  title: 'Home Loan Eligibility Calculator',
  description:
    'Discover how much home loan you may be eligible for based on your income, age, existing financial commitments and property value.',
};

export default function HomeLoanEligibilityPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-5 text-slate-900 sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-5">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Home Loan Eligibility Calculator
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Discover how much home loan you may be eligible for based on your income, age,
            existing financial commitments and property value.
          </p>
        </div>

        <HomeLoanEligibilityCalculator />
      </div>
    </main>
  );
}
