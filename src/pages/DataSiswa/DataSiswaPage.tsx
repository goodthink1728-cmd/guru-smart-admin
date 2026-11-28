import React, { useState } from 'react';
import { Users, Plus, Download, FileSpreadsheet, Sparkles } from 'lucide-react';
import { DataTable, ColumnDef } from '@/components/tables/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/hooks/useToast';
import { ExportButton } from '@/components/import-export/ExportButton';
import { DEMO_STUDENTS, DEMO_CLASSES } from '@/services/demoDataService';
import { Student } from '@/types';

export function DataSiswaPage() {
  const [students, setStudents] = useState<Student[]>(DEMO_STUDENTS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newNis, setNewNis] = useState('');
  const [newName, setNewName] = useState('');
  const [newClassId, setNewClassId] = useState('c1');
  const [newGender, setNewGender] = useState<'L' | 'P'>('L');
  const toast = useToast();

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNis || !newName) {
      toast.error('Input Tidak Lengkap', 'NIS dan Nama Siswa wajib diisi.');
      return;
    }

    const newStudent: Student = {
      id: `st-${Date.now()}`,
      class_id: newClassId,
      nis: newNis,
      full_name: newName,
      gender: newGender,
      status: 'Aktif',
      created_at: new Date().toISOString().split('T')[0],
    };

    setStudents([newStudent, ...students]);
    toast.success('Siswa Ditambahkan', `${newName} berhasil dimasukkan ke daftar.`);
    setIsModalOpen(false);
    setNewNis('');
    setNewName('');
  };

  const columns: ColumnDef<Student>[] = [
    {
      key: 'nis',
      header: 'NIS / NISN',
      sortable: true,
      width: '140px',
      accessor: (row) => (
        <div>
          <span className="font-semibold text-slate-800">{row.nis}</span>
          {row.nisn && <p className="text-[10px] text-slate-400">{row.nisn}</p>}
        </div>
      ),
    },
    {
      key: 'full_name',
      header: 'Nama Lengkap Siswa',
      sortable: true,
      accessor: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-[11px]">
            {row.full_name.charAt(0)}
          </div>
          <div>
            <p className="font-semibold text-slate-900">{row.full_name}</p>
            <p className="text-[11px] text-slate-400">
              {row.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'class_id',
      header: 'Kelas',
      sortable: true,
      width: '120px',
      accessor: (row) => {
        const cls = DEMO_CLASSES.find((c) => c.id === row.class_id);
        return <Badge variant="neutral">{cls ? cls.name : row.class_id}</Badge>;
      },
    },
    {
      key: 'gender',
      header: 'L/P',
      width: '80px',
      accessor: (row) => (
        <span
          className={
            row.gender === 'L'
              ? 'text-blue-600 font-semibold'
              : 'text-pink-600 font-semibold'
          }
        >
          {row.gender}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      width: '100px',
      accessor: (row) => (
        <Badge variant={row.status === 'Aktif' ? 'success' : 'warning'} size="sm">
          {row.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Data Master Siswa</h2>
          <p className="text-xs text-slate-500">
            Daftar seluruh siswa aktif yang terdaftar dalam rombongan belajar Anda.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <ExportButton
            data={students.map((s) => ({
              NIS: s.nis,
              NISN: s.nisn || '-',
              Nama: s.full_name,
              Gender: s.gender,
              Kelas: DEMO_CLASSES.find((c) => c.id === s.class_id)?.name || s.class_id,
              Status: s.status,
            }))}
            filename="data-siswa-guru-smart.xlsx"
          />

          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={() => setIsModalOpen(true)}
          >
            Tambah Siswa
          </Button>
        </div>
      </div>

      {/* Table Component */}
      <DataTable
        data={students}
        columns={columns}
        searchKey="full_name"
        searchPlaceholder="Cari berdasarkan nama siswa..."
        pageSize={8}
        filters={[
          {
            key: 'class_id',
            label: 'Kelas',
            options: DEMO_CLASSES.map((c) => ({ label: c.name, value: c.id })),
          },
        ]}
      />

      {/* Add Student Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Tambah Data Siswa Baru"
        description="Masukkan informasi siswa untuk ditambahkan ke rombongan belajar."
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setIsModalOpen(false)}>
              Batal
            </Button>
            <Button variant="primary" size="sm" onClick={handleAddStudent}>
              Simpan Data
            </Button>
          </>
        }
      >
        <form onSubmit={handleAddStudent} className="space-y-3.5 text-xs">
          <Input
            label="Nomor Induk Siswa (NIS)"
            placeholder="Contoh: 2607011"
            value={newNis}
            onChange={(e) => setNewNis(e.target.value)}
            required
          />

          <Input
            label="Nama Lengkap Siswa"
            placeholder="Masukkan nama lengkap siswa..."
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label className="block font-semibold text-slate-700">Rombongan Belajar (Kelas)</label>
            <select
              value={newClassId}
              onChange={(e) => setNewClassId(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              {DEMO_CLASSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.academic_year})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-semibold text-slate-700">Jenis Kelamin</label>
            <div className="flex items-center gap-4 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="gender"
                  value="L"
                  checked={newGender === 'L'}
                  onChange={() => setNewGender('L')}
                  className="text-emerald-600 focus:ring-emerald-500"
                />
                <span>Laki-laki (L)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="gender"
                  value="P"
                  checked={newGender === 'P'}
                  onChange={() => setNewGender('P')}
                  className="text-emerald-600 focus:ring-emerald-500"
                />
                <span>Perempuan (P)</span>
              </label>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
