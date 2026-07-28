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
          toast.success('ปรับปรุงที่อยู่เรียบร้อยแล้ว');
          setIsModalOpen(false);
          // Update local state without reload
          setAddresses(prev => prev.map(a => {
            if (a.id === editingId) return { ...a, ...formData } as Address;
            if (formData.isDefault) return { ...a, isDefault: false };
            return a;
          }).sort((a, b) => Number(b.isDefault) - Number(a.isDefault)));
        } else {
          toast.error(res.error || 'ไม่สามารถปรับปรุงที่อยู่ได้');
        }
      } else {
        const res = await addAddress(formData);
        if (res.success && res.address) {
          toast.success('เพิ่มที่อยู่เรียบร้อยแล้ว');
          setIsModalOpen(false);
          
          let newAddresses = [...addresses, res.address];
          if (formData.isDefault) {
             newAddresses = newAddresses.map(a => a.id === res.address.id ? a : { ...a, isDefault: false });
          }
          setAddresses(newAddresses.sort((a, b) => Number(b.isDefault) - Number(a.isDefault)));
        } else {
          toast.error(res.error || 'ไม่สามารถเพิ่มที่อยู่ได้');
        }
      }
    } catch {
      toast.error('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('ยืนยันการลบที่อยู่นี้หรือไม่')) return;
    try {
      const res = await deleteAddress(id);
      if (res.success) {
        toast.success('ลบที่อยู่เรียบร้อยแล้ว');
        setAddresses(prev => prev.filter(a => a.id !== id));
        // Note: The server handles assigning a new default if the default was deleted.
        // For local state accuracy, reloading the page or re-fetching might be safer, 
        // but we'll do a simple filter for now. A full page reload can be triggered if needed.
        window.location.reload();
      } else {
        toast.error(res.error || 'ไม่สามารถลบที่อยู่ได้');
      }
    } catch {
      toast.error('ไม่สามารถลบที่อยู่ได้');
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      const res = await setDefaultAddress(id);
      if (res.success) {
        toast.success('ตั้งเป็นที่อยู่เริ่มต้นเรียบร้อยแล้ว');
        setAddresses(prev => prev.map(a => ({
          ...a,
          isDefault: a.id === id
        })).sort((a, b) => Number(b.isDefault) - Number(a.isDefault)));
      } else {
        toast.error(res.error || 'ไม่สามารถตั้งเป็นที่อยู่เริ่มต้นได้');
      }
    } catch {
      toast.error('ไม่สามารถตั้งเป็นที่อยู่เริ่มต้นได้');
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-blue-100 bg-gradient-to-br from-brand-blue-50 via-white to-cyan-50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900"><MapPin className="h-5 w-5 text-brand-blue-600" />สมุดที่อยู่จัดส่ง</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">บันทึกและจัดการที่อยู่เพื่อให้ชำระเงินได้รวดเร็วยิ่งขึ้น</p>
        </div>
        <button 
          onClick={openAddModal}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-blue-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-blue-700 sm:w-auto"
        >
          <Plus className="w-4 h-4" /> เพิ่มที่อยู่ใหม่
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
        {addresses.length === 0 ? (
          <div className="col-span-1 md:col-span-2 bg-slate-50 border border-dashed border-slate-300 rounded-xl p-8 text-center flex flex-col items-center">
            <MapPin className="w-8 h-8 text-slate-300 mb-3" />
            <p className="text-slate-500 font-medium mb-1">ยังไม่มีที่อยู่ที่บันทึกไว้</p>
            <p className="text-sm text-slate-400 mb-4">เพิ่มที่อยู่จัดส่งเพื่อความสะดวกในการชำระเงิน</p>
            <button 
              onClick={openAddModal}
              className="px-5 py-2 bg-white border border-slate-300 text-slate-700 hover:text-brand-blue-600 hover:border-brand-blue-500 rounded-lg text-sm font-semibold shadow-sm transition-colors"
            >
              เพิ่มที่อยู่จัดส่ง
            </button>
          </div>
        ) : (
          addresses.map(address => (
            <div key={address.id} className={`relative rounded-2xl border p-4 shadow-sm transition-all sm:p-5 ${address.isDefault ? 'border-brand-blue-300 bg-brand-blue-50/30 ring-1 ring-brand-blue-100' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
              {address.isDefault && (
                <div className="absolute top-4 right-4 flex items-center gap-1 text-xs font-bold text-brand-blue-600 bg-brand-blue-100 px-2.5 py-1 rounded-md">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  ที่อยู่เริ่มต้น
                </div>
              )}
              
              <div className="pr-24">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  {address.recipientName}
                </h3>
                <p className="text-sm text-slate-600 font-mono mt-1 mb-3">{address.phone}</p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {address.fullAddress}<br/>
                  แขวง/ตำบล {address.subDistrict} เขต/อำเภอ {address.district}<br/>
                  {address.province} {address.postalCode}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                {!address.isDefault ? (
                  <button 
                    onClick={() => handleSetDefault(address.id)}
                    className="text-xs font-semibold text-slate-500 hover:text-brand-blue-600 transition-colors"
                  >
                    ตั้งเป็นที่อยู่เริ่มต้น
                  </button>
                ) : <div></div>}
                <div className="flex gap-2">
                  <button 
                    onClick={() => openEditModal(address)}
                    className="p-1.5 text-slate-400 hover:text-brand-blue-600 bg-slate-50 hover:bg-brand-blue-50 rounded-md transition-colors"
                    title="แก้ไขที่อยู่"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDelete(address.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 bg-slate-50 hover:bg-red-50 rounded-md transition-colors"
                    title="ลบที่อยู่"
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
          <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-6">
              <h3 className="font-bold text-lg text-slate-900">
                {editingId ? 'แก้ไขที่อยู่จัดส่ง' : 'เพิ่มที่อยู่จัดส่ง'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto p-4 sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">ชื่อ-นามสกุล *</label>
                  <input required type="text" value={formData.recipientName} onChange={e => setFormData({...formData, recipientName: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">หมายเลขโทรศัพท์ *</label>
                  <input required type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">ที่อยู่ (เลขที่ บ้าน ถนน ซอย) *</label>
                <textarea required rows={2} value={formData.fullAddress} onChange={e => setFormData({...formData, fullAddress: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm"></textarea>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">ตำบล / แขวง *</label>
                  <input required type="text" value={formData.subDistrict} onChange={e => setFormData({...formData, subDistrict: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">อำเภอ / เขต *</label>
                  <input required type="text" value={formData.district} onChange={e => setFormData({...formData, district: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">จังหวัด *</label>
                  <input required type="text" value={formData.province} onChange={e => setFormData({...formData, province: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">รหัสไปรษณีย์ *</label>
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
                    <span className="text-sm font-semibold text-slate-700">ตั้งเป็นที่อยู่จัดส่งเริ่มต้น</span>
                  </label>
                </div>
              )}

              <div className="mt-4 flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end sm:gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="w-full rounded-xl bg-slate-100 px-4 py-3 font-semibold text-slate-600 transition-colors hover:bg-slate-200 sm:w-auto sm:py-2"
                >
                  ยกเลิก
                </button>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-blue-600 px-6 py-3 font-bold text-white transition-colors hover:bg-brand-blue-700 disabled:opacity-50 sm:w-auto sm:py-2"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingId ? 'บันทึกการแก้ไข' : 'เพิ่มที่อยู่'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
