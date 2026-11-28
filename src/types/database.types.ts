/**
 * PostgreSQL / Supabase Database Types Definition
 */

export interface School {
  id: string;
  name: string;
  npsn?: string;
  academic_year: string;
  semester: 'Ganjil' | 'Genap';
  created_at: string;
}

export interface ClassRoom {
  id: string;
  name: string;
  grade_level: number;
  homeroom_teacher?: string;
  total_students: number;
  academic_year: string;
}

export interface Student {
  id: string;
  class_id: string;
  nis: string;
  nisn?: string;
  full_name: string;
  gender: 'L' | 'P';
  phone_number?: string;
  status: 'Aktif' | 'Mutasi' | 'Lulus' | 'Nonaktif';
  created_at: string;
}

export interface AttendanceRecord {
  id: string;
  student_id: string;
  class_id: string;
  date: string;
  status: 'Hadir' | 'Sakit' | 'Izin' | 'Alpa';
  notes?: string;
}

export interface TeacherJournal {
  id: string;
  teacher_id: string;
  class_id: string;
  date: string;
  subject: string;
  basic_competency: string;
  learning_activities: string;
  student_attendance_summary?: string;
  notes?: string;
  status: 'Draft' | 'Submitted' | 'Verified';
}

export interface GradeRecord {
  id: string;
  student_id: string;
  class_id: string;
  subject: string;
  assessment_type: 'PH1' | 'PH2' | 'PH3' | 'PTS' | 'PAS' | 'PAT';
  score: number;
  remedial_score?: number;
  final_score: number;
  semester: 'Ganjil' | 'Genap';
}

export interface ScheduleItem {
  id: string;
  day: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu';
  start_time: string;
  end_time: string;
  class_id: string;
  class_name: string;
  subject: string;
  room?: string;
}
