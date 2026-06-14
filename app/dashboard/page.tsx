import { PrismaClient } from '@prisma/client';
import { DollarSign, ShoppingCart, Archive, TrendingUp, AlertTriangle, Building, CreditCard, Clock, ChevronRight } from 'lucide-react';
import { getServerSession } from 'next-auth';
import { authOptions } from '../api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import React from 'react';

const prisma = new PrismaClient();

function StatCard({ title, value, icon: Icon, colorClass, subtitle }: any) {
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

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect('/login');
  }

  const { role, id: userId, cabangId, tokoId } = session.user as any;

  if (role === 'STAFF') {
    const branch = cabangId
      ? await prisma.cabang.findFirst({ where: { id: cabangId, tokoId } })
      : null;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const todayTransactions = await prisma.transaction.findMany({
      where: {
        userId,
        tokoId,
        createdAt: {
          gte: startOfToday,
        },
      },
      include: {
        items: true,
      },
    });

    const todaySales = todayTransactions.reduce((acc, curr) => acc + curr.total, 0);
    const todayCount = todayTransactions.length;

    const branchStocks = cabangId
      ? await prisma.stokPerCabang.findMany({
          where: {
            cabangId,
            product: {
              tokoId,
            },
          },
          include: {
            product: true,
          },
        })
      : [];

    const criticalStocks = branchStocks.filter((s) => s.quantity <= s.minStock);

    const recentStaffTransactions = await prisma.transaction.findMany({
      where: {
        userId,
        tokoId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 5,
    });

    return (
      <div className="space-y-6 font-sans antialiased text-gray-800">
        <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">
              Dashboard Kasir
            </h1>
            <p className="text-xs text-gray-500">
              Ringkasan transaksi penjualan aktif dan stok penugasan cabang Anda.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Transaksi Hari Ini"
            value={`${todayCount} Struk`}
            icon={ShoppingCart}
            colorClass="bg-blue-600"
            subtitle="Total transaksi yang Anda layani"
          />
          <StatCard
            title="Omset Penjualan Anda"
            value={`Rp ${todaySales.toLocaleString('id-ID')}`}
            icon={TrendingUp}
            colorClass="bg-emerald-600"
            subtitle="Omset penjualan pribadi hari ini"
          />
          <StatCard
            title="Stok Tipis Cabang"
            value={`${criticalStocks.length} Item`}
            icon={AlertTriangle}
            colorClass={criticalStocks.length > 0 ? "bg-amber-500 animate-pulse" : "bg-gray-500"}
            subtitle="Stok di bawah batas minimum"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 rounded-xl bg-white shadow-sm border border-gray-100 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="border-b border-gray-100 p-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Transaksi Terakhir Anda</h3>
                  <p className="text-[10px] text-gray-400">5 riwayat penjualan terbaru yang Anda proses.</p>
                </div>
                <Link href="/dashboard/history" className="text-[10px] font-bold text-maroon hover:underline flex items-center gap-0.5">
                  Lihat Semua <ChevronRight size={12} />
                </Link>
              </div>
              <div className="divide-y divide-gray-100">
                {recentStaffTransactions.length > 0 ? (
                  recentStaffTransactions.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-4 hover:bg-slate-50/50 transition-colors">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-maroon/5 text-maroon">
                          <CreditCard size={14} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-900">Invoice #{tx.id.substring(tx.id.length - 8).toUpperCase()}</p>
                          <p className="text-[9px] text-gray-400 flex items-center gap-1 mt-0.5">
                            <Clock size={10} />
                            {tx.createdAt.toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-black text-gray-900">Rp {tx.total.toLocaleString('id-ID')}</p>
                        <span className="inline-block text-[8px] font-extrabold px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded-full mt-0.5 border border-slate-200">
                          {tx.metodeBayar}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center text-xs text-gray-400">
                    Belum ada transaksi terekam hari ini.
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-gray-100 p-4 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-gray-900 mb-0.5">Aksi Cepat Kasir</h3>
              <p className="text-[10px] text-gray-400 mb-4">Pintasan navigasi penting untuk operasional toko.</p>
              <div className="space-y-2.5">
                <Link
                  href="/dashboard/pos"
                  className="flex w-full items-center gap-2 rounded-xl bg-maroon p-3 text-white hover:bg-maroon-light transition-all shadow-md shadow-maroon/15 active:scale-[0.98]"
                >
                  <ShoppingCart size={16} />
                  <span className="text-xs font-bold">Buka POS Checkout</span>
                </Link>
                <Link
                  href="/dashboard/stok"
                  className="flex w-full items-center gap-2 rounded-xl border border-gray-200 bg-white p-3 text-gray-700 hover:bg-slate-50 transition-all active:scale-[0.98]"
                >
                  <Archive size={16} className="text-gray-400" />
                  <span className="text-xs font-bold">Cek Stok Produk</span>
                </Link>
                <Link
                  href="/dashboard/history"
                  className="flex w-full items-center gap-2 rounded-xl border border-gray-200 bg-white p-3 text-gray-700 hover:bg-slate-50 transition-all active:scale-[0.98]"
                >
                  <Clock size={16} className="text-gray-400" />
                  <span className="text-xs font-bold">Riwayat Transaksi</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const transactions = await prisma.transaction.findMany({
    where: { tokoId },
    include: {
      items: true,
      cabang: true,
      user: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  const allStocks = await prisma.stokPerCabang.findMany({
    where: {
      product: {
        tokoId,
      },
    },
    include: {
      product: true,
      cabang: true,
    },
  });

  const branches = await prisma.cabang.findMany({
    where: { tokoId },
    include: {
      transactions: true,
    },
  });

  let totalSales = 0;
  let netIncome = 0;
  const totalOrders = transactions.length;

  for (const tx of transactions) {
    totalSales += tx.total;
    for (const item of tx.items) {
      const profit = item.quantity * (item.hargaJual - item.hargaBeli);
      netIncome += profit;
    }
  }

  const stockCriticalItems = allStocks.filter((s) => s.quantity <= s.minStock);
  const stockCriticalCount = stockCriticalItems.length;

  const recentOrders = transactions.slice(0, 5).map((tx) => ({
    id: tx.id.substring(tx.id.length - 8).toUpperCase(),
    cashier: tx.user.name || tx.user.username,
    paymentMethod: tx.metodeBayar,
    total: tx.total,
    branch: tx.cabang.name,
    date: tx.createdAt.toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }),
  }));

  const branchStats = branches.map((b) => {
    const sales = b.transactions.reduce((acc, curr) => acc + curr.total, 0);
    const transCount = b.transactions.length;
    return {
      name: b.name,
      sales,
      transCount,
    };
  });

  const monthlySalesMap: { [key: string]: number } = {};
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleString('id-ID', { month: 'short' });
    monthlySalesMap[label] = 0;
  }

  for (const tx of transactions) {
    const txDate = new Date(tx.createdAt);
    const label = txDate.toLocaleString('id-ID', { month: 'short' });
    if (monthlySalesMap[label] !== undefined) {
      monthlySalesMap[label] += tx.total;
    }
  }

  const chartData = Object.entries(monthlySalesMap).map(([month, sales]) => ({
    month,
    sales,
  }));

  const salesValues = chartData.map((d) => d.sales);
  const maxSales = Math.max(...salesValues, 1000000);

  const chartWidth = 500;
  const chartHeight = 200;
  const paddingLeft = 60;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 40;

  const graphWidth = chartWidth - paddingLeft - paddingRight;
  const graphHeight = chartHeight - paddingTop - paddingBottom;

  const points = chartData.map((d, index) => {
    const x = paddingLeft + (index / (chartData.length - 1)) * graphWidth;
    const y = paddingTop + graphHeight - (d.sales / maxSales) * graphHeight;
    return { x, y, ...d };
  });

  const pathD = points.reduce((acc, p, index) => {
    return index === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  const areaD = points.length > 0 
    ? `${pathD} L ${points[points.length - 1].x} ${paddingTop + graphHeight} L ${points[0].x} ${paddingTop + graphHeight} Z`
    : '';

  return (
    <div className="space-y-6 font-sans antialiased text-gray-800">
      <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">
            Dashboard Owner
          </h1>
          <p className="text-xs text-gray-500">
            Ringkasan performa penjualan dan inventaris toko Anda di seluruh cabang.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Penjualan"
          value={`Rp ${totalSales.toLocaleString('id-ID')}`}
          icon={DollarSign}
          colorClass="bg-maroon"
          subtitle="Pendapatan kotor akumulatif"
        />
        <StatCard
          title="Laba Bersih"
          value={`Rp ${netIncome.toLocaleString('id-ID')}`}
          icon={TrendingUp}
          colorClass="bg-emerald-600"
          subtitle="Pendapatan setelah dikurangi HPP"
        />
        <StatCard
          title="Total Transaksi"
          value={`${totalOrders} Transaksi`}
          icon={ShoppingCart}
          colorClass="bg-blue-600"
          subtitle="Total struk belanja tercetak"
        />
        <StatCard
          title="Stok Kritis"
          value={`${stockCriticalCount} Item`}
          icon={AlertTriangle}
          colorClass={stockCriticalCount > 0 ? "bg-amber-50 text-amber-600 animate-pulse" : "bg-gray-500"}
          subtitle="Stok di bawah batas minimum"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2 rounded-xl bg-white p-4 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-0.5">Tren Penjualan Bulanan</h3>
            <p className="text-[10px] text-gray-400 mb-4">Grafik visualisasi omset penjualan kotor selama 6 bulan terakhir.</p>

            <div className="relative w-full h-[200px] flex items-center justify-center">
              <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full">
                <defs>
                  <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8a0000" stopOpacity="0.4"/>
                    <stop offset="100%" stopColor="#8a0000" stopOpacity="0.0"/>
                  </linearGradient>
                  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>

                {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                  const y = paddingTop + ratio * graphHeight;
                  const labelVal = maxSales - ratio * maxSales;
                  return (
                    <g key={idx}>
                      <line 
                        x1={paddingLeft} 
                        y1={y} 
                        x2={chartWidth - paddingRight} 
                        y2={y} 
                        stroke="#f1f5f9" 
                        strokeWidth="1"
                      />
                      <text 
                        x={paddingLeft - 8} 
                        y={y + 3} 
                        textAnchor="end" 
                        className="text-[8px] fill-gray-400 font-mono font-bold"
                      >
                        Rp {Math.round(labelVal).toLocaleString('id-ID')}
                      </text>
                    </g>
                  );
                })}

                {areaD && (
                  <path 
                    d={areaD} 
                    fill="url(#areaGradient)"
                  />
                )}

                {pathD && (
                  <path 
                    d={pathD} 
                    fill="none" 
                    stroke="#8a0000" 
                    strokeWidth="3" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                    filter="url(#glow)"
                  />
                )}

                {points.map((p, idx) => (
                  <g key={idx} className="group">
                    <circle 
                      cx={p.x} 
                      cy={p.y} 
                      r="4" 
                      fill="#ffffff" 
                      stroke="#8a0000" 
                      strokeWidth="2"
                      className="cursor-pointer transition-all duration-200 hover:r-6"
                    />
                    <text 
                      x={p.x} 
                      y={p.y - 8} 
                      textAnchor="middle" 
                      className="text-[7px] font-black fill-maroon opacity-0 group-hover:opacity-100 transition-opacity bg-white px-1 rounded"
                    >
                      Rp {Math.round(p.sales).toLocaleString('id-ID')}
                    </text>
                  </g>
                ))}

                {points.map((p, idx) => (
                  <text 
                    key={idx} 
                    x={p.x} 
                    y={chartHeight - 12} 
                    textAnchor="middle" 
                    className="text-[8px] fill-gray-500 font-bold uppercase tracking-wider"
                  >
                    {p.month}
                  </text>
                ))}
              </svg>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white p-4 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-0.5">Performa Cabang</h3>
            <p className="text-[10px] text-gray-400 mb-4">Distribusi omset penjualan per cabang aktif.</p>

            <div className="space-y-3.5">
              {branchStats.length > 0 ? (
                branchStats.map((branch, idx) => (
                  <div key={idx} className="flex items-center gap-3 rounded-xl border border-gray-50 p-3 hover:bg-slate-50/50 transition-colors">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-maroon/10 text-maroon">
                      <Building className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-gray-900 truncate">{branch.name}</p>
                      <p className="text-[10px] text-gray-450">{branch.transCount} transaksi terproses</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-extrabold text-maroon">Rp {branch.sales.toLocaleString('id-ID')}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex h-36 items-center justify-center text-xs text-gray-400">
                  Belum ada cabang terdaftar.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-white shadow-sm border border-gray-100 overflow-hidden">
        <div className="border-b border-gray-100 p-4">
          <h3 className="text-sm font-bold text-gray-900">Transaksi Terbaru</h3>
          <p className="text-[10px] text-gray-400">Daftar transaksi penjualan teranyar di semua cabang.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-400">ID Transaksi</th>
                <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-400">Tanggal</th>
                <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-400">Cabang</th>
                <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-400">Kasir</th>
                <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-400">Pembayaran</th>
                <th className="px-4 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-gray-400">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white text-xs text-gray-700">
              {recentOrders.length > 0 ? (
                recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-maroon">#{order.id}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-gray-500">{order.date}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-gray-900">{order.branch}</td>
                    <td className="whitespace-nowrap px-4 py-3">{order.cashier}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        order.paymentMethod === 'CASH' 
                          ? 'bg-green-50 text-green-700 border border-green-200' 
                          : order.paymentMethod === 'CARD'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'bg-purple-50 text-purple-700 border border-purple-200'
                      }`}>
                        {order.paymentMethod}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-extrabold text-gray-900">
                      Rp {order.total.toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-gray-400">
                    Belum ada transaksi terekam.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}