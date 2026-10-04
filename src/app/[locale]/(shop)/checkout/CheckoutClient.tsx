'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from '@/i18n/routing';
import Image from 'next/image';
import { ArrowLeft, Loader2, UploadCloud, MapPin, CreditCard, ChevronRight, CheckCircle2, FileImage, Ticket, XCircle, Plus, X, AlertTriangle, Download, ExternalLink } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { createOrder, verifyPaymentSlip } from '@/app/actions/checkout';
import { uploadSlipImage } from '@/app/actions/upload';
import { validateCoupon, getMyCoupons } from '@/app/actions/coupons';
import { addAddress } from '@/app/actions/address';
import generatePayload from 'promptpay-qr';
import type { Address } from '@prisma/client';
import { toast } from 'sonner';

const PROMPTPAY_NUMBER = process.env.NEXT_PUBLIC_PROMPTPAY_NUMBER || '0640297030';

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
  const paymentMethod = 'PROMPTPAY' as const;
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipPreview, setSlipPreview] = useState<string | null>(null);
  const [showSlipSuccessPopup, setShowSlipSuccessPopup] = useState(false);
  const [successOrderId, setSuccessOrderId] = useState<string | null>(null);
  const [verificationSummary, setVerificationSummary] = useState('');
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [verifiedSlipUrl, setVerifiedSlipUrl] = useState<string | null>(null);
  const [checkingSlip, setCheckingSlip] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [popupAmount, setPopupAmount] = useState(0);
  const [showQr, setShowQr] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [savingQr, setSavingQr] = useState(false);
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);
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

  // My Vouchers Selector Modal State
  const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [myVouchers, setMyVouchers] = useState<any[]>([]);
  const [loadingMyVouchers, setLoadingMyVouchers] = useState(false);

  const subtotal = totalAmount;
  const shippingFee = appliedCoupon?.isFreeShipping ? 0 : 50;
  const discountAmount = appliedCoupon?.discountAmount || 0;
  const finalTotal = Math.max(0, subtotal + shippingFee - discountAmount);

  const applyCouponCode = async (code: string) => {
    setCouponLoading(true);
    setCouponError(null);
    try {
      const res = await validateCoupon(code.trim().toUpperCase());
      if (res.success && 'coupon' in res) {
        setAppliedCoupon(res.coupon);
        setCouponInput('');
        setVerificationId(null);
        setVerifiedSlipUrl(null);
        setVerificationSummary('');
        setIsVoucherModalOpen(false);
        toast.success(`ใช้โค้ดส่วนลด "${res.coupon.code}" สำเร็จ!`);
      } else {
        setCouponError(res.error || 'โค้ดส่วนลดไม่ถูกต้อง');
        toast.error(res.error || 'ไม่สามารถใช้โค้ดส่วนลดนี้ได้');
      }
    } catch {
      setCouponError('เกิดข้อผิดพลาดในการตรวจสอบคูปอง');
      toast.error('เกิดข้อผิดพลาดในการตรวจสอบคูปอง');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleOpenVoucherModal = async () => {
    setIsVoucherModalOpen(true);
    setLoadingMyVouchers(true);
    try {
      const res = await getMyCoupons();
      if (res.success) {
        setMyVouchers(res.coupons);
      }
    } catch {
      // ignore
    } finally {
      setLoadingMyVouchers(false);
    }
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    await applyCouponCode(couponInput);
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

  const handleSlipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSlipFile(file);
      setSlipPreview(URL.createObjectURL(file));
      setPaymentError(null);
      setVerificationId(null);
      setVerifiedSlipUrl(null);
      setVerificationSummary('');
    }
  };

  const handleSaveQrCode = () => {
    const qrCanvas = qrCanvasRef.current;
    if (!qrCanvas || !qrPayload) {
      toast.error('ยังไม่สามารถบันทึกคิวอาร์โค้ดได้ กรุณาสร้างคิวอาร์โค้ดใหม่อีกครั้ง');
      return;
    }

    setSavingQr(true);

    try {
      const outputCanvas = document.createElement('canvas');
      outputCanvas.width = 900;
      outputCanvas.height = 1120;
      const context = outputCanvas.getContext('2d');

      if (!context) {
        throw new Error('ไม่สามารถสร้างไฟล์รูปภาพได้');
      }

      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, outputCanvas.width, outputCanvas.height);

      context.fillStyle = '#113e68';
      context.fillRect(0, 0, outputCanvas.width, 190);

      context.fillStyle = '#ffffff';
      context.textAlign = 'center';
      context.font = '700 48px "Noto Sans Thai", Arial, sans-serif';
      context.fillText('Oldie Goodie', outputCanvas.width / 2, 76);
      context.font = '600 30px "Noto Sans Thai", Arial, sans-serif';
      context.fillText('ชำระเงินด้วยพร้อมเพย์', outputCanvas.width / 2, 132);

      context.drawImage(qrCanvas, 130, 230, 640, 640);

      context.fillStyle = '#0f172a';
      context.font = '700 34px "Noto Sans Thai", Arial, sans-serif';
      context.fillText('ยอดชำระ', outputCanvas.width / 2, 930);
      context.font = '800 58px "Noto Sans Thai", Arial, sans-serif';
      context.fillText(`฿${finalTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}`, outputCanvas.width / 2, 1000);

      context.fillStyle = '#64748b';
      context.font = '500 23px "Noto Sans Thai", Arial, sans-serif';
      context.fillText('กรุณาตรวจสอบยอดเงินก่อนยืนยันการชำระเงิน', outputCanvas.width / 2, 1060);

      outputCanvas.toBlob((blob) => {
        if (!blob) {
          toast.error('ไม่สามารถสร้างไฟล์รูปภาพได้ กรุณาลองใหม่อีกครั้ง');
          setSavingQr(false);
          return;
        }

        const downloadUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = `คิวอาร์พร้อมเพย์-Oldie-Goodie-${finalTotal.toFixed(2)}.png`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(downloadUrl);
        setSavingQr(false);
        toast.success('บันทึกรูปคิวอาร์โค้ดเรียบร้อยแล้ว');
      }, 'image/png');
    } catch {
      setSavingQr(false);
      toast.error('ไม่สามารถบันทึกรูปคิวอาร์โค้ดได้ กรุณาลองใหม่อีกครั้ง');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAddingAddress(true);
    try {
      const res = await addAddress(newAddress);
      if (res.success && res.address) {
        toast.success('เพิ่มที่อยู่จัดส่งเรียบร้อยแล้ว');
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
        toast.error(res.error || 'ไม่สามารถเพิ่มที่อยู่จัดส่งได้');
      }
    } catch {
      toast.error('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsAddingAddress(false);
    }
  };

  const handleNextToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAddressId) {
      alert('กรุณาเลือกที่อยู่จัดส่ง');
      return;
    }
    setStep(2);
    window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  };

  const handleBackToAddress = () => {
    setStep(1);
    window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  };

  const handleVerifySlip = async () => {
    if (!slipFile) {
      setPaymentError('กรุณาแนบหลักฐานการชำระเงินก่อนยืนยันคำสั่งซื้อ');
      return;
    }

    setCheckingSlip(true);
    setPaymentError(null);
    try {
      let slipUrl = verifiedSlipUrl;
      if (!slipUrl) {
        const formData = new FormData();
        formData.append('image', slipFile);
        const uploadRes = await uploadSlipImage(formData);
        if (!uploadRes.success) throw new Error(uploadRes.error);
        slipUrl = uploadRes.url as string;
        setVerifiedSlipUrl(slipUrl);
      }

      const res = await verifyPaymentSlip({
        slipUrl,
        couponCode: appliedCoupon?.code,
      });

      if (res.success && res.verificationId && res.message) {
        setVerificationId(res.verificationId);
        setVerificationSummary(res.message);
        toast.success('หลักฐานการชำระเงินผ่านการตรวจสอบเบื้องต้นแล้ว');
      } else {
        throw new Error(res.error);
      }
    } catch (err: unknown) {
      const message = err instanceof Error
        ? err.message
        : 'ไม่สามารถตรวจสอบหลักฐานการชำระเงินได้ กรุณาลองใหม่อีกครั้ง';
      setVerificationId(null);
      setVerificationSummary('');
      setPaymentError(message);
      toast.error('หลักฐานการชำระเงินยังไม่ผ่านการตรวจสอบ');
      window.requestAnimationFrame(() => {
        document.getElementById('payment-verification-error')?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      });
    } finally {
      setCheckingSlip(false);
    }
  };

  const handleSubmitOrder = async () => {
    if (!verificationId) {
      setPaymentError('กรุณากดยืนยันสลิปและรอให้ระบบตรวจสอบผ่านก่อนยืนยันคำสั่งซื้อ');
      return;
    }
    if (!selectedAddressId) {
      alert('กรุณาเลือกที่อยู่จัดส่ง');
      return;
    }

    setLoading(true);
    setPaymentError(null);
    try {
      setPopupAmount(finalTotal);
      const res = await createOrder({
        addressId: selectedAddressId,
        verificationId,
        couponCode: appliedCoupon?.code,
      });

      if (res.success) {
        setSuccessOrderId(res.orderId || null);
        setVerificationSummary(res.aiVerificationMessage || 'หลักฐานการชำระเงินผ่านการตรวจสอบเบื้องต้นแล้ว');
        setShowSlipSuccessPopup(true);
      } else {
        throw new Error(res.error);
      }
    } catch (err: unknown) {
      const message = err instanceof Error
        ? err.message
        : 'ไม่สามารถยืนยันคำสั่งซื้อได้ กรุณาลองใหม่อีกครั้ง';
      setPaymentError(message);
      toast.error('ไม่สามารถยืนยันคำสั่งซื้อได้');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0 && !successOrderId) {
    return (
      <div className="text-center py-24">
        <h2 className="text-2xl font-bold mb-4">ตะกร้าสินค้าของท่านว่างอยู่</h2>
        <button onClick={() => router.push('/')} className="text-brand-blue-500 hover:underline">
          เลือกซื้อสินค้าต่อ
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
            ที่อยู่จัดส่ง
          </div>
          <ChevronRight className="w-4 h-4 text-slate-300" />
          <div className={`flex items-center gap-2 ${step === 2 ? 'text-brand-blue-600' : 'text-slate-400'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step === 2 ? 'bg-brand-blue-100' : 'bg-slate-100'}`}>2</span>
            การชำระเงิน
          </div>
        </div>

        {/* Step 1: Shipping Address */}
        {step === 1 && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-brand-blue-500" />
                ข้อมูลการจัดส่ง
              </h3>
              {addresses.length > 0 && (
                <button 
                  onClick={() => setIsAddModalOpen(true)}
                  className="text-sm font-medium text-brand-blue-600 hover:text-brand-blue-700 flex items-center gap-1 bg-brand-blue-50 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" /> เพิ่มที่อยู่
                </button>
              )}
            </div>
            
            {addresses.length === 0 ? (
              <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                <MapPin className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 mb-4 font-medium">ท่านยังไม่มีที่อยู่จัดส่งที่บันทึกไว้</p>
                <button 
                  onClick={() => setIsAddModalOpen(true)}
                  className="bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-medium px-6 py-2.5 rounded-xl shadow-sm transition-colors"
                >
                  + เพิ่มที่อยู่ใหม่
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
                          {address.isDefault && <span className="bg-slate-200 text-slate-600 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded">ค่าเริ่มต้น</span>}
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
          <div className="space-y-5 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800">
                <CreditCard className="h-5 w-5 text-brand-blue-500" />
                วิธีการชำระเงิน
              </h3>
              <button
                type="button"
                onClick={handleBackToAddress}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-bold text-sky-700 transition-colors hover:bg-sky-100 focus:outline-none focus:ring-4 focus:ring-sky-500/15"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                กลับไปเลือกที่อยู่
              </button>
            </div>

            <div className="rounded-xl border border-sky-200 bg-sky-50 p-4">
              <div className="font-bold text-slate-800">ชำระเงินด้วยพร้อมเพย์คิวอาร์</div>
              <div className="mt-1 text-sm text-slate-600">สแกนคิวอาร์โค้ดตามยอดคำสั่งซื้อ แล้วแนบสลิปเพื่อให้ระบบช่วยตรวจสอบ</div>
            </div>

            {/* Payment Details */}
            {paymentMethod && (
              <>
                <div className="flex min-w-0 flex-col items-center space-y-4 overflow-hidden rounded-xl border border-slate-100 bg-slate-50 px-2 py-4 text-center sm:p-6">
                  <>
                      {!isQrActive ? (
                        <div className="w-full p-4 text-center sm:p-8">
                          <p className="text-slate-600 mb-6 text-sm font-medium">
                            คลิกปุ่มด้านล่างเพื่อสร้างคิวอาร์โค้ดชำระเงิน<br/>
                            <span className="text-xs text-slate-400 mt-1 block">(ระบบจะให้เวลาทำรายการ 5 นาที)</span>
                          </p>
                          <button 
                            type="button" 
                            onClick={handleGenerateQr}
                            className="bg-[#113566] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#1a4a8c] transition shadow-md"
                          >
                            สร้างคิวอาร์โค้ดชำระเงิน
                          </button>
                        </div>
                      ) : (
                        <div className="w-full flex flex-col items-center relative">
                          {/* Timer Absolute */}
                          <div className="absolute top-0 right-0 text-rose-500 font-mono font-bold text-sm bg-rose-50 px-2 py-1 rounded-md border border-rose-100 z-10">
                            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                          </div>

                          <div className="mx-auto flex w-full max-w-[324px] flex-col items-center border border-slate-200 bg-white px-4 pb-6 pt-7 shadow-[0_10px_30px_rgba(15,23,42,0.08)] sm:px-9 sm:pb-8">
                            <div className="flex h-[60px] w-full max-w-[250px] items-center justify-center overflow-hidden bg-[#113e68]">
                              <Image 
                                src="/images/icons/thaiqrcode.png" 
                                alt="คิวอาร์โค้ดสำหรับชำระเงิน"
                                width={250} 
                                height={60} 
                                className="h-full w-full object-contain" 
                              />
                            </div>

                            <div className="mb-4 mt-3 flex h-[62px] w-full max-w-[180px] items-center justify-center overflow-hidden bg-white">
                              <Image 
                                src="/images/icons/PromptPay-logo.png" 
                                alt="ตราสัญลักษณ์พร้อมเพย์"
                                width={180} 
                                height={62} 
                                className="h-full w-full object-contain scale-[1.45]"
                              />
                            </div>

                            <div className="relative flex aspect-square w-full max-w-[220px] items-center justify-center">
                              {qrPayload ? (
                                <QRCodeCanvas
                                  ref={qrCanvasRef}
                                  value={qrPayload} 
                                  size={440}
                                  marginSize={4}
                                  bgColor="#ffffff"
                                  fgColor="#000000"
                                  className="block max-w-full"
                                  style={{ width: '100%', height: 'auto' }}
                                />
                              ) : (
                                <div className="flex h-full w-full animate-pulse items-center justify-center bg-slate-100">กำลังโหลด...</div>
                              )}
                            </div>
                          </div>

                          {/* Details below graphic */}
                          <div className="mt-2 w-full px-1 pt-4 text-center sm:px-6">
                            <p className="font-bold text-3xl mb-1 tracking-tight text-slate-800">฿{finalTotal.toLocaleString()}</p>
                            <button
                              type="button"
                              onClick={handleSaveQrCode}
                              disabled={savingQr}
                              className="mx-auto mt-3 inline-flex w-full max-w-xs items-center justify-center gap-2 rounded-xl border border-sky-200 bg-white px-4 py-3 text-sm font-bold text-sky-700 shadow-sm transition-colors hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {savingQr ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                              {savingQr ? 'กำลังบันทึกรูปภาพ...' : 'บันทึกรูปคิวอาร์โค้ด'}
                            </button>
                            <p className="mt-2 text-xs text-slate-500">รูปคิวอาร์โค้ดนี้ใช้สำหรับยอดชำระปัจจุบันเท่านั้น</p>
                          </div>
                        </div>
                      )}
                  </>
                </div>

                {/* Upload Slip */}
                <div className="border-t border-slate-100 pt-5">
                  <div className="flex items-center justify-between mb-3">
                    <label className="font-bold text-slate-800 text-base">แนบหลักฐานการโอนเงิน <span className="text-red-500">*</span></label>
                  </div>
                  
                  <div className="group relative">
                    <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={handleSlipChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                    
                    <div className={`flex min-h-28 w-full flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition-all duration-200
                      ${slipPreview ? 'border-brand-blue-300 bg-brand-blue-50/50 p-2' : 'border-slate-200 bg-slate-50 p-4 hover:border-brand-blue-300 hover:bg-brand-blue-50/30'}
                    `}>
                      
                      {slipFile ? (
                        <div className="relative flex w-full items-center gap-3 rounded-lg bg-white px-4 py-3 shadow-sm transition-all group-hover:shadow-md">
                          <div className="rounded-lg bg-sky-50 p-2 text-brand-blue-600">
                            <FileImage className="h-6 w-6" />
                          </div>
                          <div className="min-w-0 text-left">
                            <span className="block truncate text-sm font-bold text-slate-800">{slipFile.name}</span>
                            <span className="mt-0.5 block text-xs text-brand-blue-600 underline">แตะเพื่อเปลี่ยนไฟล์</span>
                          </div>
                        </div>
                      ) : (
                        <div className="pointer-events-none flex flex-col items-center text-slate-500">
                          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-blue-500 shadow-sm transition-transform group-hover:scale-105 group-hover:text-brand-blue-600">
                            <UploadCloud className="h-5 w-5" />
                          </div>
                          <span className="text-sm font-bold text-slate-700 transition-colors group-hover:text-brand-blue-700">แตะเพื่อเลือกไฟล์สลิป</span>
                          <span className="mt-1 text-center text-xs font-medium">JPG, PNG หรือ WEBP ไม่เกิน 4 เมกะไบต์</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleVerifySlip}
                    disabled={!slipFile || checkingSlip || Boolean(verificationId)}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-sky-600 bg-sky-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {checkingSlip ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : verificationId ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <FileImage className="h-4 w-4" />
                    )}
                    {checkingSlip
                      ? 'กำลังตรวจสอบหลักฐานการชำระเงิน...'
                      : verificationId
                        ? 'หลักฐานผ่านการตรวจสอบแล้ว'
                        : 'ยืนยันสลิปและตรวจสอบ'}
                  </button>
                </div>
                {verificationId && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-left" role="status">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                      <div>
                        <p className="text-sm font-bold text-emerald-800">ตรวจสอบหลักฐานเรียบร้อยแล้ว</p>
                        <p className="mt-1 text-xs leading-relaxed text-emerald-700">{verificationSummary}</p>
                      </div>
                    </div>
                  </div>
                )}
                {paymentError && (
                  <div
                    id="payment-verification-error"
                    role="alert"
                    aria-live="assertive"
                    className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-left shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 rounded-full bg-rose-100 p-2 text-rose-600">
                        <AlertTriangle className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-rose-800">ไม่สามารถยืนยันการชำระเงินได้</p>
                        <p className="mt-1 text-sm leading-relaxed text-rose-700">{paymentError}</p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Right Column: Order Summary */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit sticky top-24">
        <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-4">สรุปรายการสั่งซื้อ</h3>
        
        <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2">
          {cartItems.map(item => (
            <div key={item.id} className="flex gap-4">
              <div className="w-16 h-16 bg-slate-100 rounded-lg relative overflow-hidden flex-shrink-0">
                {item.product.imageUrl && <Image src={item.product.imageUrl} alt={item.product.name} fill className="object-cover" />}
              </div>
              <div className="flex-1 text-sm">
                <p className="font-semibold text-slate-800 line-clamp-2">{item.product.name}</p>
                <div className="text-slate-500 text-xs mt-1">
                  จำนวน: {item.quantity}
                  {item.size && ` | ขนาด: ${item.size}`}
                  {item.color && ` | สี: ${item.color}`}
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
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-700 uppercase flex items-center gap-1.5">
                  <Ticket className="w-4 h-4 text-brand-blue-600" />
                  โค้ดส่วนลด
                </label>
                <button
                  type="button"
                  onClick={handleOpenVoucherModal}
                  className="text-xs font-bold text-brand-blue-600 hover:text-brand-blue-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Ticket className="w-3.5 h-3.5" />
                  <span>เลือกคูปองของฉัน</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>

              {!appliedCoupon ? (
                <div>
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
                      className="bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition disabled:opacity-50 flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      {couponLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      ใช้โค้ด
                    </button>
                  </form>
                  <button
                    type="button"
                    onClick={handleOpenVoucherModal}
                    className="mt-2 w-full py-1.5 px-3 bg-white hover:bg-brand-blue-50/50 text-slate-700 hover:text-brand-blue-700 text-xs font-medium rounded-lg border border-slate-200 transition flex items-center justify-between cursor-pointer shadow-2xs"
                  >
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <Ticket className="w-3.5 h-3.5 text-amber-500" />
                      <span>เลือกจากคูปองที่คุณกดรับไว้</span>
                    </span>
                    <span className="text-brand-blue-600 font-bold flex items-center">
                      เลือกดู <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </div>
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
                    onClick={() => {
                      setAppliedCoupon(null);
                      setVerificationId(null);
                      setVerifiedSlipUrl(null);
                      setVerificationSummary('');
                    }}
                    className="text-emerald-600 hover:text-emerald-800 p-1"
                    title="นำคูปองออก"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              )}
              {couponError && <p className="text-xs text-rose-500 mt-1.5 font-medium">{couponError}</p>}
            </div>
          )}

          <div className="flex justify-between text-sm text-slate-600">
            <span>ยอดรวมสินค้า</span>
            <span>฿{subtotal.toLocaleString('th-TH')}</span>
          </div>
          <div className="flex justify-between text-sm text-slate-600">
            <span>ค่าจัดส่ง</span>
            {shippingFee === 0 ? (
              <span className="text-emerald-600 font-bold">ฟรี</span>
            ) : (
              <span>฿{shippingFee.toLocaleString('th-TH')}</span>
            )}
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-sm text-emerald-600 font-medium">
              <span>ส่วนลด</span>
              <span>-฿{discountAmount.toLocaleString('th-TH')}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-xl pt-3 border-t border-slate-100 text-slate-800">
            <span>ยอดรวมสุทธิ</span>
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
                ดำเนินการชำระเงิน
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="pt-4 mt-2">
              <button 
                onClick={handleSubmitOrder}
                disabled={loading || !verificationId || checkingSlip}
                className="w-full bg-brand-blue-600 text-white py-4 rounded-xl font-bold hover:bg-brand-blue-700 transition disabled:opacity-50 flex justify-center items-center gap-2 shadow-md hover:shadow-lg focus:ring-4 focus:ring-brand-blue-500/20 text-lg"
              >
                {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                {loading
                  ? 'กำลังยืนยันคำสั่งซื้อ...'
                  : verificationId
                    ? 'ยืนยันคำสั่งซื้อ'
                    : 'กรุณาตรวจสอบสลิปก่อน'}
              </button>
              {!verificationId && (
                <p className="mt-3 text-center text-xs font-medium text-slate-500">
                  กรุณาแนบสลิปและกดปุ่ม “ยืนยันสลิปและตรวจสอบ”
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
              คำสั่งซื้อของท่านได้รับการบันทึกเรียบร้อยแล้ว            </p>
            <button 
              onClick={() => {
                setShowSlipSuccessPopup(false);
                if (successOrderId) {
                  router.push(`/checkout/success?orderId=${successOrderId}`);
                }
              }}
              className="w-full py-3.5 bg-brand-blue-600 text-white rounded-xl font-bold hover:bg-brand-blue-700 hover:shadow-lg transition-all focus:ring-4 focus:ring-brand-blue-500/20"
            >
              ตกลง
            </button>
          </div>
        </div>
      )}

      {/* Add Address Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900">เพิ่มที่อยู่ใหม่</h3>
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
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">ชื่อ-นามสกุล *</label>
                  <input required type="text" value={newAddress.recipientName} onChange={e => setNewAddress({...newAddress, recipientName: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">หมายเลขโทรศัพท์ *</label>
                  <input required type="tel" value={newAddress.phone} onChange={e => setNewAddress({...newAddress, phone: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">ที่อยู่ (เลขที่ บ้าน ถนน ซอย) *</label>
                <textarea required rows={2} value={newAddress.fullAddress} onChange={e => setNewAddress({...newAddress, fullAddress: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm"></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">ตำบล / แขวง *</label>
                  <input required type="text" value={newAddress.subDistrict} onChange={e => setNewAddress({...newAddress, subDistrict: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">อำเภอ / เขต *</label>
                  <input required type="text" value={newAddress.district} onChange={e => setNewAddress({...newAddress, district: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">จังหวัด *</label>
                  <input required type="text" value={newAddress.province} onChange={e => setNewAddress({...newAddress, province: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-brand-blue-500 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">รหัสไปรษณีย์ *</label>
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
                    <span className="text-sm font-semibold text-slate-700">ตั้งเป็นที่อยู่จัดส่งเริ่มต้น</span>
                  </label>
                </div>
              )}

              <div className="pt-4 mt-4 border-t border-slate-100 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  ยกเลิก
                </button>
                <button 
                  type="submit" 
                  disabled={isAddingAddress}
                  className="px-6 py-2 bg-brand-blue-600 text-white font-bold rounded-lg hover:bg-brand-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {isAddingAddress && <Loader2 className="w-4 h-4 animate-spin" />}
                  บันทึกที่อยู่
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Voucher Selector Modal */}
      {isVoucherModalOpen && (
        <div 
          onClick={() => setIsVoucherModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div 
            onClick={e => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-200"
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-brand-blue-50 text-brand-blue-600">
                  <Ticket className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">เลือกโค้ดส่วนลดของฉัน</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    ยอดสั่งซื้อปัจจุบัน: <span className="font-bold text-slate-800">฿{subtotal.toLocaleString()}</span>
                  </p>
                </div>
              </div>
              <button 
                type="button" 
                onClick={() => setIsVoucherModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Vouchers List */}
            <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-3">
              {loadingMyVouchers ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-2">
                  <Loader2 className="w-6 h-6 animate-spin text-brand-blue-600" />
                  <span className="text-xs">กำลังโหลดคูปองของคุณ...</span>
                </div>
              ) : myVouchers.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
                    <Ticket className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-slate-800 text-sm">คุณยังไม่มีคูปองที่เก็บไว้</h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                    ไปที่ศูนย์รวมคูปองเพื่อกดรับโค้ดส่วนลดและโค้ดส่งฟรีก่อนสั่งซื้อได้เลย
                  </p>
                  <a
                    href="/coupons"
                    target="_blank"
                    className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-blue-600 text-white font-bold text-xs shadow-xs hover:bg-brand-blue-700 transition"
                  >
                    <span>ไปเก็บคูปองส่วนลด</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : (
                myVouchers
                  .filter(item => !item.isUsed && !item.status.isExpired)
                  .map(item => {
                    const coupon = item.coupon;
                    const isFreeShip = coupon.discountType === 'FREE_SHIPPING';
                    const isPercent = coupon.discountType === 'PERCENTAGE';
                    const isEligible = subtotal >= coupon.minSpend;
                    const isCurrentlyApplied = appliedCoupon?.code === coupon.code;
                    const diff = Math.max(0, coupon.minSpend - subtotal);

                    return (
                      <div
                        key={item.id}
                        className={`relative rounded-xl border p-3.5 flex items-center justify-between gap-3 transition-all ${
                          isCurrentlyApplied
                            ? 'border-emerald-400 bg-emerald-50/40 ring-2 ring-emerald-400/20'
                            : isEligible
                            ? 'border-slate-200 bg-white hover:border-brand-blue-300 shadow-2xs'
                            : 'border-slate-200 bg-slate-50/70 opacity-60'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center text-white shrink-0 font-black text-center ${
                              isFreeShip
                                ? 'bg-gradient-to-br from-emerald-500 to-teal-600'
                                : isPercent
                                ? 'bg-gradient-to-br from-indigo-500 to-brand-blue-600'
                                : 'bg-gradient-to-br from-amber-500 to-orange-500'
                            }`}
                          >
                            {isFreeShip ? (
                              <span className="text-[11px] leading-tight font-extrabold">ส่งฟรี</span>
                            ) : (
                              <span className="text-xs leading-tight">
                                {isPercent ? `${coupon.discountValue}%` : `฿${coupon.discountValue}`}
                              </span>
                            )}
                            <span className="text-[8px] font-medium opacity-90">โค้ดลด</span>
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded">
                                {coupon.code}
                              </span>
                              {item.status.isExpiringSoon && (
                                <span className="text-[9px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded-full">
                                  ใกล้หมดอายุ
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-semibold text-slate-800 truncate mt-0.5">
                              {coupon.description || (isFreeShip ? 'จัดส่งฟรีทั่วประเทศ' : `ส่วนลด ฿${coupon.discountValue}`)}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {coupon.minSpend > 0 ? `ขั้นต่ำ ฿${coupon.minSpend.toLocaleString()}` : 'ไม่มีขั้นต่ำ'}
                              {!isEligible && (
                                <span className="text-amber-600 font-medium ml-1">
                                  (ซื้อเพิ่มอีก ฿{diff.toLocaleString()})
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {isCurrentlyApplied ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              ใช้อยู่
                            </span>
                          ) : isEligible ? (
                            <button
                              type="button"
                              onClick={() => applyCouponCode(coupon.code)}
                              disabled={couponLoading}
                              className="px-3.5 py-1.5 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold text-xs shadow-2xs transition-all cursor-pointer"
                            >
                              ใช้โค้ดนี้
                            </button>
                          ) : (
                            <span className="text-[11px] font-medium text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                              ยังไม่ถึงขั้นต่ำ
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3 sm:p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs">
              <a
                href="/coupons"
                target="_blank"
                className="text-brand-blue-600 hover:text-brand-blue-700 font-bold flex items-center gap-1"
              >
                <Ticket className="w-3.5 h-3.5" />
                <span>ไปเก็บโค้ดเพิ่มที่ศูนย์รวมคูปอง</span>
                <ChevronRight className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={() => setIsVoucherModalOpen(false)}
                className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-800 cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
