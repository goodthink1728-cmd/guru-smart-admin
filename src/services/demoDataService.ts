import {
  DashboardOverview,
  ScheduleItem,
  Student,
  ClassRoom,
} from '@/types';

export const DEMO_CLASSES: ClassRoom[] = [
  { id: 'c1', name: 'Kelas 7-A', grade_level: 7, homeroom_teacher: 'Drs. H. Mulyadi', total_students: 32, academic_year: '2026/2027' },
  { id: 'c2', name: 'Kelas 7-B', grade_level: 7, homeroom_teacher: 'Siti Aminah, M.Pd.', total_students: 30, academic_year: '2026/2027' },
  { id: 'c3', name: 'Kelas 8-A', grade_level: 8, homeroom_teacher: 'Ahmad Fauzan, S.Pd.I', total_students: 31, academic_year: '2026/2027' },
  { id: 'c4', name: 'Kelas 8-B', grade_level: 8, homeroom_teacher: 'Nurhayati, S.Ag.', total_students: 31, academic_year: '2026/2027' },
  { id: 'c5', name: 'Kelas 9-A', grade_level: 9, homeroom_teacher: 'Budi Santoso, M.Pd.', total_students: 32, academic_year: '2026/2027' },
];

export const DEMO_TODAY_SCHEDULE: ScheduleItem[] = [
  {
    id: 's1',
    day: 'Senin',
    start_time: '07:30',
    end_time: '09:00',
    class_id: 'c1',
    class_name: 'Kelas 7-A',
    subject: 'Bahasa Arab (Qira\'ah & Kitabah)',
    room: 'Ruang 7-A',
  },
  {
    id: 's2',
    day: 'Senin',
    start_time: '09:15',
    end_time: '10:45',
    class_id: 'c2',
    class_name: 'Kelas 7-B',
    subject: 'Bahasa Arab (Tarkib & Mufrodat)',
    room: 'Ruang 7-B',
  },
  {
    id: 's3',
    day: 'Senin',
    start_time: '11:00',
    end_time: '12:30',
    class_id: 'c3',
    class_name: 'Kelas 8-A',
    subject: 'Bahasa Arab (Istima\' & Hiwar)',
    room: 'Lab Bahasa',
  },
  {
    id: 's4',
    day: 'Senin',
    start_time: '13:15',
    end_time: '14:45',
    class_id: 'c5',
    class_name: 'Kelas 9-A',
    subject: 'Pendalaman Materi Bahasa Arab',
    room: 'Ruang 9-A',
  },
];

export const DEMO_STUDENTS: Student[] = [
  { id: 'st1', class_id: 'c1', nis: '2607001', nisn: '0081234561', full_name: 'Abdullah Azzam Ramadhan', gender: 'L', phone_number: '081234567890', status: 'Aktif', created_at: '2026-07-15' },
  { id: 'st2', class_id: 'c1', nis: '2607002', nisn: '0081234562', full_name: 'Aisyah Putri Humaira', gender: 'P', phone_number: '081234567891', status: 'Aktif', created_at: '2026-07-15' },
  { id: 'st3', class_id: 'c1', nis: '2607003', nisn: '0081234563', full_name: 'Bilal Habasyi Prasetyo', gender: 'L', phone_number: '081234567892', status: 'Aktif', created_at: '2026-07-15' },
  { id: 'st4', class_id: 'c1', nis: '2607004', nisn: '0081234564', full_name: 'Fatimah Zahra Wardani', gender: 'P', phone_number: '081234567893', status: 'Aktif', created_at: '2026-07-15' },
  { id: 'st5', class_id: 'c1', nis: '2607005', nisn: '0081234565', full_name: 'Hamzah Ibnu Abdul Muthalib', gender: 'L', phone_number: '081234567894', status: 'Aktif', created_at: '2026-07-15' },
  { id: 'st6', class_id: 'c2', nis: '2607006', nisn: '0081234566', full_name: 'Khadijah Al-Kubra Dewi', gender: 'P', phone_number: '081234567895', status: 'Aktif', created_at: '2026-07-15' },
  { id: 'st7', class_id: 'c2', nis: '2607007', nisn: '0081234567', full_name: 'Muhammad Raihan Pratama', gender: 'L', phone_number: '081234567896', status: 'Aktif', created_at: '2026-07-15' },
  { id: 'st8', class_id: 'c3', nis: '2607008', nisn: '0081234568', full_name: 'Salma Salsabila Nur', gender: 'P', phone_number: '081234567897', status: 'Aktif', created_at: '2026-07-15' },
  { id: 'st9', class_id: 'c3', nis: '2607009', nisn: '0081234569', full_name: 'Tariq Ziyad Al-Fatih', gender: 'L', phone_number: '081234567898', status: 'Aktif', created_at: '2026-07-15' },
  { id: 'st10', class_id: 'c4', nis: '2607010', nisn: '0081234570', full_name: 'Zahra Syifa Ramadhani', gender: 'P', phone_number: '081234567899', status: 'Aktif', created_at: '2026-07-15' },
];

export const DEMO_DASHBOARD_OVERVIEW: DashboardOverview = {
  totalClasses: 5,
  totalStudents: 156,
  todaySchedulesCount: 4,
  attendanceToday: {
    hadir: 151,
    sakit: 3,
    izin: 2,
    alpa: 0,
    persentase: 96.8,
  },
  journalProgress: {
    category: 'Jurnal Guru',
    completed: 18,
    total: 20,
    percentage: 90,
  },
  gradesProgress: {
    category: 'Penilaian Harian',
    completed: 4,
    total: 5,
    percentage: 80,
  },
  overallAdministrationPercentage: 88,
  weeklyTrends: [
    { day: 'Senin', kehadiran: 97, target: 95 },
    { day: 'Selasa', kehadiran: 96, target: 95 },
    { day: 'Rabu', kehadiran: 98, target: 95 },
    { day: 'Kamis', kehadiran: 95, target: 95 },
    { day: 'Jumat', kehadiran: 94, target: 95 },
  ],
  gradeDistributions: [
    { range: '< 70 (Perlu Remedial)', count: 8 },
    { range: '70 - 79 (Cukup)', count: 32 },
    { range: '80 - 89 (Baik)', count: 74 },
    { range: '90 - 100 (Sangat Baik)', count: 42 },
  ],
};
