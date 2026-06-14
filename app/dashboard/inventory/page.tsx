'use client';

import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Archive, X, Loader2, AlertTriangle, Layers } from 'lucide-react';
import { useToast } from '../../components/Toast';
import { useSession } from 'next-auth/react';

interface Kategori {
  id: string;
  name: string;
}

interface Supplier {
  id: string;
  name: string;
}

interface Cabang {
  id: string;
  name: string;
}

interface StokPerCabang {
  id: string;
  quantity: number;
  minStock: number;
  cabangId: string;
  cabang: {
    name: string;
  };
}

interface Product {
  id: string;
  name: string;
  sku: string;
  hargaBeli: number;
  hargaJual: number;
  kategoriId: string | null;
  supplierId: string | null;
  kategori: Kategori | null;
  supplier: Supplier | null;
  stokEntries: StokPerCabang[];
}

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
  subtitle?: string;
}

function StatCard({ title, value, icon: Icon, colorClass, subtitle }: StatCardProps) {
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

export default function InventoryPage() {
  const { showToast } = useToast();
  const { data: session } = useSession();
  const userRole = (session?.user as { role?: string })?.role;
  const userCabangId = (session?.user as { cabangId?: string })?.cabangId;
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Kategori[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [branches, setBranches] = useState<Cabang[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');

  const [selectedId, setSelectedId] = useState('');
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [hargaBeli, setHargaBeli] = useState(0);
  const [hargaJual, setHargaJual] = useState(0);
  const [kategoriId, setKategoriId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [branchStocks, setBranchStocks] = useState<{ [cabangId: string]: { quantity: number; minStock: number } }>({});

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (Array.isArray(data)) setProducts(data);
    } catch (err) {
      console.error('Fetch products failed:', err);
    }
  };

  const fetchMetadata = async () => {
    try {
      const [catRes, supRes, cabRes] = await Promise.all([
        fetch('/api/kategori'),
        fetch('/api/supplier'),
        fetch('/api/cabang'),
      ]);

      const catData = await catRes.json();
      const supData = await supRes.json();
      const cabData = await cabRes.json();

      if (Array.isArray(catData)) setCategories(catData);
      if (Array.isArray(supData)) setSuppliers(supData);
      if (Array.isArray(cabData)) setBranches(cabData);
    } catch (err) {
      console.error('Fetch metadata failed:', err);
    }
  };

  const loadAll = async () => {
    setIsLoading(true);
    await Promise.all([fetchProducts(), fetchMetadata()]);
    setIsLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleOpenAddModal = () => {
    setModalMode('create');
    setSelectedId('');
    setName('');
    setSku('');
    setHargaBeli(0);
    setHargaJual(0);
    setKategoriId('');
    setSupplierId('');
    
    const initialStocks: any = {};
    branches.forEach((b) => {
      initialStocks[b.id] = { quantity: 0, minStock: 10 };
    });
    setBranchStocks(initialStocks);

    setError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (p: Product) => {
    setModalMode('edit');
    setSelectedId(p.id);
    setName(p.name);
    setSku(p.sku);
    setHargaBeli(p.hargaBeli);
    setHargaJual(p.hargaJual);
    setKategoriId(p.kategoriId || '');
    setSupplierId(p.supplierId || '');
    
    const initialStocks: any = {};
    branches.forEach((b) => {
      const existingStock = p.stokEntries.find((se) => se.cabangId === b.id);
      initialStocks[b.id] = {
        quantity: existingStock ? existingStock.quantity : 0,
        minStock: existingStock ? existingStock.minStock : 10,
      };
    });
    setBranchStocks(initialStocks);

    setError('');
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus produk ini? Semua data riwayat penjualan terkait produk ini akan dihapus.')) return;
    
    try {
      const res = await fetch(`/api/products?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Produk berhasil dihapus', 'success');
        fetchProducts();
      } else {
        showToast(data.error || 'Gagal menghapus produk', 'error');
      }
    } catch (err) {
      showToast('Gagal menghapus produk', 'error');
    }
  };

  const handleStockChange = (cabangId: string, field: 'quantity' | 'minStock', value: number) => {
    setBranchStocks((prev) => ({
      ...prev,
      [cabangId]: {
        ...prev[cabangId],
        [field]: value,
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const stocksPayload = Object.entries(branchStocks).map(([cabangId, stockDetails]) => ({
        cabangId,
        quantity: stockDetails.quantity,
        minStock: stockDetails.minStock,
      }));

      const url = '/api/products';
      const method = modalMode === 'create' ? 'POST' : 'PUT';
      const body = {
        id: selectedId,
        name,
        sku,
        hargaBeli,
        hargaJual,
        kategoriId: kategoriId || null,
        supplierId: supplierId || null,
        stocks: stocksPayload,
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (res.ok && !data.error) {
        showToast(modalMode === 'create' ? 'Produk berhasil ditambahkan' : 'Produk berhasil diperbarui', 'success');
        setIsModalOpen(false);
        fetchProducts();
      } else {
        setError(data.error || 'Terjadi kesalahan sistem');
        showToast(data.error || 'Terjadi kesalahan sistem', 'error');
      }
    } catch (err) {
      setError('Gagal menyimpan produk');
      showToast('Gagal menyimpan produk', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 font-sans antialiased text-gray-800">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Inventaris Produk</h1>
          <p className="text-xs text-gray-500">Kelola master data barang, harga, HPP, dan stok per cabang.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center gap-2 rounded-xl bg-maroon px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-maroon/20 transition-all hover:bg-maroon-light active:scale-[0.98]"
        >
          <Plus size={18} />
          Tambah Produk
        </button>
      </div>

      {!isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title="Total Macam Produk"
            value={`${products.length} Item`}
            icon={Archive}
            colorClass="bg-maroon"
            subtitle="Variasi produk aktif di sistem"
          />
          <StatCard
            title="Total Stok Fisik"
            value={`${products.reduce((acc, curr) => acc + curr.stokEntries.reduce((sAcc, sCurr) => sAcc + sCurr.quantity, 0), 0)} Unit`}
            icon={Layers}
            colorClass="bg-emerald-600"
            subtitle="Akumulasi stok di seluruh cabang"
          />
          <StatCard
            title="Status Stok Menipis"
            value={`${products.filter(p => p.stokEntries.some(s => s.quantity <= s.minStock)).length} Item`}
            icon={AlertTriangle}
            colorClass="bg-amber-500"
            subtitle="Produk di bawah batas aman minimum"
          />
        </div>
      )}

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-maroon" />
        </div>
      ) : products.length > 0 ? (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm border border-gray-100">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Nama Produk / SKU</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Kategori & Supplier</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500 font-mono">HPP (Modal)</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Harga Jual</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Stok per Cabang</th>
                  <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-gray-500">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {products.map((p) => {
                  const totalStock = p.stokEntries.reduce((acc, curr) => acc + curr.quantity, 0);
                  const isAnyStockCritical = p.stokEntries.some((s) => s.quantity <= s.minStock);

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-semibold text-gray-900">{p.name}</div>
                          <div className="text-xs font-mono text-gray-400 mt-0.5">SKU: {p.sku}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <div className="space-y-0.5">
                          <div>Kategori: <strong className="text-gray-900">{p.kategori?.name || '-'}</strong></div>
                          <div className="text-xs text-gray-400">Supplier: {p.supplier?.name || '-'}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-500">
                        Rp {p.hargaBeli.toLocaleString('id-ID')}
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-maroon">
                        Rp {p.hargaJual.toLocaleString('id-ID')}
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          {p.stokEntries.map((entry) => {
                            const isCritical = entry.quantity <= entry.minStock;
                            return (
                              <div key={entry.id} className="flex items-center gap-2 text-xs">
                                <span className="text-gray-500">{entry.cabang.name}:</span>
                                <span className={`font-mono font-bold px-1.5 py-0.5 rounded ${
                                  isCritical 
                                    ? 'bg-amber-100 text-amber-800 animate-pulse' 
                                    : 'bg-slate-100 text-slate-800'
                                }`}>
                                  {entry.quantity}
                                </span>
                                {isCritical && <AlertTriangle size={12} className="text-amber-600" />}
                              </div>
                            );
                          })}
                          <div className="text-xs font-semibold text-gray-900 border-t border-gray-50 pt-1">
                            Total Stok: {totalStock} unit
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right space-x-3 whitespace-nowrap">
                        <button
                          onClick={() => handleOpenEditModal(p)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                        >
                          <Pencil size={13} />
                          Ubah
                        </button>
                        {userRole !== 'STAFF' && (
                          <button
                            onClick={() => handleDelete(p.id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                          >
                            <Trash2 size={13} />
                            Hapus
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
          <Archive className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-bold text-gray-900">Belum Ada Produk</h3>
          <p className="mt-2 text-sm text-gray-500">Mulai dengan menambahkan item produk pertama ke inventaris.</p>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl my-8 overflow-hidden rounded-2xl bg-white shadow-2xl border border-gray-100 animate-scale-up">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h3 className="text-lg font-bold text-gray-950 font-sans">
                {modalMode === 'create' ? 'Tambah Produk Baru' : 'Ubah Detail Produk'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-700 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5 font-sans">
              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-xs font-semibold text-red-600">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="prodName" className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Nama Produk
                  </label>
                  <input
                    type="text"
                    id="prodName"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Misal: Kaos Polos Hitam XL"
                    className="w-full rounded-xl border-gray-200 py-3 px-4 text-sm shadow-sm transition-all focus:border-maroon focus:ring-maroon"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="sku" className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    SKU (Kode Produk Unik)
                  </label>
                  <input
                    type="text"
                    id="sku"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="Misal: KAOS-001"
                    className="w-full rounded-xl border-gray-200 py-3 px-4 text-sm shadow-sm transition-all focus:border-maroon focus:ring-maroon"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="hargaBeli" className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Harga Beli / HPP (Modal)
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">Rp</span>
                    <input
                      type="number"
                      id="hargaBeli"
                      value={hargaBeli}
                      onChange={(e) => setHargaBeli(parseFloat(e.target.value) || 0)}
                      placeholder="0"
                      className="w-full rounded-xl border-gray-200 py-3 pl-9 pr-4 text-sm shadow-sm transition-all focus:border-maroon focus:ring-maroon"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label htmlFor="hargaJual" className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Harga Jual
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">Rp</span>
                    <input
                      type="number"
                      id="hargaJual"
                      value={hargaJual}
                      onChange={(e) => setHargaJual(parseFloat(e.target.value) || 0)}
                      placeholder="0"
                      className="w-full rounded-xl border-gray-200 py-3 pl-9 pr-4 text-sm shadow-sm transition-all focus:border-maroon focus:ring-maroon"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="kategoriId" className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Kategori
                  </label>
                  <select
                    id="kategoriId"
                    value={kategoriId}
                    onChange={(e) => setKategoriId(e.target.value)}
                    className="w-full rounded-xl border-gray-200 py-3 px-4 text-sm shadow-sm transition-all focus:border-maroon focus:ring-maroon"
                  >
                    <option value="">-- Pilih Kategori --</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="supplierId" className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Supplier
                  </label>
                  <select
                    id="supplierId"
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                    className="w-full rounded-xl border-gray-200 py-3 px-4 text-sm shadow-sm transition-all focus:border-maroon focus:ring-maroon"
                  >
                    <option value="">-- Pilih Supplier --</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4 space-y-3">
                <h4 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                  <Layers size={16} className="text-slate-400" />
                  Stok Per Cabang / Outlet
                </h4>
                
                {branches.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {branches.map((b) => {
                      const qty = branchStocks[b.id]?.quantity || 0;
                      const min = branchStocks[b.id]?.minStock || 10;
                      const isMyBranch = b.id === userCabangId;
                      const isDisabled = userRole === 'STAFF' && !isMyBranch;
                      
                      return (
                        <div key={b.id} className={`rounded-xl border p-4 space-y-3 ${isDisabled ? 'bg-gray-150 opacity-60 border-gray-200' : 'bg-slate-50/50 border-gray-100'}`}>
                          <p className="text-xs font-bold text-gray-700 flex items-center justify-between">
                            <span>{b.name}</span>
                            {isMyBranch && <span className="text-[9px] bg-maroon/15 text-maroon font-bold px-2 py-0.5 rounded-full">Cabang Anda</span>}
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Jumlah Stok</label>
                              <input
                                type="number"
                                min="0"
                                value={qty}
                                disabled={isDisabled}
                                onChange={(e) => handleStockChange(b.id, 'quantity', parseInt(e.target.value) || 0)}
                                className="w-full rounded-lg border-gray-200 py-1.5 px-3 text-xs focus:border-maroon focus:ring-maroon disabled:bg-gray-100 disabled:cursor-not-allowed"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Stok Minimum</label>
                              <input
                                type="number"
                                min="0"
                                value={min}
                                disabled={isDisabled}
                                onChange={(e) => handleStockChange(b.id, 'minStock', parseInt(e.target.value) || 0)}
                                className="w-full rounded-lg border-gray-200 py-1.5 px-3 text-xs focus:border-maroon focus:ring-maroon disabled:bg-gray-100 disabled:cursor-not-allowed"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-xs text-amber-600 font-semibold italic flex items-center gap-1">
                    Belum ada cabang terdaftar. Buat cabang terlebih dahulu untuk menginisialisasi stok produk.
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-gray-50 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-semibold text-gray-500 hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-maroon px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-maroon/20 hover:bg-maroon-light active:scale-[0.98] disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : 'Simpan Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}