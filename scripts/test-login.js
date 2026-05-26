const { createClient } = require('@supabase/supabase-js');
const url = 'https://ptpavhqgtpittdszzcmr.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB0cGF2aHFndHBpdHRkc3p6Y21yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgxODk3NjYsImV4cCI6MjA5Mzc2NTc2Nn0.D_MeIIYZ-f3xGYVOqfZZ0MgUa8jYG-i7Pwn5vdvOwug';
const supabase = createClient(url, key);

async function test() {
  const email = `test-${Date.now()}@test.com`;
  const { data, error } = await supabase.auth.signUp({ email, password: 'password123' });
  console.log("Error:", error?.message);
  console.log("Session:", !!data?.session);
}
test();
