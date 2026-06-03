import { z } from 'zod';

// ── Common ────────────────────────────────────────────────────
const ugandaPhone = z
  .string()
  .regex(/^(\+256|0)[0-9]{9}$/, 'Enter a valid Uganda phone number (e.g. 0700000000 or +256700000000)');

const ugxAmount = z
  .number({ invalid_type_error: 'Enter a valid amount' })
  .positive('Amount must be greater than 0')
  .max(10_000_000_000, 'Amount too large');

// ── Member Schemas ────────────────────────────────────────────
export const registerMemberSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters').max(100),
  email: z.string().email('Enter a valid email address'),
  phone: ugandaPhone,
  whatsapp: z.string().optional().or(z.literal('')),
  nin: z.string().min(14, 'NIN must be at least 14 characters').max(20).optional().or(z.literal('')),
  passportNumber: z.string().optional().or(z.literal('')),
  tin: z.string().optional().or(z.literal('')),
  occupation: z.string().optional(),
  employer: z.string().optional(),
  address: z.string().optional(),
  district: z.string().optional(),
  lc1Area: z.string().optional(),
  memberCategory: z.enum(['FOUNDING', 'ACTIVE', 'HONORARY']),
  sponsorId: z.string().uuid().optional().or(z.literal('')),
}).refine(d => d.nin || d.passportNumber, {
  message: 'Either NIN or Passport Number is required',
  path: ['nin'],
});

export type RegisterMemberInput = z.infer<typeof registerMemberSchema>;

export const updateMemberSchema = registerMemberSchema.partial();
export type UpdateMemberInput = z.infer<typeof updateMemberSchema>;

// ── Contribution Schemas ──────────────────────────────────────
export const recordContributionSchema = z.object({
  memberId: z.string().uuid('Select a valid member'),
  type: z.enum(['MONTHLY', 'REGISTRATION_FEE', 'TOPUP', 'PENALTY_PAYMENT', 'REINVESTMENT']),
  amount: ugxAmount,
  period: z.string().regex(/^\d{4}-\d{2}$/, 'Period must be YYYY-MM format').optional(),
  paymentDate: z.string().min(1, 'Payment date required'),
  paymentMethod: z.enum(['Bank Transfer', 'Mobile Money (MTN)', 'Mobile Money (Airtel)', 'Cash', 'Cheque']),
  reference: z.string().optional(),
  bankRef: z.string().optional(),
  notes: z.string().optional(),
});
export type RecordContributionInput = z.infer<typeof recordContributionSchema>;

// ── Penalty Schema ────────────────────────────────────────────
export const createPenaltySchema = z.object({
  memberId: z.string().uuid(),
  type: z.enum(['LATE_PAYMENT', 'MISSED_MEETING', 'CONDUCT_VIOLATION', 'ADMINISTRATIVE']),
  amount: ugxAmount,
  reason: z.string().min(5, 'Provide a reason'),
  period: z.string().optional(),
  dueDate: z.string().optional(),
  notes: z.string().optional(),
});
export type CreatePenaltyInput = z.infer<typeof createPenaltySchema>;

// ── NAV Schema ────────────────────────────────────────────────
export const navRecordSchema = z.object({
  recordDate: z.string().min(1, 'Record date required'),
  quarter: z.string().regex(/^\d{4}-Q[1-4]$/, 'Quarter must be YYYY-Q1 format'),
  totalBankBalance: ugxAmount,
  sovereignBondValue: z.number().min(0).default(0),
  propertyValue: z.number().min(0).default(0),
  otherAssetValue: z.number().min(0).default(0),
  totalLiabilities: z.number().min(0).default(0),
  totalUnitsIssued: z.number().positive('Units must be positive'),
  notes: z.string().optional(),
});
export type NavRecordInput = z.infer<typeof navRecordSchema>;

// ── Investment Proposal Schema ────────────────────────────────
export const investmentProposalSchema = z.object({
  title: z.string().min(5, 'Title too short').max(200),
  category: z.enum([
    'TREASURY_BOND', 'TREASURY_BILL', 'FIXED_DEPOSIT',
    'REAL_ESTATE_URBAN', 'REAL_ESTATE_PERI_URBAN', 'AGRICULTURAL_PROPERTY',
    'AGRIBUSINESS', 'PRIVATE_EQUITY', 'STARTUP_EQUITY', 'JOINT_VENTURE', 'OTHER',
  ]),
  targetAsset: z.string().min(3, 'Describe the target asset'),
  location: z.string().optional(),
  description: z.string().min(50, 'Provide a detailed description (min 50 characters)'),
  capitalRequired: ugxAmount,
  acquisitionCosts: z.number().min(0).optional(),
  projectedROI: z.number().min(0).max(1000).optional(),
  payoutFrequency: z.string().optional(),
  fundingSource: z.string().optional(),
  primaryRisk: z.string().min(10, 'Describe the primary risk'),
  mitigationStrategy: z.string().min(10, 'Describe your mitigation strategy'),
  liquidationDate: z.string().optional(),
  worstCaseScenario: z.string().optional(),
});
export type InvestmentProposalInput = z.infer<typeof investmentProposalSchema>;

