'use client';

import { useState, useRef } from 'react';
import { Camera, Mail, Phone, User, CheckCircle2, Plus, Edit2, Copy, KeyRound, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { updateProfile } from '@/app/actions/profile';
import { uploadProfileImage } from '@/app/actions/upload';
import { changePassword } from '@/app/actions/auth';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

interface ProfileClientProps {
  user?: {
    id?: string;
    name?: string | null;
    email?: string | null;
    username?: string | null;
    image?: string | null;
    phone?: string | null;
  };
}

export default function ProfileClient({ user }: ProfileClientProps) {
  const router = useRouter();
  const { update: updateSession } = useSession();
  
  const defaultUsername = user?.username || user?.name?.toLowerCase().replace(/\s+/g, '') || 'Oldie_user00000';
  
  const [username, setUsername] = useState(defaultUsername);
  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(user?.image || '');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  
  const [isEditingPassword, setIsEditingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      toast.error('ขนาดไฟล์ต้องไม่เกิน 4 เมกะไบต์');
      return;
    }

    setIsUploadingPhoto(true);
    
    try {
      const formData = new FormData();
      formData.append('image', file);
      
      const res = await uploadProfileImage(formData);
      
      if (res.success && res.url) {
        setAvatarUrl(res.url);
        // Automatically save to database so user doesn't have to click Save Changes manually
        await updateProfile({
          name: fullName,
          username,
          phone,
          image: res.url
        });
        await updateSession({ user: { name: fullName, username, image: res.url } });
        router.refresh();
        toast.success('อัปโหลดและบันทึกรูปโปรไฟล์เรียบร้อยแล้ว');
      } else {
        toast.error(res.error || 'ไม่สามารถอัปโหลดรูปโปรไฟล์ได้');
      }
    } catch (error: unknown) {
      console.error(error);
      const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดระหว่างอัปโหลดรูปภาพ';
      toast.error(`เกิดข้อผิดพลาด: ${message}`);
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await updateProfile({
        name: fullName,
        username,
        phone,
        image: avatarUrl
      });
      
      if (res.success) {
        await updateSession({ user: { name: fullName, username, image: avatarUrl } });
        toast.success('ปรับปรุงข้อมูลส่วนตัวเรียบร้อยแล้ว');
        setIsEditingPhone(false);
        router.refresh(); // Force page update to reflect new data everywhere
      } else {
        toast.error(res.error || 'ไม่สามารถปรับปรุงข้อมูลส่วนตัวได้');
      }
    } catch {
      toast.error('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-brand-blue-100 bg-gradient-to-br from-brand-blue-50 via-white to-cyan-50 p-4 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="mb-1 text-xs font-bold tracking-wide text-brand-blue-600">บัญชีของฉัน</p>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">ข้อมูลส่วนตัว</h1>
          <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">จัดการข้อมูลส่วนตัวและการตั้งค่าความปลอดภัยของท่าน</p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 self-start sm:self-auto shadow-2xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" /> บัญชีใช้งานได้ตามปกติ
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3 xl:gap-8">
        
        {/* Form Column */}
        <div className="space-y-5 xl:col-span-2">
          <form onSubmit={handleSave} className="space-y-5">
            
            {/* Customer UID */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">รหัสประจำตัวลูกค้า</label>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-3 sm:p-4">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-10 h-10 rounded-lg bg-amber-500 text-white flex items-center justify-center font-black shrink-0 text-xs tracking-wider">
                    รหัส
                  </div>
                  <div className="truncate">
                    <div className="text-sm font-mono font-extrabold text-amber-950 truncate select-all">{user?.id || 'ไม่มีข้อมูล'}</div>
                   
                  </div>
                </div>
                <button 
                  type="button" 
                  onClick={() => {
                    if (user?.id) {
                      navigator.clipboard.writeText(user.id);
                      toast.success('คัดลอกรหัสประจำตัวลูกค้าเรียบร้อยแล้ว');
                    }
                  }}
                  className="ml-2 flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-amber-700 active:scale-95 sm:px-3.5 sm:py-2"
                >
                  <Copy className="w-3.5 h-3.5" /> คัดลอกรหัส
                </button>
              </div>
            </div>

            {/* Username Editable */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">ชื่อผู้ใช้งาน</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl text-sm text-slate-900 bg-white focus:outline-none focus:border-brand-blue-500 focus:ring-2 focus:ring-brand-blue-500/20 transition-all font-medium" 
                  placeholder="ระบุชื่อผู้ใช้งาน"
                  required
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
              <p className="text-[11px] text-slate-400">ชื่อผู้ใช้งานนี้จะแสดงในลิงก์โปรไฟล์และรีวิวของท่าน</p>
            </div>

            {/* Display Name Input */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">ชื่อ-นามสกุล</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl text-sm text-slate-900 bg-white focus:outline-none focus:border-brand-blue-500 focus:ring-2 focus:ring-brand-blue-500/20 transition-all font-medium" 
                  placeholder="ระบุชื่อ-นามสกุล"
                  required
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Email Address */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">อีเมล</label>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3 sm:p-4">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-10 h-10 rounded-lg bg-blue-100/50 flex items-center justify-center text-brand-blue-600 shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="truncate">
                    <div className="text-sm font-semibold text-slate-900 truncate">{user?.email}</div>
                    <div className="text-xs text-slate-500">ยืนยันแล้วสำหรับเข้าสู่ระบบและรับการแจ้งเตือน</div>
                  </div>
                </div>
                <button 
                  type="button" 
                  onClick={() => toast.info('หากต้องการเปลี่ยนอีเมล กรุณาตรวจสอบลิงก์ยืนยันในกล่องจดหมายของท่าน')}
                  className="ml-2 shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-all hover:border-brand-blue-500 hover:text-brand-blue-600"
                >
                  เปลี่ยนอีเมล
                </button>
              </div>
            </div>

            {/* Phone Number Interactive */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">หมายเลขโทรศัพท์</label>
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3 sm:p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100/50 flex items-center justify-center text-emerald-600 shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      {phone ? (
                        <>
                          <div className="text-sm font-semibold text-slate-900">{phone}</div>
                          <div className="text-xs text-emerald-600 font-medium">ใช้สำหรับการจัดส่งและการแจ้งข้อมูล</div>
                        </>
                      ) : (
                        <>
                          <div className="text-sm font-medium text-slate-500 italic">ยังไม่ได้ระบุ</div>
                          <div className="text-xs text-slate-400">ระบุหมายเลขโทรศัพท์เพื่อความสะดวกในการชำระเงินและรับข้อมูลการจัดส่ง</div>
                        </>
                      )}
                    </div>
                  </div>
                  
                  {!isEditingPhone && (
                    <button 
                      type="button" 
                      onClick={() => setIsEditingPhone(true)}
                      className={`px-3.5 py-1.5 bg-white border text-xs font-semibold rounded-lg shadow-2xs transition-all shrink-0 ml-2 flex items-center gap-1 ${
                        phone 
                          ? 'border-slate-300 hover:border-brand-blue-500 text-slate-700 hover:text-brand-blue-600' 
                          : 'border-emerald-300 hover:border-emerald-500 text-emerald-700 bg-emerald-50/30'
                      }`}
                    >
                      {phone ? <><Edit2 className="w-3 h-3" /> แก้ไข</> : <><Plus className="w-3 h-3" /> เพิ่มหมายเลข</>}
                    </button>
                  )}
                </div>

                {/* Input box when adding/editing phone */}
                {isEditingPhone && (
                  <div className="flex flex-col gap-2 border-t border-slate-200 pt-3 sm:flex-row sm:items-center">
                    <input 
                      type="tel" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="ตัวอย่าง 089 123 4567"
                      className="w-full flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      autoFocus
                    />
                    <button 
                      type="button" 
                      onClick={() => {
                        if (phone.trim()) {
                          toast.success('เพิ่มหมายเลขโทรศัพท์เรียบร้อยแล้ว');
                          setIsEditingPhone(false);
                        } else {
                          toast.error('กรุณาระบุหมายเลขโทรศัพท์ที่ถูกต้อง');
                        }
                      }}
                      className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 sm:w-auto"
                    >
                      ยืนยัน
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setIsEditingPhone(false)}
                      className="w-full rounded-lg bg-slate-200 px-3 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-300 sm:w-auto"
                    >
                      ยกเลิก
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Security & Password Section */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">ความปลอดภัยและรหัสผ่าน</label>
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-10 h-10 rounded-lg bg-amber-100/60 flex items-center justify-center text-amber-600 shrink-0">
                      <KeyRound className="w-5 h-5" />
                    </div>
                    
                  </div>
                  
                  {!isEditingPassword && (
                    <button 
                      type="button" 
                      onClick={() => setIsEditingPassword(true)}
                      className="px-3 py-1.5 bg-white border border-slate-300 hover:border-brand-blue-500 text-slate-700 hover:text-brand-blue-600 text-xs font-semibold rounded-lg shadow-2xs transition-all shrink-0 ml-2 flex items-center gap-1.5"
                    >
                      <Lock className="w-3 h-3" /> เปลี่ยนรหัสผ่าน
                    </button>
                  )}
                </div>

                {/* Password Change Form */}
                {isEditingPassword && (
                  <div className="pt-3 border-t border-slate-200 space-y-3 animate-fadeIn">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">รหัสผ่านปัจจุบัน</label>
                      <input 
                        type="password" 
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-600">รหัสผ่านใหม่</label>
                        <input 
                          type="password" 
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="อย่างน้อย 8 ตัวอักษร พร้อมตัวเลข"
                          minLength={8}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-600">ยืนยันรหัสผ่านใหม่</label>
                        <input 
                          type="password" 
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          placeholder="พิมพ์อีกครั้ง"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                        />
                      </div>
                    </div>
                    <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
                      <button 
                        type="button" 
                        disabled={isChangingPassword}
                        onClick={async () => {
                          if (!currentPassword || !newPassword) {
                            toast.error('กรุณาระบุรหัสผ่านเดิมและรหัสผ่านใหม่');
                            return;
                          }
                          if (newPassword !== confirmNewPassword) {
                            toast.error('รหัสผ่านใหม่และการยืนยันไม่ตรงกัน');
                            return;
                          }
                          if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
                            toast.error('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร และประกอบด้วยตัวอักษรกับตัวเลข');
                            return;
                          }
                          setIsChangingPassword(true);
                          try {
                            const res = await changePassword({ currentPassword, newPassword });
                            if (res.error) {
                              toast.error(res.error);
                            } else if (res.success) {
                              toast.success(res.message || 'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว!');
                              setCurrentPassword('');
                              setNewPassword('');
                              setConfirmNewPassword('');
                              setIsEditingPassword(false);
                            }
                          } catch (err) {
                            toast.error('เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน');
                          } finally {
                            setIsChangingPassword(false);
                          }
                        }}
                        className="w-full rounded-lg bg-amber-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-amber-700 disabled:opacity-50 sm:w-auto"
                      >
                        {isChangingPassword ? 'กำลังบันทึก...' : 'บันทึกรหัสผ่านใหม่'}
                      </button>
                      <button 
                        type="button" 
                        onClick={() => {
                          setCurrentPassword('');
                          setNewPassword('');
                          setConfirmNewPassword('');
                          setIsEditingPassword(false);
                        }}
                        className="w-full rounded-lg bg-slate-200 px-3 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-300 sm:w-auto"
                      >
                        ยกเลิก
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full sm:w-auto bg-gradient-to-r from-brand-blue-600 to-cyan-600 hover:from-brand-blue-700 hover:to-cyan-700 text-white font-bold px-8 py-3.5 rounded-xl shadow-md hover:shadow-lg hover:shadow-brand-blue-500/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
              >
                {isLoading ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
              </button>
            </div>

          </form>
        </div>

        {/* Avatar Upload Column - Appears at the TOP on mobile/tablet screens */}
        <div className="order-first mb-0 flex h-fit flex-col items-center justify-start rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm xl:order-last xl:col-span-1 xl:mb-0 xl:p-6">
          <div className="group relative mb-4">
            <div className="h-28 w-28 rounded-full bg-gradient-to-tr from-brand-blue-600 to-cyan-400 p-1 shadow-lg sm:h-32 sm:w-32 xl:h-36 xl:w-36">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden relative">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="รูปโปรไฟล์" className={`w-full h-full object-cover ${isUploadingPhoto ? 'opacity-50' : 'opacity-100'} transition-opacity`} />
                ) : (
                  <span className={`text-6xl text-brand-blue-600 font-black ${isUploadingPhoto ? 'opacity-50' : 'opacity-100'}`}>{fullName?.charAt(0) || user?.name?.charAt(0) || 'U'}</span>
                )}
                {isUploadingPhoto && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                    <div className="w-6 h-6 border-2 border-brand-blue-600 border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
              </div>
            </div>
            
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingPhoto}
              className="absolute bottom-1 right-1 w-10 h-10 bg-brand-blue-600 hover:bg-brand-blue-700 text-white rounded-full flex items-center justify-center shadow-md border-2 border-white transition-transform transform group-hover:scale-110 cursor-pointer disabled:opacity-50 disabled:transform-none"
            >
              <Camera className="w-5 h-5" />
            </button>
          </div>

          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploadingPhoto}
            className="w-full bg-white border border-slate-300 hover:border-slate-400 text-slate-700 font-semibold px-4 py-2.5 rounded-xl text-sm shadow-2xs transition-all mb-4 cursor-pointer disabled:opacity-50"
          >
            {isUploadingPhoto ? 'กำลังอัปโหลด...' : 'อัปโหลดรูปภาพใหม่'}
          </button>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept="image/jpeg, image/png, image/gif" 
          />
          
          <div className="text-center space-y-1">
            <p className="text-xs font-medium text-slate-500">รองรับไฟล์รูปภาพ</p>
            <p className="text-[11px] text-slate-400">ขนาดไฟล์สูงสุด 4 เมกะไบต์</p>
          </div>
        </div>

      </div>

    </div>
  );
}
