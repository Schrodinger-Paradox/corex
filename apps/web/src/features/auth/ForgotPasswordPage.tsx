import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, CheckCircle } from 'lucide-react';
import { ForgotPasswordSchema, type ForgotPasswordInput } from '@corex/shared';
import { api } from '../../lib/api.ts';

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<ForgotPasswordInput>({ resolver: zodResolver(ForgotPasswordSchema) });

  const onSubmit = async (data: ForgotPasswordInput) => {
    await api.post('/auth/forgot', data).catch(() => {});
    setSent(true); // Always show success (same response policy)
  };

  return (
    <div className="min-h-screen bg-surface-muted flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-white text-2xl font-bold mb-4">
            CX
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Reset password</h1>
          <p className="text-sm text-gray-500 mt-1">SDNB Vaishnav College for Women</p>
        </div>

        <div className="card">
          {sent ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <CheckCircle className="w-12 h-12 text-status-success" />
              <p className="font-medium text-gray-900">Check your email</p>
              <p className="text-sm text-gray-500">
                If that account exists, we have sent a reset link. It expires in 30 minutes.
              </p>
              <a href="/login" className="btn-secondary mt-2">Back to sign in</a>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-600 mb-4">
                Enter your email address, register number or staff ID and we will send a reset link.
              </p>
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                <div>
                  <label htmlFor="loginId" className="label">Email / Register No. / Staff ID</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      id="loginId"
                      type="text"
                      className={`input pl-10 ${errors.loginId ? 'border-red-400' : ''}`}
                      placeholder="Enter your email or ID"
                      {...register('loginId')}
                    />
                  </div>
                  {errors.loginId && <p className="mt-1 text-xs text-red-600">{errors.loginId.message}</p>}
                </div>

                <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
                  {isSubmitting ? 'Sending…' : 'Send reset link'}
                </button>
              </form>
              <div className="mt-4 text-center">
                <a href="/login" className="text-sm text-primary hover:underline">Back to sign in</a>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
