'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import { generateId } from '@/lib/utils';
import { toast } from 'sonner';

export function useConflictDeclarations() {
  return useQuery({
    queryKey: ['conflicts'],
    queryFn: async () => {
      const { data } = await supabase
        .from('conflicts')
        .select('*, member:members(full_name, member_number), meeting:meetings(title)')
        .order('declared_at', { ascending: false });
      return data ?? [];
    },
  });
}

export function useDeclareConflict() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      memberId: string;
      matter: string;
      description: string;
      relationship: string;
      meetingId?: string;
    }) => {
      const { data: conflict, error } = await supabase
        .from('conflicts')
        .insert({ ...data, id: generateId(), status: 'DECLARED', declared_at: new Date().toISOString() })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return conflict;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['conflicts'] });
      toast.success('Conflict of interest declared and logged');
    },
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });
}

export function useDisciplinaryCases() {
  return useQuery({
    queryKey: ['disciplinary'],
    queryFn: async () => {
      const { data } = await supabase
        .from('disciplinary_cases')
        .select('*, member:members(full_name, member_number)')
        .order('created_at', { ascending: false });
      return data ?? [];
    },
  });
}

export function useCreateDisciplinaryCase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      memberId: string;
      allegation: string;
      details?: string;
      complainantId?: string;
    }) => {
      const { count } = await supabase
        .from('disciplinary_cases')
        .select('*', { count: 'exact', head: true });

      const caseNumber = `DISC-${new Date().getFullYear()}-${String((count ?? 0) + 1).padStart(3, '0')}`;

      const { data: case_, error } = await supabase
        .from('disciplinary_cases')
        .insert({
          ...data,
          id: generateId(),
          case_number: caseNumber,
          status: 'COMPLAINT_RECEIVED',
          appeal_filed: false,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return case_;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['disciplinary'] });
      toast.success('Disciplinary case opened');
    },
  });
}

export function useUpdateDisciplinaryCase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: string;
      status?: string;
      determination?: string;
      sanction?: string;
      hearingDate?: string;
    }) => {
      const { error } = await supabase
        .from('disciplinary_cases')
        .update({ ...data, updated_at: new Date().toISOString() })
        .eq('id', data.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['disciplinary'] });
      toast.success('Case updated');
    },
  });
}

// Ethics and compliance monitoring
export function useComplianceReport() {
  return useQuery({
    queryKey: ['compliance-report'],
    queryFn: async () => {
      const [conflicts, disciplinary, penalties, members] = await Promise.all([
        supabase.from('conflicts').select('status').eq('status', 'DECLARED'),
        supabase.from('disciplinary_cases').select('status').neq('status', 'CLOSED'),
        supabase.from('penalties').select('amount').eq('status', 'OUTSTANDING'),
        supabase.from('members').select('good_standing, status').eq('status', 'ACTIVE'),
      ]);

      const active = members.data?.length ?? 0;
      const goodStanding = members.data?.filter(m => m.good_standing).length ?? 0;
      const totalPenalties = (penalties.data ?? []).reduce((s: number, p: { amount: number }) => s + p.amount, 0);

      return {
        openConflicts: conflicts.data?.length ?? 0,
        openDisciplinary: disciplinary.data?.length ?? 0,
        outstandingPenalties: totalPenalties,
        goodStandingRate: active > 0 ? (goodStanding / active) * 100 : 0,
        complianceScore: Math.max(0, 100 - ((conflicts.data?.length ?? 0) * 5) - ((disciplinary.data?.length ?? 0) * 10)),
      };
    },
    staleTime: 60_000,
  });
}
