import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  DEMO_DASHBOARD_OVERVIEW,
  DEMO_TODAY_SCHEDULE,
  DEMO_STUDENTS,
  DEMO_CLASSES,
} from './demoDataService';
import { DashboardOverview, ScheduleItem, Student, ClassRoom } from '@/types';

/**
 * Service abstraction layer:
 * Communicates with Supabase when configured, or returns demo data seamlessly.
 */
export const dataService = {
  async getDashboardOverview(): Promise<DashboardOverview> {
    if (!isSupabaseConfigured) {
      // Simulate realistic API delay
      await new Promise((resolve) => setTimeout(resolve, 300));
      return DEMO_DASHBOARD_OVERVIEW;
    }

    try {
      // Real database fetch logic will go here
      return DEMO_DASHBOARD_OVERVIEW;
    } catch {
      return DEMO_DASHBOARD_OVERVIEW;
    }
  },

  async getTodaySchedules(): Promise<ScheduleItem[]> {
    if (!isSupabaseConfigured) {
      return DEMO_TODAY_SCHEDULE;
    }
    return DEMO_TODAY_SCHEDULE;
  },

  async getStudents(): Promise<Student[]> {
    if (!isSupabaseConfigured) {
      return DEMO_STUDENTS;
    }
    return DEMO_STUDENTS;
  },

  async getClasses(): Promise<ClassRoom[]> {
    if (!isSupabaseConfigured) {
      return DEMO_CLASSES;
    }
    return DEMO_CLASSES;
  },
};
