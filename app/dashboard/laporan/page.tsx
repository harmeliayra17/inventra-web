import { PrismaClient } from '@prisma/client';
import { FileText, TrendingUp, DollarSign, Percent, Building } from 'lucide-react';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import React from 'react';

const prisma = new PrismaClient();

function ReportCard({ title, value, icon: Icon, colorClass, subtitle }: any) {
  return (
    <div className="flex flex-col justify-between rounded-xl bg-white p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{title}</p>
          <p className="mt-1 text-xl font-black text-gray-900">{value}</p>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${colorClass} text-white shadow-sm`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {subtitle && (
        <div className="mt-3 border-t border-gray-50 pt-2 text-[10px] text-gray-500">
          {subtitle}
        </div>
      )}
    </div>
  );
}

export default async function LaporanPage(props: {
  searchParams: Promise<{ cabangId?: string; startDate?: string; endDate?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect('/login');
  }

  const { role, cabangId, tokoId } = session.user as any;
  if (role !== 'ADMIN' && role !== 'STAFF') {
    redirect('/login');
  }

  const params = await props.searchParams;
  const filterCabangId = role === 'STAFF' ? (cabangId || '') : (params.cabangId || '');
  const startDateStr = params.startDate || '';
  const endDateStr = params.endDate || '';

  const branches = await prisma.cabang.findMany({
    where: { tokoId },
    orderBy: { name: 'asc' },
  });

  let whereClause: any = { tokoId };
  if (filterCabangId) {
    whereClause.cabangId = filterCabangId;
  }

  if (startDateStr || endDateStr) {
    whereClause.createdAt = {};
    if (startDateStr) {
      whereClause.createdAt.gte = new Date(startDateStr);
    }
    if (endDateStr) {
      const endOfDay = new Date(endDateStr);
      endOfDay.setHours(23, 59, 59, 999);
      whereClause.createdAt.lte = endOfDay;
    }
  }

  const transactions = await prisma.transaction.findMany({
    where: whereClause,
    include: {
      items: {
        include: {
          product: true,
        },
      },
      cabang: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  let totalRevenue = 0;
  let totalHPP = 0;

  const productSalesMap: { [id: string]: { name: string; sku: string; qty: number; revenue: number } } = {};
  const branchSalesMap: { [id: string]: { name: string; revenue: number; txCount: number } } = {};

  for (const tx of transactions) {
    totalRevenue += tx.total;

    if (!branchSalesMap[tx.cabangId]) {
      branchSalesMap[tx.cabangId] = { name: tx.cabang.name, revenue: 0, txCount: 0 };
    }
    branchSalesMap[tx.cabangId].revenue += tx.total;
    branchSalesMap[tx.cabangId].txCount += 1;

    for (const item of tx.items) {
      totalHPP += item.quantity * item.hargaBeli;

      if (item.product) {
        if (!productSalesMap[item.productId]) {
          productSalesMap[item.productId] = {
            name: item.product.name,
            sku: item.product.sku,
            qty: 0,
            revenue: 0,
          };
        }
        productSalesMap[item.productId].qty += item.quantity;
        productSalesMap[item.productId].revenue += item.quantity * item.hargaJual;
      }
    }
  }

  const netProfit = totalRevenue - totalHPP;
  const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  const topProducts = Object.values(productSalesMap)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  const branchSummary = Object.values(branchSalesMap).sort((a, b) => b.revenue - a.revenue);

  return (
    <div className="space-y-8 font-sans antialiased text-gray-800">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Laporan Keuangan</h1>
          <p className="text-xs text-gray-500">Analisis laba bersih, HPP, margin, dan data penjualan terperinci.</p>
        </div>
      </div>

      <form method="GET" className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-4 p-5 rounded-2xl bg-white border border-gray-100 shadow-sm print:hidden">
        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Cabang</label>
          {role === 'ADMIN' ? (
            <select
              name="cabangId"
              defaultValue={filterCabangId}
              className="w-full rounded-xl border-gray-200 py-2.5 px-3 text-sm focus:border-maroon focus:ring-maroon bg-white"
            >
              <option value="">Semua Cabang</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          ) : (
            <div className="w-full rounded-xl border border-gray-200 bg-gray-100 py-2.5 px-3 text-sm text-gray-500 font-semibold cursor-not-allowed">
              {branches.find((b) => b.id === cabangId)?.name || 'Cabang Anda'}
            </div>
          )}
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Mulai Tanggal</label>
          <input
            type="date"
            name="startDate"
            defaultValue={startDateStr}
            className="w-full rounded-xl border-gray-200 py-2.5 px-3 text-sm focus:border-maroon focus:ring-maroon bg-white"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Sampai Tanggal</label>
          <input
            type="date"
            name="endDate"
            defaultValue={endDateStr}
            className="w-full rounded-xl border-gray-200 py-2.5 px-3 text-sm focus:border-maroon focus:ring-maroon bg-white"
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-xl bg-maroon py-2.5 text-sm font-bold text-white shadow hover:bg-maroon-light active:scale-[0.98] transition-all"
          >
            Terapkan Filter
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <ReportCard
          title="Omset Penjualan"
          value={`Rp ${totalRevenue.toLocaleString('id-ID')}`}
          icon={DollarSign}
          colorClass="bg-maroon"
          subtitle="Pendapatan bruto masuk"
        />
        <ReportCard
          title="Total HPP"
          value={`Rp ${totalHPP.toLocaleString('id-ID')}`}
          icon={FileText}
          colorClass="bg-slate-500"
          subtitle="Harga modal beli barang terjual"
        />
        <ReportCard
          title="Laba Bersih"
          value={`Rp ${netProfit.toLocaleString('id-ID')}`}
          icon={TrendingUp}
          colorClass="bg-emerald-600"
          subtitle="Omset dikurangi total HPP"
        />
        <ReportCard
          title="Margin Keuntungan"
          value={`${profitMargin.toFixed(1)}%`}
          icon={Percent}
          colorClass="bg-blue-600"
          subtitle="Persentase rasio profitabilitas"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">Top 5 Produk Terlaris</h3>
            <p className="text-xs text-gray-500 mb-6">Paling banyak dibeli pelanggan.</p>

            <div className="space-y-5">
              {topProducts.length > 0 ? (
                topProducts.map((p, idx) => {
                  const maxQty = topProducts[0].qty;
                  const percent = (p.qty / maxQty) * 100;
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-semibold text-gray-700">{p.name}</span>
                        <span className="font-bold text-slate-800">{p.qty} unit</span>
                      </div>
                      <div className="relative h-2 w-full rounded-full bg-slate-50 overflow-hidden border border-slate-100">
                        <div 
                          className="h-full rounded-full bg-maroon transition-all"
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                      <div className="text-[10px] text-gray-400">Total omset produk: Rp {p.revenue.toLocaleString('id-ID')}</div>
                    </div>
                  );
                })
              ) : (
                <div className="flex h-48 items-center justify-center text-sm text-gray-400">
                  Belum ada produk terjual.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">Performa Cabang</h3>
            <p className="text-xs text-gray-500 mb-6">Distribusi penjualan bruto dan transaksi per cabang.</p>

            <div className="space-y-4">
              {branchSummary.length > 0 ? (
                branchSummary.map((b, idx) => (
                  <div key={idx} className="flex items-center gap-4 rounded-xl border border-gray-50 p-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-maroon/10 text-maroon">
                      <Building className="h-4.5 w-4.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">{b.name}</p>
                      <p className="text-[10px] sm:text-xs text-gray-400">{b.txCount} transaksi berhasil</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs sm:text-sm font-black text-maroon">Rp {b.revenue.toLocaleString('id-ID')}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex h-48 items-center justify-center text-sm text-gray-400">
                  Belum ada transaksi di cabang manapun.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
