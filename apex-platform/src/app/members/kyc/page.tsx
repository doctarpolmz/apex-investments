'use client';
import { useState } from 'react';
import { Shield, CheckCircle, XCircle, Eye, Upload, AlertTriangle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate } from '@/utils/formatters';
import { StatusBadge, PageHeader, ConfirmDialog } from '@/components/shared';
import { AppLayout } from '@/components/layout/AppLayout';
import { toast } from 'sonner';

const MOCK_KYC = [
  {
    id: '1', memberName: 'David Kamya', memberNumber: 'AIS-0001',
    ninDoc: true, passportDoc: false, tinDoc: true, lc1Letter: true,
    photo: true, signedAgreement: true, constitutionAck: true,
    kycStatus: 'VERIFIED', verifiedBy: 'Secretary', verifiedAt: '2026-01-20',
  },
  {
    id: '2', memberName: 'Grace Achieng', memberNumber: 'AIS-0004',
    ninDoc: true, passportDoc: false, tinDoc: false, lc1Letter: true,
    photo: true, signedAgreement: true, constitutionAck: false,
    kycStatus: 'UNDER_REVIEW', verifiedBy: null, verifiedAt: null,
  },
  {
    id: '3', memberName: 'Paul Mugisha', memberNumber: 'AIS-0016',
    ninDoc: false, passportDoc: false, tinDoc: false, lc1Letter: false,
    photo: false, signedAgreement: false, constitutionAck: false,
    kycStatus: 'PENDING', verifiedBy: null, verifiedAt: null,
  },
];

type DocKey = 'ninDoc' | 'passportDoc' | 'tinDoc' | 'lc1Letter' | 'photo' | 'signedAgreement' | 'constitutionAck';

const DOC_LABELS: Record<DocKey, string> = {
  ninDoc: 'NIN / National ID',
  passportDoc: 'Passport',
  tinDoc: 'TIN Certificate',
  lc1Letter: 'LC1 Intro Letter',
  photo: 'Passport Photo',
  signedAgreement: 'Signed Agreement',
  constitutionAck: 'Constitution Ack.',
};

