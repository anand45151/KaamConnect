import { useState } from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Thank you! Our support team will reach out within 24 hours.');
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-5">
          <h1 className="text-3xl font-extrabold text-[#142B4A]">Contact Us</h1>
          <p className="text-slate-600">
            Have questions about bookings, worker verification, or partnerships? Reach out to our team.
          </p>
          <div className="space-y-3 text-sm text-slate-700">
            <div className="flex items-center gap-3"><Mail className="h-4 w-4 text-[#2878E5]" /> support@kaamconnect.in</div>
            <div className="flex items-center gap-3"><Phone className="h-4 w-4 text-[#2878E5]" /> +91 22 4000 1234 (Mon–Sat, 9 AM – 7 PM)</div>
            <div className="flex items-center gap-3"><MapPin className="h-4 w-4 text-[#2878E5]" /> Andheri West, Mumbai, Maharashtra 400053</div>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="kc-card p-6 space-y-4">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="kc-input" />
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your Email" className="kc-input" />
          <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" className="kc-input" />
          <button type="submit" className="kc-btn-primary w-full">Send Message</button>
        </form>
      </div>
    </div>
  );
}
