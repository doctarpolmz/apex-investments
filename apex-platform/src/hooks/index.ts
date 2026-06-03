// Apex Investment Syndicate Platform — Hooks barrel export
export { useAuth, useRequireAuth } from './useAuth';
export { useSync } from './useSync';
export { useMembers, useMember, useCreateMember, useUpdateMember, useMemberStats } from './useMembers';
export { useElections, useElection, useElectionRealtime, useCastVote, useCreateElection, useHasVoted } from './useElection';
export { useLatestNAV, useNAVHistory, useContributions, useRecordContribution, usePenalties, useFinancialSummary } from './useFinance';
export { useMeetings, useMeeting, useCreateMeeting, useRecordAttendance, useUpcomingMeetings } from './useMeetings';
export { useInvestments, useInvestmentProposals, usePortfolioSummary, useSubmitProposal } from './useInvestments';
export { useNotifications, useSendNotification } from './useNotifications';
export { useDocuments, useUploadDocument, useDeleteDocument } from './useDocuments';
export { useAuditLogs, writeAuditLog, verifyAuditLogIntegrity } from './useAudit';
export { useCommittees, useResolutions, useCreateResolution, useUpdateResolutionResult, useConstitutionalProvisions } from './useGovernance';
export { useWithdrawals, useCreateWithdrawal, useMarkInstallmentPaid } from './useWithdrawals';
export { useConflictDeclarations, useDeclareConflict, useDisciplinaryCases, useCreateDisciplinaryCase, useUpdateDisciplinaryCase, useComplianceReport } from './useCompliance';
