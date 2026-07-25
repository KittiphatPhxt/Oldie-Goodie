'use client';

import { useState } from 'react';
import { ShieldCheck, UserCheck, ShieldAlert, User, Mail, Search, CheckCircle, Loader2, Award, Shield } from 'lucide-react';
import { updateUserRole } from '@/app/actions/admin';
import { toast } from 'sonner';

interface UserData {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  role: string;
  createdAt: string | Date;
}

const ROLES = [
  { value: 'ADMIN', label: 'Administrator', desc: 'Full access to all settings, users, and roles', color: 'bg-rose-100 text-rose-800 border-rose-200', icon: ShieldAlert },
  { value: 'MANAGER', label: 'Store Manager', desc: 'Can manage products, categories, orders, and customers', color: 'bg-purple-100 text-purple-800 border-purple-200', icon: ShieldCheck },
  { value: 'STAFF', label: 'Store Staff', desc: 'Can view and process orders and inventory', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: UserCheck },
  { value: 'CUSTOMER', label: 'Customer', desc: 'Standard shopping account without admin access', color: 'bg-slate-100 text-slate-700 border-slate-200', icon: User },
];

export default function RolesClient({ initialUsers, currentUserId }: { initialUsers: UserData[], currentUserId?: string }) {
  const [users, setUsers] = useState<UserData[]>(initialUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [filterRole, setFilterRole] = useState<string>('ALL');

  const handleRoleChange = async (userId: string, newRole: string) => {
    if (userId === currentUserId && newRole !== 'ADMIN') {
      if (!confirm('Warning: Demoting your own ADMIN account will immediately revoke your access to this dashboard. Continue?')) {
        return;
      }
    }

    setUpdatingId(userId);
    try {
      await updateUserRole(userId, newRole);
      setUsers(users.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
      toast.success(`User role successfully updated to ${newRole}!`);
    } catch (err: any) {
      toast.error(err.message || 'Failed to update role');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch = (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                          u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'ALL' || u.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (role: string) => {
    const roleInfo = ROLES.find((r) => r.value === role) || ROLES[3];
    const Icon = roleInfo.icon;
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${roleInfo.color}`}>
        <Icon className="w-3.5 h-3.5" />
        {roleInfo.label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800 flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-brand-blue-600" />
            Staff & Role Management
          </h2>
          <p className="text-xs text-slate-500 mt-1">Assign privileges and manage administrative roles for staff members and managers.</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-rose-50 px-3 py-2 rounded-xl border border-rose-100 flex items-center gap-2 text-xs font-bold text-rose-700">
            <Shield className="w-4 h-4 text-rose-500" />
            <span>Admins: {users.filter(u => u.role === 'ADMIN').length}</span>
          </div>
          <div className="bg-purple-50 px-3 py-2 rounded-xl border border-purple-100 flex items-center gap-2 text-xs font-bold text-purple-700">
            <ShieldCheck className="w-4 h-4 text-purple-500" />
            <span>Staff/Mgr: {users.filter(u => ['MANAGER', 'STAFF'].includes(u.role)).length}</span>
          </div>
        </div>
      </div>

      {/* Role Descriptions Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ROLES.map((role) => {
          const Icon = role.icon;
          return (
            <div key={role.value} className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between space-y-2">
              <div className="flex items-center justify-between">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${role.color}`}>
                  <Icon className="w-3.5 h-3.5" />
                  {role.value}
                </span>
                <span className="text-xs font-black text-slate-400">
                  {users.filter(u => u.role === role.value).length} users
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">{role.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Search & Role Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs font-bold text-slate-400 uppercase mr-1 shrink-0">Filter:</span>
          {['ALL', 'ADMIN', 'MANAGER', 'STAFF', 'CUSTOMER'].map((role) => (
            <button
              key={role}
              onClick={() => setFilterRole(role)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                filterRole === role 
                  ? 'bg-brand-blue-600 text-white shadow-xs' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Users & Roles Table */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4">User Account</th>
                <th className="px-6 py-4">Email Address</th>
                <th className="px-6 py-4">Joined Date</th>
                <th className="px-6 py-4">Current Badge</th>
                <th className="px-6 py-4 text-right">Assign New Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No users found matching your search or role filter.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isCurrentUser = user.id === currentUserId;

                  return (
                    <tr key={user.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {user.image ? (
                            <img src={user.image} alt={user.name || 'User'} className="w-10 h-10 rounded-full object-cover border border-slate-200" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 font-extrabold flex items-center justify-center text-base border border-slate-200">
                              {(user.name || user.email || 'U')[0].toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-slate-800 flex items-center gap-2">
                              {user.name || 'Anonymous User'}
                              {isCurrentUser && (
                                <span className="bg-brand-blue-100 text-brand-blue-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-400">ID: #{user.id.slice(0, 8)}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs font-medium text-slate-600">
                        {user.email}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500 font-medium">
                        {new Date(user.createdAt).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-6 py-4">
                        {getRoleBadge(user.role)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <select
                            disabled={updatingId === user.id}
                            value={user.role}
                            onChange={(e) => handleRoleChange(user.id, e.target.value)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors focus:outline-none focus:ring-2 focus:ring-brand-blue-500 cursor-pointer ${
                              user.role === 'ADMIN' ? 'bg-rose-50 border-rose-200 text-rose-800' :
                              user.role === 'MANAGER' ? 'bg-purple-50 border-purple-200 text-purple-800' :
                              user.role === 'STAFF' ? 'bg-blue-50 border-blue-200 text-blue-800' :
                              'bg-slate-50 border-slate-200 text-slate-700'
                            }`}
                          >
                            {ROLES.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label} ({opt.value})
                              </option>
                            ))}
                          </select>
                          {updatingId === user.id && <Loader2 className="w-4 h-4 animate-spin text-brand-blue-600 shrink-0" />}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
