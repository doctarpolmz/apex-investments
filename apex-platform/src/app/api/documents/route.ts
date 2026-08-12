import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateId } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    const where: Record<string, unknown> = { status: 'ACTIVE' };
    if (type) where.type = type;
    if (category) where.category = category;
    if (search) where.name = { contains: search };

    const data = await prisma.document.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { uploader: { select: { fullName: true, email: true } } },
    });

    return NextResponse.json({ data });
  } catch (err) {
    console.error('Documents GET error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const tags = body.tags
      ? (typeof body.tags === 'string' ? body.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : body.tags)
      : [];

    const doc = await prisma.document.create({
      data: {
        id: generateId(),
        name: body.name,
        type: body.type,
        category: body.category,
        description: body.description,
        fileUrl: body.fileUrl ?? '#',
        fileSize: body.fileSize ?? null,
        mimeType: body.mimeType ?? null,
        tags,
        isPublic: body.isPublic ?? false,
        version: 1,
        status: 'ACTIVE',
        uploadedBy: body.uploadedBy ?? null,
      },
    });

    return NextResponse.json({ data: doc }, { status: 201 });
  } catch (err) {
    console.error('Documents POST error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json();
    await prisma.document.update({ where: { id }, data: { status: 'ARCHIVED' } });
    return NextResponse.json({ message: 'Document archived' });
  } catch (err) {
    console.error('Documents DELETE error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
