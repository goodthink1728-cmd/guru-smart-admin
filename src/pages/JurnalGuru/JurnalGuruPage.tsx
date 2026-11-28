import React from 'react';
import { BookOpenCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';

export function JurnalGuruPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Jurnal Mengajar Guru</h2>
          <p className="text-xs text-slate-500">
            Dokumentasi agenda harian guru, materi pokok, kompetensi dasar, dan catatan pembelajaran.
          </p>
        </div>
        <Badge variant="primary">Modul Tahap 2</Badge>
      </div>

      <Card>
        <CardContent className="p-8">
          <EmptyState
            icon={BookOpenCheck}
            title="Modul Jurnal Guru Siap Dikonstruksi"
            description="Fondasi navigasi dan desain sistem telah terpasang. Pada iterasi berikutnya, form entri materi pembelajaran harian dan tanda tangan digital kepala madrasah akan disematkan."
            actionLabel="Kembali ke Dashboard"
            onAction={() => (window.location.href = '/')}
          />
        </CardContent>
      </Card>
    </div>
  );
}
