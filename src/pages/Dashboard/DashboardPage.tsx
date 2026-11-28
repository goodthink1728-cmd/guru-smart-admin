import React from 'react';
import {
  Users,
  School,
  CalendarCheck,
  BookOpenCheck,
  FileSpreadsheet,
  Calendar,
  Sparkles,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useDashboardData } from '@/hooks/useDashboardData';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Link } from 'react-router-dom';

export function DashboardPage() {
  const { data, schedules, isLoading, error, refresh } = useDashboardData();

  if (isLoading) {
    return <LoadingState message="Menyiapkan data dashboard Guru Smart Admin..." type="skeleton" />;
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Gagal Memuat Dashboard"
        message={error || 'Terjadi gangguan saat mengambil data ringkasan.'}
        onRetry={refresh}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Demo Notice Banner */}
      <div className="rounded-xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border border-emerald-200/80 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-subtle">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                Mode Demo Fondasi Aktif
              </h3>
              <Badge variant="primary" size="sm">
                Demo Mock
              </Badge>
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Data yang ditampilkan merupakan data simulasi untuk memvalidasi tata letak antarmuka
              dan grafik sebelum integrasi database Supabase penuh.
            </p>
          </div>
        </div>
        <Link to="/pengaturan">
          <Button variant="outline" size="sm" className="h-8 text-xs whitespace-nowrap bg-white">
            Konfigurasi Supabase
          </Button>
        </Link>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Kelas */}
        <Card className="hover:shadow-cardHover transition-shadow">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Kelas Diampu</p>
              <h4 className="text-2xl font-bold text-slate-900 mt-1">{data.totalClasses}</h4>
              <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                <span className="text-emerald-600 font-semibold">5 Rombel</span> aktif semester ini
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <School className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        {/* Metric 2: Total Siswa */}
        <Card className="hover:shadow-cardHover transition-shadow">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Siswa Binaan</p>
              <h4 className="text-2xl font-bold text-slate-900 mt-1">{data.totalStudents}</h4>
              <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                <span className="text-emerald-600 font-semibold">100%</span> status terdaftar
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        {/* Metric 3: Jadwal Hari Ini */}
        <Card className="hover:shadow-cardHover transition-shadow">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Jadwal Mengajar Hari Ini</p>
              <h4 className="text-2xl font-bold text-slate-900 mt-1">{data.todaySchedulesCount}</h4>
              <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                <span className="text-blue-600 font-semibold">4 Sesi</span> di 4 kelas berbeda
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        {/* Metric 4: Kehadiran Hari Ini */}
        <Card className="hover:shadow-cardHover transition-shadow">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Absensi Hari Ini</p>
              <h4 className="text-2xl font-bold text-slate-900 mt-1">
                {data.attendanceToday.persentase}%
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">
                <span className="text-emerald-600 font-semibold">{data.attendanceToday.hadir}</span> Hadir •{' '}
                <span className="text-amber-600 font-semibold">{data.attendanceToday.sakit}</span> S •{' '}
                <span className="text-blue-600 font-semibold">{data.attendanceToday.izin}</span> I
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <CalendarCheck className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress Administrasi Guru Banner */}
      <Card className="border-slate-200">
        <CardContent className="p-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-slate-900">
                  Status Kelengkapan Administrasi Mengajar
                </h4>
                <Badge variant="success" size="sm">
                  {data.overallAdministrationPercentage}% Selesai
                </Badge>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Rekapitulasi berkas penilaian, jurnal mengajar, dan absensi semester ganjil 2026/2027.
              </p>
            </div>

            <div className="flex items-center gap-6">
              {/* Jurnal */}
              <div className="text-left">
                <p className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                  <BookOpenCheck className="w-3.5 h-3.5 text-emerald-600" /> Jurnal Guru
                </p>
                <p className="text-xs font-bold text-slate-800 mt-0.5">
                  {data.journalProgress.completed} / {data.journalProgress.total} Pertemuan ({data.journalProgress.percentage}%)
                </p>
              </div>

              <div className="h-8 w-px bg-slate-200 hidden sm:block" />

              {/* Nilai */}
              <div className="text-left">
                <p className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-blue-600" /> Penilaian Harian
                </p>
                <p className="text-xs font-bold text-slate-800 mt-0.5">
                  {data.gradesProgress.completed} / {data.gradesProgress.total} Kelas ({data.gradesProgress.percentage}%)
                </p>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-100 rounded-full h-2 mt-4 overflow-hidden">
            <div
              className="bg-emerald-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${data.overallAdministrationPercentage}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Tren Kehadiran Siswa */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Tren Kehadiran Mingguan</CardTitle>
                <CardDescription>Persentase kehadiran siswa hari Senin s.d Jumat</CardDescription>
              </div>
              <Badge variant="neutral" size="sm">
                Target: 95%
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.weeklyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorKehadiran" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[90, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.08)',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Area
                    type="monotone"
                    name="Tingkat Kehadiran (%)"
                    dataKey="kehadiran"
                    stroke="#059669"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorKehadiran)"
                  />
                  <Area
                    type="monotone"
                    name="Target Sekolah (%)"
                    dataKey="target"
                    stroke="#94a3b8"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                    fill="none"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Chart 2: Distribusi Nilai Siswa */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Distribusi Nilai Siswa (PH1 & PH2)</CardTitle>
                <CardDescription>Sebaran capaian nilai 156 siswa binaan</CardDescription>
              </div>
              <Badge variant="primary" size="sm">
                KKM: 75
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.gradeDistributions} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="range" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.08)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="count"
                    name="Jumlah Siswa"
                    fill="#3b82f6"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Schedule & Quick Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule Card */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Jadwal Mengajar Hari Ini</CardTitle>
                <CardDescription>Rangkaian jam mengajar tatap muka</CardDescription>
              </div>
              <Link to="/jadwal-pelajaran">
                <Button variant="ghost" size="sm" className="text-xs text-emerald-600 gap-1">
                  <span>Lihat Semua</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {schedules.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      {idx + 1}
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-slate-900">{item.subject}</h5>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {item.class_name} • {item.room || 'Ruang Kelas'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-white px-2.5 py-1 rounded-md border border-slate-200">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {item.start_time} - {item.end_time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Administration Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Aksi Cepat</CardTitle>
            <CardDescription>Pintasan entri data administrasi</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <Link to="/absensi" className="block">
              <div className="p-3 rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <CalendarCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-slate-800 group-hover:text-emerald-700">
                      Catat Absensi Hari Ini
                    </h5>
                    <p className="text-[10px] text-slate-500">Rekap cepat presensi kelas</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" />
              </div>
            </Link>

            <Link to="/jurnal-guru" className="block">
              <div className="p-3 rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                    <BookOpenCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-slate-800 group-hover:text-emerald-700">
                      Tulis Jurnal Mengajar
                    </h5>
                    <p className="text-[10px] text-slate-500">Materi & aktivitas pembelajaran</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" />
              </div>
            </Link>

            <Link to="/excel-import-center" className="block">
              <div className="p-3 rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
                    <FileSpreadsheet className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-slate-800 group-hover:text-emerald-700">
                      Import & Export Excel
                    </h5>
                    <p className="text-[10px] text-slate-500">Template RDM & spreadsheet</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" />
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
