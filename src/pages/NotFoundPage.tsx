import React from 'react';
import { AlertCircle, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
      <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center mb-4">
        <AlertCircle className="w-8 h-8 text-slate-500" />
      </div>
      <h2 className="text-xl font-bold text-slate-900">Halaman Tidak Ditemukan</h2>
      <p className="text-xs text-slate-500 max-w-sm mt-1 mb-5">
        Halaman atau rute yang Anda tuju tidak tersedia atau telah dipindahkan.
      </p>
      <Link to="/">
        <Button variant="primary" size="sm" leftIcon={<Home className="w-4 h-4" />}>
          Kembali ke Dashboard
        </Button>
      </Link>
    </div>
  );
}
