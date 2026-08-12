import { createClient } from '@supabase/supabase-js';

const DEFAULT_URL = 'https://gkklxexmcixgixnxsbao.supabase.co';
const DEFAULT_KEY = 'sb_publishable_VH3gE-S4s4xaeOkOoqlOog_stmQgBDu';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || DEFAULT_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || DEFAULT_KEY;

export const isSupabaseConfigured = () => {
  return Boolean(
    supabaseUrl &&
    supabaseUrl !== 'https://placeholder.supabase.co' &&
    supabaseUrl !== 'https://your-supabase-project-id.supabase.co' &&
    supabaseAnonKey &&
    supabaseAnonKey !== 'placeholder-key' &&
    supabaseAnonKey !== 'your-supabase-anon-key-here'
  );
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

