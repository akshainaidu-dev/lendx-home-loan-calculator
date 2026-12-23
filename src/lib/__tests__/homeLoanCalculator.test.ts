import { describe, expect, it } from 'vitest';
import {
  calculateEMI,
  calculateEligibleTenureYears,
  calculateHomeLoanEligibility,
  calculateLoanEligibility,
  formatCurrency,
  formatINRCompact,
  getApplicableFoir,
  getApplicableLtv,
} from '../homeLoanCalculator';

describe('Home Loan Eligibility Calculator — Mandatory Verification', () => {
  it('Test Case 1: EMI for ₹1,00,000 at 8.5% for 30 years equals ₹768.91', () => {
    const rawEmi = calculateEMI(100_000, 8.5, 30);
    const formatted = formatCurrency(rawEmi);
    expect(formatted).toBe('₹768.91');
  });

  it('Test Case 2: EMI for ₹1,00,000 at 8.5% for 25 years equals ₹805.23', () => {
    const rawEmi = calculateEMI(100_000, 8.5, 25);
    const formatted = formatCurrency(rawEmi);
    expect(formatted).toBe('₹805.23');
  });

  it('Test Case 3: ₹98,000 salary, age 35, ₹20,000 obligations, 8.5%, ₹1 Cr property', () => {
    const result = calculateHomeLoanEligibility({
      monthlyNetSalary: 98_000,
      age: 35,
      existingMonthlyEmis: 20_000,
      estimatedPropertyValue: 10_000_000,
      annualInterestRate: 8.5,
    });

    const directEligibility = calculateLoanEligibility(48_600, 8.5, 30);
    expect(result.incomeBasedEligibility).toBeCloseTo(directEligibility, 8);
    expect(result.finalLoanEligibility).toBeCloseTo(directEligibility, 8);
    expect(result.estimatedMonthlyEmi).toBeCloseTo(48_600, 6);
    expect(formatCurrency(result.estimatedMonthlyEmi)).toBe('₹48,600.00');
  });

  it('Test Case 4: ₹55,000 salary, age 45, ₹0 obligations, 8.5%, ₹60L property', () => {
    const result = calculateHomeLoanEligibility({
      monthlyNetSalary: 55_000,
      age: 45,
      existingMonthlyEmis: 0,
      estimatedPropertyValue: 6_000_000,
      annualInterestRate: 8.5,
    });

    expect(result.foirPercentage).toBe(60);
    expect(result.eligibleTenureYears).toBe(25);
    expect(result.estimatedMonthlyEmi).toBeCloseTo(33_000, 6);
    expect(formatCurrency(result.estimatedMonthlyEmi)).toBe('₹33,000.00');
  });

  it('Test Case 5: Exact EMI for ₹40,00,000 at 8.5% for 30 years', () => {
    const rawEmi = calculateEMI(4_000_000, 8.5, 30);
    const formatted = formatCurrency(rawEmi);
    expect(rawEmi).toBeCloseTo(30756.539343373344, 6);
    expect(formatted).toBe('₹30,756.54');
  });

  it('handles exact FOIR and LTV slab boundaries', () => {
    expect(getApplicableFoir(120_000)).toBe(0.2);
    expect(getApplicableFoir(120_001)).toBe(0.3);
    expect(getApplicableFoir(1_000_000)).toBe(0.65);
    expect(getApplicableFoir(1_000_001)).toBe(0.7);

    expect(getApplicableLtv(3_000_000)).toBe(0.9);
    expect(getApplicableLtv(3_000_001)).toBe(0.8);
    expect(getApplicableLtv(7_500_000)).toBe(0.8);
    expect(getApplicableLtv(7_500_001)).toBe(0.75);
  });

  it('calculates age-based tenure and 0% interest safely', () => {
    expect(calculateEligibleTenureYears(35)).toBe(30);
    expect(calculateEligibleTenureYears(45)).toBe(25);
    expect(calculateEligibleTenureYears(70)).toBe(0);

    const zeroRate = calculateEMI(1_200_000, 0, 10);
    expect(zeroRate).toBe(10_000);
    expect(formatCurrency(zeroRate)).toBe('₹10,000.00');
    expect(formatINRCompact(6_320_574.74)).toBe('₹63.21 Lakh');
  });
});
