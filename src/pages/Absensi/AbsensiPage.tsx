import React from 'react';
import { CalendarCheck, Clock, CheckCircle2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';

export function AbsensiPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Absensi & Presensi Siswa</h2>
          <p className="text-xs text-slate-500">
            Pencatatan kehadiran harian siswa per rombongan belajar secara cepat dan real-time.
          </p>
        </div>
        <Badge variant="primary">Modul Tahap 2</Badge>
      </div>

      <Card>
        <CardContent className="p-8">
          <EmptyState
            icon={CalendarCheck}
            title="Modul Absensi Siap Diintegrasikan"
            description="Fondasi routing dan layout telah siap. Pada tahap berikutnya, formulir absensi harian per kelas (Hadir, Sakit, Izin, Alpa) dan sinkronisasi Supabase akan diaktifkan."
            actionLabel="Kembali ke Dashboard"
            onAction={() => (window.location.href = '/')}
          />
        </CardContent>
      </Card>
    </div>
  );
}
