
const { createClient } = require('@supabase/supabase-js');
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(url, key);

async function createUsers() {
  const users = [
    { email: 'free@test.com', password: 'Password123!', plan: 'free', limit: 2 },
    { email: 'pro@test.com', password: 'Password123!', plan: 'pro', limit: 5 },
    { email: 'studio@test.com', password: 'Password123!', plan: 'studio', limit: 9999 }
  ];

  for (const u of users) {
    console.log(`Creating ${u.email}...`);
    const { data, error } = await supabase.auth.signUp({
      email: u.email,
      password: u.password,
      options: {
        data: { full_name: 'Test User', company_name: 'Test Corp' }
      }
    });

    if (error) {
      console.error(`Error for ${u.email}:`, error.message);
      continue;
    }

    if (data.user) {
      const { error: profileErr } = await supabase.from('profiles').upsert({
        id: data.user.id,
        email: u.email,
        full_name: 'Test User',
        company_name: 'Test Corp',
        plan: u.plan,
        forecasts_limit: u.limit,
        forecasts_used_this_month: 0,
        total_forecasts_created: 0,
      });
      if (profileErr) console.error(`Profile error for ${u.email}:`, profileErr.message);
      else console.log(`Successfully created ${u.email} as ${u.plan}`);
    }
  }
}

createUsers();
