import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, getErrorMessage } from '../../lib/api';
import { useToast } from '../../context/ToastContext';

export function AdminSettingsPage() {
  const { showToast } = useToast();
  const [platformName, setPlatformName] = useState('KaamConnect');
  const [supportEmail, setSupportEmail] = useState('support@kaamconnect.in');
  const [defaultCity, setDefaultCity] = useState('Mumbai');

  const { data } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: async () => {
      const res = await api.get<{ settings: { key: string; value: string }[] }>('/admin/settings');
      return res.data.settings;
    },
  });

  useEffect(() => {
    if (!data) return;
    const map = Object.fromEntries(data.map((s) => [s.key, s.value]));
    if (map.platformName) setPlatformName(map.platformName);
    if (map.supportEmail) setSupportEmail(map.supportEmail);
    if (map.defaultCity) setDefaultCity(map.defaultCity);
  }, [data]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put('/admin/settings', { platformName, supportEmail, defaultCity });
      showToast('Platform settings saved!');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-extrabold text-[#142B4A]">Platform Settings</h1>
      <form onSubmit={handleSave} className="kc-card p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold mb-1">Platform Name</label>
          <input value={platformName} onChange={(e) => setPlatformName(e.target.value)} className="kc-input" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Support Email</label>
          <input value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} className="kc-input" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Default Launch City</label>
          <input value={defaultCity} onChange={(e) => setDefaultCity(e.target.value)} className="kc-input" />
        </div>
        <button type="submit" className="kc-btn-primary">Save Settings</button>
      </form>
    </div>
  );
}
