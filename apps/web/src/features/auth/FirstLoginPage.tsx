import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, AlertCircle, CheckCircle } from 'lucide-react';
import { FirstLoginSchema, type FirstLoginInput } from '@corex/shared';
import { api } from '../../lib/api.ts';
import { useAuth } from '../../lib/auth-context.tsx';

export default function FirstLoginPage() {
  const { user }  = useAuth();
  const navigate  = useNavigate();
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<FirstLoginInput>({ resolver: zodResolver(FirstLoginSchema) });

  const onSubmit = async (data: FirstLoginInput) => {
    setError('');
    try {
      await api.post('/auth/first-login', data);
      setSuccess(true);
      setTimeout(() => navigate('/', { replace: true }), 1500);
    } catch (err: any) {
      setError(err.response?.data?.error?.message ?? 'Failed to change password.');
    }
  };

  return (
    <div className="min-h-screen bg-surface-muted flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-white text-2xl font-bold mb-4">
            CX
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Set your password</h1>
          <p className="text-sm text-gray-500 mt-1">
            {user?.name ? `Welcome, ${user.name}!` : 'Welcome!'} Please create a new password before continuing.
          </p>
        </div>

        <div className="card">
          {success ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <CheckCircle className="w-12 h-12 text-status-success" />
              <p className="font-medium text-gray-900">Password changed successfully!</p>
              <p className="text-sm text-gray-500">Redirecting…</p>
            </div>
          ) : (
            <>
              {error && (
                <div className="flex items-start gap-2 rounded-md bg-red-50 border border-red-200 p-3 mb-4 text-sm text-red-700" role="alert">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                <div>
                  <label htmlFor="currentPassword" className="label">Current (temporary) password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      id="currentPassword"
                      type="password"
                      autoComplete="current-password"
                      className={`input pl-10 ${errors.currentPassword ? 'border-red-400' : ''}`}
                      {...register('currentPassword')}
                    />
                  </div>
                  {errors.currentPassword && <p className="mt-1 text-xs text-red-600">{errors.currentPassword.message}</p>}
                </div>

                <div>
                  <label htmlFor="newPassword" className="label">New password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      id="newPassword"
                      type="password"
                      autoComplete="new-password"
                      className={`input pl-10 ${errors.newPassword ? 'border-red-400' : ''}`}
                      placeholder="Min. 10 chars, uppercase, number"
                      {...register('newPassword')}
                    />
                  </div>
                  {errors.newPassword && <p className="mt-1 text-xs text-red-600">{errors.newPassword.message}</p>}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="label">Confirm new password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      id="confirmPassword"
                      type="password"
                      autoComplete="new-password"
                      className={`input pl-10 ${errors.confirmPassword ? 'border-red-400' : ''}`}
                      {...register('confirmPassword')}
                    />
                  </div>
                  {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>}
                </div>

                <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
                  {isSubmitting ? 'Saving…' : 'Set password'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
