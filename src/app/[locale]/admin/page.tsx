import { Users, Package, ShoppingBag, TrendingUp, CheckCircle, Clock, Truck } from 'lucide-react';
import Image from 'next/image';
import SalesChart from '@/components/admin/SalesChart';

export default async function AdminDashboard() {
  // Using Mock Data to visualize the Dashboard Overview
  
  const stats = [
    { title: 'Total Revenue', value: '฿284,500', icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-100' },
    { title: 'Total Orders', value: '142', icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-100' },
    { title: 'Products', value: '45', icon: Package, color: 'text-orange-600', bg: 'bg-orange-100' },
    { title: 'Customers', value: '89', icon: Users, color: 'text-purple-600', bg: 'bg-purple-100' },
  ];

  const recentOrders = [
    { id: 'ORD-8A9B2C', customer: 'Natthapong.', date: '25 Jul 2026', total: 1500, status: 'PENDING' },
    { id: 'ORD-3F4D1E', customer: 'Pimchanok', date: '25 Jul 2026', total: 890, status: 'PROCESSING' },
    { id: 'ORD-7G6H5I', customer: 'Sirikhorn', date: '24 Jul 2026', total: 450, status: 'SHIPPED' },
    { id: 'ORD-1J2K3L', customer: 'Siriporn', date: '23 Jul 2026', total: 2400, status: 'DELIVERED' },
  ];

  const topProducts = [
    { id: 1, name: 'Vintage 90s Band T-Shirt Black', sold: 120, price: 450, image: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w' },
    { id: 2, name: 'Classic Denim Jacket Blue Fade', sold: 85, price: 890, image: 'https://images.unsplash.com/photo-1611312449408-fcece27cdbb7?q=80&w' },
    { id: 3, name: 'Retro Leather Biker Jacket', sold: 45, price: 1500, image: 'https://images.unsplash.com/photo-1727515546577-f7d82a47b51d?q=80&w' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Dashboard Overview</h2>
       
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.title} className="bg-white rounded-lg shadow-sm p-6 border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
              <div className={`p-4 rounded-full ${stat.bg}`}>
                <Icon className={`w-8 h-8 ${stat.color}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">{stat.title}</p>
                <h3 className="text-2xl font-bold text-slate-800">{stat.value}</h3>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        
        {/* Sales Chart spans 2 columns */}
        <div className="lg:col-span-2">
          <SalesChart />
        </div>

        {/* Top Products moves up here next to the chart */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden flex flex-col h-full">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-800">Top Selling Products</h3>
            <button className="text-sm text-brand-blue-500 font-medium hover:underline">View Inventory</button>
          </div>
          <div className="p-6 flex flex-col gap-4 flex-1">
            {topProducts.map((product) => {
              const totalSales = product.sold * product.price;
              return (
                <div key={product.id} className="flex items-center gap-4">
                  <div className="w-16 h-16 relative rounded-md overflow-hidden bg-slate-100 flex-shrink-0">
                    <Image src={product.image} alt={product.name} fill className="object-cover" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-800 text-sm line-clamp-1">{product.name}</h4>
                    <p className="text-sm text-slate-500">฿{product.price.toLocaleString()} / item</p>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full mb-1">
                      {product.sold} Sold
                    </span>
                    <div className="font-bold text-brand-blue-600">
                      ฿{totalSales.toLocaleString()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Orders below */}
      <div className="mt-6">
        
        {/* Recent Orders */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-800">Recent Orders</h3>
            <button className="text-sm text-brand-blue-500 font-medium hover:underline">View All</button>
          </div>
          <div className="p-0 overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Order ID</th>
                  <th className="px-6 py-3 font-medium">Customer</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">{order.id}</td>
                    <td className="px-6 py-4 text-slate-700">{order.customer}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-max
                        ${order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : ''}
                        ${order.status === 'PROCESSING' ? 'bg-blue-100 text-blue-700' : ''}
                        ${order.status === 'SHIPPED' ? 'bg-purple-100 text-purple-700' : ''}
                        ${order.status === 'DELIVERED' ? 'bg-green-100 text-green-700' : ''}
                      `}>
                        {order.status === 'PENDING' && <Clock className="w-3 h-3" />}
                        {order.status === 'PROCESSING' && <Package className="w-3 h-3" />}
                        {order.status === 'SHIPPED' && <Truck className="w-3 h-3" />}
                        {order.status === 'DELIVERED' && <CheckCircle className="w-3 h-3" />}
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-800 text-right">฿{order.total.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
