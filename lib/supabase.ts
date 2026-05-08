import { createClient } from '@supabase/supabase-js';

const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseUrl = envUrl.startsWith('http') ? envUrl : 'https://ptpavhqgtpittdszzcmr.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.startsWith('eyJ') ? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY : 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB0cGF2aHFndHBpdHRkc3p6Y21yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgxODk3NjYsImV4cCI6MjA5Mzc2NTc2Nn0.D_MeIIYZ-f3xGYVOqfZZ0MgUa8jYG-i7Pwn5vdvOwug';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
