import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    const { role, cabangId, tokoId } = session.user as any;
    const { searchParams } = new URL(req.url);
    const filterCabangId = searchParams.get('cabangId');

    let queryWhere: any = { tokoId };

    if (role === 'STAFF') {
      if (!cabangId) {
        return NextResponse.json({ error: 'Kasir tidak terasosiasi dengan cabang.' }, { status: 400 });
      }
      queryWhere.cabangId = cabangId;
    } else if (role === 'ADMIN' && filterCabangId) {
      queryWhere.cabangId = filterCabangId;
    }

    const transactions = await prisma.transaction.findMany({
      where: queryWhere,
      include: {
        items: {
          include: {
            product: {
              select: {
                name: true,
                sku: true,
              },
            },
          },
        },
        cabang: {
          select: {
            name: true,
          },
        },
        user: {
          select: {
            name: true,
            username: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(transactions);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
