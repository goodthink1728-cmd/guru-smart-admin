import React, { useState, useRef, useEffect } from 'react';
import { Bell, CheckCheck, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  unread: boolean;
}

const DEMO_NOTIFICATIONS: NotificationItem[] = [
  {
    id: '1',
    title: 'Input Nilai PH1 Kelas 7-A',
    desc: 'Tersisa 3 siswa yang belum tuntas remedial.',
    time: '10 menit lalu',
    unread: true,
  },
  {
    id: '2',
    title: 'Absensi Hari Ini Siap Direkap',
    desc: 'Kehadiran kelas 8-B telah lengkap tercatat.',
    time: '1 jam lalu',
    unread: true,
  },
  {
    id: '3',
    title: 'Jadwal Mengajar Jam ke-5',
    desc: 'Kelas 9-C di Lab Bahasa Arab pukul 11:00.',
    time: '2 jam lalu',
    unread: false,
  },
];

export function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS);
  const ref = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        title="Pemberitahuan"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-slate-800">Notifikasi Administrasi</h4>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-semibold">
                  {unreadCount} baru
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-[11px] text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
              >
                <CheckCheck className="w-3 h-3" />
                Tandai dibaca
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
            {notifications.map((item) => (
              <div
                key={item.id}
                className={cn(
                  'p-3.5 hover:bg-slate-50 transition-colors text-xs',
                  item.unread ? 'bg-emerald-50/20' : 'bg-white'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <h5 className="font-semibold text-slate-900">{item.title}</h5>
                  <span className="text-[10px] text-slate-400 whitespace-nowrap flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {item.time}
                  </span>
                </div>
                <p className="text-slate-600 text-[11px] mt-1">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="p-2 border-t border-slate-100 bg-slate-50/30 text-center">
            <span className="text-[11px] text-slate-400">Sinkronisasi otomatis aktif</span>
          </div>
        </div>
      )}
    </div>
  );
}
