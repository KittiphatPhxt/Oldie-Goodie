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

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800 flex items-center gap-2.5">
            <Users className="w-6 h-6 text-brand-blue-600" />
            Customer Management
          </h2>
          <p className="text-xs text-slate-500 mt-1">View customer database, order histories, and saved shipping addresses.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200 flex items-center gap-3">
            <span className="text-xs font-bold text-slate-400 uppercase">Total Customers:</span>
            <span className="font-extrabold text-lg text-brand-blue-600">{customers.length}</span>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
        <input
          type="text"
          placeholder="Search customer by name, email, or phone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full md:w-96 px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition"
        />
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Joined Date</th>
                <th className="px-6 py-4 text-center">Orders</th>
                <th className="px-6 py-4">Total Spent</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    No customers found matching your search.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => {
                  const totalSpent = customer.orders.reduce((sum, o) => sum + o.totalAmount, 0);
                  const orderCount = customer.orders.length;

                  return (
                    <tr key={customer.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {customer.image ? (
                            <img src={customer.image} alt={customer.name || 'User'} className="w-10 h-10 rounded-full object-cover border border-slate-200" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-brand-blue-50 text-brand-blue-600 font-extrabold flex items-center justify-center text-base border border-brand-blue-100">
                              {(customer.name || customer.email || 'C')[0].toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-slate-800">{customer.name || 'Anonymous User'}</div>
                            <div className="text-[11px] font-mono font-bold text-amber-700 flex items-center gap-1 mt-0.5">
                              UID: {customer.id}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigator.clipboard.writeText(customer.id);
                                  toast.success('คัดลอก UID เรียบร้อยแล้ว!');
                                }}
                                title="Copy UID"
                                className="text-amber-600 hover:text-amber-800 p-0.5 rounded transition-colors cursor-pointer active:scale-90"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-slate-700 text-xs">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          <span>{customer.email}</span>
                        </div>
                        {customer.phone && (
                          <div className="flex items-center gap-1.5 text-slate-500 text-xs mt-1">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            <span>{customer.phone}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500 font-medium">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {formatDate(customer.createdAt)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center justify-center min-w-[28px] h-7 px-2.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                          {orderCount}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-extrabold text-brand-blue-600">
                          ฿{totalSpent.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedCustomer(customer)}
                          className="px-3.5 py-2 bg-brand-blue-50 hover:bg-brand-blue-100 text-brand-blue-700 text-xs font-bold rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View Profile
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
          className="fixed inset-0 z-[200] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-3xl w-full p-6 md:p-8 shadow-2xl border border-slate-100 space-y-6 my-8 max-h-[90vh] overflow-y-auto"
          >
            {/* Modal Header */}
            <div className="flex justify-between items-start border-b border-slate-100 pb-5">
              <div className="flex items-center gap-4">
                {selectedCustomer.image ? (
                  <img src={selectedCustomer.image} alt={selectedCustomer.name || 'User'} className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-100 shadow-sm" />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-blue-500 to-cyan-600 text-white font-black text-2xl flex items-center justify-center shadow-sm">
                    {(selectedCustomer.name || selectedCustomer.email || 'C')[0].toUpperCase()}
                  </div>
                )}
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                    {selectedCustomer.name || 'Anonymous User'}
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-blue-100 text-brand-blue-700 uppercase tracking-wider">
                      {selectedCustomer.role}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 flex flex-wrap items-center gap-3 mt-1.5">
                    <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-slate-400" />{selectedCustomer.email}</span>
                    {selectedCustomer.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" />{selectedCustomer.phone}</span>}
                    <span className="flex items-center gap-1.5 font-mono text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      UID: {selectedCustomer.id}
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(selectedCustomer.id);
                          toast.success('คัดลอก UID เรียบร้อยแล้ว!');
                        }}
                        className="hover:text-amber-900 transition-colors cursor-pointer active:scale-90"
                        title="Copy UID"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Total Orders</span>
                <span className="font-extrabold text-xl text-slate-800">{selectedCustomer.orders.length}</span>
              </div>
              <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 text-center">
                <span className="text-xs font-bold text-brand-blue-600 uppercase tracking-wider block mb-1">Total Spent</span>
                <span className="font-extrabold text-xl text-brand-blue-700">
                  ฿{selectedCustomer.orders.reduce((sum, o) => sum + o.totalAmount, 0).toLocaleString()}
                </span>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Member Since</span>
                <span className="font-bold text-sm text-slate-700 block mt-1">{formatDate(selectedCustomer.createdAt)}</span>
              </div>
            </div>

            {/* Shipping Addresses Section */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-brand-blue-600" />
                Saved Shipping Addresses ({selectedCustomer.addresses.length})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {selectedCustomer.addresses.length === 0 ? (
                  <div className="col-span-2 p-4 bg-slate-50 rounded-xl border border-slate-100 text-center text-xs text-slate-400 italic">
                    No shipping addresses recorded yet.
                  </div>
                ) : (
                  selectedCustomer.addresses.map((addr) => (
                    <div key={addr.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1">
                      <div className="flex justify-between items-center font-bold text-slate-800">
                        <span>{addr.recipientName}</span>
                        {addr.isDefault && <span className="text-[10px] bg-brand-blue-100 text-brand-blue-700 px-2 py-0.5 rounded-md">Default</span>}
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
                Order History ({selectedCustomer.orders.length})
              </h4>
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {selectedCustomer.orders.length === 0 ? (
                  <div className="p-6 bg-slate-50 rounded-xl border border-slate-100 text-center text-xs text-slate-400 italic">
                    This customer has not placed any orders yet.
                  </div>
                ) : (
                  selectedCustomer.orders.map((order) => (
                    <div key={order.id} className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-3 text-xs">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-200/60">
                        <div>
                          <span className="font-mono font-bold text-slate-800">ORD-{order.id.slice(-6).toUpperCase()}</span>
                          <span className="text-slate-400 ml-2">{formatDate(order.createdAt)}</span>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full font-extrabold text-[10px] border ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {order.orderItems.map((item) => (
                          <div key={item.id} className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              {item.product.imageUrl ? (
                                <img src={item.product.imageUrl} alt={item.product.name} className="w-8 h-8 rounded-lg object-cover border border-slate-200" />
                              ) : (
                                <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center text-slate-400">P</div>
                              )}
                              <div>
                                <p className="font-bold text-slate-800">{item.product.name}</p>
                                <p className="text-[10px] text-slate-400">Qty: {item.quantity} {item.size ? `| Size: ${item.size}` : ''}</p>
                              </div>
                            </div>
                            <span className="font-bold text-slate-700">฿{(item.price * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                      <div className="pt-2 border-t border-slate-200/60 flex justify-between items-center font-bold text-sm">
                        <span className="text-slate-500 text-xs">Order Total:</span>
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
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
