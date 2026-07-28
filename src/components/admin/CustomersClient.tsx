'use client';

import { useState } from 'react';
import { Users, Eye, ShoppingBag, MapPin, Calendar, Phone, Mail, X, Copy } from 'lucide-react';
import { toast } from 'sonner';

interface Address {
  id: string;
  recipientName: string;
  phone: string;
  fullAddress: string;
  province: string;
  district: string;
  subDistrict: string;
  postalCode: string;
  isDefault: boolean;
}

interface OrderItem {
  id: string;
  price: number;
  quantity: number;
  size: string | null;
  color: string | null;
  product: {
    name: string;
    imageUrl: string | null;
  };
}

interface Order {
  id: string;
  totalAmount: number;
  status: string;
  createdAt: string | Date;
  orderItems: OrderItem[];
}

interface Customer {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  image: string | null;
  role: string;
  createdAt: string | Date;
  addresses: Address[];
  orders: Order[];
  _count?: {
    orders: number;
  };
}

export default function CustomersClient({ initialCustomers }: { initialCustomers: Customer[] }) {
  const [customers] = useState<Customer[]>(initialCustomers);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCustomers = customers.filter((c) => {
    const name = (c.name || '').toLowerCase();
    const email = c.email.toLowerCase();
    const phone = (c.phone || '').toLowerCase();
    const term = searchTerm.toLowerCase();
    return name.includes(term) || email.includes(term) || phone.includes(term);
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'PROCESSING': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'SHIPPED': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'DELIVERED': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'CANCELLED': return 'bg-rose-100 text-rose-800 border-rose-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getStatusLabel = (status: string) => ({
    PENDING: 'รอชำระเงิน', PROCESSING: 'กำลังเตรียมจัดส่ง', SHIPPED: 'จัดส่งแล้ว', DELIVERED: 'จัดส่งสำเร็จ', CANCELLED: 'ยกเลิกแล้ว',
  }[status] || 'ไม่ทราบสถานะ');

  const getRoleLabel = (role: string) => ({ ADMIN: 'ผู้ดูแลระบบ', MANAGER: 'ผู้จัดการ', STAFF: 'เจ้าหน้าที่', CUSTOMER: 'ลูกค้า' }[role] || 'ลูกค้า');

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-100/80 via-white to-cyan-50 p-4 shadow-sm sm:p-6 md:flex-row md:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800 flex items-center gap-2.5">
            <Users className="w-6 h-6 text-brand-blue-600" />
            จัดการข้อมูลลูกค้า
          </h2>
          <p className="text-xs text-slate-500 mt-1">ตรวจสอบข้อมูลลูกค้า ประวัติคำสั่งซื้อ และที่อยู่จัดส่งที่บันทึกไว้</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200 flex items-center gap-3">
            <span className="text-xs font-bold text-slate-400 uppercase">จำนวนลูกค้าทั้งหมด:</span>
            <span className="font-extrabold text-lg text-brand-blue-600">{customers.length}</span>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between rounded-2xl border border-sky-100 bg-white p-3 shadow-sm sm:p-4">
        <input
          type="text"
          placeholder="ค้นหาลูกค้าด้วยชื่อ อีเมล หรือหมายเลขโทรศัพท์..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full md:w-96 px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition"
        />
      </div>

      {/* Customers Table */}
      <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="admin-responsive-table w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4">ลูกค้า</th>
                <th className="px-6 py-4">ข้อมูลติดต่อ</th>
                <th className="px-6 py-4">วันที่สมัคร</th>
                <th className="px-6 py-4 text-center">คำสั่งซื้อ</th>
                <th className="px-6 py-4">ยอดใช้จ่าย</th>
                <th className="px-6 py-4 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} data-empty className="px-6 py-12 text-center text-slate-400">
                    ไม่พบลูกค้าที่ตรงกับคำค้นหา
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => {
                  const totalSpent = customer.orders.reduce((sum, o) => sum + o.totalAmount, 0);
                  const orderCount = customer.orders.length;

                  return (
                    <tr key={customer.id} className="hover:bg-slate-50/70 transition-colors">
                      <td data-label="ลูกค้า" className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {customer.image ? (
                            <img src={customer.image} alt={customer.name || 'ลูกค้า'} className="w-10 h-10 rounded-full object-cover border border-slate-200" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-brand-blue-50 text-brand-blue-600 font-extrabold flex items-center justify-center text-base border border-brand-blue-100">
                              {(customer.name || customer.email || 'C')[0].toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-slate-800">{customer.name || 'ลูกค้าที่ไม่ระบุชื่อ'}</div>
                            <div className="mt-0.5 flex min-w-0 items-center gap-1 break-all font-mono text-[11px] font-bold text-amber-700">
                              รหัสลูกค้า: {customer.id}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigator.clipboard.writeText(customer.id);
                                  toast.success('คัดลอกรหัสประจำตัวลูกค้าเรียบร้อยแล้ว');
                                }}
                                title="คัดลอกรหัสลูกค้า"
                                className="text-amber-600 hover:text-amber-800 p-0.5 rounded transition-colors cursor-pointer active:scale-90"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td data-label="ข้อมูลติดต่อ" className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-slate-700 text-xs">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          <span className="break-all">{customer.email}</span>
                        </div>
                        {customer.phone && (
                          <div className="flex items-center gap-1.5 text-slate-500 text-xs mt-1">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            <span>{customer.phone}</span>
                          </div>
                        )}
                      </td>
                      <td data-label="วันที่สมัคร" className="px-6 py-4 text-xs text-slate-500 font-medium">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {formatDate(customer.createdAt)}
                        </div>
                      </td>
                      <td data-label="คำสั่งซื้อ" className="px-6 py-4 text-center">
                        <span className="inline-flex items-center justify-center min-w-[28px] h-7 px-2.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                          {orderCount}
                        </span>
                      </td>
                      <td data-label="ยอดใช้จ่าย" className="px-6 py-4">
                        <div className="font-extrabold text-brand-blue-600">
                          ฿{totalSpent.toLocaleString()}
                        </div>
                      </td>
                      <td data-label="จัดการ" className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedCustomer(customer)}
                          className="px-3.5 py-2 bg-brand-blue-50 hover:bg-brand-blue-100 text-brand-blue-700 text-xs font-bold rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          ดูรายละเอียด
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div 
          onClick={() => setSelectedCustomer(null)}
          className="admin-mobile-modal fixed inset-0 z-[300] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className="my-2 max-h-[94dvh] w-full max-w-3xl space-y-5 overflow-y-auto rounded-2xl border border-sky-100 bg-white p-4 shadow-2xl sm:my-8 sm:p-6 md:p-8"
          >
            {/* Modal Header */}
            <div className="relative border-b border-slate-100 pb-5 pr-10">
              <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
                {selectedCustomer.image ? (
                  <img src={selectedCustomer.image} alt={selectedCustomer.name || 'ลูกค้า'} className="h-12 w-12 shrink-0 rounded-2xl border-2 border-slate-100 object-cover shadow-sm sm:h-16 sm:w-16" />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-blue-500 to-cyan-600 text-xl font-black text-white shadow-sm sm:h-16 sm:w-16 sm:text-2xl">
                    {(selectedCustomer.name || selectedCustomer.email || 'ล')[0].toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="flex flex-col items-start gap-1 text-lg font-extrabold leading-tight text-slate-900 sm:flex-row sm:items-center sm:gap-2 sm:text-xl">
                    {selectedCustomer.name || 'ลูกค้าที่ไม่ระบุชื่อ'}
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-blue-100 text-brand-blue-700 uppercase tracking-wider">
                      {getRoleLabel(selectedCustomer.role)}
                    </span>
                  </h3>
                  <p className="mt-1.5 flex min-w-0 flex-col gap-1.5 text-xs text-slate-500 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                    <span className="flex min-w-0 items-start gap-1 break-all"><Mail className="mt-0.5 h-3 w-3 shrink-0 text-slate-400" />{selectedCustomer.email}</span>
                    {selectedCustomer.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" />{selectedCustomer.phone}</span>}
                    <span className="flex min-w-0 items-start gap-1.5 break-all rounded border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono font-bold text-amber-700">
                      รหัสลูกค้า: {selectedCustomer.id}
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(selectedCustomer.id);
                          toast.success('คัดลอกรหัสประจำตัวลูกค้าเรียบร้อยแล้ว');
                        }}
                        className="hover:text-amber-900 transition-colors cursor-pointer active:scale-90"
                        title="คัดลอกรหัสลูกค้า"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="absolute right-0 top-0 cursor-pointer rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                aria-label="ปิดหน้าต่างรายละเอียดลูกค้า"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">คำสั่งซื้อทั้งหมด</span>
                <span className="font-extrabold text-xl text-slate-800">{selectedCustomer.orders.length}</span>
              </div>
              <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 text-center">
                <span className="text-xs font-bold text-brand-blue-600 uppercase tracking-wider block mb-1">ยอดใช้จ่ายรวม</span>
                <span className="font-extrabold text-xl text-brand-blue-700">
                  ฿{selectedCustomer.orders.reduce((sum, o) => sum + o.totalAmount, 0).toLocaleString()}
                </span>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">สมาชิกตั้งแต่</span>
                <span className="font-bold text-sm text-slate-700 block mt-1">{formatDate(selectedCustomer.createdAt)}</span>
              </div>
            </div>

            {/* Shipping Addresses Section */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-brand-blue-600" />
                ที่อยู่จัดส่งที่บันทึกไว้ ({selectedCustomer.addresses.length})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {selectedCustomer.addresses.length === 0 ? (
                  <div className="col-span-2 p-4 bg-slate-50 rounded-xl border border-slate-100 text-center text-xs text-slate-400 italic">
                    ยังไม่มีที่อยู่จัดส่งที่บันทึกไว้
                  </div>
                ) : (
                  selectedCustomer.addresses.map((addr) => (
                    <div key={addr.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1">
                      <div className="flex justify-between items-center font-bold text-slate-800">
                        <span>{addr.recipientName}</span>
                        {addr.isDefault && <span className="text-[10px] bg-brand-blue-100 text-brand-blue-700 px-2 py-0.5 rounded-md">ค่าเริ่มต้น</span>}
                      </div>
                      <p className="text-slate-500">📞 {addr.phone}</p>
                      <p className="text-slate-700 mt-1">
                        {addr.fullAddress}, {addr.subDistrict}, {addr.district}, {addr.province} {addr.postalCode}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Order History Section */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-brand-blue-600" />
                ประวัติคำสั่งซื้อ ({selectedCustomer.orders.length})
              </h4>
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {selectedCustomer.orders.length === 0 ? (
                  <div className="p-6 bg-slate-50 rounded-xl border border-slate-100 text-center text-xs text-slate-400 italic">
                    ลูกค้ารายนี้ยังไม่มีคำสั่งซื้อ
                  </div>
                ) : (
                  selectedCustomer.orders.map((order) => (
                    <div key={order.id} className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-3 text-xs">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-200/60">
                        <div>
                          <span className="font-mono font-bold text-slate-800">คำสั่งซื้อ-{order.id.slice(-6).toUpperCase()}</span>
                          <span className="text-slate-400 ml-2">{formatDate(order.createdAt)}</span>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full font-extrabold text-[10px] border ${getStatusColor(order.status)}`}>
                          {getStatusLabel(order.status)}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {order.orderItems.map((item) => (
                          <div key={item.id} className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              {item.product.imageUrl ? (
                                <img src={item.product.imageUrl} alt={item.product.name} className="w-8 h-8 rounded-lg object-cover border border-slate-200" />
                              ) : (
                                <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center text-slate-500">ส</div>
                              )}
                              <div>
                                <p className="font-bold text-slate-800">{item.product.name}</p>
                                <p className="text-[10px] text-slate-400">จำนวน: {item.quantity} {item.size ? `| ขนาด: ${item.size}` : ''}</p>
                              </div>
                            </div>
                            <span className="font-bold text-slate-700">฿{(item.price * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                      <div className="pt-2 border-t border-slate-200/60 flex justify-between items-center font-bold text-sm">
                        <span className="text-slate-500 text-xs">ยอดรวมคำสั่งซื้อ:</span>
                        <span className="text-brand-blue-600">฿{order.totalAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedCustomer(null)}
                className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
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
