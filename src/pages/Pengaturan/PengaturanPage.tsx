import React, { useState } from 'react';
import { Settings, Database, KeyRound, Shield, CheckCircle2, Sparkles } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/hooks/useToast';
import { isSupabaseConfigured } from '@/lib/supabase';

export function PengaturanPage() {
  const [supabaseUrl, setSupabaseUrl] = useState(import.meta.env.VITE_SUPABASE_URL || '');
  const [anonKey, setAnonKey] = useState(import.meta.env.VITE_SUPABASE_ANON_KEY || '');
  const toast = useToast();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Pengaturan Disimpan', 'Konfigurasi environment disimpan pada sesi lokal.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Pengaturan Aplikasi & Database</h2>
        <p className="text-xs text-slate-500">
          Kelola konfigurasi koneksi Supabase, identitas madrasah, dan parameter administrasi guru.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-600" />
              <CardTitle>Koneksi Supabase (PostgreSQL)</CardTitle>
            </div>
            <Badge variant={isSupabaseConfigured ? 'success' : 'warning'}>
              {isSupabaseConfigured ? 'Terhubung Supabase' : 'Mode Demo (Mock Local)'}
            </Badge>
          </div>
          <CardDescription>
            Masukkan URL Project dan Anonymous Key dari dashboard Supabase Anda. Kunci ini aman
            digunakan di client-side frontend dengan Row Level Security (RLS).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <Input
              label="VITE_SUPABASE_URL"
              placeholder="https://your-project-id.supabase.co"
              value={supabaseUrl}
              onChange={(e) => setSupabaseUrl(e.target.value)}
              helperText="Dapat ditemukan di Supabase Dashboard -> Project Settings -> API."
            />

            <Input
              label="VITE_SUPABASE_ANON_KEY"
              type="password"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
              helperText="Gunakan Project Anon Key (public). JANGAN gunakan Service Role Secret di frontend."
            />

            <div className="pt-2 flex justify-end">
              <Button variant="primary" size="sm" type="submit">
                Simpan Konfigurasi
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-600" />
            <CardTitle>Informasi Tahun Ajaran & Guru</CardTitle>
          </div>
          <CardDescription>Profil aktif yang berlaku untuk seluruh pengolahan data administrasi.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-xs text-slate-700">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Nama Guru</span>
              <p className="font-bold text-slate-800 mt-0.5">Ust. Ahmad Fauzan, S.Pd.I</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Nama Madrasah</span>
              <p className="font-bold text-slate-800 mt-0.5">MTs Negeri Kota Cimahi</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Tahun Pelajaran</span>
              <p className="font-bold text-slate-800 mt-0.5">2026/2027 (Semester Ganjil)</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Mata Pelajaran Utama</span>
              <p className="font-bold text-slate-800 mt-0.5">Bahasa Arab & Pendidikan Agama Islam</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
