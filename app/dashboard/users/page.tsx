'use client';

import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Shield, Building, X, Loader2, Mail } from 'lucide-react';
import { useToast } from '../../components/Toast';

interface Cabang {
  id: string;
  name: string;
}

interface UserAccount {
  id: string;
  name: string | null;
  username: string;
  role: string;
  email: string | null;
  cabangId: string | null;
  cabang: { name: string } | null;
}

export default function UsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [branches, setBranches] = useState<Cabang[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');

  const [selectedId, setSelectedId] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('STAFF');
  const [cabangId, setCabangId] = useState('');

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      if (Array.isArray(data)) setUsers(data);
    } catch (err) {
      console.error('Fetch users failed:', err);
    }
  };

  const fetchBranches = async () => {
    try {
      const res = await fetch('/api/cabang');
      const data = await res.json();
      if (Array.isArray(data)) {
        setBranches(data);
        if (data.length > 0) setCabangId(data[0].id);
      }
    } catch (err) {
      console.error('Fetch branches failed:', err);
    }
  };

  const loadAll = async () => {
    setIsLoading(true);
    await Promise.all([fetchUsers(), fetchBranches()]);
    setIsLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleOpenAddModal = () => {
    setModalMode('create');
    setSelectedId('');
    setName('');
    setUsername('');
    setEmail('');
    setPassword('');
    setRole('STAFF');
    if (branches.length > 0) setCabangId(branches[0].id);
    setError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (user: UserAccount) => {
    setModalMode('edit');
    setSelectedId(user.id);
    setName(user.name || '');
    setUsername(user.username);
    setEmail(user.email || '');
    setPassword('');
    setRole(user.role);
    setCabangId(user.cabangId || (branches.length > 0 ? branches[0].id : ''));
    setError('');
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus akun user/kasir ini?')) return;

    try {
      const res = await fetch(`/api/users?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('User berhasil dihapus', 'success');
        fetchUsers();
      } else {
        showToast(data.error || 'Gagal menghapus user', 'error');
      }
    } catch (err) {
      showToast('Gagal menghapus user', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (modalMode === 'create' && !password) {
      setError('Password wajib diisi untuk akun baru');
      setIsSubmitting(false);
      return;
    }

    try {
      const url = '/api/users';
      const method = modalMode === 'create' ? 'POST' : 'PUT';
      const body = {
        id: selectedId,
        name,
        username,
        email,
        password: password || undefined,
        role,
        cabangId: role === 'STAFF' ? cabangId : null,
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (res.ok && !data.error) {
        showToast(modalMode === 'create' ? 'User berhasil ditambahkan' : 'User berhasil diperbarui', 'success');
        setIsModalOpen(false);
        fetchUsers();
      } else {
        setError(data.error || 'Terjadi kesalahan sistem');
        showToast(data.error || 'Terjadi kesalahan sistem', 'error');
      }
    } catch (err) {
      setError('Gagal menyimpan data user');
      showToast('Gagal menyimpan data user', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 font-sans antialiased text-gray-800">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Staf & Kasir</h1>
          <p className="text-xs text-gray-500">Kelola akun kasir cabang dan administrator sistem.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center gap-2 rounded-xl bg-maroon px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-maroon/20 transition-all hover:bg-maroon-light active:scale-[0.98]"
        >
          <Plus size={18} />
          Tambah User
        </button>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-maroon" />
        </div>
      ) : users.length > 0 ? (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm border border-gray-100">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">User</th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Username</th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Role</th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Penugasan Cabang</th>
                <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-gray-500">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/40 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 font-bold">
                        {u.name ? u.name.charAt(0).toUpperCase() : u.username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">{u.name || '-'}</div>
                        {u.email && (
                          <div className="flex items-center gap-1 text-xs text-gray-400">
                            <Mail size={12} />
                            {u.email}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-mono text-gray-600">{u.username}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      u.role === 'ADMIN' 
                        ? 'bg-maroon/10 text-maroon border border-maroon/20' 
                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}>
                      <Shield size={12} />
                      {u.role === 'ADMIN' ? 'Owner (Admin)' : 'Kasir (Staff)'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-750">
                    {u.role === 'STAFF' && u.cabang ? (
                      <div className="flex items-center gap-1.5 text-gray-700">
                        <Building size={14} className="text-slate-400" />
                        {u.cabang.name}
                      </div>
                    ) : u.role === 'ADMIN' ? (
                      <span className="text-xs text-gray-400 italic">Semua Cabang (Global)</span>
                    ) : (
                      <span className="text-xs text-red-500 font-semibold italic">Belum Ditugaskan</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right space-x-3">
                    <button
                      onClick={() => handleOpenEditModal(u)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      <Pencil size={13} />
                      Ubah
                    </button>
                    <button
                      onClick={() => handleDelete(u.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                    >
                      <Trash2 size={13} />
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
          <h3 className="mt-4 text-lg font-bold text-gray-900">Belum Ada User</h3>
          <p className="mt-2 text-sm text-gray-500">Mulai dengan menambahkan akun user/kasir pertama Anda.</p>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h3 className="text-lg font-bold text-gray-950 font-sans">
                {modalMode === 'create' ? 'Tambah User Baru' : 'Ubah Detail User'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-700 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 font-sans">
              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-xs font-semibold text-red-600">
                  {error}
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Misal: Budi Santoso"
                  className="w-full rounded-xl border-gray-200 py-3 px-4 text-sm shadow-sm transition-all focus:border-maroon focus:ring-maroon"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Misal: budi@domain.com"
                  className="w-full rounded-xl border-gray-200 py-3 px-4 text-sm shadow-sm transition-all focus:border-maroon focus:ring-maroon"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="username" className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Username
                  </label>
                  <input
                    type="text"
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="budi_kasir"
                    disabled={modalMode === 'edit'}
                    className="w-full rounded-xl border-gray-200 py-3 px-4 text-sm shadow-sm transition-all focus:border-maroon focus:ring-maroon disabled:bg-gray-50 disabled:text-gray-400"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="role" className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Role Sistem
                  </label>
                  <select
                    id="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-xl border-gray-200 py-3 px-4 text-sm shadow-sm transition-all focus:border-maroon focus:ring-maroon"
                  >
                    <option value="STAFF">Kasir (Staff)</option>
                    <option value="ADMIN">Owner (Admin)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-gray-500 flex justify-between">
                  <span>Password</span>
                  {modalMode === 'edit' && <span className="text-[10px] text-gray-400 lowercase">(kosongkan jika tidak diubah)</span>}
                </label>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password..."
                  className="w-full rounded-xl border-gray-200 py-3 px-4 text-sm shadow-sm transition-all focus:border-maroon focus:ring-maroon"
                  required={modalMode === 'create'}
                />
              </div>

              {role === 'STAFF' && (
                <div className="space-y-1">
                  <label htmlFor="cabangId" className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Penugasan Cabang
                  </label>
                  {branches.length > 0 ? (
                    <select
                      id="cabangId"
                      value={cabangId}
                      onChange={(e) => setCabangId(e.target.value)}
                      className="w-full rounded-xl border-gray-200 py-3 px-4 text-sm shadow-sm transition-all focus:border-maroon focus:ring-maroon"
                    >
                      {branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="text-xs text-red-500 font-semibold italic mt-1">
                      Belum ada cabang terdaftar. Buat cabang terlebih dahulu!
                    </div>
                  )}
                </div>
              )}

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
                  {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : 'Simpan User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
