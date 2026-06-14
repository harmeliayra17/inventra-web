'use client';

import { useState } from 'react';
import Sidebar from './components/Sidebar';
import RightActionPanel from './components/RightActionPanel';
import { signOut } from 'next-auth/react';

function LogoutConfirmationModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm text-gray-800">
      <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl border border-gray-100 p-6 animate-scale-up">
        <h3 className="text-lg font-bold text-gray-950">Konfirmasi Keluar</h3>
        <p className="text-xs text-gray-500 mt-2">Apakah Anda yakin ingin keluar dari akun Anda?</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-50 transition-colors"
          >
            Batal
          </button>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="rounded-xl bg-maroon px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-maroon/20 hover:bg-maroon-light active:scale-[0.98] transition-all"
          >
            Keluar
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-gray-100">
      <Sidebar onLogoutClick={() => setIsLogoutConfirmOpen(true)} />
      <main className="ml-60 mr-64 min-h-screen overflow-y-auto p-6">
        {children}
      </main>
      <RightActionPanel onLogoutClick={() => setIsLogoutConfirmOpen(true)} />

      {isLogoutConfirmOpen && (
        <LogoutConfirmationModal onClose={() => setIsLogoutConfirmOpen(false)} />
      )}
    </div>
  );
}