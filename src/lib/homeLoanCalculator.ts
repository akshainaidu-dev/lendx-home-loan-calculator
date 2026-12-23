import { FOIR_SLABS, HOME_LOAN_RULES, LTV_SLABS } from '@/config/homeLoanRules';

export interface HomeLoanInput {
  monthlyNetSalary: number;
  age: number;
  existingMonthlyEmis: number;
  estimatedPropertyValue: number;
  annualInterestRate: number;
}

export type LimitingFactor = 'income' | 'property' | 'insufficient_capacity' | 'equal';

export interface HomeLoanResult {
  isValid: boolean;
  annualNetIncome: number;
  foir: number;
  foirPercentage: number;
  actualFoirPercentage: number;
  maxPermissibleEmi: number;
  availableEmiCapacity: number;
  eligibleTenureYears: number;
  totalRepaymentMonths: number;
  emiPerLakh: number;
  incomeBasedEligibility: number;
  ltv: number;
  ltvPercentage: number;
  actualLtvPercentage: number;
  propertyBasedEligibility: number;
  finalLoanEligibility: number;
  requiredOwnContribution: number;
  estimatedMonthlyEmi: number;
  totalRepayment: number;
  totalInterestPayable: number;
  remainingMonthlyIncome: number;
  limitingFactor: LimitingFactor;
}

/**
 * Returns the applicable FOIR (as a decimal, e.g. 0.70) for a given annual net income.
 */
export function getApplicableFoir(annualNetIncome: number): number {
  if (!Number.isFinite(annualNetIncome) || annualNetIncome <= 0) {
    return FOIR_SLABS[0].foir;
  }
  for (const slab of FOIR_SLABS) {
    if (annualNetIncome <= slab.maxAnnualIncome) {
      return slab.foir;
    }
  }
  return FOIR_SLABS[FOIR_SLABS.length - 1].foir;
}

/**
 * Returns the applicable LTV percentage (90, 80, or 75) based on loan amount.
 */
export function getLTVPercentage(loanAmount: number): number {
  if (!Number.isFinite(loanAmount) || loanAmount <= 3_000_000) return 90;
  if (loanAmount <= 7_500_000) return 80;
  return 75;
}

/**
 * Evaluates all three loan-amount-based LTV slabs independently and returns
 * the highest valid eligible loan amount.
 */
export function calculateFinalEligibility(
  incomeBasedEligibility: number,
  propertyValue: number
): number {
  if (
    !Number.isFinite(incomeBasedEligibility) ||
    !Number.isFinite(propertyValue) ||
    incomeBasedEligibility <= 0 ||
    propertyValue <= 0
  ) {
    return 0;
  }

  const slab1 = Math.min(incomeBasedEligibility, propertyValue * 0.9, 3_000_000);
  const slab2 = Math.min(incomeBasedEligibility, propertyValue * 0.8, 7_500_000);
  const slab3 = Math.min(incomeBasedEligibility, propertyValue * 0.75);

  return Math.max(
    0,
    slab1,
    slab2 > 3_000_000 ? slab2 : 0,
    slab3 > 7_500_000 ? slab3 : 0
  );
}

/**
 * Calculates eligible loan tenure in years based on customer age.
 * Formula: Math.max(0, Math.min(70 - Customer Age, 30))
 */
export function calculateEligibleTenureYears(age: number): number {
  if (!Number.isFinite(age) || age < HOME_LOAN_RULES.minAge || age > HOME_LOAN_RULES.maxAge) {
    return 0;
  }
  return Math.max(0, Math.min(HOME_LOAN_RULES.maxRepaymentAge - age, HOME_LOAN_RULES.maxLoanTenureYears));
}

/**
 * Standard reducing-balance EMI formula:
 * EMI = [P * R * (1 + R)^N] / [(1 + R)^N - 1]
 */
export function calculateEMI(
  principal: number,
  annualInterestRate: number,
  tenureYears: number
): number {
  const r = annualInterestRate / 1200;
  const n = tenureYears * 12;

  if (!Number.isFinite(principal) || !Number.isFinite(n) || principal <= 0 || n <= 0) {
    return 0;
  }

  if (!Number.isFinite(r) || r === 0) {
    return principal / n;
  }

  const factor = Math.pow(1 + r, n);
  return (principal * r * factor) / (factor - 1);
}

/**
 * Inverse EMI formula for income-based loan eligibility:
 * Principal = EMI * [(1 + R)^N - 1] / [R * (1 + R)^N]
 */
export function calculateLoanEligibility(
  availableEMI: number,
  annualInterestRate: number,
  tenureYears: number
): number {
  const r = annualInterestRate / 1200;
  const n = tenureYears * 12;

  if (!Number.isFinite(availableEMI) || !Number.isFinite(n) || availableEMI <= 0 || n <= 0) {
    return 0;
  }

  if (!Number.isFinite(r) || r === 0) {
    return availableEMI * n;
  }

  const factor = Math.pow(1 + r, n);
  return (availableEMI * (factor - 1)) / (r * factor);
}

