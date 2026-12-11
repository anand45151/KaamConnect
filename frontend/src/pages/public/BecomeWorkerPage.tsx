import { Link } from 'react-router-dom';
import { IndianRupee, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';

export function BecomeWorkerPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 space-y-10">
      <div className="rounded-3xl bg-[#142B4A] p-8 sm:p-12 text-white text-center">
        <h1 className="text-3xl sm:text-4xl font-extrabold">Earn More With KaamConnect</h1>
        <p className="mt-3 text-slate-300 max-w-2xl mx-auto">
          Are you an electrician, plumber, cleaner, cook, carpenter, or appliance technician? Join KaamConnect and find steady household work in your PIN code.
        </p>
        <Link to="/register?role=WORKER" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-6 py-3 font-bold text-[#142B4A] hover:bg-amber-400 transition">
          Register as a Worker <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="kc-card p-6">
          <IndianRupee className="h-7 w-7 text-emerald-600" />
          <h3 className="mt-3 font-bold text-[#142B4A]">Set Your Own Rates</h3>
          <p className="mt-1.5 text-sm text-slate-600">Quote your hourly or per-job charges directly to customers.</p>
        </div>
        <div className="kc-card p-6">
          <MapPin className="h-7 w-7 text-[#2878E5]" />
          <h3 className="mt-3 font-bold text-[#142B4A]">Work Near Home</h3>
          <p className="mt-1.5 text-sm text-slate-600">Choose your preferred cities, localities, and PIN codes.</p>
        </div>
        <div className="kc-card p-6">
          <ShieldCheck className="h-7 w-7 text-[#F59E0B]" />
          <h3 className="mt-3 font-bold text-[#142B4A]">Verified Badge</h3>
          <p className="mt-1.5 text-sm text-slate-600">Upload Aadhaar or PAN to get verified and win more bookings.</p>
        </div>
      </div>
    </div>
  );
}
