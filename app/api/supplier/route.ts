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

    const suppliers = await prisma.supplier.findMany({
      where: { tokoId },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(suppliers);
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

    const { name, contact } = await req.json();
    if (!name) return NextResponse.json({ error: 'Nama supplier wajib diisi' }, { status: 400 });

    const existing = await prisma.supplier.findFirst({
      where: { name, tokoId },
    });
    if (existing) return NextResponse.json({ error: 'Supplier sudah ada' }, { status: 400 });

    const supplier = await prisma.supplier.create({
      data: { name, contact, tokoId },
    });
    return NextResponse.json(supplier);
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

    const { id, name, contact } = await req.json();
    if (!id || !name) return NextResponse.json({ error: 'ID dan Nama supplier wajib diisi' }, { status: 400 });

    const existing = await prisma.supplier.findFirst({
      where: { id, tokoId },
    });
    if (!existing) return NextResponse.json({ error: 'Supplier tidak ditemukan' }, { status: 404 });

    const supplier = await prisma.supplier.update({
      where: { id },
      data: { name, contact },
    });
    return NextResponse.json(supplier);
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
      return NextResponse.json({ error: 'Hanya Owner yang diperbolehkan menghapus supplier' }, { status: 403 });
    }
    const tokoId = (session.user as any).tokoId;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID supplier wajib disertakan' }, { status: 400 });

    const existing = await prisma.supplier.findFirst({
      where: { id, tokoId },
    });
    if (!existing) return NextResponse.json({ error: 'Supplier tidak ditemukan' }, { status: 404 });

    await prisma.product.updateMany({
      where: { supplierId: id, tokoId },
      data: { supplierId: null },
    });

    await prisma.supplier.delete({
      where: { id },
    });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
