import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  ShieldCheck,
  MapPin,
  IndianRupee,
  ArrowRight,
  CheckCircle2,
  Star,
  Clock,
} from 'lucide-react';
import { api } from '../../lib/api';
import { ServiceCategory } from '../../types';
import { CategoryIcon } from '../../components/CategoryIcon';
import { formatINR } from '../../lib/format';

export function HomePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [city, setCity] = useState('Mumbai');
  const navigate = useNavigate();

  const { data: catData } = useQuery({
    queryKey: ['public-categories'],
    queryFn: async () => {
      const res = await api.get<{ categories: ServiceCategory[] }>('/categories');
      return res.data.categories;
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/services?q=${encodeURIComponent(searchTerm)}&city=${encodeURIComponent(city)}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#142B4A] via-[#193761] to-[#1D487C] text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#F59E0B] backdrop-blur">
                <ShieldCheck className="h-4 w-4" />
                Verified Local Professionals Across India
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-tight">
                Find Work. <span className="text-[#F59E0B]">Get Help.</span> Get It Done.
              </h1>
              <p className="max-w-2xl text-base sm:text-lg text-slate-200">
                KaamConnect connects Indian households with trusted electricians, plumbers, cleaners,
                cooks, and repair experts in your neighbourhood — with transparent INR pricing.
              </p>

              <form
                onSubmit={handleSearch}
                className="flex flex-col sm:flex-row gap-2.5 rounded-2xl bg-white p-2.5 shadow-xl max-w-2xl"
              >
                <div className="flex flex-1 items-center gap-2 px-3">
                  <Search className="h-5 w-5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="What help do you need? (e.g., Electrician, Cleaning)"
                    className="w-full py-2 text-sm text-[#202B3C] placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 border-t sm:border-t-0 sm:border-l border-slate-200 px-3 py-2 sm:py-0">
                  <MapPin className="h-4 w-4 text-[#2878E5] shrink-0" />
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="bg-transparent text-sm font-medium text-[#202B3C] focus:outline-none"
                  >
                    <option value="Mumbai">Mumbai</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Delhi">Delhi NCR</option>
                    <option value="Pune">Pune</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Chennai">Chennai</option>
                  </select>
                </div>
                <button type="submit" className="kc-btn-secondary px-6 py-3">
                  Search Services
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-6 pt-2 text-sm text-slate-200">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" /> ID-Verified Workers
                </span>
                <span className="flex items-center gap-2">
                  <IndianRupee className="h-4 w-4 text-[#F59E0B]" /> No Hidden Charges
                </span>
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-sky-300" /> Same-Day Availability
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 hidden lg:block">
              <div className="rounded-3xl bg-white/10 p-6 backdrop-blur border border-white/15 space-y-4">
                <div className="rounded-2xl bg-white p-5 text-[#202B3C] shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#2878E5]">
                      Live Job Request
                    </span>
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      Urgent
                    </span>
                  </div>
                  <h3 className="mt-2 font-bold text-[#142B4A]">
                    Ceiling Fan & LED Light Installation
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Andheri West, Mumbai • 400053</p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-sm font-bold text-emerald-700">₹600 – ₹950</span>
                    <span className="text-xs font-medium text-slate-500">3 Verified Quotes</span>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/95 p-4 text-[#202B3C] shadow-lg flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#142B4A] text-white font-bold">
                    RK
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-[#142B4A]">Rajesh Kumar</h4>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        VERIFIED
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">Electrician & Plumber • 7 yrs exp</p>
                  </div>
                  <div className="flex items-center gap-1 text-sm font-bold text-[#142B4A]">
                    <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" /> 4.8
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#142B4A]">
              Popular Household Services
            </h2>
            <p className="mt-1 text-slate-600 text-sm sm:text-base">
              Choose a category to post a requirement or browse verified local professionals.
            </p>
          </div>
          <Link to="/services" className="text-sm font-semibold text-[#2878E5] hover:underline inline-flex items-center gap-1">
            View all services <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(catData ?? []).map((cat) => (
            <Link
              key={cat.id}
              to={`/services?category=${cat.id}`}
              className="kc-card p-5 transition hover:-translate-y-0.5 hover:shadow-md group"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF3F9] text-[#2878E5] group-hover:bg-[#2878E5] group-hover:text-white transition">
                <CategoryIcon name={cat.iconName} className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-bold text-[#142B4A]">{cat.name}</h3>
              <p className="mt-1 text-xs text-slate-500 line-clamp-2">{cat.description}</p>
              <p className="mt-3 text-xs font-semibold text-emerald-700">
                Typical: {formatINR(cat.baseRateMin)} – {formatINR(cat.baseRateMax)}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white border-y border-slate-200/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#142B4A]">
              How KaamConnect Works
            </h2>
            <p className="mt-2 text-slate-600">
              Simple, transparent, and built for everyday Indian households.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Post Your Requirement',
                desc: 'Describe the task, set your INR budget, preferred date & time, and PIN code. Your exact address stays private.',
              },
              {
                step: '02',
                title: 'Compare & Select a Worker',
                desc: 'Receive applications from verified local workers, check ratings & experience, and confirm the right person.',
              },
              {
                step: '03',
                title: 'Get It Done & Review',
                desc: 'Coordinate via in-app chat, pay directly via Cash or UPI after completion, and rate your experience.',
              },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl bg-[#F7F9FC] p-6 border border-slate-200/70">
                <span className="text-3xl font-black text-[#2878E5]/30">{item.step}</span>
                <h3 className="mt-2 text-lg font-bold text-[#142B4A]">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dual CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl bg-[#142B4A] p-8 text-white">
            <h3 className="text-2xl font-extrabold">Need Household Help?</h3>
            <p className="mt-2 text-slate-300 text-sm">
              Post a job in under 2 minutes and connect with trusted workers in your PIN code.
            </p>
            <Link to="/register?role=CUSTOMER" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-3 text-sm font-bold text-[#142B4A] hover:bg-amber-400 transition">
              Register as Household <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="rounded-3xl bg-[#2878E5] p-8 text-white">
            <h3 className="text-2xl font-extrabold">Looking for Regular Work?</h3>
            <p className="mt-2 text-blue-100 text-sm">
              Join thousands of skilled electricians, plumbers, cooks, and cleaners earning directly.
            </p>
            <Link to="/register?role=WORKER" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#142B4A] hover:bg-slate-100 transition">
              Join as Service Worker <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
