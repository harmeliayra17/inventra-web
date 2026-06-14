'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  LayoutDashboard,
  Archive,
  Users,
  ShoppingCart,
  HardDrive,
  Building,
  Tags,
  FileText,
  LogOut,
  BookMarked,
} from 'lucide-react';

const menuConfig = [
  {
    group: 'GENERAL',
    items: [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'STAFF'] },
      { name: 'Cabang & Outlet', href: '/dashboard/cabang', icon: Building, roles: ['ADMIN'] },
      { name: 'Inventaris Produk', href: '/dashboard/inventory', icon: Archive, roles: ['ADMIN', 'STAFF'] },
      { name: 'Kategori & Supplier', href: '/dashboard/kategori', icon: Tags, roles: ['ADMIN', 'STAFF'] },
      { name: 'Staf & Kasir', href: '/dashboard/users', icon: Users, roles: ['ADMIN'] },
      { name: 'Riwayat Transaksi', href: '/dashboard/history', icon: BookMarked, roles: ['STAFF', 'ADMIN'] },
    ],
  },
  {
    group: 'LAPORAN',
    items: [
      { name: 'Laporan Keuangan', href: '/dashboard/laporan', icon: FileText, roles: ['ADMIN', 'STAFF'] },
    ],
  },
  {
    group: 'KASIR',
    items: [
      { name: 'Kasir POS', href: '/dashboard/pos', icon: ShoppingCart, roles: ['STAFF'] },
      { name: 'Stok Produk', href: '/dashboard/stok', icon: Archive, roles: ['STAFF'] },
    ],
  },
];

function SidebarSkeleton() {
  return (
    <aside className="fixed left-0 top-0 flex h-screen w-60 flex-col bg-maroon text-white animate-pulse">
      <div className="flex h-16 items-center justify-center gap-3 border-b border-maroon-light px-6">
        <div className="h-6 w-6 rounded-full bg-maroon-light"></div>
        <div className="h-5 w-24 rounded bg-maroon-light"></div>
      </div>
      <nav className="flex-1 space-y-2 p-4">
        <div className="h-8 rounded bg-maroon-light"></div>
        <div className="h-8 rounded bg-maroon-light"></div>
        <div className="h-8 rounded bg-maroon-light"></div>
      </nav>
    </aside>
  );
}

export default function Sidebar({ onLogoutClick }: { onLogoutClick: () => void }) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const userRole = (session?.user as { role?: string })?.role || '';

  if (status === 'loading') {
    return <SidebarSkeleton />;
  }

  const accessibleGroups = menuConfig
    .map((group) => {
      const accessibleItems = group.items.filter((item) =>
        item.roles.includes(userRole)
      );

      return {
        ...group,
        items: accessibleItems,
      };
    })
    .filter((group) => group.items.length > 0);

  return (
    <aside className="fixed left-0 top-0 flex h-screen w-60 flex-col bg-maroon text-white">
      <div className="flex h-16 items-center justify-center gap-2 border-b border-maroon-light px-6 shrink-0">
        <HardDrive className="h-6 w-6 text-yellow-400" />
        <span className="text-lg font-bold text-white tracking-tight">Inventra</span>
      </div>

      <nav className="flex-1 space-y-3 p-3 overflow-y-auto">
        {accessibleGroups.map((group) => (
          <div key={group.group}>
            <h3 className="mb-1.5 ml-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
              {group.group}
            </h3>
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = pathname.startsWith(item.href) && (item.href !== '/dashboard' || pathname === '/dashboard');
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`
                      flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors
                      ${
                        isActive
                          ? 'bg-maroon-light text-white shadow-inner'
                          : 'text-gray-200 hover:bg-maroon-light/60'
                      }
                    `}
                  >
                    <item.icon className="h-5 w-5 shrink-0" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-maroon-light p-3 shrink-0">
         <button
            onClick={onLogoutClick}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-200 hover:bg-maroon-light/60 text-left"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span>Logout</span>
          </button>
      </div>
    </aside>
  );
}