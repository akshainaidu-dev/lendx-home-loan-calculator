'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon, Shield, TrendingDown } from 'lucide-react';
import {
  formatCurrency,
  formatINRCompact,
  generateYearlyAmortisationSchedule,
  HomeLoanResult,
} from '@/lib/homeLoanCalculator';
import { TooltipInfo } from '@/components/TooltipInfo';

interface EligibilityChartsProps {
  result: HomeLoanResult;
  monthlyNetSalary: number;
  existingMonthlyEmis: number;
  estimatedPropertyValue: number;
  annualInterestRate: number;
}

const COLORS = {
  loan: '#0F766E', // Deep Teal
  contribution: '#CBD5E1', // Slate 300
  principal: '#0F766E', // Deep Teal
  interest: '#F59E0B', // Amber 500
  existingEmi: '#64748B', // Slate 500
  newEmi: '#0F766E', // Deep Teal
  remaining: '#CBD5E1', // Light Slate
  navy: '#0F172A', // Slate 900
};

function formatAxisCompact(value: number): string {
  if (value >= 10_000_000) return `${(value / 10_000_000).toFixed(1)}Cr`;
  if (value >= 100_000) return `${(value / 100_000).toFixed(0)}L`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
  return `${Math.round(value)}`;
}

export function EligibilitySummaryCharts({
  result,
  monthlyNetSalary,
  existingMonthlyEmis,
  estimatedPropertyValue,
}: Omit<EligibilityChartsProps, 'annualInterestRate'>) {
  const hasProperty = estimatedPropertyValue > 0;
  const loanSharePct = hasProperty
    ? (result.finalLoanEligibility / estimatedPropertyValue) * 100
    : 0;
  const contributionSharePct = hasProperty ? Math.max(0, 100 - loanSharePct) : 0;

  const propertyData = [
    {
      name: 'Eligible Loan Amount',
      value: Math.max(0, result.finalLoanEligibility),
      color: COLORS.loan,
    },
    {
      name: 'Required Own Contribution',
      value: Math.max(0, result.requiredOwnContribution),
      color: COLORS.contribution,
    },
  ];

  const safeSalary = Math.max(0, monthlyNetSalary);
  const safeExisting = Math.max(0, existingMonthlyEmis);
  const safeNewEmi = Math.max(0, result.estimatedMonthlyEmi);
  const safeRemaining = Math.max(0, result.remainingMonthlyIncome);
  const totalAllocated = Math.max(1, safeSalary, safeExisting + safeNewEmi + safeRemaining);

  const existingPct = safeSalary > 0 ? (safeExisting / totalAllocated) * 100 : 0;
  const newEmiPct = safeSalary > 0 ? (safeNewEmi / totalAllocated) * 100 : 0;
  const remainingPct = safeSalary > 0 ? Math.max(0, 100 - existingPct - newEmiPct) : 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Property Funding &amp; Monthly Income Allocation
          </h3>
          <p className="text-xs text-slate-500">
            Funding split and monthly salary distribution
          </p>
        </div>
        <PieChartIcon className="h-4 w-4 text-teal-700" />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Left: Property Funding Breakdown Doughnut */}
        <div className="flex flex-col justify-between">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              Property Funding Breakdown
            </span>
          </div>

          <div className="relative h-52 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={
                    hasProperty
                      ? propertyData
                      : [{ name: 'No Property Value', value: 1, color: '#E2E8F0' }]
                  }
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={80}
                  paddingAngle={hasProperty ? 2 : 0}
                  dataKey="value"
                  stroke="none"
                >
                  {(hasProperty
                    ? propertyData
                    : [{ name: 'No Property Value', value: 1, color: '#E2E8F0' }]
                  ).map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                {hasProperty && (
                  <RechartsTooltip
                    formatter={(value) => formatCurrency(Number(value ?? 0))}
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
              <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Property Value
              </span>
              <span className="mt-0.5 text-xs font-bold text-slate-900">
                {formatINRCompact(estimatedPropertyValue)}
              </span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-3 text-xs">
            <div>
              <span className="flex items-center gap-1.5 text-slate-500">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: COLORS.loan }}
                />
                Eligible Loan ({loanSharePct.toFixed(1)}%)
              </span>
              <p className="mt-0.5 font-bold text-slate-900">
                {formatCurrency(result.finalLoanEligibility)}
              </p>
            </div>
            <div>
              <span className="flex items-center gap-1.5 text-slate-500">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: COLORS.contribution }}
                />
                Own Contribution ({contributionSharePct.toFixed(1)}%)
              </span>
              <p className="mt-0.5 font-bold text-slate-900">
                {formatCurrency(result.requiredOwnContribution)}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Monthly Income Allocation Vertical Bars */}
        <div className="flex flex-col justify-between border-t border-slate-100 pt-5 md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-800">
              Monthly Income Allocation
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
              FOIR Cap: {result.foirPercentage}%
            </span>
          </div>

          <div className="grid h-52 grid-cols-3 items-end gap-4 px-2 pt-5">
            {[
              {
                label: 'Existing EMIs',
                amount: safeExisting,
                pct: existingPct,
                color: COLORS.existingEmi,
              },
              {
                label: 'New EMI',
                amount: safeNewEmi,
                pct: newEmiPct,
                color: COLORS.newEmi,
              },
              {
                label: 'Remaining',
                amount: safeRemaining,
                pct: remainingPct,
                color: COLORS.remaining,
              },
            ].map((bar) => (
              <div key={bar.label} className="flex h-full flex-col items-center justify-end">
                <span className="mb-1.5 text-xs font-semibold text-slate-700">
                  {bar.pct.toFixed(1)}%
                </span>
                <div
                  className="relative flex h-full w-12 items-end overflow-hidden rounded-t-lg bg-slate-100"
                  title={`${bar.label}: ${formatCurrency(bar.amount)} (${bar.pct.toFixed(1)}%)`}
                >
                  <div
                    style={{
                      height: `${Math.min(100, Math.max(0, bar.pct))}%`,
                      backgroundColor: bar.color,
                    }}
                    className="w-full rounded-t-lg transition-all duration-300"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center text-[11px]">
            <div>
              <p className="text-slate-500">Existing EMIs</p>
              <p className="mt-0.5 font-bold text-slate-900">{formatCurrency(safeExisting)}</p>
            </div>
            <div>
              <p className="text-slate-500">New EMI</p>
              <p className="mt-0.5 font-bold text-slate-900">{formatCurrency(safeNewEmi)}</p>
            </div>
            <div>
              <p className="text-slate-500">Remaining</p>
              <p className="mt-0.5 font-bold text-slate-900">{formatCurrency(safeRemaining)}</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function DetailedFinancialInsights({
  result,
  annualInterestRate,
}: Pick<EligibilityChartsProps, 'result' | 'annualInterestRate'>) {
  const yearlySchedule = useMemo(
    () =>
      generateYearlyAmortisationSchedule(
        result.finalLoanEligibility,
        annualInterestRate,
        result.eligibleTenureYears
      ),
    [result.finalLoanEligibility, annualInterestRate, result.eligibleTenureYears]
  );

  const hasLoan = result.finalLoanEligibility > 0 && result.eligibleTenureYears > 0;

  const repaymentData = [
    {
      name: 'Principal Loan Amount',
      value: Math.max(0, result.finalLoanEligibility),
      color: COLORS.principal,
    },
    {
      name: 'Total Interest Payable',
      value: Math.max(0, result.totalInterestPayable),
      color: COLORS.interest,
    },
  ];

  const principalPct =
    result.totalRepayment > 0
      ? (result.finalLoanEligibility / result.totalRepayment) * 100
      : 0;
  const interestPct = result.totalRepayment > 0 ? 100 - principalPct : 0;

  const foirFillPct = Math.min(100, Math.max(0, result.actualFoirPercentage));
  const foirMaxPct = Math.min(100, Math.max(0, result.foirPercentage));
  const ltvFillPct = Math.min(100, Math.max(0, result.actualLtvPercentage));
  const ltvMaxPct = Math.min(100, Math.max(0, result.ltvPercentage));

  return (
    <section aria-labelledby="financial-insights-heading" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div>
          <h2
            id="financial-insights-heading"
            className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl"
          >
            Loan Repayment &amp; Eligibility Indicators
          </h2>
          <p className="text-xs text-slate-500">
            Repayment composition, policy utilisation, and year-by-year amortisation
          </p>
        </div>
      </div>

      {/* Unified Section 2: Principal vs Interest Doughnut + FOIR & LTV Vertical Gauges */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Left: Principal vs. Interest Doughnut */}
          <div className="flex flex-col justify-between">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">
                Principal vs. Interest ({result.eligibleTenureYears} yrs)
              </span>
              <PieChartIcon className="h-4 w-4 text-teal-700" />
            </div>

            <div className="relative h-52 w-full">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <PieChart>
                  <Pie
                    data={
                      hasLoan
                        ? repaymentData
                        : [{ name: 'No Eligible Loan', value: 1, color: '#E2E8F0' }]
                    }
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={80}
                    paddingAngle={hasLoan ? 2 : 0}
                    dataKey="value"
                    stroke="none"
                  >
                    {(hasLoan
                      ? repaymentData
                      : [{ name: 'No Eligible Loan', value: 1, color: '#E2E8F0' }]
                    ).map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  {hasLoan && (
                    <RechartsTooltip
                      formatter={(value) => formatCurrency(Number(value ?? 0))}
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
                <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  Total Repayment
                </span>
                <span className="mt-0.5 text-xs font-bold text-slate-900">
                  {formatINRCompact(result.totalRepayment)}
                </span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs">
              <div>
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: COLORS.principal }}
                  />
                  Principal ({principalPct.toFixed(1)}%)
                </span>
                <p className="mt-0.5 font-bold text-slate-900">
                  {formatCurrency(result.finalLoanEligibility)}
                </p>
              </div>
              <div>
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: COLORS.interest }}
                  />
                  Interest ({interestPct.toFixed(1)}%)
                </span>
                <p className="mt-0.5 font-bold text-slate-900">
                  {formatCurrency(result.totalInterestPayable)}
                </p>
              </div>
            </div>
          </div>

          {/* Right: FOIR and LTV Vertical Gauges */}
          <div className="flex flex-col justify-between border-t border-slate-100 pt-5 md:border-l md:border-t-0 md:pl-6 md:pt-0">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">
                FOIR &amp; LTV Utilisation (0–100% Scale)
              </span>
              <Shield className="h-4 w-4 text-teal-700" />
            </div>

            <div className="grid h-52 grid-cols-2 items-end gap-8 px-6 pt-6">
              {/* FOIR Vertical Gauge */}
              <div className="flex h-full flex-col items-center justify-end">
                <div
                  className="relative flex h-full w-16 items-end overflow-visible rounded-t-lg bg-slate-100"
                  title={`FOIR: ${result.actualFoirPercentage.toFixed(1)}% (Max ${result.foirPercentage}%)`}
                >
                  {foirMaxPct > 0 && (
                    <div
                      style={{ bottom: `${foirMaxPct}%` }}
                      className="absolute -left-2 -right-2 z-10 border-t-2 border-dashed border-amber-500"
                    >
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        Max {result.foirPercentage}%
                      </span>
                    </div>
                  )}
                  <div
                    style={{ height: `${foirFillPct}%` }}
                    className="flex w-full items-center justify-center rounded-t-lg bg-teal-700 text-xs font-bold text-white transition-all duration-300"
                  >
                    {foirFillPct >= 14 ? `${result.actualFoirPercentage.toFixed(1)}%` : ''}
                  </div>
                </div>
              </div>

              {/* LTV Vertical Gauge */}
              <div className="flex h-full flex-col items-center justify-end">
                <div
                  className="relative flex h-full w-16 items-end overflow-visible rounded-t-lg bg-slate-100"
                  title={`LTV: ${result.actualLtvPercentage.toFixed(1)}% (Max ${result.ltvPercentage}%)`}
                >
                  {ltvMaxPct > 0 && (
                    <div
                      style={{ bottom: `${ltvMaxPct}%` }}
                      className="absolute -left-2 -right-2 z-10 border-t-2 border-dashed border-amber-500"
                    >
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        Max {result.ltvPercentage}%
                      </span>
                    </div>
                  )}
                  <div
                    style={{ height: `${ltvFillPct}%` }}
                    className="flex w-full items-center justify-center rounded-t-lg bg-slate-900 text-xs font-bold text-white transition-all duration-300"
                  >
                    {ltvFillPct >= 14 ? `${result.actualLtvPercentage.toFixed(1)}%` : ''}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-4 border-t border-slate-100 pt-3 text-center text-xs">
              <div className="flex items-center justify-center">
                <span className="font-semibold text-slate-800">
                  FOIR ({result.actualFoirPercentage.toFixed(1)}%)
                </span>
                <TooltipInfo
                  label="FOIR Utilisation"
                  description="Fixed Obligation to Income Ratio: total monthly EMIs as a percentage of your monthly net salary."
                />
              </div>
              <div className="flex items-center justify-center">
                <span className="font-semibold text-slate-800">
                  LTV ({result.actualLtvPercentage.toFixed(1)}%)
                </span>
                <TooltipInfo
                  label="LTV Utilisation"
                  description="Loan-to-Value Ratio: final eligible loan amount as a percentage of the estimated property value."
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Amortisation Graphs: Loan Repayment Journey + Year-wise Principal vs Interest */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Loan Repayment Journey
              </h3>
              <p className="text-xs text-slate-500">
                Outstanding principal balance across {result.eligibleTenureYears} years
              </p>
            </div>
            <TrendingDown className="h-4 w-4 text-teal-700" />
          </div>

          {hasLoan ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart
                  data={yearlySchedule}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="yearLabel"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    tickLine={false}
                    axisLine={{ stroke: '#CBD5E1' }}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tickFormatter={formatAxisCompact}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    tickLine={false}
                    axisLine={false}
                    width={46}
                  />
                  <RechartsTooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const pt = payload[0].payload;
                      return (
                        <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-md">
                          <p className="font-semibold text-slate-900">Year {pt.year}</p>
                          <p className="mt-1 text-slate-600">
                            Outstanding:{' '}
                            <strong className="text-slate-900">
                              {formatCurrency(pt.closingBalance)}
                            </strong>
                          </p>
                          <p className="text-teal-700">
                            Principal Repaid:{' '}
                            <strong>{formatCurrency(pt.cumulativePrincipalPaid)}</strong>
                          </p>
                          <p className="text-amber-600">
                            Cumulative Interest:{' '}
                            <strong>{formatCurrency(pt.cumulativeInterestPaid)}</strong>
                          </p>
                        </div>
                      );
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="closingBalance"
                    stroke={COLORS.navy}
                    strokeWidth={2}
                    fill="#0F766E"
                    fillOpacity={0.14}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-xl bg-slate-50 text-xs text-slate-500">
              Enter valid loan details to view your repayment journey.
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Year-wise Principal vs. Interest
              </h3>
              <p className="text-xs text-slate-500">
                Annual EMI split between principal and interest
              </p>
            </div>
            <BarChart3 className="h-4 w-4 text-teal-700" />
          </div>

          {hasLoan ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                  data={yearlySchedule}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="yearLabel"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    tickLine={false}
                    axisLine={{ stroke: '#CBD5E1' }}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tickFormatter={formatAxisCompact}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    tickLine={false}
                    axisLine={false}
                    width={46}
                  />
                  <RechartsTooltip
                    formatter={(value, name) => [
                      formatCurrency(Number(value ?? 0)),
                      name === 'annualPrincipalPaid' ? 'Principal Paid' : 'Interest Paid',
                    ]}
                    labelFormatter={(label) => `${label}`}
                    contentStyle={{
                      borderRadius: '0.5rem',
                      borderColor: '#E2E8F0',
                      fontSize: '0.75rem',
                    }}
                  />
                  <Bar
                    dataKey="annualPrincipalPaid"
                    stackId="a"
                    fill={COLORS.principal}
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    dataKey="annualInterestPaid"
                    stackId="a"
                    fill={COLORS.interest}
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-xl bg-slate-50 text-xs text-slate-500">
              Enter valid loan details to view annual principal vs. interest.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
