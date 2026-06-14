'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Search, Loader2, BookMarked, ChevronDown, ChevronUp, Calendar } from 'lucide-react';

interface Cabang {
  id: string;
  name: string;
}

interface TransactionItem {
  id: string;
  quantity: number;
  hargaJual: number;
  product: {
    name: string;
    sku: string;
  };
}

interface Transaction {
  id: string;
  createdAt: string;
  total: number;
  metodeBayar: string;
  cabang: { name: string };
  user: { name: string | null; username: string };
  items: TransactionItem[];
}

export default function HistoryPage() {
  const { data: session } = useSession();
  const userRole = (session?.user as any)?.role;

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [branches, setBranches] = useState<Cabang[]>([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchTransactions = async () => {
    setIsLoading(true);
    try {
      const url = selectedBranch 
        ? `/api/history?cabangId=${selectedBranch}` 
        : '/api/history';
      const res = await fetch(url);
      const data = await res.json();
      if (Array.isArray(data)) setTransactions(data);
    } catch (err) {
      console.error('Fetch history failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchBranches = async () => {
    try {
      const res = await fetch('/api/cabang');
      const data = await res.json();
      if (Array.isArray(data)) setBranches(data);
    } catch (err) {
      console.error('Fetch branches failed:', err);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [selectedBranch]);

  useEffect(() => {
    if (userRole === 'ADMIN') {
      fetchBranches();
    }
  }, [userRole]);

  const toggleRow = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const filteredTransactions = transactions.filter((t) => {
    const cashierName = (t.user.name || t.user.username).toLowerCase();
    const shortId = t.id.substring(t.id.length - 8).toLowerCase();
    const query = searchQuery.toLowerCase();

    return cashierName.includes(query) || shortId.includes(query) || t.id.toLowerCase().includes(query);
  });

  return (
    <div className="space-y-8 font-sans antialiased text-gray-800">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Riwayat Transaksi</h1>
        <p className="text-xs text-gray-500">
          {userRole === 'ADMIN' 
            ? 'Tinjau daftar lengkap riwayat struk penjualan di seluruh cabang toko.'
            : 'Tinjau daftar riwayat transaksi kasir yang Anda proses.'}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Cari berdasarkan ID Transaksi atau Nama Kasir..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm focus:border-maroon focus:ring-maroon shadow-sm bg-white"
          />
        </div>

        {userRole === 'ADMIN' && (
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="rounded-xl border border-gray-200 py-3 px-4 text-sm focus:border-maroon focus:ring-maroon sm:w-48 shadow-sm bg-white"
          >
            <option value="">Semua Cabang</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        )}
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-maroon" />
        </div>
      ) : filteredTransactions.length > 0 ? (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm border border-gray-100">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="w-12 px-6 py-4"></th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">ID Transaksi</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Tanggal</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Cabang</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Kasir</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Metode Bayar</th>
                  <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-gray-500">Total Belanja</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white text-sm text-gray-700">
                {filteredTransactions.map((t) => {
                  const isExpanded = expandedId === t.id;
                  const shortId = t.id.substring(t.id.length - 8).toUpperCase();
                  const dateStr = new Date(t.createdAt).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' });

                  return (
                    <>
                      <tr 
                        key={t.id} 
                        onClick={() => toggleRow(t.id)}
                        className="hover:bg-slate-50/40 transition-colors cursor-pointer"
                      >
                        <td className="px-6 py-4 text-center">
                          {isExpanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                        </td>
                        <td className="px-6 py-4 font-mono font-bold text-maroon">#{shortId}</td>
                        <td className="px-6 py-4 text-gray-500 flex items-center gap-1.5 mt-0.5">
                          <Calendar size={13} className="text-slate-400" />
                          {dateStr}
                        </td>
                        <td className="px-6 py-4 font-semibold text-gray-950">{t.cabang.name}</td>
                        <td className="px-6 py-4">{t.user.name || t.user.username}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            t.metodeBayar === 'CASH' 
                              ? 'bg-green-50 text-green-700 border border-green-200' 
                              : t.metodeBayar === 'CARD'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-purple-50 text-purple-700 border border-purple-200'
                          }`}>
                            {t.metodeBayar}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-extrabold text-gray-950">
                          Rp {t.total.toLocaleString('id-ID')}
                        </td>
                      </tr>
                      
                      {isExpanded && (
                        <tr className="bg-slate-50/50">
                          <td colSpan={7} className="px-12 py-4 border-l-2 border-maroon">
                            <div className="space-y-3">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">Detail Pembelian Barang</h4>
                              <div className="overflow-hidden rounded-xl border border-gray-150 bg-white">
                                <table className="min-w-full divide-y divide-gray-100">
                                  <thead className="bg-slate-50/70 text-[10px] text-gray-400 font-bold uppercase">
                                    <tr>
                                      <th className="px-4 py-2 text-left">Nama Barang</th>
                                      <th className="px-4 py-2 text-left font-mono">SKU</th>
                                      <th className="px-4 py-2 text-center">Kuantitas</th>
                                      <th className="px-4 py-2 text-right">Harga Satuan</th>
                                      <th className="px-4 py-2 text-right">Subtotal</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-100 text-xs text-gray-750">
                                    {t.items.map((item) => (
                                      <tr key={item.id} className="hover:bg-slate-50/40">
                                        <td className="px-4 py-2.5 font-semibold text-gray-900">{item.product?.name}</td>
                                        <td className="px-4 py-2.5 font-mono text-gray-400">{item.product?.sku}</td>
                                        <td className="px-4 py-2.5 text-center font-bold">{item.quantity} unit</td>
                                        <td className="px-4 py-2.5 text-right">Rp {item.hargaJual.toLocaleString('id-ID')}</td>
                                        <td className="px-4 py-2.5 text-right font-bold text-slate-800">
                                          Rp {(item.hargaJual * item.quantity).toLocaleString('id-ID')}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
          <BookMarked className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-bold text-gray-900">Belum Ada Transaksi</h3>
          <p className="mt-2 text-sm text-gray-500">Tidak ada riwayat transaksi penjualan yang ditemukan.</p>
        </div>
      )}
    </div>
  );
}
