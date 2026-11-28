import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const isPlaceholderConfig =
  !supabaseUrl ||
  supabaseUrl.includes('placeholder') ||
  !supabaseAnonKey ||
  supabaseAnonKey.includes('placeholder');

/**
 * Supabase client instance
 * Note: When placeholder credentials are used, the app operates in Demo Mode safely.
 */
export const supabase = createClient(
  isPlaceholderConfig ? 'https://placeholder-project.supabase.co' : supabaseUrl,
  isPlaceholderConfig ? 'placeholder-anon-key' : supabaseAnonKey
);

export const isSupabaseConfigured = !isPlaceholderConfig;
