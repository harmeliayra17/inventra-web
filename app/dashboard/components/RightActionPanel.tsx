'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  Plus,
  User,
  Building,
  TrendingUp,
  ShoppingCart,
  Loader2,
  LogOut,
} from 'lucide-react';

interface FastMovingItem {
  name: string;
  sku: string;
  quantitySold: number;
  price: number;
}

interface RightPanelData {
  role: string;
  fastMovingItems?: FastMovingItem[];
  branchName?: string;
  todayTransactionsCount?: number;
  todaySalesAmount?: number;
}

export default function RightActionPanel({ onLogoutClick }: { onLogoutClick: () => void }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [data, setData] = useState<RightPanelData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/stats/right-panel');
      const json = await res.json();
      if (!json.error) {
        setData(json);
      }
    } catch (err) {
      console.error('Failed to fetch right panel stats:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [session]);

  const userRole = (session?.user as { role?: string })?.role || 'STAFF';

  return (
    <aside className="fixed right-0 top-0 flex h-screen w-64 flex-col border-l border-gray-200 bg-white z-40 print:hidden">
      <div className="flex h-16 items-center justify-between gap-3 border-b border-gray-200 px-4 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-maroon text-white shadow-md shadow-maroon/20">
            <User size={14} />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-gray-900 truncate">
              {session?.user?.name || (session?.user as { username?: string })?.username || 'User'}
            </h4>
            <p className="text-[9px] font-semibold text-maroon-light uppercase tracking-wider">
              {userRole === 'ADMIN' ? 'Owner' : 'Kasir'}
            </p>
          </div>
        </div>
        
        <button 
          onClick={onLogoutClick}
          title="Keluar dari akun"
          className="text-gray-400 hover:text-red-605 transition-colors p-1 hover:bg-slate-50 rounded-md"
        >
          <LogOut size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {isLoading ? (
          <div className="flex h-24 items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-maroon" />
          </div>
        ) : userRole === 'ADMIN' ? (
          <>
            <section className="space-y-3">
              <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400">
                Aksi Cepat
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => router.push('/dashboard/inventory')}
                  className="flex w-full items-center justify-between rounded-xl bg-maroon/5 p-3 text-maroon border border-maroon/10 transition-all hover:bg-maroon/10 text-left active:scale-[0.98]"
                >
                  <span className="flex items-center gap-2">
                    <Plus size={14} />
                    <span className="text-xs font-bold">Produk Baru</span>
                  </span>
                  <span className="text-[9px] text-gray-405 font-mono">Inv</span>
                </button>
                
                <button
                  onClick={() => router.push('/dashboard/kategori')}
                  className="flex w-full items-center justify-between rounded-xl bg-slate-50 p-3 text-slate-700 border border-slate-100 transition-all hover:bg-slate-100 text-left active:scale-[0.98]"
                >
                  <span className="flex items-center gap-2">
                    <Plus size={14} />
                    <span className="text-xs font-bold">Supplier Baru</span>
                  </span>
                  <span className="text-[9px] text-gray-405 font-mono">Sup</span>
                </button>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400">
                Produk Laris
              </h3>
              {data?.fastMovingItems && data.fastMovingItems.length > 0 ? (
                <ul className="space-y-2">
                  {data.fastMovingItems.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2.5 rounded-xl border border-gray-50 p-2.5 hover:bg-slate-50 transition-colors">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-gray-700 font-bold text-[11px]">
                        {idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-gray-900 truncate">{item.name}</p>
                        <p className="text-[9px] text-gray-400">SKU: {item.sku}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="inline-block text-[9px] font-bold px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded">
                          {item.quantitySold} u
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-gray-400 italic">Belum ada data penjualan.</p>
              )}
            </section>
          </>
        ) : (
          <>
            <section className="space-y-3">
              <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400">
                Shift Kasir Aktif
              </h3>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-800">
                  <Building size={14} className="text-slate-400 shrink-0" />
                  <span className="truncate">{data?.branchName}</span>
                </div>
                <div className="text-[9px] text-gray-450 leading-relaxed">
                  Semua transaksi penjualan Anda hari ini tercatat pada cabang ini. Pastikan stok fisik sesuai.
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400">
                Performa Hari Ini
              </h3>
              
              <div className="grid grid-cols-1 gap-2">
                <div className="flex items-center gap-2.5 p-2.5 rounded-xl border border-gray-150 bg-white">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <ShoppingCart size={14} />
                  </div>
                  <div>
                    <p className="text-[9px] font-bold text-gray-400 uppercase">Transaksi Anda</p>
                    <p className="text-xs font-black text-gray-900">{data?.todayTransactionsCount || 0} struk</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 p-2.5 rounded-xl border border-gray-150 bg-white">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <TrendingUp size={14} />
                  </div>
                  <div>
                    <p className="text-[9px] font-bold text-gray-400 uppercase">Jumlah Omset</p>
                    <p className="text-xs font-black text-slate-800">
                      Rp {(data?.todaySalesAmount || 0).toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </aside>
  );
}