'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Search, Loader2, Archive, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface Kategori {
  id: string;
  name: string;
}

interface StokPerCabang {
  quantity: number;
  minStock: number;
  cabangId: string;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  hargaJual: number;
  kategoriId: string | null;
  kategori: Kategori | null;
  stokEntries: StokPerCabang[];
}

export default function StockViewerPage() {
  const { data: session } = useSession();
  const currentBranchId = (session?.user as any)?.cabangId;

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Kategori[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/kategori'),
      ]);
      const prodData = await prodRes.json();
      const catData = await catRes.json();

      if (Array.isArray(prodData)) setProducts(prodData);
      if (Array.isArray(catData)) setCategories(catData);
    } catch (err) {
      console.error('Failed to load stock data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getBranchStock = (p: Product) => {
    return p.stokEntries.find((se) => se.cabangId === currentBranchId);
  };

  const filteredProducts = products.filter((p) => {
    const branchStock = getBranchStock(p);
    if (!branchStock) return false;

    const matchesCategory = selectedCategory === '' || p.kategoriId === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-8 font-sans antialiased text-gray-800">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Stok Produk</h1>
        <p className="text-xs text-gray-500">Pantau tingkat persediaan produk di cabang penugasan Anda.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Cari berdasarkan SKU atau Nama Produk..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm focus:border-maroon focus:ring-maroon shadow-sm bg-white"
          />
        </div>
        
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="rounded-xl border border-gray-200 py-3 px-4 text-sm focus:border-maroon focus:ring-maroon sm:w-48 shadow-sm bg-white"
        >
          <option value="">Semua Kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-maroon" />
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm border border-gray-100">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Nama Produk</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">SKU</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Kategori</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Harga Jual</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Jumlah Stok</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Batas Min</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white text-sm text-gray-700">
                {filteredProducts.map((p) => {
                  const branchStock = getBranchStock(p)!;
                  const isCritical = branchStock.quantity <= branchStock.minStock;
                  const isOutOfStock = branchStock.quantity <= 0;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="px-6 py-4 font-bold text-gray-900">{p.name}</td>
                      <td className="px-6 py-4 font-mono text-gray-500">{p.sku}</td>
                      <td className="px-6 py-4 text-gray-600">{p.kategori?.name || '-'}</td>
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        Rp {p.hargaJual.toLocaleString('id-ID')}
                      </td>
                      <td className={`px-6 py-4 font-mono font-bold ${
                        isOutOfStock 
                          ? 'text-red-600' 
                          : isCritical 
                          ? 'text-amber-600' 
                          : 'text-slate-900'
                      }`}>
                        {branchStock.quantity} unit
                      </td>
                      <td className="px-6 py-4 font-mono text-gray-400">
                        {branchStock.minStock} unit
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isOutOfStock 
                            ? 'bg-red-50 text-red-700 border border-red-200' 
                            : isCritical 
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}>
                          {isOutOfStock ? (
                            <>
                              <AlertTriangle size={12} />
                              Habis
                            </>
                          ) : isCritical ? (
                            <>
                              <AlertTriangle size={12} />
                              Kritis
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={12} />
                              Aman
                            </>
                          )}
                        </span>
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
          <h3 className="mt-4 text-lg font-bold text-gray-900">Stok Kosong</h3>
          <p className="mt-2 text-sm text-gray-500">Tidak ada produk berstok yang ditemukan di cabang ini.</p>
        </div>
      )}
    </div>
  );
}
