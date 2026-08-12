// ============================================================
// APEX FINANCIAL CALCULATION ENGINE
// Based on Constitution: UGX 100,000/unit, quarterly NAV recalc
// ============================================================

export const MONTHLY_CONTRIBUTION = 100_000;     // UGX
export const REGISTRATION_FEE = 200_000;         // UGX
export const UNIT_PAR_VALUE = 100_000;           // UGX
export const MAX_UNIT_EXPOSURE = 0.20;           // 20% of total units
export const PENALTY_RATE_LATE = 0.10;           // 10% of contribution
export const PENALTY_RATE_MISSED_MEETING = 20_000; // UGX flat
export const QUORUM_THRESHOLD = 0.60;            // 60% of members
export const DIVIDEND_REINVESTMENT_RATE = 0.30;  // 30% reinvested
export const WITHDRAWAL_INSTALLMENTS = 3;
export const TRANSFER_PROCESSING_FEE = 20_000;  // UGX
export const PROBATION_MONTHS = 3;

/**
 * Calculate units from a contribution amount and unit value
 */
export function calculateUnitsFromContribution(
  amount: number,
  unitValue: number
): number {
  if (unitValue <= 0) return 0;
  return amount / unitValue;
}

/**
 * Calculate NAV from components
 */
export function calculateNAV(params: {
  bankBalance: number;
  sovereignBondValue: number;
  propertyValue: number;
  otherAssets: number;
  totalLiabilities: number;
}): number {
  return (
    params.bankBalance +
    params.sovereignBondValue +
    params.propertyValue +
    params.otherAssets -
    params.totalLiabilities
  );
}

/**
 * Calculate unit value: NAV / total units issued
 */
export function calculateUnitValue(totalNAV: number, totalUnits: number): number {
  if (totalUnits <= 0) return UNIT_PAR_VALUE;
  return totalNAV / totalUnits;
}

/**
 * Calculate total member value
 */
export function calculateMemberValue(units: number, unitValue: number): number {
  return units * unitValue;
}

/**
 * Calculate ownership percentage
 */
export function calculateOwnershipPercent(memberUnits: number, totalUnits: number): number {
  if (totalUnits <= 0) return 0;
  return (memberUnits / totalUnits) * 100;
}

/**
 * Check exposure cap: member's units must not exceed 20% of total
 */
export function isExposureCapped(memberUnits: number, totalUnits: number): boolean {
  return calculateOwnershipPercent(memberUnits, totalUnits) > MAX_UNIT_EXPOSURE * 100;
}

/**
 * Calculate late penalty for a contribution
 */
export function calculateLatePenalty(contributionAmount: number): number {
  return Math.round(contributionAmount * PENALTY_RATE_LATE);
}

/**
 * Calculate dividend for a member
 */
export function calculateMemberDividend(
  memberUnits: number,
  perUnitDividend: number
): number {
  return Math.round(memberUnits * perUnitDividend);
}

/**
 * Calculate total distributable profit
 */
export function calculateDistributableProfit(totalNetProfit: number): {
  reinvestAmount: number;
  distributedAmount: number;
} {
  const reinvestAmount = Math.round(totalNetProfit * DIVIDEND_REINVESTMENT_RATE);
  const distributedAmount = totalNetProfit - reinvestAmount;
  return { reinvestAmount, distributedAmount };
}

/**
 * Calculate per-unit dividend amount
 */
export function calculatePerUnitDividend(
  distributedAmount: number,
  totalUnits: number
): number {
  if (totalUnits <= 0) return 0;
  return distributedAmount / totalUnits;
}

/**
 * Calculate withdrawal installments (3 equal payments)
 */
export function calculateWithdrawalInstallments(totalAmount: number): {
  installment1: number;
  installment2: number;
  installment3: number;
  totalPayable: number;
} {
  const base = Math.floor(totalAmount / WITHDRAWAL_INSTALLMENTS);
  const remainder = totalAmount - base * WITHDRAWAL_INSTALLMENTS;
  return {
    installment1: base + remainder,
    installment2: base,
    installment3: base,
    totalPayable: totalAmount,
  };
}

/**
 * Calculate withdrawal dates (90 days notice + 3 payments every 30 days)
 */
