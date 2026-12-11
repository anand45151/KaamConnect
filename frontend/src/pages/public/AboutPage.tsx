import { ShieldCheck, Users, HeartHandshake } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 space-y-12">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#142B4A]">About KaamConnect</h1>
        <p className="mt-3 text-slate-600">
          Building trust, dignity, and transparency in everyday household services across India.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="kc-card p-6">
          <ShieldCheck className="h-8 w-8 text-[#2878E5]" />
          <h3 className="mt-4 font-bold text-[#142B4A]">Verified Professionals</h3>
          <p className="mt-2 text-sm text-slate-600">
            Every worker undergoes identity verification before earning the Verified badge, keeping families safe.
          </p>
        </div>
        <div className="kc-card p-6">
          <Users className="h-8 w-8 text-[#F59E0B]" />
          <h3 className="mt-4 font-bold text-[#142B4A]">Local Neighbourhood Matching</h3>
          <p className="mt-2 text-sm text-slate-600">
            PIN-code based matching connects households with skilled workers right in their locality.
          </p>
        </div>
        <div className="kc-card p-6">
          <HeartHandshake className="h-8 w-8 text-emerald-600" />
          <h3 className="mt-4 font-bold text-[#142B4A]">Fair & Direct Pay</h3>
          <p className="mt-2 text-sm text-slate-600">
            Agree on transparent INR budgets upfront and pay directly via Cash or UPI after work is done.
          </p>
        </div>
      </div>
    </div>
  );
}
