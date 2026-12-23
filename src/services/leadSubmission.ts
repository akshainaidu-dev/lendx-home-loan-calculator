export interface LeadContactInfo {
  fullName: string;
  mobileNumber: string;
  email?: string;
  city?: string;
  consentGiven: boolean;
}

export interface HomeLoanLeadPayload {
  contact: LeadContactInfo;
  inputs: {
    monthlyNetSalary: number;
    age: number;
    existingObligations: number;
    estimatedPropertyValue: number;
    interestRate: number;
  };
  calculations: {
    calculatedFoirPercentage: number;
    calculatedLtvPercentage: number;
    eligibleTenureYears: number;
    incomeBasedEligibility: number;
    propertyBasedEligibility: number;
    finalEligibleLoanAmount: number;
    estimatedMonthlyEmi: number;
  };
  submittedAt: string;
  leadSource: 'Home Loan Eligibility Calculator';
}

export interface LeadSubmissionResponse {
  success: boolean;
  message: string;
}

/**
 * Reusable CRM / Google Sheets lead submission service.
 * Configure NEXT_PUBLIC_LEAD_WEBHOOK_URL to connect to an active endpoint.
 */
export async function submitHomeLoanLead(
  payload: HomeLoanLeadPayload
): Promise<LeadSubmissionResponse> {
  const endpoint = process.env.NEXT_PUBLIC_LEAD_WEBHOOK_URL;

  if (!endpoint) {
    return {
      success: false,
      message:
        'CRM integration endpoint is not configured yet. Please configure NEXT_PUBLIC_LEAD_WEBHOOK_URL to save enquiries.',
    };
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return {
        success: false,
        message: `Unable to save your enquiry right now (HTTP ${response.status}). Please try again.`,
      };
    }

    return {
      success: true,
      message: 'Thank you! Your enquiry has been saved. Our loan specialist will contact you shortly.',
    };
  } catch {
    return {
      success: false,
      message: 'Network error while submitting your enquiry. Please check your connection and try again.',
    };
  }
}
