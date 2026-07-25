import Link from 'next/link';
import Image from 'next/image';
import { MapPin, CreditCard, Receipt } from 'lucide-react';

export default function CheckoutPage() {
  const MOCK_ITEMS = [
    {
      id: '1',
      name: 'Vintage 90s Band T-Shirt Black',
      price: 450,
      size: 'L',
      color: 'Black',
      quantity: 1,
      imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80',
    },
    {
      id: '2',
      name: 'Classic Denim Jacket Blue Fade',
      price: 890,
      size: 'XL',
      color: 'Blue Fade',
      quantity: 1,
      imageUrl: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&q=80',
    }
  ];

  return (
    <div className="bg-slate-50 min-h-screen pb-12 pt-6">
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        
        <h1 className="text-xl font-bold text-slate-900 mb-6">Checkout</h1>

        <div className="flex flex-col lg:flex-row gap-6">
          
          <div className="flex-1 space-y-6">
            
            {/* Delivery Address */}
            <div className="bg-white p-6 rounded-sm shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 via-white to-blue-500 bg-[length:20px_100%]"></div>
              
              <div className="flex items-center gap-2 text-brand-blue-600 font-semibold mb-4">
                <MapPin className="w-5 h-5" />
                Delivery Address
              </div>
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="text-sm">
                  <span className="font-bold text-slate-900">John Doe (+66) 89 123 4567</span>
                  <span className="text-slate-600 ml-4">123 Sukhumvit Road, Khlong Toei Nuea, Watthana, Bangkok, 10110</span>
                  <span className="ml-4 border border-brand-blue-600 text-brand-blue-600 text-[10px] px-2 py-0.5 rounded-sm">Default</span>
                </div>
                <button className="text-brand-blue-600 text-sm font-medium hover:underline">Change</button>
              </div>
            </div>

            {/* Products Ordered */}
            <div className="bg-white p-6 rounded-sm shadow-sm">
              <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Receipt className="w-5 h-5 text-slate-500" />
                Products Ordered
              </h2>
              
              <div className="hidden md:flex text-slate-500 text-xs border-b border-slate-100 pb-2 mb-4">
                <div className="flex-1">Product</div>
                <div className="w-32 text-center">Unit Price</div>
                <div className="w-32 text-center">Amount</div>
                <div className="w-32 text-right">Item Subtotal</div>
              </div>

              <div className="space-y-4">
                {MOCK_ITEMS.map((item) => (
                  <div key={item.id} className="flex flex-col md:flex-row items-center gap-4 text-sm">
                    <div className="flex-1 flex items-center gap-4 w-full">
                      <div className="w-16 h-16 relative rounded-sm overflow-hidden bg-slate-100 shrink-0">
                        <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                      </div>
                      <div>
                        <div className="text-slate-900 line-clamp-1">{item.name}</div>
                        <div className="text-xs text-slate-500 mt-1">Variation: {item.color}, {item.size}</div>
                      </div>
                    </div>
                    
                    <div className="w-full md:w-32 flex justify-between md:justify-center text-slate-700">
                      <span className="md:hidden text-slate-500">Unit Price:</span>
                      ฿{item.price}
                    </div>
                    <div className="w-full md:w-32 flex justify-between md:justify-center text-slate-700">
                      <span className="md:hidden text-slate-500">Amount:</span>
                      {item.quantity}
                    </div>
                    <div className="w-full md:w-32 flex justify-between md:justify-end text-slate-700 font-medium">
                      <span className="md:hidden text-slate-500">Subtotal:</span>
                      ฿{item.price * item.quantity}
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Shipping Option */}
              <div className="mt-6 border-t border-slate-100 pt-4 flex flex-col md:flex-row justify-between items-center bg-slate-50/50 p-4 rounded-sm gap-4">
                <div className="flex items-center gap-4 text-sm w-full md:w-auto">
                  <span className="font-semibold text-slate-700">Shipping Option:</span>
                  <div>
                    <div className="font-medium text-slate-900">Standard Delivery</div>
                    <div className="text-xs text-slate-500">Get by 25 - 28 Jul</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm font-medium w-full md:w-auto justify-between md:justify-end">
                  <button className="text-brand-blue-600 hover:underline">Change</button>
                  <span className="text-slate-900">฿45</span>
                </div>
              </div>
              
            </div>

            {/* Payment Method */}
            <div className="bg-white p-6 rounded-sm shadow-sm">
              <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-slate-500" />
                Payment Method
              </h2>
              
              <div className="flex flex-wrap gap-3">
                <button className="border-2 border-brand-blue-600 text-brand-blue-600 font-medium px-4 py-2 rounded-sm text-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-4 h-4 bg-brand-blue-600 flex items-center justify-center transform translate-x-1/2 -translate-y-1/2 rotate-45">
                    <span className="text-white text-[8px] -rotate-45 block -ml-2 mt-2">✓</span>
                  </div>
                  Credit / Debit Card
                </button>
                <button className="border border-slate-300 text-slate-700 hover:border-brand-blue-500 hover:text-brand-blue-600 px-4 py-2 rounded-sm text-sm transition-colors">
                  PromptPay QR
                </button>
                <button className="border border-slate-300 text-slate-700 hover:border-brand-blue-500 hover:text-brand-blue-600 px-4 py-2 rounded-sm text-sm transition-colors">
                  Bank Transfer
                </button>
              </div>

              <div className="mt-6 p-4 border border-slate-200 rounded-sm bg-slate-50">
                <div className="text-sm font-medium text-slate-700 mb-4">Card Details</div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <input type="text" placeholder="Card Number" className="w-full px-3 py-2 border border-slate-300 rounded-sm text-sm outline-none focus:border-brand-blue-500" />
                  </div>
                  <div>
                    <input type="text" placeholder="MM/YY" className="w-full px-3 py-2 border border-slate-300 rounded-sm text-sm outline-none focus:border-brand-blue-500" />
                  </div>
                  <div>
                    <input type="text" placeholder="CVV" className="w-full px-3 py-2 border border-slate-300 rounded-sm text-sm outline-none focus:border-brand-blue-500" />
                  </div>
                  <div className="col-span-2">
                    <input type="text" placeholder="Name on Card" className="w-full px-3 py-2 border border-slate-300 rounded-sm text-sm outline-none focus:border-brand-blue-500" />
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Place Order Box */}
          <div className="w-full lg:w-80 shrink-0">
            <div className="bg-white p-6 rounded-sm shadow-sm sticky top-24">
              <div className="space-y-4 text-sm mb-6">
                <div className="flex justify-between text-slate-600">
                  <span>Merchandise Subtotal:</span>
                  <span>฿1,340</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping Total:</span>
                  <span>฿45</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Total Payment:</span>
                  <span className="font-bold text-2xl text-brand-blue-600">฿1,385</span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 mb-4">
                <p className="text-xs text-slate-500 leading-relaxed">
                  By clicking "Place Order", you are agreeing to Oldie Goodie's General Terms and Conditions.
                </p>
              </div>

              <Link 
                href="/checkout/success" 
                className="w-full bg-brand-blue-600 text-white text-center py-3 rounded-sm font-bold block hover:bg-brand-blue-700 shadow-sm transition-colors"
              >
                Place Order
              </Link>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
