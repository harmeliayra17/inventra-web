'use client';

import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Tags, Truck, X, Loader2 } from 'lucide-react';
import { useToast } from '../../components/Toast';
import { useSession } from 'next-auth/react';

interface Kategori {
  id: string;
  name: string;
}

interface Supplier {
  id: string;
  name: string;
  contact: string | null;
}

export default function KategoriSupplierPage() {
  const { showToast } = useToast();
  const { data: session } = useSession();
  const userRole = (session?.user as any)?.role;
  const [activeTab, setActiveTab] = useState<'kategori' | 'supplier'>('kategori');
  const [categories, setCategories] = useState<Kategori[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  
  const [catId, setCatId] = useState('');
  const [catName, setCatName] = useState('');
  
  const [supId, setSupId] = useState('');
  const [supName, setSupName] = useState('');
  const [supContact, setSupContact] = useState('');

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/kategori');
      const data = await res.json();
      if (Array.isArray(data)) setCategories(data);
    } catch (err) {
      console.error('Fetch categories failed:', err);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const res = await fetch('/api/supplier');
      const data = await res.json();
      if (Array.isArray(data)) setSuppliers(data);
    } catch (err) {
      console.error('Fetch suppliers failed:', err);
    }
  };

  const loadAll = async () => {
    setIsLoading(true);
    await Promise.all([fetchCategories(), fetchSuppliers()]);
    setIsLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleOpenCatAdd = () => {
    setModalMode('create');
    setCatId('');
    setCatName('');
    setError('');
    setIsModalOpen(true);
  };

  const handleOpenCatEdit = (cat: Kategori) => {
    setModalMode('edit');
    setCatId(cat.id);
    setCatName(cat.name);
    setError('');
    setIsModalOpen(true);
  };

  const handleOpenSupAdd = () => {
    setModalMode('create');
    setSupId('');
    setSupName('');
    setSupContact('');
    setError('');
    setIsModalOpen(true);
  };

  const handleOpenSupEdit = (sup: Supplier) => {
    setModalMode('edit');
    setSupId(sup.id);
    setSupName(sup.name);
    setSupContact(sup.contact || '');
    setError('');
    setIsModalOpen(true);
  };

  const handleDeleteCat = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus kategori ini? Kategori produk terkait akan di-set menjadi kosong.')) return;
    try {
      const res = await fetch(`/api/kategori?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Kategori berhasil dihapus', 'success');
        fetchCategories();
      } else {
        showToast(data.error || 'Gagal menghapus kategori', 'error');
      }
    } catch (err) {
      showToast('Gagal menghapus kategori', 'error');
    }
  };

  const handleDeleteSup = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus supplier ini? Supplier produk terkait akan di-set menjadi kosong.')) return;
    try {
      const res = await fetch(`/api/supplier?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Supplier berhasil dihapus', 'success');
        fetchSuppliers();
      } else {
        showToast(data.error || 'Gagal menghapus supplier', 'error');
      }
    } catch (err) {
      showToast('Gagal menghapus supplier', 'error');
    }
  };

  const handleSubmitCat = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const url = '/api/kategori';
      const method = modalMode === 'create' ? 'POST' : 'PUT';
      const body = modalMode === 'create' ? { name: catName } : { id: catId, name: catName };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (res.ok && !data.error) {
        showToast(modalMode === 'create' ? 'Kategori berhasil ditambahkan' : 'Kategori berhasil diperbarui', 'success');
        setIsModalOpen(false);
        fetchCategories();
      } else {
        setError(data.error || 'Terjadi kesalahan sistem');
        showToast(data.error || 'Terjadi kesalahan sistem', 'error');
      }
    } catch (err) {
      setError('Gagal menyimpan kategori');
      showToast('Gagal menyimpan kategori', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitSup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const url = '/api/supplier';
      const method = modalMode === 'create' ? 'POST' : 'PUT';
      const body = modalMode === 'create' 
        ? { name: supName, contact: supContact } 
        : { id: supId, name: supName, contact: supContact };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (res.ok && !data.error) {
        showToast(modalMode === 'create' ? 'Supplier berhasil ditambahkan' : 'Supplier berhasil diperbarui', 'success');
        setIsModalOpen(false);
        fetchSuppliers();
      } else {
        setError(data.error || 'Terjadi kesalahan sistem');
        showToast(data.error || 'Terjadi kesalahan sistem', 'error');
      }
    } catch (err) {
      setError('Gagal menyimpan supplier');
      showToast('Gagal menyimpan supplier', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 font-sans antialiased text-gray-800">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Kategori & Supplier</h1>
          <p className="text-xs text-gray-500">Kelola klasifikasi produk dan vendor pemasok barang.</p>
        </div>
        <button
          onClick={activeTab === 'kategori' ? handleOpenCatAdd : handleOpenSupAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-maroon px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-maroon/20 transition-all hover:bg-maroon-light active:scale-[0.98]"
        >
          <Plus size={18} />
          {activeTab === 'kategori' ? 'Tambah Kategori' : 'Tambah Supplier'}
        </button>
      </div>

      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('kategori')}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-semibold text-sm transition-all ${
            activeTab === 'kategori'
              ? 'border-maroon text-maroon'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          <Tags size={16} />
          Kategori Produk
        </button>
        <button
          onClick={() => setActiveTab('supplier')}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-semibold text-sm transition-all ${
            activeTab === 'supplier'
              ? 'border-maroon text-maroon'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          <Truck size={16} />
          Supplier / Vendor
        </button>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-maroon" />
        </div>
      ) : activeTab === 'kategori' ? (
        categories.length > 0 ? (
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm border border-gray-100">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Nama Kategori</th>
                  <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-gray-500">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">{cat.name}</td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <button
                        onClick={() => handleOpenCatEdit(cat)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                      >
                        <Pencil size={13} />
                        Ubah
                      </button>
                      {userRole !== 'STAFF' && (
                        <button
                          onClick={() => handleDeleteCat(cat.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                        >
                          <Trash2 size={13} />
                          Hapus
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
            <h3 className="mt-4 text-lg font-bold text-gray-900">Belum Ada Kategori</h3>
            <p className="mt-2 text-sm text-gray-500">Mulai dengan menambahkan kategori produk pertama Anda.</p>
          </div>
        )
      ) : (
        suppliers.length > 0 ? (
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm border border-gray-100">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Nama Supplier</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Kontak / Telepon</th>
                  <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-gray-500">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {suppliers.map((sup) => (
                  <tr key={sup.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">{sup.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{sup.contact || '-'}</td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <button
                        onClick={() => handleOpenSupEdit(sup)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                      >
                        <Pencil size={13} />
                        Ubah
                      </button>
                      {userRole !== 'STAFF' && (
                        <button
                          onClick={() => handleDeleteSup(sup.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                        >
                          <Trash2 size={13} />
                          Hapus
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
            <h3 className="mt-4 text-lg font-bold text-gray-900">Belum Ada Supplier</h3>
            <p className="mt-2 text-sm text-gray-500">Mulai dengan menambahkan supplier/vendor pemasok produk Anda.</p>
          </div>
        )
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h3 className="text-lg font-bold text-gray-950 font-sans">
                {activeTab === 'kategori' 
                  ? (modalMode === 'create' ? 'Tambah Kategori Baru' : 'Ubah Nama Kategori')
                  : (modalMode === 'create' ? 'Tambah Supplier Baru' : 'Ubah Detail Supplier')}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-700 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {activeTab === 'kategori' ? (
              <form onSubmit={handleSubmitCat} className="p-6 space-y-4 font-sans">
                {error && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-xs font-semibold text-red-600">
                    {error}
                  </div>
                )}
                <div className="space-y-1">
                  <label htmlFor="catName" className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Nama Kategori
                  </label>
                  <input
                    type="text"
                    id="catName"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="Misal: Pakaian Pria, Minuman, dsb."
                    className="w-full rounded-xl border-gray-200 py-3 px-4 text-sm shadow-sm transition-all focus:border-maroon focus:ring-maroon"
                    required
                  />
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
                    {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : 'Simpan Kategori'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmitSup} className="p-6 space-y-4 font-sans">
                {error && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-xs font-semibold text-red-600">
                    {error}
                  </div>
                )}
                <div className="space-y-1">
                  <label htmlFor="supName" className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Nama Supplier
                  </label>
                  <input
                    type="text"
                    id="supName"
                    value={supName}
                    onChange={(e) => setSupName(e.target.value)}
                    placeholder="Misal: PT Indo Distribusi"
                    className="w-full rounded-xl border-gray-200 py-3 px-4 text-sm shadow-sm transition-all focus:border-maroon focus:ring-maroon"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="supContact" className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Nomor Kontak / Telepon
                  </label>
                  <input
                    type="text"
                    id="supContact"
                    value={supContact}
                    onChange={(e) => setSupContact(e.target.value)}
                    placeholder="Misal: 0812XXXXXXXX"
                    className="w-full rounded-xl border-gray-200 py-3 px-4 text-sm shadow-sm transition-all focus:border-maroon focus:ring-maroon"
                  />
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
                    {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : 'Simpan Supplier'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
