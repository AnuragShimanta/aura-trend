// lib/agents/authAgent.ts
import { supabase } from '@/lib/supabase';

export interface AuthContext {
  userId: string;
  email: string;
  fullName: string;
  companyName: string;
  plan: 'free' | 'pro' | 'studio';
  forecastsUsed: number;
  forecastsLimit: number;
  token: string;
}

export async function authAgent(request: Request): Promise<AuthContext> {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    throw new Error('Missing or invalid authorization header');
  }
  const token = authHeader.slice(7);

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) throw new Error('Invalid or expired token');

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single();

  if (profileError || !profile) {
    // Attempt to create the profile if it doesn't exist
    const { data: newProfile, error: insertError } = await supabase
      .from('profiles')
      .upsert({
        id: data.user.id,
        email: data.user.email,
        full_name: data.user.user_metadata?.full_name || '',
        company_name: data.user.user_metadata?.company_name || '',
        plan: 'free',
        forecasts_limit: 2,
        forecasts_used_this_month: 0,
        total_forecasts_created: 0,
      }, { onConflict: 'id' })
      .select('*')
      .single();
      
    if (insertError) {
      console.warn('[authAgent] Failed to create missing profile automatically. Using fallback memory profile.', insertError);
      return {
        userId: data.user.id,
        email: data.user.email || '',
        fullName: data.user.user_metadata?.full_name || '',
        companyName: data.user.user_metadata?.company_name || '',
        plan: 'free',
        forecastsUsed: 0,
        forecastsLimit: 2,
        token,
      };
    }
    
    return {
      userId: data.user.id,
      email: data.user.email || '',
      fullName: newProfile.full_name || '',
      companyName: newProfile.company_name || '',
      plan: newProfile.plan || 'free',
      forecastsUsed: newProfile.forecasts_used_this_month || 0,
      forecastsLimit: newProfile.forecasts_limit || 2,
      token,
    };
  }

  return {
    userId: data.user.id,
    email: data.user.email || '',
    fullName: profile.full_name || '',
    companyName: profile.company_name || '',
    plan: profile.plan || 'free',
    forecastsUsed: profile.forecasts_used_this_month || 0,
    forecastsLimit: profile.forecasts_limit || 2,
    token,
  };
}
