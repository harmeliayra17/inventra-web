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

    const products = await prisma.product.findMany({
      where: { tokoId },
      include: {
        kategori: true,
        supplier: true,
        stokEntries: {
          include: {
            cabang: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(products);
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
    const role = (session.user as any).role;
    const userCabangId = (session.user as any).cabangId;

    const { name, sku, hargaBeli, hargaJual, kategoriId, supplierId, stocks } = await req.json();

    if (!name || !sku || hargaBeli === undefined || hargaJual === undefined) {
      return NextResponse.json({ error: 'Nama, SKU, Harga Beli, dan Harga Jual wajib diisi' }, { status: 400 });
    }

    const existingName = await prisma.product.findFirst({ where: { name, tokoId } });
    if (existingName) return NextResponse.json({ error: 'Nama produk sudah digunakan' }, { status: 400 });

    const existingSku = await prisma.product.findFirst({ where: { sku, tokoId } });
    if (existingSku) return NextResponse.json({ error: 'SKU produk sudah digunakan' }, { status: 400 });

    const product = await prisma.$transaction(async (tx) => {
      const prod = await tx.product.create({
        data: {
          name,
          sku,
          hargaBeli: parseFloat(hargaBeli),
          hargaJual: parseFloat(hargaJual),
          kategoriId: kategoriId || null,
          supplierId: supplierId || null,
          tokoId,
        },
      });

      if (stocks && Array.isArray(stocks)) {
        for (const stockItem of stocks) {
          const isUserCabang = stockItem.cabangId === userCabangId;
          const quantity = (role === 'STAFF' && !isUserCabang) ? 0 : (parseInt(stockItem.quantity) || 0);
          const minStock = (role === 'STAFF' && !isUserCabang) ? 10 : (parseInt(stockItem.minStock) || 5);

          await tx.stokPerCabang.create({
            data: {
              productId: prod.id,
              cabangId: stockItem.cabangId,
              quantity,
              minStock,
            },
          });
        }
      }

      return prod;
    });

    return NextResponse.json(product);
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
    const role = (session.user as any).role;
    const userCabangId = (session.user as any).cabangId;

    const { id, name, sku, hargaBeli, hargaJual, kategoriId, supplierId, stocks } = await req.json();

    if (!id || !name || !sku || hargaBeli === undefined || hargaJual === undefined) {
      return NextResponse.json({ error: 'ID, Nama, SKU, Harga Beli, dan Harga Jual wajib diisi' }, { status: 400 });
    }

    const existing = await prisma.product.findFirst({ where: { id, tokoId } });
    if (!existing) return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });

    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          name,
          sku,
          hargaBeli: parseFloat(hargaBeli),
          hargaJual: parseFloat(hargaJual),
          kategoriId: kategoriId || null,
          supplierId: supplierId || null,
        },
      });

      if (stocks && Array.isArray(stocks)) {
        for (const stockItem of stocks) {
          const isUserCabang = stockItem.cabangId === userCabangId;
          if (role === 'STAFF' && !isUserCabang) {
            continue;
          }
          await tx.stokPerCabang.upsert({
            where: {
              productId_cabangId: {
                productId: id,
                cabangId: stockItem.cabangId,
              },
            },
            update: {
              quantity: parseInt(stockItem.quantity) || 0,
              minStock: parseInt(stockItem.minStock) || 5,
            },
            create: {
              productId: id,
              cabangId: stockItem.cabangId,
              quantity: parseInt(stockItem.quantity) || 0,
              minStock: parseInt(stockItem.minStock) || 5,
            },
          });
        }
      }
    });

    return NextResponse.json({ success: true });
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
      return NextResponse.json({ error: 'Hanya Owner yang diperbolehkan menghapus produk' }, { status: 403 });
    }
    const tokoId = (session.user as any).tokoId;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID produk wajib disertakan' }, { status: 400 });

    const existing = await prisma.product.findFirst({ where: { id, tokoId } });
    if (!existing) return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });

    await prisma.$transaction(async (tx) => {
      await tx.stokPerCabang.deleteMany({ where: { productId: id } });
      await tx.transactionItem.deleteMany({ where: { productId: id } });
      await tx.product.delete({ where: { id } });
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
