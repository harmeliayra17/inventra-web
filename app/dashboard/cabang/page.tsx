'use client';

import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Building, MapPin, X, Loader2 } from 'lucide-react';
import { useToast } from '../../components/Toast';

interface Cabang {
  id: string;
  name: string;
  address: string | null;
}

export default function CabangPage() {
  const { showToast } = useToast();
  const [branches, setBranches] = useState<Cabang[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  
  const [selectedId, setSelectedId] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchBranches = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/cabang');
      const data = await res.json();
      if (Array.isArray(data)) {
        setBranches(data);
      }
    } catch (err) {
      console.error('Failed to fetch branches:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  const handleOpenAddModal = () => {
    setModalMode('create');
    setSelectedId('');
    setName('');
    setAddress('');
    setError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (branch: Cabang) => {
    setModalMode('edit');
    setSelectedId(branch.id);
    setName(branch.name);
    setAddress(branch.address || '');
    setError('');
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus cabang ini? Semua data stok terkait akan ikut dihapus.')) return;
    
    try {
      const res = await fetch(`/api/cabang?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Cabang berhasil dihapus', 'success');
        fetchBranches();
      } else {
        showToast(data.error || 'Gagal menghapus cabang', 'error');
      }
    } catch (err) {
      showToast('Gagal menghapus cabang', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const url = '/api/cabang';
      const method = modalMode === 'create' ? 'POST' : 'PUT';
      const body = modalMode === 'create' 
        ? { name, address }
        : { id: selectedId, name, address };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (res.ok && !data.error) {
        showToast(modalMode === 'create' ? 'Cabang berhasil ditambahkan' : 'Cabang berhasil diperbarui', 'success');
        setIsModalOpen(false);
        fetchBranches();
      } else {
        setError(data.error || 'Terjadi kesalahan sistem');
        showToast(data.error || 'Terjadi kesalahan sistem', 'error');
      }
    } catch (err) {
      setError('Gagal mengirim data');
      showToast('Gagal mengirim data', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 font-sans antialiased text-gray-800">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Cabang & Outlet</h1>
          <p className="text-xs text-gray-500">Kelola daftar cabang toko fisik Anda secara global.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center gap-2 rounded-xl bg-maroon px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-maroon/20 transition-all hover:bg-maroon-light active:scale-[0.98]"
        >
          <Plus size={18} />
          Tambah Cabang
        </button>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-maroon" />
        </div>
      ) : branches.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {branches.map((branch) => (
            <div
              key={branch.id}
              className="flex flex-col justify-between rounded-2xl bg-white p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-maroon/10 text-maroon">
                    <Building size={20} />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">{branch.name}</h3>
                </div>
                <div className="flex items-start gap-2 text-sm text-gray-500">
                  <MapPin size={16} className="mt-0.5 shrink-0 text-slate-400" />
                  <p className="leading-relaxed">{branch.address || 'Alamat belum diisi'}</p>
                </div>
              </div>

              <div className="mt-6 border-t border-gray-50 pt-4 flex items-center justify-end gap-3">
                <button
                  onClick={() => handleOpenEditModal(branch)}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50 transition-colors"
                >
                  <Pencil size={14} />
                  Ubah
                </button>
                <button
                  onClick={() => handleDelete(branch.id)}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={14} />
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
          <Building className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-bold text-gray-900">Belum Ada Cabang</h3>
          <p className="mt-2 text-sm text-gray-500">Mulai dengan menambahkan cabang toko fisik pertama Anda.</p>
          <button
            onClick={handleOpenAddModal}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-maroon px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-maroon/20 transition-all hover:bg-maroon-light"
          >
            <Plus size={18} />
            Tambah Cabang Pertama
          </button>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h3 className="text-lg font-bold text-gray-950">
                {modalMode === 'create' ? 'Tambah Cabang Baru' : 'Ubah Detail Cabang'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-700 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-xs font-semibold text-red-600">
                  {error}
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Nama Cabang
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Misal: Cabang Jakarta Selatan"
                  className="w-full rounded-xl border-gray-200 py-3 px-4 text-sm shadow-sm transition-all focus:border-maroon focus:ring-maroon"
                  required
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="address" className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Alamat Cabang
                </label>
                <textarea
                  id="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Masukkan alamat lengkap cabang..."
                  rows={3}
                  className="w-full rounded-xl border-gray-200 py-3 px-4 text-sm shadow-sm transition-all focus:border-maroon focus:ring-maroon"
                ></textarea>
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
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <span>Simpan Cabang</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
