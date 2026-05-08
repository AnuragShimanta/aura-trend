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

  if (profileError || !profile) throw new Error('User profile not found');

  return {
    userId: data.user.id,
    email: data.user.email!,
    fullName: profile.full_name || '',
    companyName: profile.company_name || '',
    plan: profile.plan || 'free',
    forecastsUsed: profile.forecasts_used_this_month || 0,
    forecastsLimit: profile.forecasts_limit || 2,
  };
}
