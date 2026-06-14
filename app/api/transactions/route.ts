import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized. Harap login terlebih dahulu.' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const cabangId = (session.user as any).cabangId;
    const tokoId = (session.user as any).tokoId;

    if (!cabangId) {
      return NextResponse.json({ error: 'Akun Anda tidak terikat dengan cabang manapun. Transaksi ditolak.' }, { status: 400 });
    }

    const { items, metodeBayar } = await req.json();

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Keranjang belanja kosong.' }, { status: 400 });
    }

    if (!metodeBayar || !['CASH', 'CARD', 'EWALLET'].includes(metodeBayar)) {
      return NextResponse.json({ error: 'Metode pembayaran tidak valid.' }, { status: 400 });
    }

    const transaction = await prisma.$transaction(async (tx) => {
      let totalTransactionAmount = 0;
      const transactionItemsToCreate = [];

      for (const item of items) {
        const { productId, quantity } = item;
        const qtyToBuy = parseInt(quantity);

        if (!productId || qtyToBuy <= 0) {
          throw new Error('Kuantitas produk tidak valid.');
        }

        const product = await tx.product.findFirst({
          where: { id: productId, tokoId },
        });

        if (!product) {
          throw new Error(`Produk dengan ID ${productId} tidak ditemukan.`);
        }

        const stockEntry = await tx.stokPerCabang.findUnique({
          where: {
            productId_cabangId: {
              productId,
              cabangId,
            },
          },
        });

        if (!stockEntry || stockEntry.quantity < qtyToBuy) {
          throw new Error(`Stok produk "${product.name}" tidak mencukupi di cabang Anda (Stok tersedia: ${stockEntry ? stockEntry.quantity : 0}).`);
        }

        await tx.stokPerCabang.update({
          where: {
            productId_cabangId: {
              productId,
              cabangId,
            },
          },
          data: {
            quantity: stockEntry.quantity - qtyToBuy,
          },
        });

        const lineTotal = qtyToBuy * product.hargaJual;
        totalTransactionAmount += lineTotal;

        transactionItemsToCreate.push({
          productId,
          quantity: qtyToBuy,
          hargaJual: product.hargaJual,
          hargaBeli: product.hargaBeli,
        });
      }

      const createdTransaction = await tx.transaction.create({
        data: {
          total: totalTransactionAmount,
          metodeBayar,
          userId,
          cabangId,
          tokoId,
          items: {
            create: transactionItemsToCreate,
          },
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
          cabang: true,
          user: true,
          toko: true,
        },
      });

      return createdTransaction;
    });

    return NextResponse.json(transaction);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
