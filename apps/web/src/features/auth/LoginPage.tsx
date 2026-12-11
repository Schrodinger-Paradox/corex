import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { LoginSchema, type LoginInput } from '@corex/shared';
import { useAuth } from '../../lib/auth-context.tsx';

export default function LoginPage() {
  const { login } = useAuth();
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
      if (result.mustChangePassword) {
        navigate('/first-login', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err: any) {
      const code    = err.response?.data?.error?.code;
      const status  = err.response?.status;
      if (code === 'TOTP_REQUIRED') {
        setNeedTotp(true);
      } else if (status === 429 || code === 'TOO_MANY_REQUESTS') {
        setError('Account locked for 15 minutes due to too many failed attempts.');
      } else if (code === 'SUSPENDED') {
        setError('Your account has been suspended. Contact the administrator.');
      } else if (code === 'INVALID_TOTP') {
        setError('Invalid authenticator code. Try again.');
      } else {
        setError('Invalid credentials. Please check your email and password.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">

        {/* Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#1a5f7a] text-white text-xl font-bold mb-3 select-none">
            CX
          </div>
          <h1 className="text-2xl font-bold text-gray-900">COREX</h1>
          <p className="text-sm text-gray-500 mt-1">SDNB Vaishnav College for Women</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">Sign in to your account</h2>

          {/* Error banner */}
          {error && (
            <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3 mb-4 text-sm text-red-700" role="alert">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">

            {/* Login ID */}
            <div>
              <label htmlFor="loginId" className="block text-sm font-medium text-gray-700 mb-1.5">
                Email / Register No. / Staff ID
              </label>
              <input
                id="loginId"
                type="text"
                autoComplete="username"
                className={`w-full rounded-lg border px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400
                  focus:outline-none focus:ring-2 focus:ring-[#1a5f7a]/30 focus:border-[#1a5f7a]
                  ${errors.loginId ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white'}`}
                placeholder="Enter your email or ID"
                {...register('loginId')}
              />
              {errors.loginId && (
                <p className="mt-1 text-xs text-red-600">{errors.loginId.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`w-full rounded-lg border px-3 py-2.5 pr-11 text-sm text-gray-900 placeholder:text-gray-400
                    focus:outline-none focus:ring-2 focus:ring-[#1a5f7a]/30 focus:border-[#1a5f7a]
                    ${errors.password ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white'}`}
                  placeholder="Enter your password"
                  {...register('password')}
                />
                <button
                  type="button"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5"
                  onClick={() => setShowPw(v => !v)}
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
              )}
            </div>

            {/* TOTP — only shown when server asks for it */}
            {needTotp && (
              <div>
                <label htmlFor="totpCode" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Authenticator Code
                </label>
                <input
                  id="totpCode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="one-time-code"
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm text-center tracking-widest
                    focus:outline-none focus:ring-2 focus:ring-[#1a5f7a]/30 focus:border-[#1a5f7a]
                    ${errors.totpCode ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white'}`}
                  placeholder="6-digit code"
                  {...register('totpCode')}
                />
                {errors.totpCode && (
                  <p className="mt-1 text-xs text-red-600">{errors.totpCode.message}</p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#1a5f7a] hover:bg-[#154e65] text-white font-medium rounded-lg py-2.5 text-sm
                transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-1"
              style={{ minHeight: '44px' }}
            >
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-4 text-center">
            <a href="/forgot-password" className="text-sm text-[#1a5f7a] hover:underline">
              Forgot your password?
            </a>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-5">
          COREX · For support, contact your administrator
        </p>
      </div>
    </div>
  );
}
