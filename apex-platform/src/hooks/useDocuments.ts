'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import { generateId } from '@/lib/utils';
import { toast } from 'sonner';
import type { Document, DocumentType } from '@/types';

export function useDocuments(type?: DocumentType, category?: string) {
  return useQuery({
    queryKey: ['documents', type, category],
    queryFn: async (): Promise<Document[]> => {
      let query = supabase
        .from('documents')
        .select('*, uploader:users(full_name)')
        .eq('status', 'ACTIVE')
        .order('created_at', { ascending: false });
      if (type) query = query.eq('type', type);
      if (category) query = query.eq('category', category);
      const { data } = await query;
      return (data ?? []).map((d: Record<string, unknown>) => ({
        ...d,
        uploaderName: (d.uploader as { full_name: string })?.full_name,
      })) as Document[];
    },
    staleTime: 60_000,
  });
}

export function useUploadDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      file: File;
      name: string;
      type: DocumentType;
      category?: string;
      description?: string;
      tags?: string[];
      isPublic?: boolean;
      uploadedBy?: string;
    }) => {
      // Upload file to Supabase Storage
      const ext = data.file.name.split('.').pop();
      const path = `${data.type.toLowerCase()}/${generateId()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('apex-documents')
        .upload(path, data.file, { upsert: false });
      if (uploadError) throw new Error(uploadError.message);

      // Get public URL
      const { data: urlData } = supabase.storage.from('apex-documents').getPublicUrl(path);

      // Insert document record
      const { data: doc, error } = await supabase.from('documents').insert({
        id: generateId(),
        name: data.name,
        type: data.type,
        category: data.category,
        description: data.description,
        file_url: urlData.publicUrl,
        file_size: data.file.size,
        mime_type: data.file.type,
        version: 1,
        tags: data.tags ?? [],
        is_public: data.isPublic ?? false,
        uploaded_by: data.uploadedBy,
        status: 'ACTIVE',
      }).select().single();

      if (error) throw new Error(error.message);
      return doc as Document;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['documents'] });
      toast.success('Document uploaded successfully');
    },
    onError: (err) => toast.error(`Upload failed: ${err.message}`),
  });
}

export function useDeleteDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await supabase.from('documents').update({ status: 'ARCHIVED' }).eq('id', id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['documents'] });
      toast.success('Document archived');
    },
  });
}

// Download document and log access in audit
export async function downloadDocument(doc: Document, userId?: string) {
  // Log access
  await supabase.from('audit_logs').insert({
    user_id: userId,
    action: 'VIEW',
    module: 'DOCUMENT',
    entity_type: 'Document',
    entity_id: doc.id,
    timestamp: new Date().toISOString(),
  });

  // Trigger download
  const a = document.createElement('a');
  a.href = doc.fileUrl;
  a.download = doc.name;
  a.target = '_blank';
  a.click();
}
