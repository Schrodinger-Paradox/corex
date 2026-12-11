import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, User, AlertCircle } from 'lucide-react';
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
        // user is set in auth context after login() resolves
        navigate('/', { replace: true });
      }
    } catch (err: any) {
      const code = err.response?.data?.error?.code;
      if (code === 'TOTP_REQUIRED') {
        setNeedTotp(true);
      } else if (code === 'TOO_MANY_REQUESTS' || err.response?.status === 429) {
        setError('Account locked for 15 minutes due to too many failed attempts.');
      } else if (code === 'SUSPENDED') {
        setError('Your account has been suspended. Contact the administrator.');
      } else {
        setError('Invalid credentials. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-surface-muted flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo / branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-white text-2xl font-bold mb-4 select-none">
            CX
          </div>
          <h1 className="text-2xl font-bold text-gray-900">COREX</h1>
          <p className="text-sm text-gray-500 mt-1">SDNB Vaishnav College for Women</p>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Sign in to your account</h2>

          {error && (
            <div className="flex items-start gap-2 rounded-md bg-red-50 border border-red-200 p-3 mb-4 text-sm text-red-700" role="alert">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            {/* Login ID */}
            <div>
              <label htmlFor="loginId" className="label">Email / Register No. / Staff ID</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  id="loginId"
                  type="text"
                  autoComplete="username"
                  className={`input pl-10 ${errors.loginId ? 'border-red-400' : ''}`}
                  placeholder="Enter your email or ID"
                  {...register('loginId')}
                />
              </div>
              {errors.loginId && (
                <p className="mt-1 text-xs text-red-600">{errors.loginId.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`input pl-10 pr-10 ${errors.password ? 'border-red-400' : ''}`}
                  placeholder="Enter your password"
                  {...register('password')}
                />
                <button
                  type="button"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  onClick={() => setShowPw(v => !v)}
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
              )}
            </div>

            {/* TOTP — shown only after first login attempt for SA/CA */}
            {needTotp && (
              <div>
                <label htmlFor="totpCode" className="label">Authenticator Code</label>
                <input
                  id="totpCode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="one-time-code"
                  className={`input tracking-widest text-center ${errors.totpCode ? 'border-red-400' : ''}`}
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
              className="btn-primary w-full"
            >
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-4 text-center">
            <a
              href="/forgot-password"
              className="text-sm text-primary hover:underline focus-visible:outline-primary"
            >
              Forgot your password?
            </a>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          COREX v1.0 · For support, contact your administrator
        </p>
      </div>
    </div>
  );
}
