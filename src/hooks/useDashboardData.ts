import { useState, useEffect, useCallback } from 'react';
import { dataService } from '@/services/supabaseClient';
import { DashboardOverview, ScheduleItem } from '@/types';

export function useDashboardData() {
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [overview, schedList] = await Promise.all([
        dataService.getDashboardOverview(),
        dataService.getTodaySchedules(),
      ]);
      setData(overview);
      setSchedules(schedList);
    } catch (err: any) {
      setError(err?.message || 'Gagal memuat data dashboard.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    schedules,
    isLoading,
    error,
    refresh: fetchData,
  };
}
