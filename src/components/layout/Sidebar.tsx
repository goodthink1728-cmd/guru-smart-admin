import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  BookOpenCheck,
  FileSpreadsheet,
  GraduationCap,
  Calendar,
  FileUp,
  BarChart3,
  Settings,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { NavItem } from '@/types/navigation.types';

export const NAVIGATION_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { id: 'data-siswa', label: 'Data Siswa', path: '/data-siswa', icon: Users, badge: '150' },
  { id: 'absensi', label: 'Absensi', path: '/absensi', icon: CalendarCheck },
  { id: 'jurnal-guru', label: 'Jurnal Guru', path: '/jurnal-guru', icon: BookOpenCheck },
  { id: 'penilaian-harian', label: 'Penilaian Harian', path: '/penilaian-harian', icon: FileSpreadsheet },
  { id: 'penilaian-rapor', label: 'Penilaian Rapor', path: '/penilaian-rapor', icon: GraduationCap },
  { id: 'jadwal-pelajaran', label: 'Jadwal Pelajaran', path: '/jadwal-pelajaran', icon: Calendar },
  { id: 'excel-import', label: 'Excel Import Center', path: '/excel-import-center', icon: FileUp, badge: 'Pro' },
  { id: 'laporan', label: 'Laporan', path: '/laporan', icon: BarChart3 },
  { id: 'pengaturan', label: 'Pengaturan', path: '/pengaturan', icon: Settings },
];

export function Sidebar({ className }: { className?: string }) {
  return (
    <aside
      className={cn(
        'w-64 bg-slate-900 text-slate-300 flex flex-col flex-shrink-0 border-r border-slate-800 select-none z-20',
        className
      )}
    >
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-800/80 bg-slate-950/40">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-md shadow-emerald-900/30">
          <Sparkles className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h1 className="text-sm font-bold text-white tracking-wide truncate">
            GURU SMART ADMIN
          </h1>
          <p className="text-[10px] text-emerald-400 font-medium tracking-wider uppercase">
            Administrasi Terpadu
          </p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
          Menu Utama
        </div>
        {NAVIGATION_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.id}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all group',
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm font-semibold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3 truncate">
                    <Icon
                      className={cn(
                        'w-4 h-4 flex-shrink-0 transition-colors',
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={cn(
                        'px-1.5 py-0.5 rounded text-[10px] font-semibold',
                        isActive
                          ? 'bg-emerald-700 text-emerald-100'
                          : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700 group-hover:text-slate-300'
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Info Box */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/20">
        <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white">Mode Demo</span>
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Fondasi Aplikasi v1.0.0 siap dikembangkan lebih lanjut.
          </p>
        </div>
      </div>
    </aside>
  );
}
