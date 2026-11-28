import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, School, ShieldCheck, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export function UserProfileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-left"
      >
        <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-semibold text-xs shadow-sm">
          AF
        </div>
        <div className="hidden md:block">
          <p className="text-xs font-semibold text-slate-800 leading-tight">Ust. Ahmad Fauzan</p>
          <p className="text-[10px] text-slate-500">Guru Mapel & Wali Kelas</p>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden md:block" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100 text-xs">
          <div className="px-4 py-2 border-b border-slate-100">
            <p className="font-semibold text-slate-800">Ahmad Fauzan, S.Pd.I</p>
            <p className="text-slate-500 text-[11px] truncate">ahmad.fauzan@madrasah.id</p>
            <div className="mt-1 flex items-center gap-1 text-[10px] text-emerald-600 font-medium">
              <School className="w-3 h-3" />
              <span>MTs Negeri Kota Cimahi</span>
            </div>
          </div>

          <div className="py-1">
            <button
              onClick={() => setIsOpen(false)}
              className="w-full px-4 py-2 text-left flex items-center gap-2 text-slate-700 hover:bg-slate-50"
            >
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span>Profil Pengguna</span>
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="w-full px-4 py-2 text-left flex items-center gap-2 text-slate-700 hover:bg-slate-50"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
              <span>Hak Akses Guru</span>
            </button>
          </div>

          <div className="border-t border-slate-100 pt-1">
            <button
              onClick={() => setIsOpen(false)}
              className="w-full px-4 py-2 text-left flex items-center gap-2 text-rose-600 hover:bg-rose-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
