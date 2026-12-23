'use client';

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from 'recharts';
import {
  formatINR,
  formatINRCompact,
  HomeLoanResult,
} from '@/lib/homeLoanCalculator';

interface EligibilityChartsProps {
  result: HomeLoanResult;
  monthlyNetSalary: number;
  existingMonthlyEmis: number;
  estimatedPropertyValue: number;
}

const COLORS = {
  loan: '#0F766E', // Deep Teal
  contribution: '#CBD5E1', // Slate 300
  principal: '#0F766E', // Deep Teal
  interest: '#F59E0B', // Amber 500
  existingEmi: '#64748B', // Slate 500
  newEmi: '#0F766E', // Deep Teal
  remaining: '#E2E8F0', // Slate 200
};

export function EligibilityCharts({
  result,
  monthlyNetSalary,
  existingMonthlyEmis,
  estimatedPropertyValue,
}: EligibilityChartsProps) {
  const propertyData = [
    {
      name: 'Eligible Loan Amount',
      value: Math.max(0, Math.round(result.finalLoanEligibility)),
      color: COLORS.loan,
    },
    {
      name: 'Required Own Contribution',
      value: Math.max(0, Math.round(result.requiredOwnContribution)),
      color: COLORS.contribution,
    },
  ];

  const repaymentData = [
    {
      name: 'Principal Loan Amount',
      value: Math.max(0, Math.round(result.finalLoanEligibility)),
      color: COLORS.principal,
    },
    {
      name: 'Total Interest Payable',
      value: Math.max(0, Math.round(result.totalInterestPayable)),
      color: COLORS.interest,
    },
  ];

  const safeSalary = Math.max(1, monthlyNetSalary);
  const safeExisting = Math.max(0, existingMonthlyEmis);
  const safeNewEmi = Math.max(0, result.estimatedMonthlyEmi);
  const safeRemaining = Math.max(0, result.remainingMonthlyIncome);
  const totalAllocated = Math.max(safeSalary, safeExisting + safeNewEmi + safeRemaining);

  const existingPct = (safeExisting / totalAllocated) * 100;
  const newEmiPct = (safeNewEmi / totalAllocated) * 100;
  const remainingPct = Math.max(0, 100 - existingPct - newEmiPct);

  return (
    <section aria-label="Financial Visualisations" className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Property Funding Breakdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-slate-900">
              Property Funding Breakdown
            </h3>
            <p className="text-xs text-slate-500">
              Eligible home loan vs. your required own contribution
            </p>
          </div>

          <div className="relative h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={propertyData}
                  cx="50%"
                  cy="50%"
                  innerRadius={66}
                  outerRadius={92}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {propertyData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip
                  formatter={(value) => formatINR(Number(value ?? 0))}
                  contentStyle={{
                    borderRadius: '0.5rem',
                    borderColor: '#E2E8F0',
                    fontSize: '0.75rem',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Property Value
              </span>
              <span className="mt-0.5 text-sm font-bold text-slate-900">
                {formatINRCompact(estimatedPropertyValue)}
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs">
            <div className="flex items-start gap-2">
              <span
                className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: COLORS.loan }}
              />
              <div>
                <p className="text-slate-500">Eligible Loan</p>
                <p className="font-semibold text-slate-900">
                  {formatINR(result.finalLoanEligibility)}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span
                className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: COLORS.contribution }}
              />
              <div>
                <p className="text-slate-500">Own Contribution</p>
                <p className="font-semibold text-slate-900">
                  {formatINR(result.requiredOwnContribution)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Loan Repayment Breakdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-slate-900">
              Loan Repayment Breakdown
            </h3>
            <p className="text-xs text-slate-500">
              Principal amount vs. total interest over {result.eligibleTenureYears} years
            </p>
          </div>

          <div className="relative h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={
                    result.finalLoanEligibility > 0
                      ? repaymentData
                      : [{ name: 'No Eligible Loan', value: 1, color: '#E2E8F0' }]
                  }
                  cx="50%"
                  cy="50%"
                  innerRadius={66}
                  outerRadius={92}
                  paddingAngle={result.finalLoanEligibility > 0 ? 2 : 0}
                  dataKey="value"
                  stroke="none"
                >
                  {(result.finalLoanEligibility > 0
                    ? repaymentData
                    : [{ name: 'No Eligible Loan', value: 1, color: '#E2E8F0' }]
                  ).map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                {result.finalLoanEligibility > 0 && (
                  <RechartsTooltip
                    formatter={(value) => formatINR(Number(value ?? 0))}
                    contentStyle={{
                      borderRadius: '0.5rem',
                      borderColor: '#E2E8F0',
                      fontSize: '0.75rem',
                    }}
                  />
                )}
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Total Payable
              </span>
              <span className="mt-0.5 text-sm font-bold text-slate-900">
                {formatINRCompact(result.totalRepayment)}
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs">
            <div className="flex items-start gap-2">
              <span
                className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: COLORS.principal }}
              />
              <div>
                <p className="text-slate-500">Principal Amount</p>
                <p className="font-semibold text-slate-900">
                  {formatINR(result.finalLoanEligibility)}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span
                className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: COLORS.interest }}
              />
              <div>
                <p className="text-slate-500">Total Interest</p>
                <p className="font-semibold text-slate-900">
                  {formatINR(result.totalInterestPayable)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Income Allocation */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Monthly Income Allocation
            </h3>
            <p className="text-xs text-slate-500">
              How your monthly net salary of {formatINR(monthlyNetSalary)} is allocated
            </p>
          </div>
          <span className="text-xs font-medium text-slate-600">
            FOIR Cap: {result.foirPercentage}% ({formatINR(result.maxPermissibleEmi)})
          </span>
        </div>

        <div
          className="flex h-4 w-full overflow-hidden rounded-full bg-slate-100"
          role="img"
          aria-label="Monthly income allocation bar"
        >
          {existingPct > 0 && (
            <div
              style={{ width: `${existingPct}%`, backgroundColor: COLORS.existingEmi }}
              className="h-full transition-all duration-300"
              title={`Existing Monthly EMIs: ${formatINR(safeExisting)}`}
            />
          )}
          {newEmiPct > 0 && (
            <div
              style={{ width: `${newEmiPct}%`, backgroundColor: COLORS.newEmi }}
              className="h-full transition-all duration-300"
              title={`Estimated New Home Loan EMI: ${formatINR(safeNewEmi)}`}
            />
          )}
          {remainingPct > 0 && (
            <div
              style={{ width: `${remainingPct}%`, backgroundColor: COLORS.remaining }}
              className="h-full transition-all duration-300"
              title={`Remaining Monthly Income: ${formatINR(safeRemaining)}`}
            />
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: COLORS.existingEmi }}
            />
            <span className="text-slate-600">Existing EMIs:</span>
            <span className="font-semibold text-slate-900">{formatINR(safeExisting)}</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: COLORS.newEmi }}
            />
            <span className="text-slate-600">New Home Loan EMI:</span>
            <span className="font-semibold text-slate-900">{formatINR(safeNewEmi)}</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: COLORS.remaining }}
            />
            <span className="text-slate-600">Remaining Income:</span>
            <span className="font-semibold text-slate-900">{formatINR(safeRemaining)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
