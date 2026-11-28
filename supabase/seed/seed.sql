-- =============================================================================
-- GURU SMART ADMIN - DATABASE SEED DATA
-- File: supabase/seed/seed.sql
-- Description: Starter data for testing and local database seeding
-- =============================================================================

-- 1. Insert School
INSERT INTO public.schools (id, name, npsn, academic_year, semester, address, headmaster_name)
VALUES (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'MTs Negeri Kota Cimahi',
    '20277890',
    '2026/2027',
    'Ganjil',
    'Jalan Madrasah No. 17, Kota Cimahi, Jawa Barat',
    'Drs. H. Ahmad Sanusi, M.Ag.'
) ON CONFLICT DO NOTHING;

-- 2. Insert Classes
INSERT INTO public.classes (id, school_id, name, grade_level, homeroom_teacher, academic_year) VALUES
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b01', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Kelas 7-A', 7, 'Drs. H. Mulyadi', '2026/2027'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b02', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Kelas 7-B', 7, 'Siti Aminah, M.Pd.', '2026/2027'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b03', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Kelas 8-A', 8, 'Ahmad Fauzan, S.Pd.I', '2026/2027'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b04', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Kelas 8-B', 8, 'Nurhayati, S.Ag.', '2026/2027'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b05', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Kelas 9-A', 9, 'Budi Santoso, M.Pd.', '2026/2027')
ON CONFLICT DO NOTHING;

-- 3. Insert Sample Students
INSERT INTO public.students (class_id, nis, nisn, full_name, gender, status) VALUES
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b01', '2607001', '0081234561', 'Abdullah Azzam Ramadhan', 'L', 'Aktif'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b01', '2607002', '0081234562', 'Aisyah Putri Humaira', 'P', 'Aktif'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b01', '2607003', '0081234563', 'Bilal Habasyi Prasetyo', 'L', 'Aktif'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b01', '2607004', '0081234564', 'Fatimah Zahra Wardani', 'P', 'Aktif'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b01', '2607005', '0081234565', 'Hamzah Ibnu Abdul Muthalib', 'L', 'Aktif')
ON CONFLICT DO NOTHING;

-- 4. Insert Schedules
INSERT INTO public.schedules (class_id, day, start_time, end_time, subject, room) VALUES
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b01', 'Senin', '07:30', '09:00', 'Bahasa Arab (Qira\'ah & Kitabah)', 'Ruang 7-A'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b02', 'Senin', '09:15', '10:45', 'Bahasa Arab (Tarkib & Mufrodat)', 'Ruang 7-B'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b03', 'Senin', '11:00', '12:30', 'Bahasa Arab (Istima\' & Hiwar)', 'Lab Bahasa'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b05', 'Senin', '13:15', '14:45', 'Pendalaman Materi Bahasa Arab', 'Ruang 9-A')
ON CONFLICT DO NOTHING;