export default function KYCPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);

  const selected = MOCK_KYC.find(k => k.id === selectedId);
  const completeness = (k: typeof MOCK_KYC[0]) => {
    const docs: DocKey[] = ['ninDoc', 'photo', 'signedAgreement', 'constitutionAck'];
    return docs.filter(d => k[d]).length / docs.length * 100;
  };

  const stats = {
    total: MOCK_KYC.length,
    verified: MOCK_KYC.filter(k => k.kycStatus === 'VERIFIED').length,
    pending: MOCK_KYC.filter(k => k.kycStatus === 'PENDING').length,
    underReview: MOCK_KYC.filter(k => k.kycStatus === 'UNDER_REVIEW').length,
  };

  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader
          title="KYC Management"
          subtitle="Verify member identity documents and KYC compliance"
          icon={Shield}
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total KYC Records', value: stats.total, color: 'text-foreground' },
            { label: 'Verified', value: stats.verified, color: 'text-emerald-500' },
            { label: 'Under Review', value: stats.underReview, color: 'text-amber-500' },
            { label: 'Pending', value: stats.pending, color: 'text-red-500' },
          ].map(s => (
            <div key={s.label} className="apex-card p-4 text-center">
              <div className={cn('text-2xl font-bold', s.color)}>{s.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* KYC List */}
          <div className="lg:col-span-2 space-y-3">
            {MOCK_KYC.map(kyc => {
              const pct = completeness(kyc);
              return (
                <div
                  key={kyc.id}
                  onClick={() => setSelectedId(kyc.id === selectedId ? null : kyc.id)}
                  className={cn('apex-card p-5 cursor-pointer hover:shadow-md transition-all',
                    selectedId === kyc.id && 'border-apex-gold/50 ring-1 ring-apex-gold/30')}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center font-bold">
                        {kyc.memberName.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-sm">{kyc.memberName}</div>
                        <div className="text-xs font-mono text-muted-foreground">{kyc.memberNumber}</div>
                      </div>
                    </div>
                    <StatusBadge status={kyc.kycStatus} />
                  </div>

                  {/* Document checklist */}
                  <div className="mt-4 grid grid-cols-4 gap-1.5">
                    {(Object.keys(DOC_LABELS) as DocKey[]).map(doc => (
                      <div key={doc}
                        className={cn('flex items-center gap-1 text-[10px] px-1.5 py-1 rounded',
                          kyc[doc] ? 'bg-emerald-500/10 text-emerald-500' : 'bg-muted text-muted-foreground')}>
                        {kyc[doc]
                          ? <CheckCircle className="h-2.5 w-2.5 flex-shrink-0" />
                          : <AlertTriangle className="h-2.5 w-2.5 flex-shrink-0" />}
                        <span className="truncate">{DOC_LABELS[doc]}</span>
                      </div>
                    ))}
                  </div>

                  {/* Completeness bar */}
                  <div className="mt-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Document Completeness</span>
                      <span className="font-medium">{pct.toFixed(0)}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className={cn('h-full rounded-full transition-all',
                          pct === 100 ? 'bg-emerald-500' : pct >= 75 ? 'bg-apex-gold' : 'bg-amber-500')}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {kyc.kycStatus === 'UNDER_REVIEW' && (
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={e => { e.stopPropagation(); setSelectedId(kyc.id); setVerifyOpen(true); }}
                        className="flex-1 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-500"
                      >
                        <CheckCircle className="h-3.5 w-3.5 inline mr-1" /> Verify KYC
                      </button>
                      <button
                        onClick={e => { e.stopPropagation(); setSelectedId(kyc.id); setRejectOpen(true); }}
                        className="flex-1 py-1.5 rounded-lg border border-red-500/30 text-red-500 text-xs font-medium hover:bg-red-500/10"
                      >
                        <XCircle className="h-3.5 w-3.5 inline mr-1" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Detail panel */}
          <div className="apex-card p-5">
            {selected ? (
              <div className="space-y-4">
                <h3 className="font-semibold">KYC Detail — {selected.memberName}</h3>
                <div className="space-y-3">
                  {(Object.keys(DOC_LABELS) as DocKey[]).map(doc => (
                    <div key={doc} className="flex items-center justify-between py-2 border-b last:border-0">
                      <span className="text-sm">{DOC_LABELS[doc]}</span>
                      <div className="flex items-center gap-2">
                        {selected[doc] ? (
                          <>
                            <StatusBadge status="VERIFIED" size="xs" />
                            <button className="p-1 rounded hover:bg-muted text-muted-foreground">
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                          </>
                        ) : (
                          <>
                            <StatusBadge status="PENDING" size="xs" />
                            <button className="p-1 rounded hover:bg-muted text-muted-foreground">
                              <Upload className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {selected.verifiedAt && (
                  <div className="p-3 rounded-lg bg-emerald-500/10 text-xs text-emerald-500">
                    Verified by {selected.verifiedBy} on {formatDate(selected.verifiedAt)}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-center">
                <Shield className="h-10 w-10 text-muted-foreground/20 mb-3" />
                <p className="text-sm text-muted-foreground">Select a member to view KYC details</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={verifyOpen}
        onClose={() => setVerifyOpen(false)}
        onConfirm={() => { toast.success(`KYC verified for ${selected?.memberName}`); setVerifyOpen(false); }}
        title={`Verify KYC for ${selected?.memberName}?`}
        description="Confirming this will mark all documents as verified and update the member's KYC status."
        confirmLabel="Confirm Verification"
      />
      <ConfirmDialog
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        onConfirm={() => { toast.error(`KYC rejected for ${selected?.memberName}`); setRejectOpen(false); }}
        title={`Reject KYC for ${selected?.memberName}?`}
        description="The member will be notified to resubmit their documents."
        confirmLabel="Reject KYC"
        variant="danger"
      />
    </AppLayout>
  );
}
