import Image from 'next/image';
import { Star, Truck, ShieldCheck, ShoppingCart } from 'lucide-react';

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="bg-slate-50 min-h-screen pb-12 pt-6">
      <div className="container mx-auto px-4 md:px-6">
        
        {/* Product Card */}
        <div className="bg-white rounded-sm shadow-sm p-4 md:p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-8">
            
            {/* Image Gallery */}
            <div className="w-full md:w-5/12 shrink-0">
              <div className="aspect-square relative mb-4 rounded-sm overflow-hidden bg-slate-100">
                <Image 
                  src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80" 
                  alt="Product Image" 
                  fill 
                  className="object-cover" 
                />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="w-20 h-20 shrink-0 relative rounded-sm border-2 border-transparent hover:border-brand-blue-500 cursor-pointer overflow-hidden bg-slate-100">
                    <Image 
                      src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200&q=80" 
                      alt="Thumbnail" 
                      fill 
                      className="object-cover" 
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Product Info */}
            <div className="flex-1">
              <h1 className="text-xl md:text-2xl font-semibold text-slate-900 mb-2">
                Vintage 90s Band T-Shirt Black
              </h1>
              
              <div className="flex items-center gap-4 text-sm mb-4">
                <div className="flex items-center text-brand-blue-600">
                  <span className="font-semibold underline mr-1">4.9</span>
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                </div>
                <div className="w-px h-4 bg-slate-300"></div>
                <div className="text-slate-600"><span className="font-semibold text-slate-900 underline">1.2k</span> Ratings</div>
                <div className="w-px h-4 bg-slate-300"></div>
                <div className="text-slate-600"><span className="font-semibold text-slate-900">3.5k</span> Sold</div>
              </div>

              <div className="bg-slate-50 p-4 rounded-sm flex items-end gap-3 mb-6">
                <div className="text-slate-400 line-through text-lg">฿600</div>
                <div className="text-3xl font-bold text-brand-blue-600">฿450</div>
                <div className="bg-brand-blue-100 text-brand-blue-700 text-xs font-bold px-1 py-0.5 rounded-sm uppercase">
                  25% OFF
                </div>
              </div>

              {/* Variations */}
              <div className="space-y-6 mb-8">
                <div className="flex items-center">
                  <span className="w-24 text-sm text-slate-500 shrink-0">Color</span>
                  <div className="flex gap-2">
                    <button className="border-2 border-brand-blue-600 text-brand-blue-600 px-4 py-1.5 rounded-sm text-sm font-medium">Black</button>
                    <button className="border border-slate-300 text-slate-700 px-4 py-1.5 rounded-sm text-sm hover:border-brand-blue-600 hover:text-brand-blue-600">White</button>
                  </div>
                </div>
                <div className="flex items-center">
                  <span className="w-24 text-sm text-slate-500 shrink-0">Size</span>
                  <div className="flex gap-2">
                    <button className="border border-slate-300 text-slate-700 px-4 py-1.5 rounded-sm text-sm hover:border-brand-blue-600 hover:text-brand-blue-600">M</button>
                    <button className="border-2 border-brand-blue-600 text-brand-blue-600 px-4 py-1.5 rounded-sm text-sm font-medium">L</button>
                    <button className="border border-slate-300 text-slate-700 px-4 py-1.5 rounded-sm text-sm hover:border-brand-blue-600 hover:text-brand-blue-600">XL</button>
                  </div>
                </div>
                <div className="flex items-center">
                  <span className="w-24 text-sm text-slate-500 shrink-0">Quantity</span>
                  <div className="flex items-center border border-slate-300 rounded-sm">
                    <button className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50 border-r border-slate-300">-</button>
                    <input type="text" value="1" readOnly className="w-12 h-8 text-center text-sm outline-none" />
                    <button className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50 border-l border-slate-300">+</button>
                  </div>
                  <span className="ml-4 text-sm text-slate-500">120 pieces available</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button className="flex-1 max-w-[250px] flex items-center justify-center gap-2 bg-brand-blue-50 text-brand-blue-600 border border-brand-blue-600 py-3 rounded-sm font-medium hover:bg-brand-blue-100 transition-colors">
                  <ShoppingCart className="w-5 h-5" />
                  Add To Cart
                </button>
                <button className="flex-1 max-w-[250px] bg-brand-blue-600 text-white py-3 rounded-sm font-medium shadow-sm hover:bg-brand-blue-700 transition-colors">
                  Buy Now
                </button>
              </div>

              <div className="mt-8 border-t border-slate-100 pt-6 space-y-4">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <ShieldCheck className="w-5 h-5 text-brand-blue-500" />
                  100% Authentic Guarantee
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Truck className="w-5 h-5 text-brand-blue-500" />
                  Free Shipping over ฿99
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Product Details Section */}
        <div className="bg-white rounded-sm shadow-sm p-4 md:p-6">
          <div className="bg-slate-50 p-3 mb-4 rounded-sm">
            <h2 className="text-lg font-bold text-slate-800">Product Specifications</h2>
          </div>
          <div className="space-y-4 text-sm text-slate-700 mb-8 max-w-3xl">
            <div className="flex">
              <span className="w-36 text-slate-500">Category</span>
              <span className="text-brand-blue-600">Men Clothes {'>'} Tops {'>'} T-Shirts</span>
            </div>
            <div className="flex">
              <span className="w-36 text-slate-500">Material</span>
              <span>100% Cotton</span>
            </div>
            <div className="flex">
              <span className="w-36 text-slate-500">Stock</span>
              <span>120</span>
            </div>
            <div className="flex">
              <span className="w-36 text-slate-500">Ships From</span>
              <span>Bangkok</span>
            </div>
          </div>

          <div className="bg-slate-50 p-3 mb-4 rounded-sm">
            <h2 className="text-lg font-bold text-slate-800">Product Description</h2>
          </div>
          <div className="text-sm text-slate-700 leading-relaxed max-w-3xl space-y-4">
            <p>
              Original Vintage 90s Band T-Shirt in excellent condition. 
              The print has a beautiful natural fade that gives it an authentic retro look. 
              No holes, tears, or stains.
            </p>
            <p>
              Measurements:<br/>
              Pit to Pit: 22 inches<br/>
              Length: 28 inches
            </p>
            <p>
              Please note that vintage clothing may show minor signs of wear due to age. 
              We carefully inspect all items and note any significant flaws in the description.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
