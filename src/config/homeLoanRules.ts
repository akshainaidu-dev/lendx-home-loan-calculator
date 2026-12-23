export interface FoirSlab {
  maxAnnualIncome: number; // Infinity for the top slab
  foir: number; // Decimal, e.g., 0.70 for 70%
  label: string;
}

export interface LtvSlab {
  maxPropertyValue: number; // Infinity for the top slab
  ltv: number; // Decimal, e.g., 0.75 for 75%
  label: string;
}

export const HOME_LOAN_RULES = {
  minAge: 18,
  maxAge: 69,
  maxRepaymentAge: 70,
  maxLoanTenureYears: 30,
  minInterestRate: 0,
  maxInterestRate: 25,
  sliderMinInterestRate: 6,
  sliderMaxInterestRate: 15,
  sliderStepInterestRate: 0.1,
  defaultInterestRate: 8.5,
} as const;

export const FOIR_SLABS: readonly FoirSlab[] = [
  { maxAnnualIncome: 120_000, foir: 0.2, label: 'Up to ₹1,20,000' },
  { maxAnnualIncome: 300_000, foir: 0.3, label: 'Above ₹1,20,000 to ₹3,00,000' },
  { maxAnnualIncome: 500_000, foir: 0.55, label: 'Above ₹3,00,000 to ₹5,00,000' },
  { maxAnnualIncome: 800_000, foir: 0.6, label: 'Above ₹5,00,000 to ₹8,00,000' },
  { maxAnnualIncome: 1_000_000, foir: 0.65, label: 'Above ₹8,00,000 to ₹10,00,000' },
  { maxAnnualIncome: Infinity, foir: 0.7, label: 'Above ₹10,00,000' },
];

export const LTV_SLABS: readonly LtvSlab[] = [
  { maxPropertyValue: 3_000_000, ltv: 0.9, label: 'Up to ₹30,00,000' },
  { maxPropertyValue: 7_500_000, ltv: 0.8, label: 'Above ₹30,00,000 to ₹75,00,000' },
  { maxPropertyValue: Infinity, ltv: 0.75, label: 'Above ₹75,00,000' },
];
