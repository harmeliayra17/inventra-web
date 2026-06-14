import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { tokoName, tokoAddress, tokoPhone, name, username, password } = await req.json();

    if (!tokoName || !username || !password) {
      return NextResponse.json({ error: 'Nama perusahaan, username, dan password wajib diisi' }, { status: 400 });
    }

    const existingToko = await prisma.toko.findUnique({ where: { name: tokoName } });
    if (existingToko) {
      return NextResponse.json({ error: 'Nama perusahaan sudah terdaftar' }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({ where: { username } });
    if (existingUser) {
      return NextResponse.json({ error: 'Username sudah digunakan' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await prisma.$transaction(async (tx) => {
      const toko = await tx.toko.create({
        data: {
          name: tokoName,
          address: tokoAddress,
          phone: tokoPhone,
        },
      });

      const user = await tx.user.create({
        data: {
          name,
          username,
          password: hashedPassword,
          role: 'ADMIN',
          tokoId: toko.id,
        },
      });

      return { toko, user };
    });

    return NextResponse.json({ success: true, companyId: result.toko.id });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
