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
  maxPermissibleEmi: number;
  availableEmiCapacity: number;
  eligibleTenureYears: number;
  totalRepaymentMonths: number;
  emiPerLakh: number;
  incomeBasedEligibility: number;
  ltv: number;
  ltvPercentage: number;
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
 * Returns the applicable LTV (as a decimal, e.g. 0.75) for a given property value.
 */
export function getApplicableLtv(propertyValue: number): number {
  if (!Number.isFinite(propertyValue) || propertyValue <= 0) {
    return LTV_SLABS[0].ltv;
  }
  for (const slab of LTV_SLABS) {
    if (propertyValue <= slab.maxPropertyValue) {
      return slab.ltv;
    }
  }
  return LTV_SLABS[LTV_SLABS.length - 1].ltv;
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
      maxPermissibleEmi: 0,
      availableEmiCapacity: 0,
      eligibleTenureYears,
      totalRepaymentMonths,
      emiPerLakh: 0,
      incomeBasedEligibility: 0,
      ltv: 0,
      ltvPercentage: 0,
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

  const ltv = getApplicableLtv(estimatedPropertyValue);
  const ltvPercentage = ltv * 100;
  const propertyBasedEligibility = estimatedPropertyValue * (ltvPercentage / 100);

  const finalLoanEligibility = Math.max(
    0,
    Math.min(incomeBasedEligibility, propertyBasedEligibility)
  );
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
    maxPermissibleEmi,
    availableEmiCapacity,
    eligibleTenureYears,
    totalRepaymentMonths,
    emiPerLakh,
    incomeBasedEligibility,
    ltv,
    ltvPercentage,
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
 * Formats a number in Indian Rupee convention with exactly two decimal places.
 */
export const formatCurrency = (amount: number): string => {
  if (!Number.isFinite(amount)) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Formats a number in Indian Rupee convention (defaults to 2 decimal places).
 */
export function formatINR(amount: number, decimals = 2): string {
  if (!Number.isFinite(amount)) return '₹0.00';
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
  if (!Number.isFinite(amount) || amount <= 0) return '₹0.00';
  if (amount >= 10_000_000) {
    return `₹${(amount / 10_000_000).toFixed(2)} Crore`;
  }
  if (amount >= 100_000) {
    return `₹${(amount / 100_000).toFixed(2)} Lakh`;
  }
  return formatCurrency(amount);
}
