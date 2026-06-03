'use client';
import { useState } from 'react';
import { ClipboardList, CheckCircle, XCircle, Eye, Clock, Users, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate } from '@/utils/formatters';
import { StatusBadge, ConfirmDialog, PageHeader } from '@/components/shared';
import { AppLayout } from '@/components/layout/AppLayout';
import { toast } from 'sonner';

const MOCK_APPLICATIONS = [
  { id: '1', fullName: 'Jane Amara', email: 'jamara@example.com', phone: '+256772000001', nin: 'CM9XXXXXXXXXXXX001', sponsorName: 'David Kamya', submittedAt: '2026-05-10', status: 'UNDER_REVIEW', kycComplete: true, notes: '' },
  { id: '2', fullName: 'Paul Mugisha', email: 'pmugisha@example.com', phone: '+256772000002', nin: 'CM9XXXXXXXXXXXX002', sponsorName: 'Sarah Nakato', submittedAt: '2026-05-15', status: 'UNDER_REVIEW', kycComplete: false, notes: '' },
  { id: '3', fullName: 'Agnes Nalwanga', email: 'analwanga@example.com', phone: '+256772000003', nin: 'CM9XXXXXXXXXXXX003', sponsorName: 'Robert Ssemakula', submittedAt: '2026-04-20', status: 'APPLICANT', kycComplete: true, notes: '' },
  { id: '4', fullName: 'John Okot', email: 'jokot@example.com', phone: '+256772000004', nin: '', sponsorName: 'Grace Achieng', submittedAt: '2026-03-05', status: 'PROBATIONARY', kycComplete: true, notes: 'Approved at April meeting' },
];

export default function MemberApplicationsPage() {
  const [selected, setSelected] = useState<typeof MOCK_APPLICATIONS[0] | null>(null);
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);

  const handleApprove = () => {
    toast.success(`${selected?.fullName} approved for probationary membership`);
    setApproveOpen(false);
    setSelected(null);
  };

  const handleReject = () => {
    toast.success(`${selected?.fullName}'s application rejected`);
    setRejectOpen(false);
    setSelected(null);
  };

  const statusCounts = {
    total: MOCK_APPLICATIONS.length,
    underReview: MOCK_APPLICATIONS.filter(a => a.status === 'UNDER_REVIEW').length,
    applicant: MOCK_APPLICATIONS.filter(a => a.status === 'APPLICANT').length,
    approved: MOCK_APPLICATIONS.filter(a => a.status === 'PROBATIONARY').length,
  };

  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader
          title="Membership Applications"
          subtitle="Review, vet, and approve new member applications"
          icon={ClipboardList}
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Applications', value: statusCounts.total, color: 'text-foreground', icon: Users },
            { label: 'Under Review', value: statusCounts.underReview, color: 'text-amber-500', icon: Clock },
            { label: 'Awaiting KYC', value: statusCounts.applicant, color: 'text-blue-500', icon: Filter },
            { label: 'Approved (Probationary)', value: statusCounts.approved, color: 'text-emerald-500', icon: CheckCircle },
          ].map(s => (
            <div key={s.label} className="apex-card p-4 flex items-center gap-3">
              <s.icon className={cn('h-5 w-5 flex-shrink-0', s.color)} />
              <div>
                <div className={cn('text-xl font-bold', s.color)}>{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="apex-card overflow-hidden">
          <div className="p-5 border-b">
            <h3 className="font-semibold">Applications Queue</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Per the Constitution, all applications require committee review and member vote</p>
          </div>
          <div className="divide-y">
            {MOCK_APPLICATIONS.map(app => (
              <div key={app.id} className="p-5">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-sm">{app.fullName.charAt(0)}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-semibold text-sm">{app.fullName}</h3>
                      <StatusBadge status={app.status} size="xs" />
                      {!app.kycComplete && (
                        <span className="text-[10px] text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full">KYC Incomplete</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span>{app.email}</span>
                      <span>{app.phone}</span>
                      <span>Sponsored by: <strong>{app.sponsorName}</strong></span>
                      <span>Submitted: {formatDate(app.submittedAt)}</span>
                    </div>
                    {app.notes && <div className="text-xs text-emerald-500 mt-1">{app.notes}</div>}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={() => setSelected(app)}
                      className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground">
                      <Eye className="h-4 w-4" />
                    </button>
                    {(app.status === 'UNDER_REVIEW' || app.status === 'APPLICANT') && (
                      <>
                        <button
                          onClick={() => { setSelected(app); setApproveOpen(true); }}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-500"
                        >
                          <CheckCircle className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => { setSelected(app); setRejectOpen(true); }}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-red-500/30 text-red-500 hover:bg-red-500/10"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={approveOpen}
        onClose={() => setApproveOpen(false)}
        onConfirm={handleApprove}
        title={`Approve ${selected?.fullName}?`}
        description="This will grant probationary membership for 3 months, after which voting rights can be activated. The member will receive a welcome notification."
        confirmLabel="Approve for Probation"
        variant="default"
      />
      <ConfirmDialog
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        onConfirm={handleReject}
        title={`Reject ${selected?.fullName}'s application?`}
        description="The applicant will be notified that their application was unsuccessful. This action is logged in the audit trail."
        confirmLabel="Reject Application"
        variant="danger"
      />
    </AppLayout>
  );
}