// ── Election Schema ───────────────────────────────────────────
export const createElectionSchema = z.object({
  title: z.string().min(5),
  type: z.enum(['EXECUTIVE_ELECTION', 'CONSTITUTIONAL_AMENDMENT', 'INVESTMENT_APPROVAL', 'MEMBER_ADMISSION', 'DISCIPLINARY_VOTE', 'GENERAL_POLL', 'DISSOLUTION_VOTE']),
  description: z.string().min(10, 'Provide a description'),
  votingMethod: z.enum(['SECRET_BALLOT', 'SHOW_OF_HANDS', 'UNITIZED', 'PROXY', 'DIGITAL']),
  nominationStart: z.string().optional(),
  nominationEnd: z.string().optional(),
  votingStart: z.string().min(1, 'Voting start date required'),
  votingEnd: z.string().min(1, 'Voting end date required'),
  quorumRequired: z.number().min(0).max(100).default(60),
  isAnonymous: z.boolean().default(true),
  allowProxy: z.boolean().default(false),
  meetingId: z.string().uuid().optional(),
});
export type CreateElectionInput = z.infer<typeof createElectionSchema>;

// ── Meeting Schema ────────────────────────────────────────────
export const createMeetingSchema = z.object({
  title: z.string().min(5),
  type: z.enum(['MONTHLY_GENERAL', 'AGM', 'SGM', 'EXECUTIVE', 'COMMITTEE', 'EMERGENCY']),
  scheduledDate: z.string().min(1, 'Date required'),
  scheduledTime: z.string().default('10:00'),
  venue: z.string().optional(),
  virtualLink: z.string().url('Enter a valid URL').optional().or(z.literal('')),
  isHybrid: z.boolean().default(false),
  committeeId: z.string().uuid().optional(),
  notes: z.string().optional(),
});
export type CreateMeetingInput = z.infer<typeof createMeetingSchema>;

// ── Login Schema ──────────────────────────────────────────────
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, 'Password too short'),
  mfaToken: z.string().length(6).optional().or(z.literal('')),
});
export type LoginInput = z.infer<typeof loginSchema>;

// ── Password Change Schema ─────────────────────────────────────
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password required'),
  newPassword: z.string()
    .min(12, 'Password must be at least 12 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[0-9]/, 'Must contain a number')
    .regex(/[^A-Za-z0-9]/, 'Must contain a special character'),
  confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

// ── Conflict Declaration Schema ───────────────────────────────
export const conflictDeclarationSchema = z.object({
  matter: z.string().min(10, 'Describe the matter'),
  description: z.string().min(20, 'Provide full description'),
  relationship: z.string().min(5, 'Describe your relationship to the conflict'),
  meetingId: z.string().uuid().optional(),
  notes: z.string().optional(),
});
export type ConflictDeclarationInput = z.infer<typeof conflictDeclarationSchema>;

// ── Disciplinary Case Schema ──────────────────────────────────
export const disciplinaryCaseSchema = z.object({
  memberId: z.string().uuid(),
  allegation: z.string().min(20, 'Describe the allegation'),
  details: z.string().min(50, 'Provide full details').optional(),
  complainantId: z.string().uuid().optional(),
});
export type DisciplinaryCaseInput = z.infer<typeof disciplinaryCaseSchema>;

// ── Transfer Schema ───────────────────────────────────────────
export const shareTransferSchema = z.object({
  fromMemberId: z.string().uuid(),
  toMemberId: z.string().uuid(),
  units: z.number().positive('Units must be positive'),
  pricePerUnit: ugxAmount,
  isExternal: z.boolean().default(false),
  notes: z.string().optional(),
}).refine(d => d.fromMemberId !== d.toMemberId, {
  message: 'Cannot transfer to yourself',
  path: ['toMemberId'],
});
export type ShareTransferInput = z.infer<typeof shareTransferSchema>;

// ── Withdrawal Schema ─────────────────────────────────────────
export const withdrawalSchema = z.object({
  memberId: z.string().uuid(),
  reason: z.string().min(20, 'Provide a reason for withdrawal'),
  notes: z.string().optional(),
});
export type WithdrawalInput = z.infer<typeof withdrawalSchema>;

// ── Document Upload Schema ────────────────────────────────────
export const documentUploadSchema = z.object({
  name: z.string().min(3, 'Document name required'),
  type: z.enum([
    'CONSTITUTION', 'MINUTES', 'FINANCIAL_STATEMENT', 'AUDIT_REPORT',
    'KYC', 'CONTRACT', 'SHARE_CERTIFICATE', 'INVESTMENT_REPORT',
    'AGM_DOCUMENT', 'LEGAL', 'POLICY', 'CORRESPONDENCE', 'OTHER',
  ]),
  category: z.string().optional(),
  description: z.string().optional(),
  tags: z.string().optional(), // comma-separated
  isPublic: z.boolean().default(false),
});
export type DocumentUploadInput = z.infer<typeof documentUploadSchema>;
