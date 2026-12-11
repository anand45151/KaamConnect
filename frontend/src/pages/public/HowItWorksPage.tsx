import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export function HowItWorksPage() {
  const steps = [
    { title: '1. Post a Household Task', desc: 'Share job details, preferred date & time, PIN code, and your INR budget range.' },
    { title: '2. Receive Applications', desc: 'Local verified workers in your area review the task and submit their quotes.' },
    { title: '3. Confirm Your Worker', desc: 'Compare ratings, experience, and quotes. Select one worker to confirm the booking.' },
    { title: '4. Address & Chat Unlocked', desc: 'Your full address and direct contact are shared only after you confirm a worker.' },
    { title: '5. Work Completed & Reviewed', desc: 'Confirm completion, pay directly, and leave an honest 1–5 star review.' },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#142B4A] text-center">How KaamConnect Works</h1>
      <p className="mt-2 text-center text-slate-600">From posting a requirement to getting it done safely.</p>
      <div className="mt-10 space-y-4">
        {steps.map((s) => (
          <div key={s.title} className="kc-card p-5 flex items-start gap-4">
            <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-[#142B4A]">{s.title}</h3>
              <p className="text-sm text-slate-600 mt-1">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 text-center">
        <Link to="/register" className="kc-btn-primary">
          Get Started Now <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
