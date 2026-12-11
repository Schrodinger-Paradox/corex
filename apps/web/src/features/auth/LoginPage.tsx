import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { LoginSchema, type LoginInput } from '@corex/shared';
import { useAuth } from '../../lib/auth-context.tsx';

export default function LoginPage() {
  const { login }  = useAuth();
  const navigate   = useNavigate();
  const [showPw,   setShowPw]   = useState(false);
  const [needTotp, setNeedTotp] = useState(false);
  const [error,    setError]    = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<LoginInput>({ resolver: zodResolver(LoginSchema) });

  const onSubmit = async (data: LoginInput) => {
    setError('');
    try {
      const result = await login(data.loginId, data.password, data.totpCode);
      navigate(result.mustChangePassword ? '/first-login' : '/', { replace: true });
    } catch (err: any) {
      const code   = err.response?.data?.error?.code;
      const status = err.response?.status;
      if      (code === 'TOTP_REQUIRED')                   setNeedTotp(true);
      else if (status === 429 || code === 'TOO_MANY_REQUESTS') setError('Account locked for 15 minutes due to too many failed attempts.');
      else if (code === 'SUSPENDED')                       setError('Your account has been suspended. Contact the administrator.');
      else if (code === 'INVALID_TOTP')                    setError('Invalid authenticator code. Try again.');
      else                                                 setError('Invalid credentials. Please check your email and password.');
    }
  };

  return (
    <div className="min-h-screen flex">

      {/* ── Left panel — form ───────────────────────────────────────────── */}
      <div className="w-full md:w-[420px] lg:w-[480px] flex flex-col justify-center px-8 md:px-12 lg:px-16 bg-white relative z-10 shadow-2xl">

        {/* Logo */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-[#1a5f7a] flex items-center justify-center text-white font-bold text-sm select-none">
              CX
            </div>
            <div>
              <p className="text-xs text-gray-400 leading-none">SDNB Vaishnav College for Women</p>
              <p className="text-sm font-semibold text-gray-800 leading-tight">Chromepet, Chennai</p>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 leading-tight">Welcome back</h1>
          <p className="text-sm text-gray-500 mt-1">Sign in to COREX to continue</p>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-100 p-3 mb-5 text-sm text-red-600">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">

          {/* Login ID */}
          <div>
            <label htmlFor="loginId" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
              Email / Register No. / Staff ID
            </label>
            <input
              id="loginId"
              type="text"
              autoComplete="username"
              className={`w-full rounded-xl border-0 bg-gray-50 px-4 py-3 text-sm text-gray-900
                placeholder:text-gray-400 ring-1 ring-inset
                focus:outline-none focus:ring-2 focus:ring-[#1a5f7a]
                ${errors.loginId ? 'ring-red-300 bg-red-50' : 'ring-gray-200'}`}
              placeholder="e.g. 2024csai001@sdnbvc.edu.in"
              {...register('loginId')}
            />
            {errors.loginId && <p className="mt-1 text-xs text-red-500">{errors.loginId.message}</p>}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                className={`w-full rounded-xl border-0 bg-gray-50 px-4 py-3 pr-12 text-sm text-gray-900
                  placeholder:text-gray-400 ring-1 ring-inset
                  focus:outline-none focus:ring-2 focus:ring-[#1a5f7a]
                  ${errors.password ? 'ring-red-300 bg-red-50' : 'ring-gray-200'}`}
                placeholder="Enter your password"
                {...register('password')}
              />
              <button
                type="button"
                aria-label={showPw ? 'Hide password' : 'Show password'}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                onClick={() => setShowPw(v => !v)}
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
          </div>

          {/* TOTP */}
          {needTotp && (
            <div>
              <label htmlFor="totpCode" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Authenticator Code
              </label>
              <input
                id="totpCode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoComplete="one-time-code"
                className="w-full rounded-xl border-0 bg-gray-50 px-4 py-3 text-sm text-center tracking-[0.4em]
                  ring-1 ring-inset ring-gray-200 focus:outline-none focus:ring-2 focus:ring-[#1a5f7a]"
                placeholder="000000"
                {...register('totpCode')}
              />
            </div>
          )}

          <div className="flex items-center justify-end">
            <Link to="/forgot-password" className="text-xs text-[#1a5f7a] hover:underline">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#1a5f7a] hover:bg-[#154e65] active:bg-[#103d50] text-white font-semibold
              rounded-xl py-3 text-sm transition-all duration-150 shadow-lg shadow-[#1a5f7a]/30
              disabled:opacity-60 disabled:cursor-not-allowed"
            style={{ minHeight: '48px' }}
          >
            {isSubmitting
              ? <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Signing in…
                </span>
              : 'Sign in'}
          </button>
        </form>

        <p className="text-center text-xs text-gray-400 mt-8">
          COREX · Campus Operations &amp; Records Exchange
        </p>
      </div>

      {/* ── Right panel — animated illustration ────────────────────────── */}
      <div className="hidden md:flex flex-1 relative overflow-hidden bg-gradient-to-br from-[#0d3f52] via-[#1a5f7a] to-[#0a7ea4]">

        {/* Animated background blobs */}
        <div className="absolute inset-0">
          <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full
            bg-[#e8a020]/10 blur-3xl animate-pulse" style={{ animationDuration: '4s' }} />
          <div className="absolute bottom-[-10%] left-[10%] w-[400px] h-[400px] rounded-full
            bg-[#0a7ea4]/30 blur-3xl animate-pulse" style={{ animationDuration: '6s', animationDelay: '1s' }} />
          <div className="absolute top-[40%] left-[30%] w-[300px] h-[300px] rounded-full
            bg-white/5 blur-2xl animate-pulse" style={{ animationDuration: '5s', animationDelay: '2s' }} />
        </div>

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.15) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center w-full px-12 text-white">

          {/* Floating cards */}
          <div className="relative w-full max-w-sm mb-10">
            <FloatingCard delay="0s" top="0" left="0" icon="📋" label="Attendance" value="94.2%" color="bg-white/10" />
            <FloatingCard delay="0.3s" top="80px" left="60%" icon="🎫" label="Gate Pass" value="2 Active" color="bg-[#e8a020]/20" />
            <FloatingCard delay="0.6s" top="170px" left="10%" icon="🏛️" label="Hall Booking" value="Seminar Hall 1" color="bg-white/10" />
            <FloatingCard delay="0.9s" top="260px" left="55%" icon="📅" label="Events" value="3 Upcoming" color="bg-white/10" />
          </div>

          <div className="text-center mt-4">
            <h2 className="text-3xl font-bold leading-tight mb-3">
              Everything campus,<br />in one place.
            </h2>
            <p className="text-white/70 text-sm max-w-xs leading-relaxed">
              Attendance, gate passes, events, complaints, hall bookings — managed seamlessly for all 9 roles.
            </p>
          </div>

          {/* Dot indicators */}
          <div className="flex gap-2 mt-8">
            {[0,1,2].map(i => (
              <div key={i} className={`rounded-full transition-all ${i === 0 ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/30'}`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function FloatingCard({ delay, top, left, icon, label, value, color }: {
  delay: string; top: string; left: string; icon: string; label: string; value: string; color: string;
}) {
  return (
    <div
      className={`absolute ${color} backdrop-blur-sm border border-white/20 rounded-2xl px-4 py-3
        flex items-center gap-3 shadow-xl animate-float`}
      style={{ top, left, animationDelay: delay, minWidth: '160px' }}
    >
      <span className="text-2xl">{icon}</span>
      <div>
        <p className="text-white/60 text-xs leading-none mb-0.5">{label}</p>
        <p className="text-white font-semibold text-sm">{value}</p>
      </div>
    </div>
  );
}
