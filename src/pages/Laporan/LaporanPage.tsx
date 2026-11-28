import React from 'react';
import { BarChart3, FileText, Download } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export function LaporanPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Pusat Laporan & Rekapitulasi</h2>
          <p className="text-xs text-slate-500">
            Cetak dan ekspor rekap absensi, buku jurnal guru, dan buku daftar nilai siswa (PDF & Excel).
          </p>
        </div>
        <Badge variant="primary">Modul Tahap 3</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="hover:border-emerald-300 transition-all">
          <CardContent className="p-5 flex flex-col justify-between h-44">
            <div>
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                <FileText className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Rekap Presensi Siswa</h4>
              <p className="text-xs text-slate-500 mt-1">Laporan persentase kehadiran bulanan dan semester.</p>
            </div>
            <Button variant="outline" size="sm" className="w-full text-xs">
              Pratinjau Rekap
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:border-blue-300 transition-all">
          <CardContent className="p-5 flex flex-col justify-between h-44">
            <div>
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                <FileText className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Buku Jurnal Guru</h4>
              <p className="text-xs text-slate-500 mt-1">Laporan agenda mengajar lengkap dengan lembar pengesahan.</p>
            </div>
            <Button variant="outline" size="sm" className="w-full text-xs">
              Pratinjau Rekap
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:border-teal-300 transition-all">
          <CardContent className="p-5 flex flex-col justify-between h-44">
            <div>
              <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center mb-3">
                <FileText className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Daftar Kumpulan Nilai (DKN)</h4>
              <p className="text-xs text-slate-500 mt-1">Rekap nilai harian, PTS, dan PAS siap kirim ke RDM.</p>
            </div>
            <Button variant="outline" size="sm" className="w-full text-xs">
              Pratinjau Rekap
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
