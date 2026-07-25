'use client';

import { useState } from 'react';
import { Plus, MapPin, Edit2, Trash2, Check, X } from 'lucide-react';
import { toast } from 'sonner';

interface Address {
  id: string;
  fullName: string;
  phone: string;
  addressLine: string;
  province: string;
  postalCode: string;
  isDefault: boolean;
}

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [province, setProvince] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  const openAddModal = () => {
    setEditingId(null);
    setFullName('');
    setPhone('');
    setAddressLine('');
    setProvince('');
    setPostalCode('');
    setIsDefault(addresses.length === 0); // First address is default automatically
    setIsModalOpen(true);
  };

  const openEditModal = (addr: Address) => {
    setEditingId(addr.id);
    setFullName(addr.fullName);
    setPhone(addr.phone);
    setAddressLine(addr.addressLine);
    setProvince(addr.province);
    setPostalCode(addr.postalCode);
    setIsDefault(addr.isDefault);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !addressLine || !province || !postalCode) {
      toast.error('Please fill in all address fields');
      return;
    }

    if (editingId) {
      // Edit existing
      setAddresses(prev => prev.map(a => {
        if (a.id === editingId) {
          return { ...a, fullName, phone, addressLine, province, postalCode, isDefault };
        }
        return isDefault ? { ...a, isDefault: false } : a;
      }));
      toast.success('Address updated successfully!');
    } else {
      // Create new
      const newAddr: Address = {
        id: Date.now().toString(),
        fullName,
        phone,
        addressLine,
        province,
        postalCode,
        isDefault: isDefault || addresses.length === 0,
      };

      if (newAddr.isDefault) {
        setAddresses(prev => prev.map(a => ({ ...a, isDefault: false })).concat(newAddr));
      } else {
        setAddresses(prev => [...prev, newAddr]);
      }
      toast.success('New address saved!');
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setAddresses(prev => {
      const filtered = prev.filter(a => a.id !== id);
      if (filtered.length > 0 && !filtered.some(a => a.isDefault)) {
        filtered[0].isDefault = true; // Make first default if old default deleted
      }
      return filtered;
    });
    toast.success('Address deleted');
  };

  const handleSetDefault = (id: string) => {
    setAddresses(prev => prev.map(a => ({ ...a, isDefault: a.id === id })));
    toast.success('Default address changed');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-900">My Addresses</h1>
          <p className="text-xs md:text-sm text-slate-500 mt-1">Manage your shipping and billing addresses for fast checkout.</p>
        </div>
        <button 
          onClick={openAddModal}
          className="bg-gradient-to-r from-brand-blue-600 to-cyan-600 hover:from-brand-blue-700 hover:to-cyan-700 text-white font-bold px-5 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm cursor-pointer transform hover:-translate-y-0.5"
        >
          <Plus className="w-4 h-4" /> Add New Address
        </button>
      </div>

      {/* Address List or Empty State */}
      {addresses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-2xs space-y-4">
          <div className="w-16 h-16 bg-blue-50 text-brand-blue-600 rounded-full flex items-center justify-center mx-auto shadow-xs">
            <MapPin className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-800 text-lg">No addresses added yet</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">
              You haven't added any shipping addresses yet. Click below to add your first address!
            </p>
          </div>
          <button 
            onClick={openAddModal}
            className="inline-flex items-center gap-2 bg-slate-900 hover:bg-brand-blue-600 text-white px-6 py-3 rounded-xl font-bold text-sm transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Your First Address
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {addresses.map((addr) => (
            <div 
              key={addr.id} 
              className={`bg-white rounded-2xl p-6 border transition-all shadow-xs ${
                addr.isDefault ? 'border-brand-blue-500 ring-2 ring-brand-blue-500/10' : 'border-slate-200/80 hover:border-slate-300'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-extrabold text-slate-900 text-base">{addr.fullName}</span>
                    <span className="text-slate-300">|</span>
                    <span className="text-slate-600 font-medium text-sm">{addr.phone}</span>
                    {addr.isDefault && (
                      <span className="inline-flex items-center gap-1 bg-brand-blue-50 border border-brand-blue-200 text-brand-blue-600 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
                        <Check className="w-3 h-3" /> Default Shipping Address
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {addr.addressLine}
                    <br />
                    {addr.province}, {addr.postalCode}
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-2 md:pt-0 border-t md:border-0 border-slate-100">
                  <button 
                    onClick={() => openEditModal(addr)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(addr.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                  {!addr.isDefault && (
                    <button 
                      onClick={() => handleSetDefault(addr.id)}
                      className="px-3 py-1.5 border border-slate-300 hover:border-brand-blue-500 text-slate-600 hover:text-brand-blue-600 font-semibold text-xs rounded-lg transition-colors cursor-pointer ml-auto md:ml-0"
                    >
                      Set as Default
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Interactive Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-slate-100 space-y-6 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? 'Edit Address' : 'Add New Address'}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name *</label>
                  <input 
                    type="text" 
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Receiver's name"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500 focus:ring-2 focus:ring-brand-blue-500/20 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Phone Number *</label>
                  <input 
                    type="tel" 
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(+66) 89 123 4567"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500 focus:ring-2 focus:ring-brand-blue-500/20 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Address (House No., Building, Street, Sub-district) *</label>
                <textarea 
                  required
                  rows={2}
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  placeholder="e.g. 123 Sukhumvit Road, Khlong Toei Nuea, Watthana"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500 focus:ring-2 focus:ring-brand-blue-500/20 font-medium resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Province / City *</label>
                  <input 
                    type="text" 
                    required
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    placeholder="Bangkok"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500 focus:ring-2 focus:ring-brand-blue-500/20 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Postal Code *</label>
                  <input 
                    type="text" 
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="10110"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500 focus:ring-2 focus:ring-brand-blue-500/20 font-medium"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={isDefault}
                    onChange={(e) => setIsDefault(e.target.checked)}
                    className="w-4 h-4 rounded text-brand-blue-600 focus:ring-brand-blue-500 border-slate-300"
                  />
                  <span className="text-sm font-semibold text-slate-700">Set as Default Shipping Address</span>
                </label>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-200">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-brand-blue-600 to-cyan-600 hover:from-brand-blue-700 hover:to-cyan-700 text-white font-bold rounded-xl text-sm shadow-md transition-all cursor-pointer"
                >
                  {editingId ? 'Update Address' : 'Save Address'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
