'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { calculateWithdrawalInstallments, calculateWithdrawalDates } from '@/utils/calculations';
import { toast } from 'sonner';

export function useWithdrawals() {
  return useQuery({
    queryKey: ['withdrawals'],
    queryFn: async () => {
      const res = await fetch('/api/withdrawals');
      if (!res.ok) return [];
      return (await res.json()).data ?? [];
    },
  });
}

export function useCreateWithdrawal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { memberId: string; reason: string; notes?: string }) => {
      const res = await fetch('/api/withdrawals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? 'Failed');
      return (await res.json()).data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['withdrawals'] });
      qc.invalidateQueries({ queryKey: ['members'] });
      toast.success('Withdrawal notice lodged. 90-day period begins today.');
    },
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });
}

export function useMarkInstallmentPaid() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { withdrawalId: string; installmentNumber: 1 | 2 | 3 }) => {
      const res = await fetch(`/api/withdrawals/${data.withdrawalId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ installmentNumber: data.installmentNumber }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? 'Failed');
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['withdrawals'] });
      toast.success('Instalment marked as paid');
    },
  });
}
