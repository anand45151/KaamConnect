import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserPlus, Home, Wrench } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../lib/api';

const registerSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email required'),
  mobile: z.string().regex(/^(\+91[\-\s]?)?[6-9]\d{9}$/, 'Valid 10-digit Indian mobile number required'),
  password: z.string().min(6, 'Minimum 6 characters'),
  city: z.string().min(2, 'City is required'),
  area: z.string().min(2, 'Area / locality is required'),
  pincode: z.string().regex(/^[1-9][0-9]{5}$/, 'Valid 6-digit Indian PIN code required'),
  addressLine: z.string().optional(),
  hourlyRate: z.coerce.number().optional(),
  experienceYears: z.coerce.number().optional(),
});

type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'WORKER' ? 'WORKER' : 'CUSTOMER';
  const [role, setRole] = useState<'CUSTOMER' | 'WORKER'>(initialRole);
  const [submitting, setSubmitting] = useState(false);

  const { register: registerUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      city: 'Mumbai',
      hourlyRate: 300,
      experienceYears: 2,
    },
  });

  const onSubmit = async (values: RegisterForm) => {
    setSubmitting(true);
    try {
      const user = await registerUser({
        ...values,
        role,
      });
      showToast('Account created successfully!');
      navigate(user.role === 'WORKER' ? '/worker/dashboard' : '/customer/dashboard');
    } catch (err) {
      showToast(getErrorMessage(err, 'Registration failed'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <div className="kc-card p-7 sm:p-8">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF3F9] text-[#142B4A]">
            <UserPlus className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#142B4A]">Create Your Account</h1>
          <p className="mt-1 text-sm text-slate-500">Join India's trusted household services marketplace</p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            type="button"
            onClick={() => setRole('CUSTOMER')}
            className={`flex items-center justify-center gap-2 rounded-xl border-2 p-3.5 text-sm font-bold transition ${
              role === 'CUSTOMER'
                ? 'border-[#2878E5] bg-[#EBF3FE] text-[#142B4A]'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Home className="h-4 w-4 text-[#2878E5]" /> I Need Help (Household)
          </button>
          <button
            type="button"
            onClick={() => setRole('WORKER')}
            className={`flex items-center justify-center gap-2 rounded-xl border-2 p-3.5 text-sm font-bold transition ${
              role === 'WORKER'
                ? 'border-[#2878E5] bg-[#EBF3FE] text-[#142B4A]'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Wrench className="h-4 w-4 text-[#F59E0B]" /> I Offer Services (Worker)
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#142B4A] mb-1">Full Name</label>
              <input {...register('name')} placeholder="Priya Sharma" className="kc-input" />
              {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#142B4A] mb-1">Mobile Number</label>
              <input {...register('mobile')} placeholder="9820011223" className="kc-input" />
              {errors.mobile && <p className="mt-1 text-xs text-rose-600">{errors.mobile.message}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#142B4A] mb-1">Email Address</label>
              <input type="email" {...register('email')} placeholder="you@example.in" className="kc-input" />
              {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#142B4A] mb-1">Password</label>
              <input type="password" {...register('password')} placeholder="Min 6 chars" className="kc-input" />
              {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#142B4A] mb-1">City</label>
              <input {...register('city')} placeholder="Mumbai" className="kc-input" />
              {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#142B4A] mb-1">Area / Locality</label>
              <input {...register('area')} placeholder="Andheri West" className="kc-input" />
              {errors.area && <p className="mt-1 text-xs text-rose-600">{errors.area.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#142B4A] mb-1">PIN Code</label>
              <input {...register('pincode')} placeholder="400053" className="kc-input" />
              {errors.pincode && <p className="mt-1 text-xs text-rose-600">{errors.pincode.message}</p>}
            </div>
          </div>

          {role === 'CUSTOMER' ? (
            <div>
              <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                Household Address (Optional — kept private)
              </label>
              <input
                {...register('addressLine')}
                placeholder="Flat / House No., Society, Street"
                className="kc-input"
              />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                  Expected Hourly Rate (₹)
                </label>
                <input type="number" {...register('hourlyRate')} className="kc-input" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                  Experience (Years)
                </label>
                <input type="number" {...register('experienceYears')} className="kc-input" />
              </div>
            </div>
          )}

          <button type="submit" disabled={submitting} className="kc-btn-primary w-full py-3 mt-2">
            {submitting ? 'Creating Account...' : `Register as ${role === 'CUSTOMER' ? 'Household' : 'Worker'}`}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#2878E5] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
