import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const tokoId = (session.user as any).tokoId;

    const categories = await prisma.kategori.findMany({
      where: { tokoId },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(categories);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const tokoId = (session.user as any).tokoId;

    const { name } = await req.json();
    if (!name) return NextResponse.json({ error: 'Nama kategori wajib diisi' }, { status: 400 });

    const existing = await prisma.kategori.findFirst({
      where: { name, tokoId },
    });
    if (existing) return NextResponse.json({ error: 'Kategori sudah ada' }, { status: 400 });

    const category = await prisma.kategori.create({
      data: { name, tokoId },
    });
    return NextResponse.json(category);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const tokoId = (session.user as any).tokoId;

    const { id, name } = await req.json();
    if (!id || !name) return NextResponse.json({ error: 'ID dan Nama kategori wajib diisi' }, { status: 400 });

    const existing = await prisma.kategori.findFirst({
      where: { id, tokoId },
    });
    if (!existing) return NextResponse.json({ error: 'Kategori tidak ditemukan' }, { status: 404 });

    const category = await prisma.kategori.update({
      where: { id },
      data: { name },
    });
    return NextResponse.json(category);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const role = (session.user as any).role;
    if (role === 'STAFF') {
      return NextResponse.json({ error: 'Hanya Owner yang diperbolehkan menghapus kategori' }, { status: 403 });
    }
    const tokoId = (session.user as any).tokoId;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID kategori wajib disertakan' }, { status: 400 });

    const existing = await prisma.kategori.findFirst({
      where: { id, tokoId },
    });
    if (!existing) return NextResponse.json({ error: 'Kategori tidak ditemukan' }, { status: 404 });

    await prisma.product.updateMany({
      where: { kategoriId: id, tokoId },
      data: { kategoriId: null },
    });

    await prisma.kategori.delete({
      where: { id },
    });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
