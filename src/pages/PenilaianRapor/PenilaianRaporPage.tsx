import React from 'react';
import { GraduationCap } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';

export function PenilaianRaporPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Penilaian Rapor (RDM / Kurikulum Merdeka)</h2>
          <p className="text-xs text-slate-500">
            Kompilasi nilai akhir, capaian kompetensi (deskripsi otomatis), PTS, dan PAS/PAT.
          </p>
        </div>
        <Badge variant="primary">Modul Tahap 3</Badge>
      </div>

      <Card>
        <CardContent className="p-8">
          <EmptyState
            icon={GraduationCap}
            title="Modul Penilaian Rapor Siap Dihubungkan"
            description="Struktur penyimpanan data nilai akhir dan generator deskripsi rapor telah disiapkan di skema basis data PostgreSQL."
            actionLabel="Kembali ke Dashboard"
            onAction={() => (window.location.href = '/')}
          />
        </CardContent>
      </Card>
    </div>
  );
}
