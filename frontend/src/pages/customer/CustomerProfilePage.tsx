import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { CustomerAddress } from '../../types';

export function CustomerProfilePage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [name, setName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [label, setLabel] = useState('Home');
  const [addressLine, setAddressLine] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [pincode, setPincode] = useState('');

  const { data: addresses } = useQuery({
    queryKey: ['customer-addresses'],
    queryFn: async () => {
      const res = await api.get<{ addresses: CustomerAddress[] }>('/customer/addresses');
      return res.data.addresses;
    },
  });

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.patch('/auth/me', { name, mobile });
      await refreshUser();
      showToast('Profile updated!');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/customer/addresses', { label, addressLine, area, city, pincode });
      queryClient.invalidateQueries({ queryKey: ['customer-addresses'] });
      setAddressLine('');
      setArea('');
      setPincode('');
      showToast('Address saved!');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    await api.delete(`/customer/addresses/${id}`);
    queryClient.invalidateQueries({ queryKey: ['customer-addresses'] });
    showToast('Address removed', 'info');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-extrabold text-[#142B4A]">My Household Profile</h1>

      <form onSubmit={handleSaveProfile} className="kc-card p-6 space-y-4">
        <h2 className="font-bold text-[#142B4A]">Personal Information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold mb-1">Full Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="kc-input" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Mobile Number</label>
            <input value={mobile} onChange={(e) => setMobile(e.target.value)} className="kc-input" />
          </div>
        </div>
        <button type="submit" className="kc-btn-primary">Save Changes</button>
      </form>

      <div className="kc-card p-6 space-y-5">
        <h2 className="font-bold text-[#142B4A] flex items-center gap-2">
          <MapPin className="h-5 w-5 text-[#2878E5]" /> Saved Household Addresses
        </h2>

        <div className="space-y-2.5">
          {(addresses ?? []).map((addr) => (
            <div key={addr.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
              <div>
                <span className="text-xs font-bold uppercase text-[#2878E5]">{addr.label}</span>
                <p className="text-sm font-medium text-[#142B4A]">{addr.addressLine}</p>
                <p className="text-xs text-slate-500">{addr.area}, {addr.city} - {addr.pincode}</p>
              </div>
              <button onClick={() => handleDeleteAddress(addr.id)} className="text-rose-500 hover:text-rose-700 p-1.5">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddAddress} className="border-t border-slate-100 pt-4 space-y-3">
          <h3 className="text-sm font-bold text-[#142B4A] flex items-center gap-1.5">
            <Plus className="h-4 w-4" /> Add New Address
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <input required value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Label (Home, Parents Home)" className="kc-input" />
            <input required value={addressLine} onChange={(e) => setAddressLine(e.target.value)} placeholder="Flat / House No., Society" className="kc-input" />
            <input required value={area} onChange={(e) => setArea(e.target.value)} placeholder="Area / Locality" className="kc-input" />
            <div className="grid grid-cols-2 gap-2">
              <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="kc-input" />
              <input required value={pincode} onChange={(e) => setPincode(e.target.value)} placeholder="PIN Code" className="kc-input" />
            </div>
          </div>
          <button type="submit" className="kc-btn-secondary text-xs">Add Address</button>
        </form>
      </div>
    </div>
  );
}
