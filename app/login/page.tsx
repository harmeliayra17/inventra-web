'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogIn, Eye, EyeOff, User, KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import { signIn } from 'next-auth/react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setIsLoading(true);

    if (!username || !password) {
      setError('Harap isi username dan password');
      setIsLoading(false);
      return;
    }

    try {
      const result = await signIn('credentials', {
        redirect: false,
        username: username,
        password: password,
      });

      if (result?.error) {
        setError('Username atau password salah');
        setIsLoading(false);
      } else if (result?.ok) {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Login failed:', error);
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

      <div className="flex flex-col justify-center items-center px-8 sm:px-16 md:px-20 lg:px-28 bg-white h-full">
        <div className="w-full max-w-md space-y-10">
          <div className="space-y-3">
            <div className="flex md:hidden h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-maroon to-maroon-light text-white font-extrabold text-2xl shadow-lg mb-6">
              I
            </div>
            <h2 className="text-4xl font-black tracking-tight text-gray-950">
              Selamat Datang
            </h2>
            <p className="text-base text-gray-400 font-medium leading-relaxed">
              Silakan masuk ke akun kasir atau owner Anda untuk mengelola transaksi & inventaris.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="username" className="block text-xs font-extrabold uppercase tracking-widest text-gray-400">
                Username
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">
                  <User size={20} className="text-slate-400" />
                </span>
                <input
                  type="text"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username Anda"
                  disabled={isLoading}
                  className="w-full rounded-xl border border-gray-200 py-4 pl-12 pr-4 text-base text-gray-900 placeholder-gray-400 transition-all focus:border-maroon focus:ring-1 focus:ring-maroon focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-xs font-extrabold uppercase tracking-widest text-gray-400">
                Password
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">
                  <KeyRound size={20} className="text-slate-400" />
                </span>
                <input
                  type={isPasswordVisible ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password Anda"
                  disabled={isLoading}
                  className="w-full rounded-xl border border-gray-200 py-4 pl-12 pr-12 text-base text-gray-900 placeholder-gray-400 transition-all focus:border-maroon focus:ring-1 focus:ring-maroon focus:outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-gray-600"
                >
                  {isPasswordVisible ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm text-gray-500">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="h-4.5 w-4.5 rounded border-gray-300 text-maroon focus:ring-maroon cursor-pointer"
                />
                <span>Ingat saya di perangkat ini</span>
              </label>
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm font-semibold text-red-500">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-maroon py-4 text-base font-bold text-white shadow-lg shadow-maroon/20 transition-all hover:bg-maroon-light active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
            >
              {isLoading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  <span>Sedang memproses...</span>
                </>
              ) : (
                <>
                  <LogIn size={20} />
                  <span>Masuk Ke Akun</span>
                </>
              )}
            </button>
          </form>

          <div className="text-center pt-4">
            <button
              type="button"
              onClick={() => router.push('/register-toko')}
              className="text-sm font-semibold text-maroon hover:underline"
            >
              Belum memiliki akun? Daftarkan Perusahaan Anda
            </button>
          </div>

          <div className="mt-10 border-t border-gray-150 pt-5 flex items-center justify-center text-[11px] text-gray-400 font-bold tracking-widest uppercase">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={16} className="text-emerald-500" />
              INVENTRA SECURE NETWORK
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}