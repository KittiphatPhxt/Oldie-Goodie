'use client';

import { useState } from 'react';
import { MapPin, Plus, CheckCircle2, Edit2, Trash2, X, Loader2 } from 'lucide-react';
import { addAddress, updateAddress, deleteAddress, setDefaultAddress } from '@/app/actions/address';
import { toast } from 'sonner';
import type { Address } from '@prisma/client';

export default function AddressBook({ initialAddresses }: { initialAddresses: Address[] }) {
  const [addresses, setAddresses] = useState<Address[]>(initialAddresses);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    recipientName: '',
    phone: '',
    fullAddress: '',
    subDistrict: '',
    district: '',
    province: '',
    postalCode: '',
    isDefault: false,
  });

  const openAddModal = () => {
    setEditingId(null);
    setFormData({
      recipientName: '',
      phone: '',
      fullAddress: '',
      subDistrict: '',
      district: '',
      province: '',
      postalCode: '',
      isDefault: addresses.length === 0, // default if it's the first one
    });
    setIsModalOpen(true);
  };

  const openEditModal = (address: Address) => {
    setEditingId(address.id);
    setFormData({
      recipientName: address.recipientName,
      phone: address.phone,
      fullAddress: address.fullAddress,
      subDistrict: address.subDistrict,
      district: address.district,
      province: address.province,
      postalCode: address.postalCode,
      isDefault: address.isDefault,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingId) {
        const res = await updateAddress(editingId, formData);
        if (res.success) {
          toast.success('Address updated successfully');
          setIsModalOpen(false);
          // Update local state without reload
          setAddresses(prev => prev.map(a => {
            if (a.id === editingId) return { ...a, ...formData } as Address;
            if (formData.isDefault) return { ...a, isDefault: false };
            return a;
          }).sort((a, b) => Number(b.isDefault) - Number(a.isDefault)));
        } else {
          toast.error(res.error || 'Failed to update address');
        }
      } else {
        const res = await addAddress(formData);
        if (res.success && res.address) {
          toast.success('Address added successfully');
          setIsModalOpen(false);
          
          let newAddresses = [...addresses, res.address];
          if (formData.isDefault) {
             newAddresses = newAddresses.map(a => a.id === res.address.id ? a : { ...a, isDefault: false });
          }
          setAddresses(newAddresses.sort((a, b) => Number(b.isDefault) - Number(a.isDefault)));
        } else {
          toast.error(res.error || 'Failed to add address');
        }
      }
    } catch {
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this address?')) return;
    try {
      const res = await deleteAddress(id);
      if (res.success) {
        toast.success('Address deleted');
        setAddresses(prev => prev.filter(a => a.id !== id));
        // Note: The server handles assigning a new default if the default was deleted.
        // For local state accuracy, reloading the page or re-fetching might be safer, 
        // but we'll do a simple filter for now. A full page reload can be triggered if needed.
        window.location.reload();
      } else {
        toast.error(res.error || 'Failed to delete');
      }
    } catch {
      toast.error('Error deleting address');
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      const res = await setDefaultAddress(id);
      if (res.success) {
        toast.success('Set as default address');
        setAddresses(prev => prev.map(a => ({
          ...a,
          isDefault: a.id === id
        })).sort((a, b) => Number(b.isDefault) - Number(a.isDefault)));
      } else {
        toast.error(res.error || 'Failed');
      }
    } catch {
      toast.error('Error setting default');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-brand-blue-500" />
          Address Book (สมุดที่อยู่)
        </h2>
        <button 
          onClick={openAddModal}
          className="flex items-center gap-1.5 px-4 py-2 bg-brand-blue-50 text-brand-blue-600 hover:bg-brand-blue-100 rounded-lg text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" /> Add New Address
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {addresses.length === 0 ? (
          <div className="col-span-1 md:col-span-2 bg-slate-50 border border-dashed border-slate-300 rounded-xl p-8 text-center flex flex-col items-center">
            <MapPin className="w-8 h-8 text-slate-300 mb-3" />
            <p className="text-slate-500 font-medium mb-1">No addresses saved yet</p>
            <p className="text-sm text-slate-400 mb-4">Add your shipping address for a faster checkout experience</p>
            <button 
              onClick={openAddModal}
              className="px-5 py-2 bg-white border border-slate-300 text-slate-700 hover:text-brand-blue-600 hover:border-brand-blue-500 rounded-lg text-sm font-semibold shadow-sm transition-colors"
            >
              + Add Address
            </button>
          </div>
        ) : (
          addresses.map(address => (
            <div key={address.id} className={`relative p-5 rounded-xl border-2 transition-all ${address.isDefault ? 'border-brand-blue-500 bg-brand-blue-50/30' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
              {address.isDefault && (
                <div className="absolute top-4 right-4 flex items-center gap-1 text-xs font-bold text-brand-blue-600 bg-brand-blue-100 px-2.5 py-1 rounded-md">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Default
                </div>
              )}
              
              <div className="pr-20">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  {address.recipientName}
                </h3>
                <p className="text-sm text-slate-600 font-mono mt-1 mb-3">{address.phone}</p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {address.fullAddress}<br/>
                  {address.subDistrict}, {address.district}<br/>
                  {address.province} {address.postalCode}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                {!address.isDefault ? (
                  <button 
                    onClick={() => handleSetDefault(address.id)}
                    className="text-xs font-semibold text-slate-500 hover:text-brand-blue-600 transition-colors"
                  >
                    Set as Default
                  </button>
                ) : <div></div>}
                <div className="flex gap-2">
                  <button 
                    onClick={() => openEditModal(address)}
                    className="p-1.5 text-slate-400 hover:text-brand-blue-600 bg-slate-50 hover:bg-brand-blue-50 rounded-md transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDelete(address.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 bg-slate-50 hover:bg-red-50 rounded-md transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900">
                {editingId ? 'Edit Address' : 'Add New Address'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Full Name *</label>
                  <input required type="text" value={formData.recipientName} onChange={e => setFormData({...formData, recipientName: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Phone Number *</label>
                  <input required type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Address (House No., Street, Soi) *</label>
                <textarea required rows={2} value={formData.fullAddress} onChange={e => setFormData({...formData, fullAddress: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm"></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Sub-district / แขวง *</label>
                  <input required type="text" value={formData.subDistrict} onChange={e => setFormData({...formData, subDistrict: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">District / เขต *</label>
                  <input required type="text" value={formData.district} onChange={e => setFormData({...formData, district: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Province / จังหวัด *</label>
                  <input required type="text" value={formData.province} onChange={e => setFormData({...formData, province: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Postal Code *</label>
                  <input required type="text" value={formData.postalCode} onChange={e => setFormData({...formData, postalCode: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
              </div>

              {!(!editingId && addresses.length === 0) && (
                <div className="pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={formData.isDefault}
                      onChange={e => setFormData({...formData, isDefault: e.target.checked})}
                      className="w-4 h-4 text-brand-blue-600 rounded border-slate-300 focus:ring-brand-blue-500"
                    />
                    <span className="text-sm font-semibold text-slate-700">Set as default shipping address</span>
                  </label>
                </div>
              )}

              <div className="pt-4 mt-4 border-t border-slate-100 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="px-6 py-2 bg-brand-blue-600 text-white font-bold rounded-lg hover:bg-brand-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingId ? 'Save Changes' : 'Add Address'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
