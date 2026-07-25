import Link from 'next/link';
import Image from 'next/image';
import { Trash2 } from 'lucide-react';

export default function CartPage() {
  const CART_ITEMS: any[] = [];

  return (
    <div className="bg-slate-50 min-h-screen pb-12 pt-6">
      <div className="container mx-auto px-4 md:px-6">
        
        <h1 className="text-xl font-bold text-slate-900 mb-6">Shopping Cart</h1>

        <div className="flex flex-col lg:flex-row gap-6">
          
          {/* Cart Items List */}
          <div className="flex-1 space-y-4">
            
            {/* Header row */}
            <div className="bg-white p-4 rounded-sm shadow-sm hidden md:flex items-center text-sm font-semibold text-slate-600">
              <div className="w-12"><input type="checkbox" defaultChecked className="rounded text-brand-blue-600" /></div>
              <div className="flex-1">Product</div>
              <div className="w-32 text-center">Unit Price</div>
              <div className="w-32 text-center">Quantity</div>
              <div className="w-32 text-center">Total Price</div>
              <div className="w-16 text-center">Actions</div>
            </div>

            {/* Items */}
            {CART_ITEMS.length > 0 ? CART_ITEMS.map((item) => (
              <div key={item.id} className="bg-white p-4 rounded-sm shadow-sm flex flex-col md:flex-row items-center gap-4 text-sm">
                <div className="w-full md:w-12 flex items-center justify-between md:justify-start">
                  <input type="checkbox" defaultChecked className="rounded text-brand-blue-600" />
                  <span className="md:hidden font-semibold text-slate-700">Select</span>
                </div>

                <div className="flex-1 flex items-center gap-4 w-full">
                  <div className="w-20 h-20 relative rounded-sm overflow-hidden bg-slate-100 shrink-0">
                    <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                  </div>
                  <div>
                    <Link href={`/products/${item.id}`} className="font-semibold text-slate-900 hover:text-brand-blue-600 line-clamp-1">
                      {item.name}
                    </Link>
                    <div className="text-xs text-slate-500 mt-1">
                      Variation: {item.color}, {item.size}
                    </div>
                  </div>
                </div>

                <div className="w-full md:w-32 flex justify-between md:justify-center items-center">
                  <span className="md:hidden text-slate-500">Unit Price:</span>
                  <div>
                    <span className="line-through text-slate-400 text-xs mr-1">฿{item.originalPrice}</span>
                    <span className="font-semibold text-slate-800">฿{item.price}</span>
                  </div>
                </div>

                <div className="w-full md:w-32 flex justify-between md:justify-center items-center">
                  <span className="md:hidden text-slate-500">Quantity:</span>
                  <div className="flex items-center border border-slate-300 rounded-sm">
                    <button className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-50">-</button>
                    <input type="text" value={item.quantity} readOnly className="w-8 h-7 text-center text-xs outline-none" />
                    <button className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-50">+</button>
                  </div>
                </div>

                <div className="w-full md:w-32 flex justify-between md:justify-center items-center">
                  <span className="md:hidden text-slate-500">Total Price:</span>
                  <span className="font-bold text-brand-blue-600">฿{item.price * item.quantity}</span>
                </div>

                <div className="w-full md:w-16 flex justify-end md:justify-center">
                  <button className="text-slate-400 hover:text-red-500 transition-colors">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )) : (
              <div className="bg-white p-8 rounded-sm shadow-sm flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Your cart is empty</h3>
                <p className="text-sm text-slate-500 mb-6">Looks like you haven't added any items to the cart yet.</p>
                <Link href="/" className="bg-brand-blue-600 text-white px-6 py-2 rounded-sm font-semibold hover:bg-brand-blue-700 transition-colors">
                  Continue Shopping
                </Link>
              </div>
            )}

          </div>

          {/* Order Summary */}
          <div className="w-full lg:w-80 shrink-0">
            <div className="bg-white p-6 rounded-sm shadow-sm sticky top-24">
              <h2 className="font-bold text-slate-900 text-base mb-4 border-b border-slate-100 pb-3">
                Order Summary
              </h2>

              <div className="space-y-3 text-sm mb-6">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>฿0</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping Fee</span>
                  <span className="text-slate-400">Calculated at checkout</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Discount</span>
                  <span className="text-brand-blue-600">-฿0</span>
                </div>
                <div className="border-t border-slate-100 pt-3 flex justify-between items-center">
                  <span className="font-bold text-slate-900">Total</span>
                  <span className="font-bold text-xl text-brand-blue-600">฿0</span>
                </div>
                <div className="text-[10px] text-slate-400 text-right">VAT included</div>
              </div>

              <Link 
                href="/checkout" 
                className="w-full bg-brand-blue-600 text-white text-center py-3 rounded-sm font-bold block hover:bg-brand-blue-700 shadow-sm transition-colors"
              >
                Proceed to Checkout
              </Link>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