export function calculateWithdrawalDates(noticeDate: Date): {
  noticeEndDate: Date;
  installment1Date: Date;
  installment2Date: Date;
  installment3Date: Date;
} {
  const addDays = (d: Date, days: number) => {
    const r = new Date(d);
    r.setDate(r.getDate() + days);
    return r;
  };
  const noticeEndDate = addDays(noticeDate, 90);
  return {
    noticeEndDate,
    installment1Date: addDays(noticeEndDate, 0),
    installment2Date: addDays(noticeEndDate, 30),
    installment3Date: addDays(noticeEndDate, 60),
  };
}

/**
 * Voting weight based on units (unitized voting)
 */
export function calculateVotingWeight(
  memberUnits: number,
  totalUnits: number
): number {
  if (totalUnits <= 0) return 0;
  return memberUnits / totalUnits;
}

/**
 * Check quorum: requires 60% of members present (by headcount or units)
 */
export function isQuorumMet(
  presentCount: number,
  totalEligible: number,
  method: 'HEADCOUNT' | 'UNITIZED' = 'HEADCOUNT'
): { met: boolean; percentage: number; required: number } {
  const percentage = totalEligible > 0 ? (presentCount / totalEligible) * 100 : 0;
  const requiredPercent = QUORUM_THRESHOLD * 100;
  return {
    met: percentage >= requiredPercent,
    percentage,
    required: requiredPercent,
  };
}

/**
 * Transfer fee calculation
 */
export function calculateTransferFee(): number {
  return TRANSFER_PROCESSING_FEE;
}

/**
 * ROI calculation
 */
export function calculateROI(
  currentValue: number,
  acquisitionCost: number
): number {
  if (acquisitionCost <= 0) return 0;
  return ((currentValue - acquisitionCost) / acquisitionCost) * 100;
}

/**
 * Calculate portfolio allocation percentages
 */
export function calculatePortfolioAllocation(
  investments: Array<{ category: string; currentValue: number }>
): Array<{ category: string; value: number; percentage: number }> {
  const total = investments.reduce((sum, i) => sum + i.currentValue, 0);
  const grouped = investments.reduce<Record<string, number>>((acc, i) => {
    acc[i.category] = (acc[i.category] ?? 0) + i.currentValue;
    return acc;
  }, {});
  return Object.entries(grouped).map(([category, value]) => ({
    category,
    value,
    percentage: total > 0 ? (value / total) * 100 : 0,
  }));
}

/**
 * Calculate months in arrears
 */
export function calculateMonthsInArrears(
  lastPaymentPeriod: string | null,
  currentPeriod: string
): number {
  if (!lastPaymentPeriod) return 0;
  const [ly, lm] = lastPaymentPeriod.split('-').map(Number);
  const [cy, cm] = currentPeriod.split('-').map(Number);
  return (cy - ly) * 12 + (cm - lm);
}

/**
 * Generate current contribution period (YYYY-MM)
 */
export function getCurrentPeriod(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * Generate periods for a year
 */
export function getYearPeriods(year: number): string[] {
  return Array.from({ length: 12 }, (_, i) =>
    `${year}-${String(i + 1).padStart(2, '0')}`
  );
}

/**
 * Aggregate member summary stats
 */
export function aggregateMemberFinancials(data: {
  contributions: Array<{ amount: number; status: string }>;
  penalties: Array<{ amount: number; status: string }>;
  units: number;
  unitValue: number;
}): {
  totalContributed: number;
  totalConfirmed: number;
  pendingContributions: number;
  outstandingPenalties: number;
  totalPenaltiesPaid: number;
  currentValue: number;
} {
  const totalContributed = data.contributions.reduce((s, c) => s + c.amount, 0);
  const totalConfirmed = data.contributions
    .filter(c => c.status === 'CONFIRMED')
    .reduce((s, c) => s + c.amount, 0);
  const pendingContributions = data.contributions
    .filter(c => c.status === 'PENDING')
    .reduce((s, c) => s + c.amount, 0);
  const outstandingPenalties = data.penalties
    .filter(p => p.status === 'OUTSTANDING')
    .reduce((s, p) => s + p.amount, 0);
  const totalPenaltiesPaid = data.penalties
    .filter(p => p.status === 'PAID')
    .reduce((s, p) => s + p.amount, 0);
  const currentValue = data.units * data.unitValue;
  return {
    totalContributed, totalConfirmed, pendingContributions,
    outstandingPenalties, totalPenaltiesPaid, currentValue,
  };
}

/**
 * Generate a member number from a sequence (e.g. AIS-0001)
 */
export function generateMemberNumber(sequence: number): string {
  return `AIS-${String(sequence).padStart(4, '0')}`;
}
