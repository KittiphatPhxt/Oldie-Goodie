import Link from 'next/link';
import { CheckCircle2, Package, ChevronRight } from 'lucide-react';

export default function OrderSuccessPage() {
  return (
    <div className="bg-slate-50 min-h-[calc(100vh-200px)] py-12 flex items-center justify-center">
      <div className="container mx-auto px-4 md:px-6 max-w-2xl">
        
        <div className="bg-white p-8 md:p-12 rounded-sm shadow-sm text-center">
          <div className="flex justify-center mb-6">
            <CheckCircle2 className="w-20 h-20 text-brand-blue-500" />
          </div>
          
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Order Placed Successfully!</h1>
          <p className="text-slate-500 mb-8">
            Thank you for shopping at Oldie Goodie. Your order has been placed and is being processed.
          </p>

          <div className="bg-slate-50 p-6 rounded-sm border border-slate-100 text-left mb-8">
            <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-slate-500" />
              Order Details
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Order ID</span>
                <span className="font-medium text-slate-900">#ORD-20260725-8942</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Method</span>
                <span className="font-medium text-slate-900">Credit Card</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Amount</span>
                <span className="font-bold text-brand-blue-600">฿1,385</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Estimated Delivery</span>
                <span className="font-medium text-slate-900">25 - 28 Jul</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/profile/purchases" 
              className="bg-brand-blue-600 text-white px-8 py-3 rounded-sm font-medium hover:bg-brand-blue-700 transition-colors"
            >
              View Order
            </Link>
            <Link 
              href="/" 
              className="bg-white text-slate-600 border border-slate-300 px-8 py-3 rounded-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
