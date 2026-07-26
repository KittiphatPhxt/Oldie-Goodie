'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from '@/i18n/routing';
import Image from 'next/image';
import { Loader2, UploadCloud, MapPin, CreditCard, ChevronRight, CheckCircle2, FileImage, Ticket, XCircle, Plus, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { createOrder } from '@/app/actions/checkout';
import { uploadSlipImage } from '@/app/actions/upload';
import { validateCoupon } from '@/app/actions/coupons';
import { addAddress } from '@/app/actions/address';
import generatePayload from 'promptpay-qr';
import type { Address } from '@prisma/client';
import { toast } from 'sonner';

const PROMPTPAY_NUMBER = process.env.NEXT_PUBLIC_PROMPTPAY_NUMBER || '0640297030';
const BANK_ACCOUNT = {
  bankName: process.env.NEXT_PUBLIC_BANK_NAME || 'ธนาคารกสิกรไทย (Kasikorn Bank)',
  accountName: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME || 'บริษัท โอลดี้ กู๊ดดี้ จำกัด',
  accountNumber: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NUMBER || '221-8-88442-6',
};

interface CartItem {
  id: string;
  quantity: number;
  size: string | null;
  color: string | null;
  product: {
    name: string;
    price: number;
    imageUrl: string | null;
  };
}

export default function CheckoutClient({ cartItems, totalAmount, initialAddresses = [] }: { cartItems: CartItem[], totalAmount: number, initialAddresses?: Address[] }) {
  const router = useRouter();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Addresses
  const [addresses, setAddresses] = useState<Address[]>(initialAddresses);
  const defaultAddressId = addresses.find(a => a.isDefault)?.id || addresses[0]?.id || null;
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(defaultAddressId);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  // Add new address state
  const [newAddress, setNewAddress] = useState({
    recipientName: '',
    phone: '',
    fullAddress: '',
    subDistrict: '',
    district: '',
    province: '',
    postalCode: '',
    isDefault: addresses.length === 0,
  });
  const [isAddingAddress, setIsAddingAddress] = useState(false);

  // Payment Data
  const [paymentMethod, setPaymentMethod] = useState<'BANK_TRANSFER' | 'PROMPTPAY' | null>(null);
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipPreview, setSlipPreview] = useState<string | null>(null);
  const [showSlipSuccessPopup, setShowSlipSuccessPopup] = useState(false);
  const [successOrderId, setSuccessOrderId] = useState<string | null>(null);
  const [popupAmount, setPopupAmount] = useState(0);
  const [showQr, setShowQr] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const isQrActive = showQr && timeLeft > 0;

  // Coupon State
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    description: string | null;
    discountType: string;
    discountValue: number;
    discountAmount: number;
    isFreeShipping: boolean;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const subtotal = totalAmount;
  const shippingFee = appliedCoupon?.isFreeShipping ? 0 : 50;
  const discountAmount = appliedCoupon?.discountAmount || 0;
  const finalTotal = Math.max(0, subtotal + shippingFee - discountAmount);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    setCouponError(null);
    try {
      const res = await validateCoupon(couponInput.trim().toUpperCase(), subtotal);
      if (res.success && res.coupon) {
        setAppliedCoupon(res.coupon);
        setCouponInput('');
      } else {
        setCouponError(res.error || 'โค้ดส่วนลดไม่ถูกต้อง');
        setAppliedCoupon(null);
      }
    } catch {
      setCouponError('เกิดข้อผิดพลาดในการตรวจสอบคูปอง');
    } finally {
      setCouponLoading(false);
    }
  };

  const qrPayload = useMemo(() => {
    if (finalTotal <= 0) return '';
    return generatePayload(PROMPTPAY_NUMBER, { amount: finalTotal });
  }, [finalTotal]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    if (showQr && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [showQr, timeLeft]);

  const handleGenerateQr = () => {
    setShowQr(true);
    setTimeLeft(300); // 5 minutes
  };

  const handlePaymentMethodChange = (method: 'BANK_TRANSFER' | 'PROMPTPAY') => {
    setPaymentMethod(method);
    setShowQr(false);
    setTimeLeft(0);
  };

  const handleSlipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSlipFile(file);
      setSlipPreview(URL.createObjectURL(file));
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAddingAddress(true);
    try {
      const res = await addAddress(newAddress);
      if (res.success && res.address) {
        toast.success('Address added');
        setAddresses(prev => [res.address, ...prev]);
        setSelectedAddressId(res.address.id);
        setIsAddModalOpen(false);
        setNewAddress({
          recipientName: '',
          phone: '',
          fullAddress: '',
          subDistrict: '',
          district: '',
          province: '',
          postalCode: '',
          isDefault: false,
        });
      } else {
        toast.error(res.error || 'Failed to add address');
      }
    } catch {
      toast.error('An error occurred');
    } finally {
      setIsAddingAddress(false);
    }
  };

  const handleNextToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAddressId) {
      alert('Please select a shipping address');
      return;
    }
    setStep(2);
  };

  const handleSubmitOrder = async () => {
    if (!paymentMethod) {
      alert('กรุณาเลือกช่องทางการชำระเงิน (Please select payment method)');
      return;
    }
    if (!slipFile) {
      alert('กรุณาแนบสลิปโอนเงิน (Please upload payment slip)');
      return;
    }
    if (!selectedAddressId) {
      alert('Please select a shipping address');
      return;
    }

    setLoading(true);
    try {
      setPopupAmount(finalTotal);
      // 1. Upload Slip Image
      const formData = new FormData();
      formData.append('image', slipFile);
      
      const uploadRes = await uploadSlipImage(formData);
      if (!uploadRes.success) throw new Error(uploadRes.error);
      
      const slipUrl = uploadRes.url as string;

      // 2. Create Order
      const res = await createOrder({
        addressId: selectedAddressId,
        paymentMethod,
        slipUrl,
        couponCode: appliedCoupon?.code,
      });

      if (res.success) {
        setSuccessOrderId(res.orderId || null);
        setShowSlipSuccessPopup(true);
      } else {
        throw new Error(res.error);
      }

    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error processing order');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0 && !successOrderId) {
    return (
      <div className="text-center py-24">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <button onClick={() => router.push('/')} className="text-brand-blue-500 hover:underline">
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* Left Column: Form & Payment */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Step Indicator */}
        <div className="flex items-center gap-4 text-sm font-medium">
          <div className={`flex items-center gap-2 ${step === 1 ? 'text-brand-blue-600' : 'text-slate-400'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step === 1 ? 'bg-brand-blue-100' : 'bg-slate-100'}`}>1</span>
            Shipping Address
          </div>
          <ChevronRight className="w-4 h-4 text-slate-300" />
          <div className={`flex items-center gap-2 ${step === 2 ? 'text-brand-blue-600' : 'text-slate-400'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step === 2 ? 'bg-brand-blue-100' : 'bg-slate-100'}`}>2</span>
            Payment
          </div>
        </div>

        {/* Step 1: Shipping Address */}
        {step === 1 && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-brand-blue-500" />
                Shipping Information
              </h3>
              {addresses.length > 0 && (
                <button 
                  onClick={() => setIsAddModalOpen(true)}
                  className="text-sm font-medium text-brand-blue-600 hover:text-brand-blue-700 flex items-center gap-1 bg-brand-blue-50 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add Address
                </button>
              )}
            </div>
            
            {addresses.length === 0 ? (
              <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                <MapPin className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 mb-4 font-medium">You don&apos;t have any saved addresses yet.</p>
                <button 
                  onClick={() => setIsAddModalOpen(true)}
                  className="bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-medium px-6 py-2.5 rounded-xl shadow-sm transition-colors"
                >
                  + Add New Address
                </button>
              </div>
            ) : (
              <form onSubmit={handleNextToPayment} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto p-1">
                  {addresses.map(address => (
                    <label 
                      key={address.id} 
                      className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        selectedAddressId === address.id 
                          ? 'border-brand-blue-600 bg-brand-blue-50/50' 
                          : 'border-slate-200 hover:border-brand-blue-300 hover:bg-slate-50'
                      }`}
                    >
                      <input 
                        type="radio" 
                        name="address" 
                        value={address.id}
                        checked={selectedAddressId === address.id}
                        onChange={() => setSelectedAddressId(address.id)}
                        className="absolute top-5 right-5 w-4 h-4 text-brand-blue-600"
                      />
                      <div className="pr-8">
                        <div className="font-bold text-slate-800 flex items-center gap-2">
                          {address.recipientName}
                          {address.isDefault && <span className="bg-slate-200 text-slate-600 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded">Default</span>}
                        </div>
                        <p className="text-sm text-slate-600 font-mono mt-1">{address.phone}</p>
                        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                          {address.fullAddress}<br/>
                          {address.subDistrict}, {address.district}<br/>
                          {address.province} {address.postalCode}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>

              </form>
            )}
          </div>
        )}

        {/* Step 2: Payment */}
        {step === 2 && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-brand-blue-500" />
              Payment Method
            </h3>

            {/* Payment Selection Tabs */}
            <div className="flex gap-4">
              <button 
                onClick={() => handlePaymentMethodChange('PROMPTPAY')}
                className={`flex-1 p-4 rounded-xl border-2 transition ${paymentMethod === 'PROMPTPAY' ? 'border-brand-blue-500 bg-brand-blue-50' : 'border-slate-100 hover:border-slate-200'}`}
              >
                <div className="font-bold text-slate-800">PromptPay QR</div>
                <div className="text-xs text-slate-500">Scan to pay instantly</div>
              </button>
              <button 
                onClick={() => handlePaymentMethodChange('BANK_TRANSFER')}
                className={`flex-1 p-4 rounded-xl border-2 transition ${paymentMethod === 'BANK_TRANSFER' ? 'border-brand-blue-500 bg-brand-blue-50' : 'border-slate-100 hover:border-slate-200'}`}
              >
                <div className="font-bold text-slate-800">Bank Transfer</div>
                <div className="text-xs text-slate-500">Manual transfer via banking app</div>
              </button>
            </div>

            {/* Payment Details */}
            {paymentMethod && (
              <>
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 flex flex-col items-center text-center space-y-4">
                  {paymentMethod === 'PROMPTPAY' ? (
                    <>
                      {!isQrActive ? (
                        <div className="p-8 text-center w-full">
                          <p className="text-slate-600 mb-6 text-sm font-medium">
                            คลิกปุ่มด้านล่างเพื่อสร้างคิวอาร์โค้ดชำระเงิน<br/>
                            <span className="text-xs text-slate-400 mt-1 block">(ระบบจะให้เวลาทำรายการ 5 นาที)</span>
                          </p>
                          <button 
                            type="button" 
                            onClick={handleGenerateQr}
                            className="bg-[#113566] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#1a4a8c] transition shadow-md"
                          >
                            Generate QR Code
                          </button>
                        </div>
                      ) : (
                        <div className="w-full flex flex-col items-center relative">
                          {/* Timer Absolute */}
                          <div className="absolute top-0 right-0 text-rose-500 font-mono font-bold text-sm bg-rose-50 px-2 py-1 rounded-md border border-rose-100 z-10">
                            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                          </div>

                          <div className="bg-white px-9 pt-7 pb-8 shadow-[0_10px_30px_rgba(15,23,42,0.08)] border border-slate-200 flex flex-col items-center w-fit mx-auto">
                            <div className="bg-[#113e68] w-[250px] h-[60px] flex justify-center items-center overflow-hidden">
                              <Image 
                                src="/images/icons/thaiqrcode.png" 
                                alt="Thai QR Payment" 
                                width={250} 
                                height={60} 
                                className="h-full w-full object-contain" 
                              />
                            </div>

                            <div className="mt-3 mb-4 h-[62px] w-[180px] bg-white flex justify-center items-center overflow-hidden">
                              <Image 
                                src="/images/icons/PromptPay-logo.png" 
                                alt="PromptPay Logo" 
                                width={180} 
                                height={62} 
                                className="h-full w-full object-contain scale-[1.45]"
                              />
                            </div>

                            <div className="relative flex items-center justify-center">
                              {qrPayload ? (
                                <QRCodeSVG 
                                  value={qrPayload} 
                                  size={220}
                                  marginSize={0}
                                  bgColor="#ffffff"
                                  fgColor="#000000"
                                />
                              ) : (
                                <div className="w-[220px] h-[220px] flex items-center justify-center bg-slate-100 animate-pulse">Loading...</div>
                              )}
                            </div>
                          </div>

                          {/* Details below graphic */}
                          <div className="text-center w-full px-6 pt-4 mt-2">
                            <p className="font-bold text-3xl mb-1 tracking-tight text-slate-800">฿{finalTotal.toLocaleString()}</p>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-emerald-100 w-full max-w-sm flex flex-col items-center">
                      <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-4 p-3 shadow-sm border border-emerald-100">
                        <Image 
                          src="/images/icons/Kbanklogo.png" 
                          alt="Kasikorn Bank Logo" 
                          width={60} 
                          height={60} 
                          className="object-contain"
                        />
                      </div>
                      <div className="text-center w-full">
                        <p className="font-bold text-lg text-slate-800 mb-4">{BANK_ACCOUNT.bankName}</p>
                        
                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 mb-4">
                          <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Account Number</p>
                          <p className="text-2xl font-mono tracking-widest text-emerald-600 font-bold">{BANK_ACCOUNT.accountNumber}</p>
                        </div>
                        
                        <div className="flex justify-between items-center text-sm mb-4 px-2">
                          <span className="text-slate-500">Account Name:</span>
                          <span className="font-bold text-slate-800">{BANK_ACCOUNT.accountName}</span>
                        </div>
                        
                        <div className="border-t border-slate-100 pt-4 mt-2">
                          <p className="text-sm text-slate-500 mb-1">Amount to pay</p>
                          <p className="font-bold text-2xl text-slate-800">฿{totalAmount.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Upload Slip */}
                <div className="pt-6 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-3">
                    <label className="font-bold text-slate-800 text-base">แนบสลิปโอนเงิน (Upload Slip) <span className="text-red-500">*</span></label>
                  </div>
                  
                  <div className="relative group">
                    <input type="file" accept="image/*" onChange={handleSlipChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                    
                    <div className={`w-full rounded-2xl border-2 border-dashed transition-all duration-200 flex flex-col items-center justify-center overflow-hidden
                      ${slipPreview ? 'border-brand-blue-400 bg-brand-blue-50/50 p-2' : 'border-slate-200 bg-slate-50 hover:bg-brand-blue-50/30 hover:border-brand-blue-300 p-8'}
                    `}>
                      
                      {slipFile ? (
                        <div className="relative w-full rounded-xl bg-white shadow-sm flex items-center justify-center py-4 px-6 group-hover:shadow-md transition-all">
                          <div className="flex flex-col items-center justify-center text-brand-blue-700">
                            <FileImage className="w-10 h-10 mb-2 text-brand-blue-500" />
                            <span className="font-bold text-sm text-center line-clamp-1">{slipFile.name}</span>
                            <span className="text-xs text-brand-blue-500 mt-1 underline">คลิกเพื่อเปลี่ยนไฟล์</span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center text-slate-500 pointer-events-none">
                          <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mb-4 text-brand-blue-500 group-hover:scale-110 group-hover:text-brand-blue-600 transition-transform">
                            <UploadCloud className="w-8 h-8" />
                          </div>
                          <span className="text-base font-bold text-slate-700 mb-1 group-hover:text-brand-blue-700 transition-colors">แตะที่นี่เพื่ออัปโหลดสลิป</span>
                          <span className="text-sm font-medium">รองรับ JPG, PNG (Max 4MB)</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            <div className="pt-6">
              <button type="button" onClick={() => setStep(1)} className="px-6 py-3 font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition flex items-center gap-2">
                Back to Shipping
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Order Summary */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit sticky top-24">
        <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-4">Order Summary</h3>
        
        <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2">
          {cartItems.map(item => (
            <div key={item.id} className="flex gap-4">
              <div className="w-16 h-16 bg-slate-100 rounded-lg relative overflow-hidden flex-shrink-0">
                {item.product.imageUrl && <Image src={item.product.imageUrl} alt={item.product.name} fill className="object-cover" />}
              </div>
              <div className="flex-1 text-sm">
                <p className="font-semibold text-slate-800 line-clamp-2">{item.product.name}</p>
                <div className="text-slate-500 text-xs mt-1">
                  Qty: {item.quantity} 
                  {item.size && ` | Size: ${item.size}`}
                  {item.color && ` | Color: ${item.color}`}
                </div>
              </div>
              <div className="font-bold text-slate-800">
                ฿{(item.product.price * item.quantity).toLocaleString()}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-100 pt-4 space-y-4">
          {/* Coupon Section */}
          {step === 1 && (
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-2 flex items-center gap-1.5">
                <Ticket className="w-4 h-4 text-brand-blue-600" />
                โค้ดส่วนลด (Coupon & Voucher)
              </label>
              {!appliedCoupon ? (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="กรอกรหัสส่วนลด..."
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm uppercase font-bold focus:outline-none focus:border-brand-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={couponLoading || !couponInput.trim()}
                    className="bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition disabled:opacity-50 flex items-center gap-1 shrink-0"
                  >
                    {couponLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    ใช้โค้ด
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg text-emerald-800 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold uppercase tracking-wider">{appliedCoupon.code}</span>
                      <span className="text-xs text-emerald-600 ml-2 block sm:inline">
                        ({appliedCoupon.description || (appliedCoupon.isFreeShipping ? 'ส่งฟรี' : `ลด ฿${appliedCoupon.discountAmount}`)})
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAppliedCoupon(null)}
                    className="text-emerald-600 hover:text-emerald-800 p-1"
                    title="Remove Coupon"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              )}
              {couponError && <p className="text-xs text-rose-500 mt-1.5 font-medium">{couponError}</p>}
            </div>
          )}

          <div className="flex justify-between text-sm text-slate-600">
            <span>Subtotal (ราคาสินค้า)</span>
            <span>฿{subtotal.toLocaleString('th-TH')}</span>
          </div>
          <div className="flex justify-between text-sm text-slate-600">
            <span>Shipping (ค่าจัดส่ง)</span>
            {shippingFee === 0 ? (
              <span className="text-emerald-600 font-bold">ฟรี (Free)</span>
            ) : (
              <span>฿{shippingFee.toLocaleString('th-TH')}</span>
            )}
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-sm text-emerald-600 font-medium">
              <span>Discount (ส่วนลด)</span>
              <span>-฿{discountAmount.toLocaleString('th-TH')}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-xl pt-3 border-t border-slate-100 text-slate-800">
            <span>Total (ยอดสุทธิ)</span>
            <span className="text-brand-blue-600">฿{finalTotal.toLocaleString('th-TH')}</span>
          </div>

          {step === 1 && (
            <div className="pt-4 mt-2">
              <button 
                type="button"
                onClick={handleNextToPayment}
                disabled={!selectedAddressId}
                className="w-full bg-brand-blue-600 text-white py-4 rounded-xl font-bold hover:bg-brand-blue-700 transition disabled:opacity-50 text-lg shadow-md hover:shadow-lg focus:ring-4 focus:ring-brand-blue-500/20"
              >
                Continue to Payment
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="pt-4 mt-2">
              <button 
                onClick={handleSubmitOrder}
                disabled={loading || !slipFile}
                className="w-full bg-brand-blue-600 text-white py-4 rounded-xl font-bold hover:bg-brand-blue-700 transition disabled:opacity-50 flex justify-center items-center gap-2 shadow-md hover:shadow-lg focus:ring-4 focus:ring-brand-blue-500/20 text-lg"
              >
                {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                {loading ? 'Processing...' : 'Place Order'}
              </button>
              {!slipFile && (
                <p className="text-center text-xs text-rose-500 mt-3 font-medium">
                  * กรุณาแนบสลิปโอนเงินเพื่อยืนยันคำสั่งซื้อ
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Slip Success Popup */}
      {showSlipSuccessPopup && (
        <div className="fixed inset-0 z-[200] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-8 shadow-2xl flex flex-col items-center text-center animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-5 border border-emerald-100 shadow-sm">
              <CheckCircle2 className="w-10 h-10 text-emerald-500" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-800 mb-2">ชำระเงินสำเร็จ!</h3>
            <div className="bg-slate-50 w-full rounded-2xl py-4 my-4 border border-slate-100">
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">ยอดชำระเงิน</p>
              <p className="text-3xl font-extrabold text-brand-blue-600">฿{popupAmount.toLocaleString()}</p>
            </div>
            <p className="text-sm text-slate-500 mb-6 px-2 leading-relaxed">
              คำสั่งซื้อของคุณได้รับการยืนยันเรียบร้อยแล้ว<br/>เรากำลังดำเนินการตรวจสอบการชำระเงิน
            </p>
            <button 
              onClick={() => {
                setShowSlipSuccessPopup(false);
                if (successOrderId) {
                  router.push(`/checkout/success?orderId=${successOrderId}`);
                }
              }}
              className="w-full py-3.5 bg-brand-blue-600 text-white rounded-xl font-bold hover:bg-brand-blue-700 hover:shadow-lg transition-all focus:ring-4 focus:ring-brand-blue-500/20"
            >
              ตกลง (OK)
            </button>
          </div>
        </div>
      )}

      {/* Add Address Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900">Add New Address</h3>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddAddress} className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Full Name *</label>
                  <input required type="text" value={newAddress.recipientName} onChange={e => setNewAddress({...newAddress, recipientName: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Phone Number *</label>
                  <input required type="tel" value={newAddress.phone} onChange={e => setNewAddress({...newAddress, phone: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Address (House No., Street, Soi) *</label>
                <textarea required rows={2} value={newAddress.fullAddress} onChange={e => setNewAddress({...newAddress, fullAddress: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm"></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Sub-district / แขวง *</label>
                  <input required type="text" value={newAddress.subDistrict} onChange={e => setNewAddress({...newAddress, subDistrict: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">District / เขต *</label>
                  <input required type="text" value={newAddress.district} onChange={e => setNewAddress({...newAddress, district: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Province / จังหวัด *</label>
                  <input required type="text" value={newAddress.province} onChange={e => setNewAddress({...newAddress, province: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Postal Code *</label>
                  <input required type="text" value={newAddress.postalCode} onChange={e => setNewAddress({...newAddress, postalCode: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
              </div>

              {addresses.length > 0 && (
                <div className="pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={newAddress.isDefault}
                      onChange={e => setNewAddress({...newAddress, isDefault: e.target.checked})}
                      className="w-4 h-4 text-brand-blue-600 rounded border-slate-300 focus:ring-brand-blue-500"
                    />
                    <span className="text-sm font-semibold text-slate-700">Set as default shipping address</span>
                  </label>
                </div>
              )}

              <div className="pt-4 mt-4 border-t border-slate-100 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isAddingAddress}
                  className="px-6 py-2 bg-brand-blue-600 text-white font-bold rounded-lg hover:bg-brand-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {isAddingAddress && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
