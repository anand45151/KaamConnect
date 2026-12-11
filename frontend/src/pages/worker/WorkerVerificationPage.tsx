import { useState } from 'react';
import { ShieldCheck, Upload } from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';

export function WorkerVerificationPage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const wp = user?.workerProfile;

  const [docType, setDocType] = useState('AADHAAR');
  const [docNumberMasked, setDocNumberMasked] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('files', file);
      const res = await api.post<{ urls: string[] }>('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFileUrl(res.data.urls[0]);
      showToast('Document uploaded! Now submit for verification.');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileUrl) {
      showToast('Please upload your document file first.', 'error');
      return;
    }
    try {
      await api.post('/worker/documents', { docType, docNumberMasked, fileUrl });
      await refreshUser();
      setDocNumberMasked('');
      setFileUrl('');
      showToast('Document submitted for admin review!');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#142B4A]">Identity Verification</h1>
          <p className="text-sm text-slate-600">
            Verified workers receive higher visibility and customer trust.
          </p>
        </div>
        {wp && <StatusBadge status={wp.verificationStatus} />}
      </div>

      <div className="kc-card p-6 space-y-4">
        <h2 className="font-bold text-[#142B4A] flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#2878E5]" /> Submitted Documents
        </h2>
        {wp?.documents && wp.documents.length > 0 ? (
          <div className="space-y-2">
            {wp.documents.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
                <div>
                  <p className="text-sm font-bold text-[#142B4A]">{doc.docType}</p>
                  <p className="text-xs text-slate-500">ID: {doc.docNumberMasked}</p>
                </div>
                <StatusBadge status={doc.status} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No documents uploaded yet.</p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="kc-card p-6 space-y-4">
        <h2 className="font-bold text-[#142B4A]">Upload New Verification Document</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold mb-1">Document Type</label>
            <select value={docType} onChange={(e) => setDocType(e.target.value)} className="kc-input">
              <option value="AADHAAR">Aadhaar Card</option>
              <option value="PAN">PAN Card</option>
              <option value="VOTER_ID">Voter ID</option>
              <option value="DRIVING_LICENSE">Driving License</option>
              <option value="SKILL_CERTIFICATE">Skill Certificate</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Masked ID Number (e.g. XXXX-XXXX-1234)</label>
            <input required value={docNumberMasked} onChange={(e) => setDocNumberMasked(e.target.value)} placeholder="XXXX-XXXX-4821" className="kc-input" />
          </div>
        </div>

        <label className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 p-4 text-sm font-medium text-slate-600 cursor-pointer hover:border-[#2878E5]">
          <Upload className="h-4 w-4 text-[#2878E5]" />
          {uploading ? 'Uploading...' : fileUrl ? 'File uploaded ✓' : 'Select JPG, PNG, or PDF'}
          <input type="file" accept="image/*,application/pdf" onChange={handleFileUpload} className="hidden" />
        </label>

        <button type="submit" className="kc-btn-primary">Submit for Verification</button>
      </form>
    </div>
  );
}
