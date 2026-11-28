export interface MetricCardData {
  id: string;
  title: string;
  value: string | number;
  unit?: string;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  description?: string;
  iconName: string;
}

export interface AttendanceSummary {
  hadir: number;
  sakit: number;
  izin: number;
  alpa: number;
  persentase: number;
}

export interface AdministrationProgress {
  category: string;
  completed: number;
  total: number;
  percentage: number;
}

export interface WeeklyAttendanceTrend {
  day: string;
  kehadiran: number;
  target: number;
}

export interface GradeDistribution {
  range: string;
  count: number;
}

export interface DashboardOverview {
  totalClasses: number;
  totalStudents: number;
  todaySchedulesCount: number;
  attendanceToday: AttendanceSummary;
  journalProgress: AdministrationProgress;
  gradesProgress: AdministrationProgress;
  overallAdministrationPercentage: number;
  weeklyTrends: WeeklyAttendanceTrend[];
  gradeDistributions: GradeDistribution[];
}
