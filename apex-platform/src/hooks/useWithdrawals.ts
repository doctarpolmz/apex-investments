'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import { generateId } from '@/lib/utils';
import { calculateWithdrawalInstallments, calculateWithdrawalDates } from '@/utils/calculations';
import { toast } from 'sonner';

// ── Withdrawals ───────────────────────────────────────────────
export function useWithdrawals() {
  return useQuery({
    queryKey: ['withdrawals'],
    queryFn: async () => {
      const { data } = await supabase
        .from('withdrawals')
        .select('*, member:members(full_name, member_number, email)')
        .order('created_at', { ascending: false });
      return data ?? [];
    },
  });
}

export function useCreateWithdrawal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { memberId: string; reason: string; notes?: string }) => {
      // Get member's current units
      const { data: unitHolding } = await supabase
        .from('units')
        .select('units')
        .eq('member_id', data.memberId)
        .single();

      const { data: latestNav } = await supabase
        .from('nav_records')
        .select('unit_value')
        .order('record_date', { ascending: false })
        .limit(1)
        .single();

      const units = unitHolding?.units ?? 0;
      const unitValue = latestNav?.unit_value ?? 100000;
      const totalAmount = units * unitValue;
      const deductions = 20000; // processing fee
      const netPayable = totalAmount - deductions;
      const installments = calculateWithdrawalInstallments(netPayable);
      const dates = calculateWithdrawalDates(new Date());

      const { data: withdrawal, error } = await supabase
        .from('withdrawals')
        .insert({
          id: generateId(),
          member_id: data.memberId,
          notice_date: new Date().toISOString().split('T')[0],
          notice_end_date: dates.noticeEndDate.toISOString().split('T')[0],
          status: 'NOTICE_PERIOD',
          total_units: units,
          total_amount: totalAmount,
          deductions,
          net_payable: netPayable,
          installment_1: installments.installment1,
          installment_1_date: dates.installment1Date.toISOString().split('T')[0],
          installment_2: installments.installment2,
          installment_2_date: dates.installment2Date.toISOString().split('T')[0],
          installment_3: installments.installment3,
          installment_3_date: dates.installment3Date.toISOString().split('T')[0],
          reason: data.reason,
          notes: data.notes,
        })
        .select()
        .single();

      if (error) throw new Error(error.message);

      // Update member status to reflect withdrawal notice
      await supabase
        .from('members')
        .update({ status: 'WITHDRAWN' })
        .eq('id', data.memberId);

      return withdrawal;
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
      const field = `installment_${data.installmentNumber}_paid`;
      await supabase
        .from('withdrawals')
        .update({ [field]: true })
        .eq('id', data.withdrawalId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['withdrawals'] });
      toast.success('Instalment marked as paid');
    },
  });
}
