import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { role, id: userId, cabangId, tokoId } = session.user as any;

    if (role === 'ADMIN') {
      const topSold = await prisma.transactionItem.groupBy({
        where: {
          transaction: {
            tokoId
          }
        },
        by: ['productId'],
        _sum: {
          quantity: true,
        },
        orderBy: {
          _sum: {
            quantity: 'desc',
          },
        },
        take: 4,
      });

      const fastMovingItems = [];
      for (const item of topSold) {
        const product = await prisma.product.findFirst({
          where: { id: item.productId, tokoId },
          select: { name: true, sku: true, hargaJual: true },
        });
        if (product) {
          fastMovingItems.push({
            name: product.name,
            sku: product.sku,
            quantitySold: item._sum.quantity || 0,
            price: product.hargaJual,
          });
        }
      }

      return NextResponse.json({ role, fastMovingItems });
    } else {
      const branch = cabangId
        ? await prisma.cabang.findFirst({ where: { id: cabangId, tokoId } })
        : null;

      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);

      const todayTransactions = await prisma.transaction.findMany({
        where: {
          userId: userId,
          tokoId: tokoId,
          createdAt: {
            gte: startOfToday,
          },
        },
      });

      const todaySalesAmount = todayTransactions.reduce((acc, curr) => acc + curr.total, 0);
      const todayTransactionsCount = todayTransactions.length;

      return NextResponse.json({
        role,
        branchName: branch ? branch.name : 'Belum ditugaskan',
        todayTransactionsCount,
        todaySalesAmount,
      });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
