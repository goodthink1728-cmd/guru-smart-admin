import React from 'react';
import { Download } from 'lucide-react';
import { Button, ButtonProps } from '@/components/ui/Button';
import * as XLSX from 'xlsx';

export interface ExportButtonProps extends Omit<ButtonProps, 'onClick'> {
  data: Record<string, any>[];
  filename?: string;
  sheetName?: string;
}

export function ExportButton({
  data,
  filename = 'data-export.xlsx',
  sheetName = 'Sheet1',
  children = 'Export Excel',
  ...props
}: ExportButtonProps) {
  const handleExport = () => {
    if (!data || data.length === 0) return;
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    XLSX.writeFile(workbook, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
  };

  return (
    <Button
      variant="outline"
      size="sm"
      leftIcon={<Download className="w-3.5 h-3.5 text-emerald-600" />}
      onClick={handleExport}
      disabled={!data || data.length === 0}
      {...props}
    >
      {children}
    </Button>
  );
}