/**
 * Calculates complete home loan eligibility and breakdown with full numerical precision.
 */
export function calculateHomeLoanEligibility(input: HomeLoanInput): HomeLoanResult {
  const {
    monthlyNetSalary,
    age,
    existingMonthlyEmis,
    estimatedPropertyValue,
    annualInterestRate,
  } = input;

  const eligibleTenureYears = calculateEligibleTenureYears(age);
  const totalRepaymentMonths = eligibleTenureYears * 12;

  const hasValidSalary = Number.isFinite(monthlyNetSalary) && monthlyNetSalary > 0;
  const hasValidProperty = Number.isFinite(estimatedPropertyValue) && estimatedPropertyValue > 0;
  const hasValidRate =
    Number.isFinite(annualInterestRate) &&
    annualInterestRate >= HOME_LOAN_RULES.minInterestRate &&
    annualInterestRate <= HOME_LOAN_RULES.maxInterestRate;
  const safeExistingEmis =
    Number.isFinite(existingMonthlyEmis) && existingMonthlyEmis > 0 ? existingMonthlyEmis : 0;

  if (!hasValidSalary || !hasValidProperty || !hasValidRate || eligibleTenureYears <= 0) {
    return {
      isValid: false,
      annualNetIncome: 0,
      foir: 0,
      foirPercentage: 0,
      actualFoirPercentage: 0,
      maxPermissibleEmi: 0,
      availableEmiCapacity: 0,
      eligibleTenureYears,
      totalRepaymentMonths,
      emiPerLakh: 0,
      incomeBasedEligibility: 0,
      ltv: 0,
      ltvPercentage: 0,
      actualLtvPercentage: 0,
      propertyBasedEligibility: 0,
      finalLoanEligibility: 0,
      requiredOwnContribution: hasValidProperty ? estimatedPropertyValue : 0,
      estimatedMonthlyEmi: 0,
      totalRepayment: 0,
      totalInterestPayable: 0,
      remainingMonthlyIncome: hasValidSalary ? Math.max(0, monthlyNetSalary - safeExistingEmis) : 0,
      limitingFactor: 'insufficient_capacity',
    };
  }

  const annualNetIncome = monthlyNetSalary * 12;
  const foir = getApplicableFoir(annualNetIncome);
  const foirPercentage = foir * 100;
  const maxPermissibleEmi = monthlyNetSalary * (foirPercentage / 100);
  const availableEmiCapacity = Math.max(0, maxPermissibleEmi - safeExistingEmis);

  const emiPerLakh = calculateEMI(100_000, annualInterestRate, eligibleTenureYears);
  const incomeBasedEligibility = calculateLoanEligibility(
    availableEmiCapacity,
    annualInterestRate,
    eligibleTenureYears
  );

  const finalLoanEligibility = calculateFinalEligibility(
    incomeBasedEligibility,
    estimatedPropertyValue
  );
  const ltvPercentage = getLTVPercentage(finalLoanEligibility);
  const ltv = ltvPercentage / 100;
  const propertyBasedEligibility = estimatedPropertyValue * ltv;
  const actualLtvPercentage =
    estimatedPropertyValue > 0 ? (finalLoanEligibility / estimatedPropertyValue) * 100 : 0;
  const requiredOwnContribution = Math.max(0, estimatedPropertyValue - finalLoanEligibility);

  const estimatedMonthlyEmi = calculateEMI(
    finalLoanEligibility,
    annualInterestRate,
    eligibleTenureYears
  );
  const totalRepayment = estimatedMonthlyEmi * totalRepaymentMonths;
  const totalInterestPayable = Math.max(0, totalRepayment - finalLoanEligibility);
  const remainingMonthlyIncome = Math.max(
    0,
    monthlyNetSalary - safeExistingEmis - estimatedMonthlyEmi
  );
  const actualFoirPercentage =
    monthlyNetSalary > 0
      ? ((safeExistingEmis + estimatedMonthlyEmi) / monthlyNetSalary) * 100
      : 0;

  let limitingFactor: LimitingFactor = 'income';
  if (availableEmiCapacity <= 0 || finalLoanEligibility <= 0) {
    limitingFactor = 'insufficient_capacity';
  } else if (Math.abs(incomeBasedEligibility - propertyBasedEligibility) < 1e-6) {
    limitingFactor = 'equal';
  } else if (propertyBasedEligibility < incomeBasedEligibility) {
    limitingFactor = 'property';
  } else {
    limitingFactor = 'income';
  }

  return {
    isValid: true,
    annualNetIncome,
    foir,
    foirPercentage,
    actualFoirPercentage,
    maxPermissibleEmi,
    availableEmiCapacity,
    eligibleTenureYears,
    totalRepaymentMonths,
    emiPerLakh,
    incomeBasedEligibility,
    ltv,
    ltvPercentage,
    actualLtvPercentage,
    propertyBasedEligibility,
    finalLoanEligibility,
    requiredOwnContribution,
    estimatedMonthlyEmi,
    totalRepayment,
    totalInterestPayable,
    remainingMonthlyIncome,
    limitingFactor,
  };
}

