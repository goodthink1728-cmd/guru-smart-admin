-- =============================================================================
-- GURU SMART ADMIN - INITIAL POSTGRESQL DATABASE SCHEMA
-- Migration: 20261128000001_initial_schema.sql
-- Description: Core architectural schema for school teacher administration system
-- =============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -----------------------------------------------------------------------------
-- 1. SCHOOLS (Data Lembaga / Madrasah)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.schools (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    npsn VARCHAR(50),
    academic_year VARCHAR(20) NOT NULL DEFAULT '2026/2027',
    semester VARCHAR(10) NOT NULL DEFAULT 'Ganjil' CHECK (semester IN ('Ganjil', 'Genap')),
    address TEXT,
    headmaster_name VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 2. CLASSES / ROMBEL (Rombongan Belajar)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.classes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    grade_level SMALLINT NOT NULL CHECK (grade_level BETWEEN 1 AND 12),
    homeroom_teacher VARCHAR(255),
    academic_year VARCHAR(20) NOT NULL DEFAULT '2026/2027',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 3. STUDENTS (Data Master Siswa)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    nis VARCHAR(50) NOT NULL,
    nisn VARCHAR(50),
    full_name VARCHAR(255) NOT NULL,
    gender CHAR(1) NOT NULL CHECK (gender IN ('L', 'P')),
    phone_number VARCHAR(30),
    status VARCHAR(20) NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Mutasi', 'Lulus', 'Nonaktif')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Unique constraint: NIS per school class
CREATE UNIQUE INDEX IF NOT EXISTS idx_student_nis_class ON public.students(class_id, nis);

-- -----------------------------------------------------------------------------
-- 4. ATTENDANCE (Presensi & Absensi Siswa)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    status VARCHAR(10) NOT NULL CHECK (status IN ('Hadir', 'Sakit', 'Izin', 'Alpa')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_attendance_daily ON public.attendance(student_id, date);

-- -----------------------------------------------------------------------------
-- 5. TEACHER JOURNALS (Buku Jurnal Agenda Mengajar)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.teacher_journals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    teacher_name VARCHAR(255) NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    subject VARCHAR(100) NOT NULL,
    basic_competency TEXT NOT NULL,
    learning_activities TEXT NOT NULL,
    student_attendance_summary VARCHAR(100),
    notes TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Draft', 'Submitted', 'Verified')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 6. GRADES (Penilaian Harian & Rapor)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.grades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    subject VARCHAR(100) NOT NULL,
    assessment_type VARCHAR(20) NOT NULL CHECK (assessment_type IN ('PH1', 'PH2', 'PH3', 'PTS', 'PAS', 'PAT')),
    score NUMERIC(5, 2) NOT NULL CHECK (score BETWEEN 0 AND 100),
    remedial_score NUMERIC(5, 2) CHECK (remedial_score BETWEEN 0 AND 100),
    final_score NUMERIC(5, 2) NOT NULL CHECK (final_score BETWEEN 0 AND 100),
    semester VARCHAR(10) NOT NULL DEFAULT 'Ganjil',
    academic_year VARCHAR(20) NOT NULL DEFAULT '2026/2027',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_grades_student_subject ON public.grades(student_id, subject, assessment_type);

-- -----------------------------------------------------------------------------
-- 7. SCHEDULES (Jadwal Mengajar Guru)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    day VARCHAR(10) NOT NULL CHECK (day IN ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu')),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    subject VARCHAR(100) NOT NULL,
    room VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_journals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;

-- Baseline public read policies for client demo / authenticated teachers
CREATE POLICY "Allow public read schools" ON public.schools FOR SELECT USING (true);
CREATE POLICY "Allow public read classes" ON public.classes FOR SELECT USING (true);
CREATE POLICY "Allow public read students" ON public.students FOR SELECT USING (true);
CREATE POLICY "Allow public read attendance" ON public.attendance FOR SELECT USING (true);
CREATE POLICY "Allow public read journals" ON public.teacher_journals FOR SELECT USING (true);
CREATE POLICY "Allow public read grades" ON public.grades FOR SELECT USING (true);
CREATE POLICY "Allow public read schedules" ON public.schedules FOR SELECT USING (true);
