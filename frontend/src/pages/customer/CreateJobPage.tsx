import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Upload, PlusCircle, MapPin } from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { CustomerAddress, ServiceCategory } from '../../types';
import { useToast } from '../../context/ToastContext';

const createJobSchema = z.object({
  title: z.string().min(4, 'Job title must be at least 4 characters'),
  categoryId: z.string().min(1, 'Select a service category'),
  description: z.string().min(10, 'Please provide a detailed description'),
  city: z.string().min(2, 'City is required'),
  area: z.string().min(2, 'Area / locality is required'),
  pincode: z.string().regex(/^[1-9][0-9]{5}$/, 'Valid 6-digit Indian PIN code required'),
  fullAddress: z.string().min(5, 'Complete address is required'),
  preferredDate: z.string().min(1, 'Preferred date is required'),
  preferredTime: z.string().min(1, 'Preferred time slot is required'),
  budgetMin: z.coerce.number().int().min(100, 'Minimum ₹100'),
  budgetMax: z.coerce.number().int().min(100, 'Minimum ₹100'),
  urgency: z.enum(['NORMAL', 'URGENT', 'EMERGENCY']),
  additionalInstructions: z.string().optional(),
});

type CreateJobForm = z.infer<typeof createJobSchema>;

export function CreateJobPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get<{ categories: ServiceCategory[] }>('/categories');
      return res.data.categories;
    },
  });

  const { data: addresses } = useQuery({
    queryKey: ['customer-addresses'],
    queryFn: async () => {
      const res = await api.get<{ addresses: CustomerAddress[] }>('/customer/addresses');
      return res.data.addresses;
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CreateJobForm>({
    resolver: zodResolver(createJobSchema),
    defaultValues: {
      categoryId: searchParams.get('category') || '',
      city: 'Mumbai',
      urgency: 'NORMAL',
      preferredTime: '10:00 AM - 01:00 PM',
      budgetMin: 400,
      budgetMax: 1000,
      preferredDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    },
  });

  const applySavedAddress = (addr: CustomerAddress) => {
    setValue('city', addr.city);
    setValue('area', addr.area);
    setValue('pincode', addr.pincode);
    setValue(
      'fullAddress',
      `${addr.addressLine}${addr.landmark ? `, ${addr.landmark}` : ''}, ${addr.area}, ${addr.city} ${addr.pincode}`
    );
    showToast(`Filled "${addr.label}" address`, 'info');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append('files', f));
      const res = await api.post<{ urls: string[] }>('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMediaUrls((prev) => [...prev, ...res.data.urls]);
      showToast('Media uploaded!');
    } catch (err) {
      showToast(getErrorMessage(err, 'Upload failed'), 'error');
    } finally {
      setUploading(false);
    }
  };

  const submitJob = async (values: CreateJobForm, isDraft = false) => {
    setSubmitting(true);
    try {
      const res = await api.post<{ job: { id: string } }>('/jobs', {
        ...values,
        mediaUrls,
        isDraft,
      });
      await queryClient.invalidateQueries({ queryKey: ['customer-jobs'] });
      showToast(isDraft ? 'Job saved as draft' : 'Job posted! Eligible workers have been notified.');
      navigate(`/customer/jobs/${res.data.job.id}`);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not post job'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B4A]">Post a Household Job</h1>
        <p className="text-sm text-slate-600 mt-1">
          Your exact address is kept private and shared only with the worker you confirm.
        </p>
      </div>

      {addresses && addresses.length > 0 && (
        <div className="kc-card p-4">
          <p className="text-xs font-bold uppercase text-slate-500 mb-2 flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#2878E5]" /> Quick-Fill Saved Household Address
          </p>
          <div className="flex flex-wrap gap-2">
            {addresses.map((addr) => (
              <button
                key={addr.id}
                type="button"
                onClick={() => applySavedAddress(addr)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#142B4A] hover:bg-[#EBF3FE] hover:border-[#2878E5]"
              >
                {addr.label} ({addr.area}, {addr.pincode})
              </button>
            ))}
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit((vals) => submitJob(vals, false))}
        className="kc-card p-6 sm:p-8 space-y-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-[#142B4A] mb-1">1. Job Title</label>
            <input
              {...register('title')}
              placeholder="e.g., Fix leaking kitchen tap and bathroom shower"
              className="kc-input"
            />
            {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#142B4A] mb-1">
              2. Service Category
            </label>
            <select {...register('categoryId')} className="kc-input">
              <option value="">Select category</option>
              {(categories ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="mt-1 text-xs text-rose-600">{errors.categoryId.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#142B4A] mb-1">
              10. Job Urgency
            </label>
            <select {...register('urgency')} className="kc-input">
              <option value="NORMAL">Normal (Flexible)</option>
              <option value="URGENT">Urgent (Within 24 hours)</option>
              <option value="EMERGENCY">Emergency (Immediate)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#142B4A] mb-1">
            3. Detailed Job Description
          </label>
          <textarea
            rows={4}
            {...register('description')}
            placeholder="Describe the issue, tools needed, room details, etc."
            className="kc-input"
          />
          {errors.description && (
            <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#142B4A] mb-1">
            4. Upload Photos or Videos (Optional)
          </label>
          <label className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 p-4 text-sm font-medium text-slate-600 cursor-pointer hover:border-[#2878E5] hover:bg-slate-50">
            <Upload className="h-4 w-4 text-[#2878E5]" />
            {uploading ? 'Uploading...' : 'Click to upload photos or short video (max 10MB)'}
            <input
              type="file"
              multiple
              accept="image/*,video/mp4,video/webm"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
          {mediaUrls.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {mediaUrls.map((url, idx) => (
                <span
                  key={idx}
                  className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  File {idx + 1} uploaded
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-semibold text-[#142B4A] mb-1">5. City</label>
            <input {...register('city')} placeholder="Mumbai" className="kc-input" />
            {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#142B4A] mb-1">Area / Locality</label>
            <input {...register('area')} placeholder="Andheri West" className="kc-input" />
            {errors.area && <p className="mt-1 text-xs text-rose-600">{errors.area.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#142B4A] mb-1">PIN Code</label>
            <input {...register('pincode')} placeholder="400053" className="kc-input" />
            {errors.pincode && <p className="mt-1 text-xs text-rose-600">{errors.pincode.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#142B4A] mb-1">
            6. Complete Address (Shared only after confirmation)
          </label>
          <input
            {...register('fullAddress')}
            placeholder="Flat/House No., Building/Society, Landmark"
            className="kc-input"
          />
          {errors.fullAddress && (
            <p className="mt-1 text-xs text-rose-600">{errors.fullAddress.message}</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-[#142B4A] mb-1">
              7. Preferred Date
            </label>
            <input type="date" {...register('preferredDate')} className="kc-input" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#142B4A] mb-1">
              8. Preferred Time
            </label>
            <input
              {...register('preferredTime')}
              placeholder="e.g., 10:00 AM - 01:00 PM"
              className="kc-input"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-[#142B4A] mb-1">
              9. Minimum Budget (₹)
            </label>
            <input type="number" {...register('budgetMin')} className="kc-input" />
            {errors.budgetMin && (
              <p className="mt-1 text-xs text-rose-600">{errors.budgetMin.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#142B4A] mb-1">
              Maximum Budget (₹)
            </label>
            <input type="number" {...register('budgetMax')} className="kc-input" />
            {errors.budgetMax && (
              <p className="mt-1 text-xs text-rose-600">{errors.budgetMax.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#142B4A] mb-1">
            11. Additional Instructions (Optional)
          </label>
          <textarea
            rows={2}
            {...register('additionalInstructions')}
            placeholder="Gate pass instructions, parking info, pet notice, etc."
            className="kc-input"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button type="submit" disabled={submitting} className="kc-btn-primary flex-1 py-3">
            <PlusCircle className="h-4 w-4" />
            {submitting ? 'Posting Job...' : 'Publish Job Requirement'}
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit((vals) => submitJob(vals, true))}
            className="kc-btn-outline py-3"
          >
            Save as Draft
          </button>
        </div>
      </form>
    </div>
  );
}
