// ============================================================
// APEX INVESTMENT SYNDICATE PLATFORM — SHARED TYPES
// ============================================================

export type UUID = string;
export type UGX = number;
export type Percentage = number;
export type ISODate = string;

// ── Auth & Users ─────────────────────────────────────────────
export type UserRole =
  | 'SUPER_ADMIN'
  | 'CHAIRPERSON'
  | 'VICE_CHAIRPERSON'
  | 'SECRETARY'
  | 'ASSISTANT_SECRETARY'
  | 'TREASURER'
  | 'INVESTMENT_OFFICER'
  | 'COMPLIANCE_OFFICER'
  | 'AUDITOR'
  | 'COMMITTEE_MEMBER'
  | 'PROBATIONARY_MEMBER'
  | 'ACTIVE_MEMBER'
  | 'VIEWER';

export interface AuthUser {
  id: UUID;
  email: string;
  fullName: string;
  role: UserRole;
  memberId?: UUID;
  avatarUrl?: string;
  mfaEnabled: boolean;
  permissions: string[];
}

export interface LoginCredentials {
  email: string;
  password: string;
  mfaToken?: string;
}

// ── Members ───────────────────────────────────────────────────
export type MemberStatus =
  | 'APPLICANT' | 'UNDER_REVIEW' | 'PROBATIONARY' | 'ACTIVE'
  | 'SUSPENDED' | 'EXPELLED' | 'WITHDRAWN' | 'DECEASED';

export type MemberCategory =
  | 'FOUNDING' | 'ACTIVE' | 'PROBATIONARY' | 'HONORARY'
  | 'SUSPENDED' | 'EXPELLED' | 'WITHDRAWN';

