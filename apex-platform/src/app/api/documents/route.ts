import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import { documentUploadSchema } from '@/lib/validators';
import { generateId } from '@/lib/utils';

// GET /api/documents
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type');
  const category = searchParams.get('category');
  const search = searchParams.get('search');

  let query = supabase
    .from('documents')
    .select('*, uploader:users(full_name, email)')
    .eq('status', 'ACTIVE')
    .order('created_at', { ascending: false });

  if (type) query = query.eq('type', type);
  if (category) query = query.eq('category', category);
  if (search) query = query.ilike('name', `%${search}%`);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}

// POST /api/documents — register document metadata after upload
export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = documentUploadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
  }

  const tags = parsed.data.tags ? parsed.data.tags.split(',').map(t => t.trim()).filter(Boolean) : [];

  const { data, error } = await supabase
    .from('documents')
    .insert({
      id: generateId(),
      name: parsed.data.name,
      type: parsed.data.type,
      category: parsed.data.category,
      description: parsed.data.description,
      tags,
      is_public: parsed.data.isPublic,
      file_url: body.fileUrl,
      file_size: body.fileSize,
      mime_type: body.mimeType,
      version: 1,
      status: 'ACTIVE',
      uploaded_by: body.uploadedBy,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data }, { status: 201 });
}

// DELETE /api/documents — archive document
export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  const { error } = await supabase
    .from('documents')
    .update({ status: 'ARCHIVED' })
    .eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ message: 'Document archived' });
}
