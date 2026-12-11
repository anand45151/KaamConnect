import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Star, MapPin, Wrench } from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Review, ServiceCategory } from '../../types';
import { RatingStars } from '../../components/RatingStars';

export function WorkerProfilePage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const wp = user?.workerProfile;

  const [bio, setBio] = useState(wp?.bio || '');
  const [hourlyRate, setHourlyRate] = useState(String(wp?.hourlyRate || 300));
  const [experienceYears, setExperienceYears] = useState(String(wp?.experienceYears || 1));

  const [categoryId, setCategoryId] = useState('');
  const [skillName, setSkillName] = useState('');
  const [qualification, setQualification] = useState('');

  const [city, setCity] = useState('Mumbai');
  const [area, setArea] = useState('');
  const [pincode, setPincode] = useState('');

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get<{ categories: ServiceCategory[] }>('/categories');
      return res.data.categories;
    },
  });

  const { data: reviews } = useQuery({
    queryKey: ['worker-reviews', wp?.id],
    enabled: Boolean(wp?.id),
    queryFn: async () => {
      const res = await api.get<{ reviews: Review[] }>(`/reviews/worker/${wp?.id}`);
      return res.data.reviews;
    },
  });

  const handleSaveBio = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.patch('/worker/profile', {
        bio,
        hourlyRate: Number(hourlyRate),
        experienceYears: Number(experienceYears),
      });
      await refreshUser();
      showToast('Worker profile updated!');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/worker/skills', {
        categoryId,
        skillName,
        qualification,
        experienceYears: Number(experienceYears),
      });
      await refreshUser();
      setSkillName('');
      setQualification('');
      showToast('Skill added!');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleRemoveSkill = async (id: string) => {
    await api.delete(`/worker/skills/${id}`);
    await refreshUser();
  };

  const handleAddArea = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/worker/service-areas', { city, area, pincode });
      await refreshUser();
      setArea('');
      setPincode('');
      showToast('Service area added!');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleRemoveArea = async (id: string) => {
    await api.delete(`/worker/service-areas/${id}`);
    await refreshUser();
    queryClient.invalidateQueries({ queryKey: ['worker-dashboard'] });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-extrabold text-[#142B4A]">My Professional Profile</h1>

      <form onSubmit={handleSaveBio} className="kc-card p-6 space-y-4">
        <h2 className="font-bold text-[#142B4A]">Rates & Experience</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold mb-1">Expected Hourly Rate (₹)</label>
            <input type="number" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} className="kc-input" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Years of Experience</label>
            <input type="number" value={experienceYears} onChange={(e) => setExperienceYears(e.target.value)} className="kc-input" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Bio / Summary</label>
          <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="kc-input" />
        </div>
        <button type="submit" className="kc-btn-primary">Save Profile</button>
      </form>

      {/* Skills */}
      <div className="kc-card p-6 space-y-4">
        <h2 className="font-bold text-[#142B4A] flex items-center gap-2">
          <Wrench className="h-5 w-5 text-[#2878E5]" /> Skills & Qualifications
        </h2>
        <div className="space-y-2">
          {wp?.skills?.map((s) => (
            <div key={s.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
              <div>
                <span className="text-xs font-bold text-[#2878E5]">{s.category.name}</span>
                <p className="text-sm font-semibold text-[#142B4A]">{s.skillName}</p>
                {s.qualification && <p className="text-xs text-slate-500">{s.qualification}</p>}
              </div>
              <button onClick={() => handleRemoveSkill(s.id)} className="text-rose-500 p-1">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <form onSubmit={handleAddSkill} className="grid gap-3 sm:grid-cols-3 pt-2 border-t border-slate-100">
          <select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="kc-input">
            <option value="">Select Category</option>
            {(categories ?? []).map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <input required value={skillName} onChange={(e) => setSkillName(e.target.value)} placeholder="Skill (e.g., AC Servicing)" className="kc-input" />
          <div className="flex gap-2">
            <input value={qualification} onChange={(e) => setQualification(e.target.value)} placeholder="Certificate (opt)" className="kc-input" />
            <button type="submit" className="kc-btn-secondary shrink-0"><Plus className="h-4 w-4" /></button>
          </div>
        </form>
      </div>

      {/* Service Areas */}
      <div className="kc-card p-6 space-y-4">
        <h2 className="font-bold text-[#142B4A] flex items-center gap-2">
          <MapPin className="h-5 w-5 text-[#2878E5]" /> Preferred Service Locations
        </h2>
        <div className="flex flex-wrap gap-2">
          {wp?.serviceAreas?.map((a) => (
            <span key={a.id} className="inline-flex items-center gap-2 rounded-xl bg-[#EEF3F9] px-3 py-1.5 text-xs font-semibold text-[#142B4A]">
              {a.area}, {a.city} ({a.pincode})
              <button onClick={() => handleRemoveArea(a.id)} className="text-rose-500 hover:text-rose-700">×</button>
            </span>
          ))}
        </div>
        <form onSubmit={handleAddArea} className="grid gap-3 sm:grid-cols-4 pt-2 border-t border-slate-100">
          <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="kc-input" />
          <input required value={area} onChange={(e) => setArea(e.target.value)} placeholder="Area / Locality" className="kc-input" />
          <input required value={pincode} onChange={(e) => setPincode(e.target.value)} placeholder="PIN Code" className="kc-input" />
          <button type="submit" className="kc-btn-secondary">Add Location</button>
        </form>
      </div>

      {/* Reviews */}
      <div className="kc-card p-6 space-y-4">
        <h2 className="font-bold text-[#142B4A] flex items-center gap-2">
          <Star className="h-5 w-5 text-[#F59E0B]" /> Customer Reviews ({reviews?.length ?? 0})
        </h2>
        {reviews && reviews.length > 0 ? (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#142B4A]">{r.customer?.user.name}</span>
                  <RatingStars rating={r.rating} />
                </div>
                <p className="mt-1.5 text-sm text-slate-600">{r.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No reviews yet.</p>
        )}
      </div>
    </div>
  );
}
