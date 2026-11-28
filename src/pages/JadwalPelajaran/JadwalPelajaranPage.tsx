import React from 'react';
import { Calendar, Clock, School } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { DEMO_TODAY_SCHEDULE } from '@/services/demoDataService';

export function JadwalPelajaranPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Jadwal Pelajaran & Mengajar</h2>
          <p className="text-xs text-slate-500">
            Agenda kalender tatap muka guru per minggu dan pembagian ruang kelas.
          </p>
        </div>
        <Badge variant="success">Semester Ganjil 2026/2027</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {DEMO_TODAY_SCHEDULE.map((item, idx) => (
          <Card key={item.id} className="hover:shadow-cardHover transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-sm">
                    0{idx + 1}
                  </div>
                  <div>
                    <Badge variant="primary" size="sm">
                      {item.day}
                    </Badge>
                    <h4 className="text-sm font-bold text-slate-900 mt-1">{item.subject}</h4>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <School className="w-3.5 h-3.5 text-slate-400" />
                      {item.class_name} • {item.room}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  {item.start_time} - {item.end_time}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
