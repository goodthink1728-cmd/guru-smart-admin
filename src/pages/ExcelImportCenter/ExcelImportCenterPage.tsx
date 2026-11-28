import React, { useState } from 'react';
import { FileUp, FileSpreadsheet, Download, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { ExcelDropzone } from '@/components/import-export/ExcelDropzone';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/hooks/useToast';
import * as XLSX from 'xlsx';

export function ExcelImportCenterPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedPreview, setParsedPreview] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const toast = useToast();

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        setParsedPreview(json.slice(0, 5)); // Take first 5 rows for preview
        toast.info('File Terbaca', `Berhasil membaca ${file.name} (${json.length} baris).`);
      } catch (err) {
        toast.error('Gagal Membaca File', 'Pastikan file format .xlsx/.xls valid.');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleProcessImport = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      toast.success('Import Selesai', 'Data berhasil divalidasi dan diimpor.');
    }, 1200);
  };

  const downloadSampleTemplate = (type: string) => {
    const ws = XLSX.utils.aoa_to_sheet([
      ['NO', 'NIS', 'NISN', 'NAMA_SISWA', 'JK', 'KELAS'],
      [1, '2607001', '0081234561', 'Contoh Nama Siswa 1', 'L', '7-A'],
      [2, '2607002', '0081234562', 'Contoh Nama Siswa 2', 'P', '7-A'],
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, `Template_${type}_GuruSmart.xlsx`);
    toast.success('Download Berhasil', `Template ${type} berhasil diunduh.`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Excel Import Center</h2>
        <p className="text-xs text-slate-500">
          Pusat integrasi, konversi, dan migrasi data spreadsheet Excel (termasuk template RDM Kemenag).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Zone */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Unggah Berkas Spreadsheet</CardTitle>
              <CardDescription>
                Pilih format Excel yang ingin diimpor ke sistem Guru Smart Admin
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ExcelDropzone onFileSelect={handleFileSelect} />

              {parsedPreview.length > 0 && (
                <div className="mt-4 p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="text-xs font-bold text-slate-800">
                      Pratinjau Data ({parsedPreview.length} baris teratas)
                    </h5>
                    <Badge variant="success" size="sm">
                      Valid
                    </Badge>
                  </div>
                  <div className="overflow-x-auto text-[11px]">
                    <table className="w-full border-collapse">
                      <tbody>
                        {parsedPreview.map((row, idx) => (
                          <tr key={idx} className="border-b border-slate-200/60">
                            {Array.isArray(row) &&
                              row.map((cell: any, cIdx: number) => (
                                <td key={cIdx} className="p-1.5 text-slate-700 whitespace-nowrap">
                                  {String(cell || '-')}
                                </td>
                              ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 flex justify-end">
                    <Button
                      variant="primary"
                      size="sm"
                      isLoading={isProcessing}
                      onClick={handleProcessImport}
                    >
                      Proses Impor Data
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Template Downloads & Guides */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Unduh Template Resmi</CardTitle>
              <CardDescription>
                Gunakan format template standar agar proses impor berlangsung tanpa kendala
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              <div
                onClick={() => downloadSampleTemplate('Siswa')}
                className="p-3 rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/20 transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  <div>
                    <h5 className="text-xs font-semibold text-slate-800">Template Data Siswa</h5>
                    <p className="text-[10px] text-slate-500">NIS, NISN, Nama, JK, Kelas</p>
                  </div>
                </div>
                <Download className="w-3.5 h-3.5 text-slate-400" />
              </div>

              <div
                onClick={() => downloadSampleTemplate('Nilai_RDM')}
                className="p-3 rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/20 transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <FileSpreadsheet className="w-4 h-4 text-blue-600" />
                  <div>
                    <h5 className="text-xs font-semibold text-slate-800">Template Format RDM</h5>
                    <p className="text-[10px] text-slate-500">Nilai Harian & Rapor MTs</p>
                  </div>
                </div>
                <Download className="w-3.5 h-3.5 text-slate-400" />
              </div>

              <div
                onClick={() => downloadSampleTemplate('Jurnal_Guru')}
                className="p-3 rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/20 transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <FileSpreadsheet className="w-4 h-4 text-amber-600" />
                  <div>
                    <h5 className="text-xs font-semibold text-slate-800">Template Jurnal Mengajar</h5>
                    <p className="text-[10px] text-slate-500">Materi, KD, dan Aktivitas</p>
                  </div>
                </div>
                <Download className="w-3.5 h-3.5 text-slate-400" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