/**
 * Formats a number in Indian Rupee convention rounded to the nearest whole rupee.
 */
export const formatCurrency = (amount: number): string => {
  if (!Number.isFinite(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Formats a number in Indian Rupee convention (defaults to 0 decimal places).
 */
export function formatINR(amount: number, decimals = 0): string {
  if (!Number.isFinite(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

/**
 * Formats a number in readable Indian Lakh / Crore format as secondary info.
 */
export function formatINRCompact(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return '₹0';
  if (amount >= 10_000_000) {
    return `₹${(amount / 10_000_000).toFixed(2)} Crore`;
  }
  if (amount >= 100_000) {
    return `₹${(amount / 100_000).toFixed(2)} Lakh`;
  }
  return formatCurrency(amount);
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitsToWords(n: number): string {
  if (n < 20) return ONES[n];
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return one ? `${TENS[ten]} ${ONES[one]}` : TENS[ten];
}

function threeDigitsToWords(n: number): string {
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  if (hundred && rest) return `${ONES[hundred]} Hundred ${twoDigitsToWords(rest)}`;
  if (hundred) return `${ONES[hundred]} Hundred`;
  return twoDigitsToWords(rest);
}

/**
 * Converts a positive number into Indian numbering system words (e.g. "One Crore Rupees").
 */
export function numberToIndianWords(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return '';
  let n = Math.round(amount);
  if (n === 0) return 'Zero Rupees';

  const parts: string[] = [];

  const crore = Math.floor(n / 10_000_000);
  if (crore > 0) {
    parts.push(`${crore >= 100 ? threeDigitsToWords(crore) : twoDigitsToWords(crore)} Crore`);
    n %= 10_000_000;
  }

  const lakh = Math.floor(n / 100_000);
  if (lakh > 0) {
    parts.push(`${twoDigitsToWords(lakh)} Lakh`);
    n %= 100_000;
  }

  const thousand = Math.floor(n / 1_000);
  if (thousand > 0) {
    parts.push(`${twoDigitsToWords(thousand)} Thousand`);
    n %= 1_000;
  }

  if (n > 0) {
    parts.push(threeDigitsToWords(n));
  }

  return `${parts.join(' ')} Rupees`;
}

export interface YearlyAmortisationPoint {
  year: number;
  yearLabel: string;
  openingBalance: number;
  closingBalance: number;
  annualPrincipalPaid: number;
  annualInterestPaid: number;
  cumulativePrincipalPaid: number;
  cumulativeInterestPaid: number;
}

/**
 * Generates a year-by-year amortisation schedule from the exact monthly schedule.
 * Preserves full floating-point precision internally.
 */
export function generateYearlyAmortisationSchedule(
  principal: number,
  annualInterestRate: number,
  tenureYears: number
): YearlyAmortisationPoint[] {
  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(annualInterestRate) ||
    !Number.isFinite(tenureYears) ||
    principal <= 0 ||
    tenureYears <= 0
  ) {
    return [];
  }

  const emi = calculateEMI(principal, annualInterestRate, tenureYears);
  const r = annualInterestRate / 1200;
  const totalYears = Math.floor(tenureYears);
  const schedule: YearlyAmortisationPoint[] = [];

  let balance = principal;
  let cumulativePrincipalPaid = 0;
  let cumulativeInterestPaid = 0;

  for (let year = 1; year <= totalYears; year++) {
    const openingBalance = balance;
    let annualPrincipalPaid = 0;
    let annualInterestPaid = 0;

    for (let month = 1; month <= 12; month++) {
      if (balance <= 0) break;
      const interest = r > 0 ? balance * r : 0;
      const principalPaid = Math.min(balance, Math.max(0, emi - interest));
      balance = Math.max(0, balance - principalPaid);

      annualInterestPaid += interest;
      annualPrincipalPaid += principalPaid;
      cumulativeInterestPaid += interest;
      cumulativePrincipalPaid += principalPaid;
    }

    schedule.push({
      year,
      yearLabel: `Yr ${year}`,
      openingBalance,
      closingBalance: balance,
      annualPrincipalPaid,
      annualInterestPaid,
      cumulativePrincipalPaid,
      cumulativeInterestPaid,
    });
  }

  return schedule;
}
