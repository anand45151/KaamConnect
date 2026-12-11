export function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 space-y-4">
      <h1 className="text-3xl font-extrabold text-[#142B4A]">Terms and Conditions</h1>
      <div className="kc-card p-6 space-y-3 text-sm text-slate-600 leading-relaxed">
        <p>1. KaamConnect is a marketplace connecting households with independent local service workers in India.</p>
        <p>2. Customers must provide accurate job requirements and safe working conditions. Workers must uphold professional conduct and honest pricing.</p>
        <p>3. For the initial release, payments are settled directly between customer and worker via Cash, UPI, or Bank Transfer.</p>
        <p>4. Accounts engaging in fraud, harassment, or policy violations may be suspended by administrators.</p>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 space-y-4">
      <h1 className="text-3xl font-extrabold text-[#142B4A]">Privacy Policy</h1>
      <div className="kc-card p-6 space-y-3 text-sm text-slate-600 leading-relaxed">
        <p>1. We protect your personal contact details and full household address. Browsing workers only see your approximate locality and PIN code.</p>
        <p>2. Full address and mobile number are shared only with the worker you explicitly confirm for a booking.</p>
        <p>3. Worker verification documents are stored securely and reviewed solely by authorized KaamConnect administrators.</p>
      </div>
    </div>
  );
}
