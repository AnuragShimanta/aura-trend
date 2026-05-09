'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Sparkles, Eye, EyeOff } from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) {
          setError(error.message);
          return;
        }
        
        if (data.session && data.user) {
          // Automatically grant PRO access to users who sign up via the admin portal
          await supabase.from('profiles').update({ plan: 'pro', forecasts_limit: 100 }).eq('id', data.user.id);
          router.push('/dashboard');
          router.refresh();
        } else {
          setSuccessMsg('Registration successful! Please check your email inbox to confirm your address before logging in.');
          setIsSignUp(false);
          setPassword('');
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          setError(error.message);
          return;
        }

        if (data.session && data.user) {
          // Automatically grant PRO access to users who log in via the admin portal
          await supabase.from('profiles').update({ plan: 'pro', forecasts_limit: 100 }).eq('id', data.user.id);
          router.push('/dashboard');
          router.refresh();
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An error occurred during authentication');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center py-12 sm:px-6 lg:px-8 bg-[#0D0D0D] font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-serif tracking-tight text-[#E0D8D0]">
          System Login
        </h2>
        <p className="mt-2 text-center text-[10px] uppercase tracking-[0.2em] font-bold text-[#C5A267]">
          Restricted Access Console
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-[480px]">
        <div className="bg-[#1A1A1A] px-6 py-12 border border-[#2A2A2A] sm:px-12">
          <form className="space-y-6" onSubmit={handleAuth}>
            <div>
              <label htmlFor="email" className="block text-[10px] uppercase tracking-[0.2em] font-bold text-[#E0D8D0]">
                Email Address
              </label>
              <div className="mt-2">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full border-0 bg-[#0D0D0D] py-3 text-[#E0D8D0] shadow-sm ring-1 ring-inset ring-[#2A2A2A] placeholder:text-gray-500 focus:ring-2 focus:ring-inset focus:ring-[#C5A267] sm:text-sm sm:leading-6 pl-4"
                  placeholder="admin@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-[10px] uppercase tracking-[0.2em] font-bold text-[#E0D8D0]">
                Password
              </label>
              <div className="mt-2 relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full border-0 bg-[#0D0D0D] py-3 text-[#E0D8D0] shadow-sm ring-1 ring-inset ring-[#2A2A2A] placeholder:text-gray-500 focus:ring-2 focus:ring-inset focus:ring-[#C5A267] sm:text-sm sm:leading-6 pl-4 pr-12"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#E0D8D0]/50 hover:text-[#E0D8D0]"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-red-500 text-xs bg-red-500/10 p-3 border border-red-500/20">
                {error}
              </div>
            )}
            
            {successMsg && (
              <div className="bg-[#141414] p-4 border border-green-900/50 flex">
                <Sparkles className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wide text-green-500">Success</h3>
                  <p className="mt-2 text-sm text-green-400">{successMsg}</p>
                </div>
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="flex w-full justify-center bg-[#C5A267] px-3 py-4 text-[10px] uppercase tracking-[0.2em] font-bold text-black hover:bg-[#D4AF37] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A267] disabled:opacity-50 transition-all"
              >
                {loading ? 'Processing...' : isSignUp ? 'Register Admin' : 'Authorize Access'}
              </button>
            </div>
          </form>
          
          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
                setSuccessMsg('');
              }}
              className="text-[#E0D8D0]/60 hover:text-[#C5A267] text-[10px] uppercase tracking-widest transition-colors font-bold"
            >
              {isSignUp ? 'Already have an admin account? Login instead' : 'Need an admin account? Register one now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
