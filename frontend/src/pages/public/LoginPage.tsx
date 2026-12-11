import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { LogIn, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../lib/api';

const loginSchema = z.object({
  emailOrMobile: z.string().min(3, 'Enter your email or 10-digit mobile number'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const performLogin = async (values: LoginForm) => {
    setSubmitting(true);
    try {
      const user = await login(values.emailOrMobile, values.password);
      showToast(`Welcome back, ${user.name}!`);
      if (user.role === 'CUSTOMER') navigate('/customer/dashboard');
      else if (user.role === 'WORKER') navigate('/worker/dashboard');
      else navigate('/admin/dashboard');
    } catch (err) {
      showToast(getErrorMessage(err, 'Login failed'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const quickDemoLogin = (email: string) => {
    setValue('emailOrMobile', email);
    setValue('password', 'Demo@123');
    performLogin({ emailOrMobile: email, password: 'Demo@123' });
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="kc-card p-7 sm:p-8">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF3F9] text-[#142B4A]">
            <LogIn className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#142B4A]">Sign in to KaamConnect</h1>
          <p className="mt-1 text-sm text-slate-500">Access your household, worker, or admin portal</p>
        </div>

        <form onSubmit={handleSubmit(performLogin)} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-[#142B4A] mb-1">
              Email or Mobile Number
            </label>
            <input
              {...register('emailOrMobile')}
              placeholder="e.g., customer@kaamconnect.in or 9820011223"
              className="kc-input"
            />
            {errors.emailOrMobile && (
              <p className="mt-1 text-xs text-rose-600">{errors.emailOrMobile.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#142B4A] mb-1">Password</label>
            <input
              type="password"
              {...register('password')}
              placeholder="••••••••"
              className="kc-input"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
            )}
          </div>

          <button type="submit" disabled={submitting} className="kc-btn-primary w-full py-3">
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-5">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            <Shield className="h-3.5 w-3.5 text-[#2878E5]" /> One-Click Demo Accounts
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => quickDemoLogin('customer@kaamconnect.in')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-[#142B4A] hover:bg-slate-100"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => quickDemoLogin('worker@kaamconnect.in')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-[#142B4A] hover:bg-slate-100"
            >
              Worker
            </button>
            <button
              type="button"
              onClick={() => quickDemoLogin('admin@kaamconnect.in')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-[#142B4A] hover:bg-slate-100"
            >
              Admin
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          New to KaamConnect?{' '}
          <Link to="/register" className="font-semibold text-[#2878E5] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
