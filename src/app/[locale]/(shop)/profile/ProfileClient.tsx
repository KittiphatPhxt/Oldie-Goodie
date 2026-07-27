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
      toast.error('File size must be less than 4 MB');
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
        toast.success('Profile photo uploaded and saved automatically!');
      } else {
        toast.error(res.error || 'Failed to upload photo');
      }
    } catch (error: unknown) {
      console.error(error);
      const message = error instanceof Error ? error.message : 'An error occurred during upload';
      toast.error(`Error: ${message}`);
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
        toast.success('Profile updated successfully!');
        setIsEditingPhone(false);
        router.refresh(); // Force page update to reflect new data everywhere
      } else {
        toast.error(res.error || 'Failed to update profile');
      }
    } catch {
      toast.error('An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="border-b border-slate-100 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">My Profile</h1>
          <p className="text-sm text-slate-500 mt-1">Manage your personal information and security settings</p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 self-start sm:self-auto shadow-2xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Account Active
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
        
        {/* Form Column */}
        <div className="xl:col-span-2 space-y-6">
          <form onSubmit={handleSave} className="space-y-6">
            
            {/* Customer UID */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">Customer UID (รหัสประจำตัวลูกค้า)</label>
              <div className="flex items-center justify-between p-4 bg-amber-50/80 border border-amber-200 rounded-xl shadow-2xs">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-10 h-10 rounded-lg bg-amber-500 text-white flex items-center justify-center font-black shrink-0 text-xs tracking-wider">
                    UID
                  </div>
                  <div className="truncate">
                    <div className="text-sm font-mono font-extrabold text-amber-950 truncate select-all">{user?.id || 'N/A'}</div>
                   
                  </div>
                </div>
                <button 
                  type="button" 
                  onClick={() => {
                    if (user?.id) {
                      navigator.clipboard.writeText(user.id);
                      toast.success('คัดลอก Customer UID เรียบร้อยแล้ว!');
                    }
                  }}
                  className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all shrink-0 ml-2 cursor-pointer flex items-center gap-1.5 active:scale-95"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy UID
                </button>
              </div>
            </div>

            {/* Username Editable */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">Username</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl text-sm text-slate-900 bg-white focus:outline-none focus:border-brand-blue-500 focus:ring-2 focus:ring-brand-blue-500/20 transition-all font-medium" 
                  placeholder="Set your username"
                  required
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
              <p className="text-[11px] text-slate-400">This will be used for your profile URL and community reviews.</p>
            </div>

            {/* Display Name Input */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">Full Name</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl text-sm text-slate-900 bg-white focus:outline-none focus:border-brand-blue-500 focus:ring-2 focus:ring-brand-blue-500/20 transition-all font-medium" 
                  placeholder="Enter your full name"
                  required
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Email Address */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">Email Address</label>
              <div className="flex items-center justify-between p-4 bg-slate-50/80 border border-slate-200 rounded-xl">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-10 h-10 rounded-lg bg-blue-100/50 flex items-center justify-center text-brand-blue-600 shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="truncate">
                    <div className="text-sm font-semibold text-slate-900 truncate">{user?.email}</div>
                    <div className="text-xs text-slate-500">Verified for login & notifications</div>
                  </div>
                </div>
                <button 
                  type="button" 
                  onClick={() => toast.info('To change your email, please check your inbox for verification link.')}
                  className="px-3 py-1.5 bg-white border border-slate-300 hover:border-brand-blue-500 text-slate-700 hover:text-brand-blue-600 text-xs font-semibold rounded-lg shadow-2xs transition-all shrink-0 ml-2"
                >
                  Change Email
                </button>
              </div>
            </div>

            {/* Phone Number Interactive */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">Phone Number</label>
              <div className="p-4 bg-slate-50/80 border border-slate-200 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100/50 flex items-center justify-center text-emerald-600 shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      {phone ? (
                        <>
                          <div className="text-sm font-semibold text-slate-900">{phone}</div>
                          <div className="text-xs text-emerald-600 font-medium">Added for shipping & updates</div>
                        </>
                      ) : (
                        <>
                          <div className="text-sm font-medium text-slate-500 italic">Not added yet</div>
                          <div className="text-xs text-slate-400">Add a phone number for faster checkout and delivery updates</div>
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
                      {phone ? <><Edit2 className="w-3 h-3" /> Edit</> : <><Plus className="w-3 h-3" /> Add Number</>}
                    </button>
                  )}
                </div>

                {/* Input box when adding/editing phone */}
                {isEditingPhone && (
                  <div className="pt-2 border-t border-slate-200 flex items-center gap-2">
                    <input 
                      type="tel" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. (+66) 89 123 4567"
                      className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      autoFocus
                    />
                    <button 
                      type="button" 
                      onClick={() => {
                        if (phone.trim()) {
                          toast.success('Phone number added!');
                          setIsEditingPhone(false);
                        } else {
                          toast.error('Please enter a valid phone number');
                        }
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-lg shadow-sm transition-colors"
                    >
                      Confirm
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setIsEditingPhone(false)}
                      className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium px-3 py-2.5 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Security & Password Section */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">Security & Password</label>
              <div className="p-4 bg-slate-50/80 border border-slate-200 rounded-xl space-y-3">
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
                      <Lock className="w-3 h-3" /> เปลี่ยนรหัสผ่าน (Change Password)
                    </button>
                  )}
                </div>

                {/* Password Change Form */}
                {isEditingPassword && (
                  <div className="pt-3 border-t border-slate-200 space-y-3 animate-fadeIn">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">รหัสผ่านปัจจุบัน (Current Password)</label>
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
                        <label className="text-xs font-semibold text-slate-600">รหัสผ่านใหม่ (New Password)</label>
                        <input 
                          type="password" 
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="อย่างน้อย 6 ตัวอักษร"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-600">ยืนยันรหัสผ่านใหม่ (Confirm Password)</label>
                        <input 
                          type="password" 
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          placeholder="พิมพ์อีกครั้ง"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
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
                          if (newPassword.length < 6) {
                            toast.error('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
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
                        className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-sm transition-colors disabled:opacity-50"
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
                        className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium px-3 py-2 rounded-lg transition-colors"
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
                {isLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>

          </form>
        </div>

        {/* Avatar Upload Column - Appears at the TOP on mobile/tablet screens */}
        <div className="xl:col-span-1 order-first xl:order-last flex flex-col items-center justify-start p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs h-fit mb-2 xl:mb-0">
          <div className="relative group mb-6">
            <div className="w-36 h-36 rounded-full bg-gradient-to-tr from-brand-blue-600 to-cyan-400 p-1 shadow-lg">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden relative">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className={`w-full h-full object-cover ${isUploadingPhoto ? 'opacity-50' : 'opacity-100'} transition-opacity`} />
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
            {isUploadingPhoto ? 'Uploading...' : 'Upload New Photo'}
          </button>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept="image/jpeg, image/png, image/gif" 
          />
          
          <div className="text-center space-y-1">
            <p className="text-xs font-medium text-slate-500">Allowed JPG, GIF or PNG</p>
            <p className="text-[11px] text-slate-400">Maximum file size 4 MB</p>
          </div>
        </div>

      </div>

    </div>
  );
}
