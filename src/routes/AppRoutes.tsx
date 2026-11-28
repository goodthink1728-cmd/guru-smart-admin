import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';

// Pages
import { DashboardPage } from '@/pages/Dashboard/DashboardPage';
import { DataSiswaPage } from '@/pages/DataSiswa/DataSiswaPage';
import { AbsensiPage } from '@/pages/Absensi/AbsensiPage';
import { JurnalGuruPage } from '@/pages/JurnalGuru/JurnalGuruPage';
import { PenilaianHarianPage } from '@/pages/PenilaianHarian/PenilaianHarianPage';
import { PenilaianRaporPage } from '@/pages/PenilaianRapor/PenilaianRaporPage';
import { JadwalPelajaranPage } from '@/pages/JadwalPelajaran/JadwalPelajaranPage';
import { ExcelImportCenterPage } from '@/pages/ExcelImportCenter/ExcelImportCenterPage';
import { LaporanPage } from '@/pages/Laporan/LaporanPage';
import { PengaturanPage } from '@/pages/Pengaturan/PengaturanPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="data-siswa" element={<DataSiswaPage />} />
        <Route path="absensi" element={<AbsensiPage />} />
        <Route path="jurnal-guru" element={<JurnalGuruPage />} />
        <Route path="penilaian-harian" element={<PenilaianHarianPage />} />
        <Route path="penilaian-rapor" element={<PenilaianRaporPage />} />
        <Route path="jadwal-pelajaran" element={<JadwalPelajaranPage />} />
        <Route path="excel-import-center" element={<ExcelImportCenterPage />} />
        <Route path="laporan" element={<LaporanPage />} />
        <Route path="pengaturan" element={<PengaturanPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
