/**
 * לקוח Supabase יחיד (singleton) לכל האפליקציה.
 * persistSession מופעל כברירת מחדל של הספרייה (שומר session ב-localStorage כדי
 * שהמשתמש יישאר מחובר בין רענוני דף/פתיחות של האפליקציה בטלפון).
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './env';

export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
  },
});
