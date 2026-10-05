const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'app', '[locale]', '(shop)', 'checkout', 'CheckoutClient.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// Replace imports
content = content.replace(
  "import { QRCodeCanvas } from 'qrcode.react';\nimport { createOrder, verifyPaymentSlip } from '@/app/actions/checkout';\nimport { uploadSlipImage } from '@/app/actions/upload';\nimport { validateCoupon, getMyCoupons } from '@/app/actions/coupons';\nimport { addAddress } from '@/app/actions/address';\nimport generatePayload from 'promptpay-qr';",
  "import { validateCoupon, getMyCoupons } from '@/app/actions/coupons';\nimport { addAddress } from '@/app/actions/address';\nimport { loadStripe } from '@stripe/stripe-js';\n\nconst stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');"
);

// Remove PromptPay env
content = content.replace(
  "const PROMPTPAY_NUMBER = process.env.NEXT_PUBLIC_PROMPTPAY_NUMBER || '0640297030';",
  ""
);

// Find the start of CheckoutClient component
const componentStart = content.indexOf('export default function CheckoutClient');

// Replace state variables
content = content.replace(
  /  \/\/ Payment Data[\s\S]*?const isQrActive = showQr && timeLeft > 0;/m,
  `  // Payment Data
  const [paymentError, setPaymentError] = useState<string | null>(null);`
);

// Replace verification id refs with null/empty strings in coupon apply functions
content = content.replace(/setVerificationId\(null\);\s*setVerifiedSlipUrl\(null\);\s*setVerificationSummary\(''\);/g, "");

// Remove QR and Slip handlers
content = content.replace(
  /  const qrPayload = useMemo\([\s\S]*?const handleVerifySlip = async \(\) => {[\s\S]*?};\n/m,
  ""
);

content = content.replace(
  /  const handleVerifySlip = async \(\) => {[\s\S]*?};\n\n  const handleSubmitOrder = async \(\) => {[\s\S]*?};\n/m,
  `  const handleSubmitOrder = async () => {
    if (!selectedAddressId) {
      alert('กรุณาเลือกที่อยู่จัดส่ง');
      return;
    }

    setLoading(true);
    setPaymentError(null);
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          addressId: selectedAddressId,
          couponCode: appliedCoupon?.code || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาดในการสร้างรายการชำระเงิน');
      }

      // Redirect to Stripe Checkout
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error('ไม่พบ URL สำหรับชำระเงิน');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'ไม่สามารถดำเนินการชำระเงินได้';
      setPaymentError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };\n`
);

// Replace Payment Step UI (Step 2)
content = content.replace(
  /            {paymentMethod && \([\s\S]*?            \)}\n          <\/div>\n        \)}/m,
  `            <div className="flex flex-col items-center space-y-6 overflow-hidden rounded-xl border border-slate-100 bg-slate-50 px-4 py-8 text-center sm:p-10 mt-6">
              <div className="w-16 h-16 bg-brand-blue-100 text-brand-blue-600 rounded-full flex items-center justify-center mb-2 shadow-sm">
                <CreditCard className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-800 mb-2">ระบบชำระเงินปลอดภัย</h4>
                <p className="text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
                  รองรับบัตรเครดิต, เดบิต, และ PromptPay ผ่านระบบ Stripe ที่มีความปลอดภัยระดับสากล
                </p>
              </div>
              
              {paymentError && (
                <div className="w-full max-w-md rounded-xl border border-rose-200 bg-rose-50 p-4 text-left shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-full bg-rose-100 p-1.5 text-rose-600">
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-rose-800 text-sm">ไม่สามารถดำเนินการได้</p>
                      <p className="mt-1 text-xs leading-relaxed text-rose-700">{paymentError}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}`
);

// Replace Payment button in Order Summary (Step 2)
content = content.replace(
  /              <button \n                onClick={handleSubmitOrder}[\s\S]*?<\/button>\n              {!verificationId && \([\s\S]*?              \)}/m,
  `              <button 
                onClick={handleSubmitOrder}
                disabled={loading}
                className="w-full bg-brand-blue-600 text-white py-4 rounded-xl font-bold hover:bg-brand-blue-700 transition disabled:opacity-50 flex justify-center items-center gap-2 shadow-md hover:shadow-lg focus:ring-4 focus:ring-brand-blue-500/20 text-lg"
              >
                {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                {loading ? 'กำลังเชื่อมต่อระบบชำระเงิน...' : 'ชำระเงินด้วย Stripe'}
              </button>`
);

// Remove Slip Success Popup
content = content.replace(
  /      {showSlipSuccessPopup && \([\s\S]*?      \)}\n/m,
  ""
);

fs.writeFileSync(filePath, content);
console.log('Updated CheckoutClient.tsx successfully.');
