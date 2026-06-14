'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, KeyRound, Loader2, ShieldCheck, Building, Phone, MapPin } from 'lucide-react';

export default function RegisterTokoPage() {
  const [tokoName, setTokoName] = useState('');
  const [tokoAddress, setTokoAddress] = useState('');
  const [tokoPhone, setTokoPhone] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setIsLoading(true);

    if (!tokoName || !username || !password) {
      setError('Harap isi nama perusahaan, username, dan password');
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/register-toko', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tokoName,
          tokoAddress,
          tokoPhone,
          name,
          username,
          password,
        }),
      });

      const data = await res.json();

      if (res.ok && !data.error) {
        setSuccess(true);
        setTimeout(() => {
          router.push('/login');
        }, 2000);
      } else {
        setError(data.error || 'Pendaftaran gagal.');
        setIsLoading(false);
      }
    } catch (err) {
      console.error('Registration failed:', err);
      setError('Terjadi kesalahan yang tidak terduga');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 md:grid-cols-2 font-sans antialiased bg-white">
      
      <div 
        className="relative hidden md:block w-full h-full bg-cover bg-center"
        style={{ backgroundImage: "url('/login_art.png')" }}
      >
        <div className="absolute inset-0 bg-maroon/5 mix-blend-multiply"></div>
      </div>

      <div className="flex flex-col justify-center items-center px-8 sm:px-16 md:px-20 lg:px-28 bg-white h-full py-12">
        <div className="w-full max-w-md space-y-8">
          
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-950">
              Daftar Perusahaan Baru
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              Buat akun Toko / Perusahaan Anda di Inventra.
            </p>
          </div>

          {success ? (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-6 text-center space-y-2">
              <h4 className="text-base font-bold text-emerald-600">Registrasi Berhasil!</h4>
              <p className="text-xs text-gray-500">Mengarahkan Anda ke halaman login...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div className="border-b border-gray-100 pb-3">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Informasi Toko</h4>
                
                <div className="space-y-3">
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
                      <Building size={16} className="text-slate-400" />
                    </span>
                    <input
                      type="text"
                      value={tokoName}
                      onChange={(e) => setTokoName(e.target.value)}
                      placeholder="Nama Toko / Perusahaan *"
                      disabled={isLoading}
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-xs text-gray-900 placeholder-gray-400 transition-all focus:border-maroon focus:ring-1 focus:ring-maroon focus:outline-none"
                      required
                    />
                  </div>

                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
                      <MapPin size={16} className="text-slate-400" />
                    </span>
                    <input
                      type="text"
                      value={tokoAddress}
                      onChange={(e) => setTokoAddress(e.target.value)}
                      placeholder="Alamat Toko"
                      disabled={isLoading}
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-xs text-gray-900 placeholder-gray-400 transition-all focus:border-maroon focus:ring-1 focus:ring-maroon focus:outline-none"
                    />
                  </div>

                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
                      <Phone size={16} className="text-slate-400" />
                    </span>
                    <input
                      type="text"
                      value={tokoPhone}
                      onChange={(e) => setTokoPhone(e.target.value)}
                      placeholder="No. Telepon Toko"
                      disabled={isLoading}
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-xs text-gray-900 placeholder-gray-400 transition-all focus:border-maroon focus:ring-1 focus:ring-maroon focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Akun Owner (Admin)</h4>

                <div className="space-y-3">
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
                      <User size={16} className="text-slate-400" />
                    </span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nama Lengkap Owner"
                      disabled={isLoading}
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-xs text-gray-900 placeholder-gray-400 transition-all focus:border-maroon focus:ring-1 focus:ring-maroon focus:outline-none"
                    />
                  </div>

                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
                      <User size={16} className="text-slate-400" />
                    </span>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Username Owner *"
                      disabled={isLoading}
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-xs text-gray-900 placeholder-gray-400 transition-all focus:border-maroon focus:ring-1 focus:ring-maroon focus:outline-none"
                      required
                    />
                  </div>

                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
                      <KeyRound size={16} className="text-slate-400" />
                    </span>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password Owner *"
                      disabled={isLoading}
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-xs text-gray-900 placeholder-gray-400 transition-all focus:border-maroon focus:ring-1 focus:ring-maroon focus:outline-none"
                      required
                    />
                  </div>
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3.5 text-xs font-bold text-red-500">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-maroon py-3.5 text-sm font-bold text-white shadow-lg shadow-maroon/20 transition-all hover:bg-maroon-light active:scale-[0.98] disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Mendaftarkan...</span>
                  </>
                ) : (
                  <span>Daftarkan Perusahaan</span>
                )}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => router.push('/login')}
                  className="text-xs font-semibold text-maroon hover:underline"
                >
                  Sudah memiliki akun? Masuk di sini
                </button>
              </div>
            </form>
          )}

          <div className="mt-8 border-t border-gray-100 pt-4 flex items-center justify-between text-[10px] text-gray-400 font-semibold tracking-wider uppercase">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-emerald-500" />
              POS SECURE CONNECTION
            </span>
          </div>

        </div>
      </div>
    </div>
  );
}