export interface Member {
  id: UUID;
  memberNumber: string;
  fullName: string;
  email: string;
  phone?: string;
  whatsapp?: string;
  nin?: string;
  tin?: string;
  passportNumber?: string;
  occupation?: string;
  employer?: string;
  address?: string;
  district?: string;
  memberCategory: MemberCategory;
  status: MemberStatus;
  joinDate: ISODate;
  probationEndDate?: ISODate;
  goodStanding: boolean;
  votingRightsActive: boolean;
  canHoldOffice: boolean;
  sponsorId?: UUID;
  sponsorName?: string;
  totalUnits?: number;
  totalContributed?: UGX;
  outstandingPenalties?: UGX;
  kycStatus?: 'PENDING' | 'VERIFIED' | 'REJECTED';
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface MemberKyc {
  id: UUID;
  memberId: UUID;
  ninDocumentUrl?: string;
  passportUrl?: string;
  tinDocumentUrl?: string;
  lc1LetterUrl?: string;
  photoUrl?: string;
  signedAgreementUrl?: string;
  kycStatus: 'PENDING' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED';
  verifiedBy?: string;
  verifiedAt?: ISODate;
}

// ── Finance ───────────────────────────────────────────────────
export type ContributionType = 'MONTHLY' | 'REGISTRATION_FEE' | 'TOPUP' | 'PENALTY_PAYMENT' | 'REINVESTMENT';
export type PaymentStatus = 'PENDING' | 'CONFIRMED' | 'FAILED' | 'REVERSED' | 'PARTIAL';

export interface Contribution {
  id: UUID;
  memberId: UUID;
  memberName?: string;
  type: ContributionType;
  amount: UGX;
  currency: string;
  period?: string;
  paymentDate?: ISODate;
  dueDate?: ISODate;
  status: PaymentStatus;
  paymentMethod?: string;
  reference?: string;
  bankRef?: string;
  unitsAllocated?: number;
  unitValueAtTime?: number;
  verifiedAt?: ISODate;
  createdAt: ISODate;
}

export interface Penalty {
  id: UUID;
  memberId: UUID;
  memberName?: string;
  type: 'LATE_PAYMENT' | 'MISSED_MEETING' | 'CONDUCT_VIOLATION' | 'ADMINISTRATIVE';
  amount: UGX;
  reason: string;
  period?: string;
  status: 'OUTSTANDING' | 'PAID' | 'WAIVED' | 'DISPUTED';
  dueDate?: ISODate;
  paidAt?: ISODate;
  waivedBy?: string;
  createdAt: ISODate;
}

export interface NavRecord {
  id: UUID;
  recordDate: ISODate;
  quarter: string;
  totalBankBalance: UGX;
  sovereignBondValue: UGX;
  propertyValue: UGX;
  otherAssetValue: UGX;
  totalLiabilities: UGX;
  totalNav: UGX;
  totalUnitsIssued: number;
  unitValue: number;
  calculatedBy?: string;
  createdAt: ISODate;
}

export interface UnitHolding {
  memberId: UUID;
  memberName?: string;
  units: number;
  percentageOwnership: Percentage;
  currentValue: UGX;
  votingWeight: Percentage;
}

export interface Dividend {
  id: UUID;
  financialYear: number;
  declaredDate: ISODate;
  totalNetProfit: UGX;
  reinvestAmount: UGX;
  distributedAmount: UGX;
  perUnitAmount: number;
  status: 'DECLARED' | 'DISTRIBUTED' | 'CANCELLED';
  payments?: DividendPayment[];
}

export interface DividendPayment {
  id: UUID;
  dividendId: UUID;
  memberId: UUID;
  memberName?: string;
  units: number;
  amount: UGX;
  status: 'PENDING' | 'PAID';
  paidAt?: ISODate;
}

export interface BankAccount {
  id: UUID;
  accountName: string;
  accountNumber: string;
  bankName: string;
  branch?: string;
  currency: string;
  balance: UGX;
  isPrimary: boolean;
  isActive: boolean;
}

export interface Transaction {
  id: UUID;
  reference: string;
  type: string;
  description: string;
  amount: UGX;
  direction: 'DEBIT' | 'CREDIT';
  status: string;
  accountId?: UUID;
  balanceBefore?: UGX;
  balanceAfter?: UGX;
  approvedBy?: string;
  notes?: string;
  createdAt: ISODate;
}

// ── Elections ─────────────────────────────────────────────────
export type ElectionType =
  | 'EXECUTIVE_ELECTION' | 'CONSTITUTIONAL_AMENDMENT' | 'INVESTMENT_APPROVAL'
  | 'MEMBER_ADMISSION' | 'DISCIPLINARY_VOTE' | 'GENERAL_POLL' | 'DISSOLUTION_VOTE';

export type ElectionStatus =
  | 'DRAFT' | 'NOMINATIONS_OPEN' | 'NOMINATIONS_CLOSED' | 'VOTING_OPEN'
  | 'VOTING_CLOSED' | 'COUNTING' | 'RESULTS_DECLARED' | 'APPEALED' | 'CANCELLED';

export type VotingMethod = 'SECRET_BALLOT' | 'SHOW_OF_HANDS' | 'UNITIZED' | 'PROXY' | 'DIGITAL';

export interface Election {
  id: UUID;
  title: string;
  type: ElectionType;
  status: ElectionStatus;
  meetingId?: UUID;
  description?: string;
  nominationStart?: ISODate;
  nominationEnd?: ISODate;
  votingStart?: ISODate;
  votingEnd?: ISODate;
  votingMethod: VotingMethod;
  quorumRequired?: Percentage;
  isAnonymous: boolean;
  allowProxy: boolean;
  electoralOfficer?: string;
  totalVotesCast: number;
  quorumMet?: boolean;
  result?: string;
  positions?: ElectionPosition[];
  createdAt: ISODate;
}

export interface ElectionPosition {
  id: UUID;
  electionId: UUID;
  title: string;
  description?: string;
  maxWinners: number;
  candidates?: Candidate[];
}

export interface Candidate {
  id: UUID;
  electionId: UUID;
  positionId?: UUID;
  positionTitle?: string;
  memberId: UUID;
  memberName: string;
  memberPhoto?: string;
  manifesto?: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';
  votesReceived: number;
  isWinner: boolean;
  rank?: number;
}

export interface VoteRecord {
  id: UUID;
  electionId: UUID;
  positionId?: UUID;
  voterId: UUID;
  candidateId?: UUID;
  choice?: string;
  votingWeight: number;
  castedAt: ISODate;
}

// ── Investments ───────────────────────────────────────────────
export type InvestmentCategory =
  | 'TREASURY_BOND' | 'TREASURY_BILL' | 'FIXED_DEPOSIT'
  | 'REAL_ESTATE_URBAN' | 'REAL_ESTATE_PERI_URBAN'
  | 'AGRICULTURAL_PROPERTY' | 'AGRIBUSINESS'
  | 'PRIVATE_EQUITY' | 'STARTUP_EQUITY' | 'JOINT_VENTURE' | 'OTHER';

export type ProposalStatus =
  | 'SUBMITTED' | 'UNDER_TECHNICAL_SCREENING' | 'UNDER_DUE_DILIGENCE'
  | 'PENDING_VOTE' | 'APPROVED' | 'REJECTED' | 'WITHDRAWN' | 'DEFERRED';

export interface InvestmentProposal {
  id: UUID;
  proposalNumber: string;
  title: string;
  category: InvestmentCategory;
  proposedBy: UUID;
  proposerName?: string;
  targetAsset: string;
  location?: string;
  description: string;
  capitalRequired: UGX;
  acquisitionCosts?: UGX;
  projectedROI?: Percentage;
  payoutFrequency?: string;
  primaryRisk?: string;
  mitigationStrategy?: string;
  status: ProposalStatus;
  submittedAt: ISODate;
  documents?: InvestmentDocument[];
}

export interface Investment {
  id: UUID;
  name: string;
  category: InvestmentCategory;
  description?: string;
  acquisitionDate: ISODate;
  acquisitionCost: UGX;
  currentValue?: UGX;
  lastValuationDate?: ISODate;
  status: 'ACTIVE' | 'UNDER_REVIEW' | 'DIVESTED' | 'IMPAIRED' | 'MATURED';
  navAllocation?: Percentage;
  actualROI?: Percentage;
  totalReturn?: UGX;
}

export interface InvestmentDocument {
  id: UUID;
  type: string;
  name: string;
  url: string;
  uploadedAt: ISODate;
}

// ── Meetings ──────────────────────────────────────────────────
export type MeetingType = 'MONTHLY_GENERAL' | 'AGM' | 'SGM' | 'EXECUTIVE' | 'COMMITTEE' | 'EMERGENCY';
export type MeetingStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'POSTPONED';

export interface Meeting {
  id: UUID;
  title: string;
  type: MeetingType;
  status: MeetingStatus;
  scheduledDate: ISODate;
  actualStartTime?: ISODate;
  venue?: string;
  virtualLink?: string;
  isHybrid: boolean;
  quorumAchieved?: boolean;
  quorumPercent?: Percentage;
  agendaItems?: AgendaItem[];
  attendanceCount?: number;
  createdAt: ISODate;
}

export interface AgendaItem {
  id: UUID;
  meetingId: UUID;
  order: number;
  title: string;
  description?: string;
  presenter?: string;
  duration?: number;
  status: string;
  actionItems?: ActionItem[];
}

export interface ActionItem {
  id: UUID;
  agendaItemId: UUID;
  title: string;
  assignedTo?: string;
  dueDate?: ISODate;
  status: string;
}

// ── Documents ─────────────────────────────────────────────────
export type DocumentType =
  | 'CONSTITUTION' | 'MINUTES' | 'FINANCIAL_STATEMENT' | 'AUDIT_REPORT'
  | 'KYC' | 'CONTRACT' | 'SHARE_CERTIFICATE' | 'INVESTMENT_REPORT'
  | 'AGM_DOCUMENT' | 'LEGAL' | 'POLICY' | 'CORRESPONDENCE' | 'OTHER';

export interface Document {
  id: UUID;
  name: string;
  type: DocumentType;
  category?: string;
  description?: string;
  fileUrl: string;
  fileSize?: number;
  mimeType?: string;
  version: number;
  tags: string[];
  uploadedBy?: string;
  uploaderName?: string;
  status: string;
  createdAt: ISODate;
}

// ── Compliance ────────────────────────────────────────────────
export interface ConflictDeclaration {
  id: UUID;
  memberId: UUID;
  memberName?: string;
  matter: string;
  description: string;
  relationship?: string;
  declaredAt: ISODate;
  meetingId?: UUID;
  status: string;
  resolution?: string;
}

export interface DisciplinaryCase {
  id: UUID;
  caseNumber: string;
  memberId: UUID;
  memberName?: string;
  complainantId?: UUID;
  allegation: string;
  details?: string;
  status: string;
  hearingDate?: ISODate;
  determination?: string;
  sanction?: string;
  appealDeadline?: ISODate;
  appealFiled: boolean;
  createdAt: ISODate;
}

// ── Notifications ─────────────────────────────────────────────
export interface AppNotification {
  id: UUID;
  userId: UUID;
  type: string;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  readAt?: ISODate;
  createdAt: ISODate;
}

// ── Dashboard / Analytics ─────────────────────────────────────
export interface DashboardMetrics {
  totalMembers: number;
  activeMembers: number;
  totalNAV: UGX;
  totalUnitsIssued: number;
  currentUnitValue: number;
  totalContributionsThisMonth: UGX;
  pendingPenalties: UGX;
  pendingInvestmentProposals: number;
  upcomingMeetings: number;
  openElections: number;
  portfolioGrowth: Percentage;
  membershipGrowth: Percentage;
}

export interface PortfolioSummary {
  totalNAV: UGX;
  assetAllocation: AssetAllocation[];
  monthlyReturns: MonthlyReturn[];
  topInvestments: Investment[];
}

export interface AssetAllocation {
  category: string;
  value: UGX;
  percentage: Percentage;
  target?: Percentage;
}

export interface MonthlyReturn {
  month: string;
  nav: UGX;
  return: Percentage;
}

// ── Sync / Offline ────────────────────────────────────────────
export type SyncStatus = 'ONLINE' | 'OFFLINE' | 'SYNCING' | 'ERROR';

export interface SyncState {
  status: SyncStatus;
  lastSyncAt?: ISODate;
  pendingChanges: number;
  conflicts: number;
  error?: string;
}

export interface OfflineQueueItem {
  id: UUID;
  action: string;
  entityType: string;
  entityId?: UUID;
  payload: Record<string, unknown>;
  timestamp: ISODate;
  attempts: number;
}

// ── API Responses ─────────────────────────────────────────────
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
  status: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface FilterOptions {
  search?: string;
  status?: string;
  category?: string;
  dateFrom?: ISODate;
  dateTo?: ISODate;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
