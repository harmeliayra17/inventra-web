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

    const branches = await prisma.cabang.findMany({
      where: { tokoId },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(branches);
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

    const { name, address } = await req.json();
    if (!name) return NextResponse.json({ error: 'Nama cabang wajib diisi' }, { status: 400 });

    const existing = await prisma.cabang.findFirst({
      where: { name, tokoId },
    });
    if (existing) return NextResponse.json({ error: 'Nama cabang sudah digunakan' }, { status: 400 });

    const branch = await prisma.cabang.create({
      data: { name, address, tokoId },
    });
    return NextResponse.json(branch);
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

    const { id, name, address } = await req.json();
    if (!id || !name) return NextResponse.json({ error: 'ID dan Nama cabang wajib diisi' }, { status: 400 });

    const existing = await prisma.cabang.findFirst({
      where: { id, tokoId },
    });
    if (!existing) return NextResponse.json({ error: 'Cabang tidak ditemukan' }, { status: 404 });

    const branch = await prisma.cabang.update({
      where: { id },
      data: { name, address },
    });
    return NextResponse.json(branch);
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
    const tokoId = (session.user as any).tokoId;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID cabang wajib disertakan' }, { status: 400 });

    const existing = await prisma.cabang.findFirst({
      where: { id, tokoId },
    });
    if (!existing) return NextResponse.json({ error: 'Cabang tidak ditemukan' }, { status: 404 });

    await prisma.stokPerCabang.deleteMany({ where: { cabangId: id } });
    await prisma.cabang.delete({
      where: { id },
    });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
