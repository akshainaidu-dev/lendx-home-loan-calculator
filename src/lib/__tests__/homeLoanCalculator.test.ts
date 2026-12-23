import { describe, expect, it } from 'vitest';
import {
  calculateEMI,
  calculateEligibleTenureYears,
  calculateFinalEligibility,
  calculateHomeLoanEligibility,
  formatCurrency,
  getLTVPercentage,
} from '../homeLoanCalculator';

describe('Home Loan Eligibility Calculator — Loan-Amount LTV & Whole-Rupee Display', () => {
  it('verifies all 8 mandatory loan-amount-based LTV scenarios', () => {
    const scenarios = [
      { income: 2_500_000, property: 4_000_000, expectedFinal: 2_500_000, expectedLtv: 90 },
      { income: 4_000_000, property: 5_000_000, expectedFinal: 4_000_000, expectedLtv: 80 },
      { income: 6_300_000, property: 10_000_000, expectedFinal: 6_300_000, expectedLtv: 80 },
      { income: 9_000_000, property: 12_000_000, expectedFinal: 9_000_000, expectedLtv: 75 },
      { income: 3_500_000, property: 3_500_000, expectedFinal: 3_000_000, expectedLtv: 90 },
      { income: 8_000_000, property: 10_000_000, expectedFinal: 7_500_000, expectedLtv: 80 },
      { income: 3_000_000, property: 5_000_000, expectedFinal: 3_000_000, expectedLtv: 90 },
      { income: 7_500_000, property: 10_000_000, expectedFinal: 7_500_000, expectedLtv: 80 },
    ];

    for (const s of scenarios) {
      const finalElig = calculateFinalEligibility(s.income, s.property);
      const ltv = getLTVPercentage(finalElig);
      expect(finalElig).toBe(s.expectedFinal);
      expect(ltv).toBe(s.expectedLtv);
    }
  });

  it('verifies exact ₹30 lakh and ₹75 lakh LTV slab boundaries', () => {
    expect(getLTVPercentage(3_000_000)).toBe(90);
    expect(getLTVPercentage(3_000_001)).toBe(80);
    expect(getLTVPercentage(7_500_000)).toBe(80);
    expect(getLTVPercentage(7_500_001)).toBe(75);
  });

  it('formats all monetary results rounded to the nearest whole rupee', () => {
    expect(formatCurrency(calculateEMI(100_000, 8.5, 30))).toBe('₹769');
    expect(formatCurrency(calculateEMI(100_000, 8.5, 25))).toBe('₹805');
    expect(formatCurrency(48_600)).toBe('₹48,600');
    expect(formatCurrency(4_098_223.56)).toBe('₹40,98,224');
  });

  it('preserves full precision internally while formatting output to whole rupees', () => {
    const result = calculateHomeLoanEligibility({
      monthlyNetSalary: 98_000,
      age: 35,
      existingMonthlyEmis: 20_000,
      estimatedPropertyValue: 10_000_000,
      annualInterestRate: 8.5,
    });

    expect(result.ltvPercentage).toBe(80);
    expect(result.estimatedMonthlyEmi).toBeCloseTo(48_600, 6);
    expect(formatCurrency(result.estimatedMonthlyEmi)).toBe('₹48,600');
    expect(calculateEligibleTenureYears(35)).toBe(30);
  });
});
