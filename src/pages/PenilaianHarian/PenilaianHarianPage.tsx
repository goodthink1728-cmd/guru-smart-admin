import React from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';

export function PenilaianHarianPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Penilaian Harian (PH)</h2>
          <p className="text-xs text-slate-500">
            Pengelolaan nilai ulangan harian, tugas mandiri, remedial, dan pengayaan per mata pelajaran.
          </p>
        </div>
        <Badge variant="primary">Modul Tahap 2</Badge>
      </div>

      <Card>
        <CardContent className="p-8">
          <EmptyState
            icon={FileSpreadsheet}
            title="Modul Penilaian Harian Siap Diintegrasikan"
            description="Fondasi data store dan layout modular telah aktif. Grid penilaian interaktif dengan penghitungan otomatis rata-rata dan status tuntas KKM akan diimplementasikan pada tahap selanjutnya."
            actionLabel="Kembali ke Dashboard"
            onAction={() => (window.location.href = '/')}
          />
        </CardContent>
      </Card>
    </div>
  );
}
