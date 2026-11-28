import React from 'react';
import { Menu, Search, Calendar } from 'lucide-react';
import { formatDateIndonesian } from '@/lib/formatters';
import { UserProfileMenu } from './UserProfileMenu';
import { NotificationDropdown } from './NotificationDropdown';

export interface TopbarProps {
  onToggleMobileNav: () => void;
  title?: string;
  subtitle?: string;
}

export function Topbar({ onToggleMobileNav, title = 'Dashboard', subtitle }: TopbarProps) {
  const todayStr = formatDateIndonesian(new Date());

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-4 md:px-6 flex items-center justify-between sticky top-0 z-10 shadow-subtle">
      {/* Left side: Hamburger on mobile + Page title / breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileNav}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          aria-label="Buka menu navigasi"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h2 className="text-sm md:text-base font-bold text-slate-900 tracking-tight leading-tight">
            {title}
          </h2>
          {subtitle ? (
            <p className="text-[11px] text-slate-500">{subtitle}</p>
          ) : (
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <Calendar className="w-3 h-3 text-emerald-600" />
              <span>{todayStr}</span>
            </div>
          )}
        </div>
      </div>

      {/* Right side: Search, Notifications, User menu */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Quick Search */}
        <div className="hidden sm:flex items-center relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari siswa, kelas, jadwal..."
            className="w-48 md:w-60 h-8 pl-8 pr-3 text-xs bg-slate-100/80 rounded-lg border-0 placeholder:text-slate-400 focus:bg-white focus:ring-1 focus:ring-emerald-500 transition-all"
          />
        </div>

        <NotificationDropdown />

        <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block" />

        <UserProfileMenu />
      </div>
    </header>
  );
}
