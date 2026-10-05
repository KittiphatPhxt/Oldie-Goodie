const fs = require('fs');
const file = 'src/components/admin/OrdersClient.tsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Add import for verifyStripePaymentAction
content = content.replace(
  "import { updateOrderStatus, updateOrderTracking, verifyOrderPayment, deleteOrder } from '@/app/actions/admin';",
  "import { updateOrderStatus, updateOrderTracking, verifyOrderPayment, deleteOrder, verifyStripePaymentAction } from '@/app/actions/admin';"
);

// 2. Add state for stripe data
content = content.replace(
  "const [shippingProvider, setShippingProvider] = useState('ไปรษณีย์ไทย (EMS)');",
  "const [shippingProvider, setShippingProvider] = useState('ไปรษณีย์ไทย (EMS)');\n  const [stripeData, setStripeData] = useState<any>(null);\n  const [checkingStripe, setCheckingStripe] = useState(false);"
);

// 3. Clear stripe data when opening modal
content = content.replace(
  "setShippingProvider(order.shippingProvider || 'ไปรษณีย์ไทย (EMS)');",
  "setShippingProvider(order.shippingProvider || 'ไปรษณีย์ไทย (EMS)');\n    setStripeData(null);"
);

// 4. Add handleCheckStripe function
const handleCheckStripeFunc = `
  const handleCheckStripe = async () => {
    if (!selectedOrder?.payment?.transactionId) {
      toast.error('ไม่พบเลขอ้างอิงธุรกรรม Stripe (Transaction ID)');
      return;
    }
    setCheckingStripe(true);
    try {
      const result = await verifyStripePaymentAction(selectedOrder.payment.transactionId);
      if (result.success) {
        setStripeData(result);
        toast.success('ดึงข้อมูลจาก Stripe สำเร็จ');
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error('เกิดข้อผิดพลาดในการตรวจสอบ Stripe');
    } finally {
      setCheckingStripe(false);
    }
  };
`;
content = content.replace(
  "const handleSaveTracking = async () => {",
  handleCheckStripeFunc + "\n  const handleSaveTracking = async () => {"
);

// 5. Update UI in Payment & Summary
const newPaymentBlock = `
                {/* Payment & Summary */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col gap-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[11px] text-slate-400 block uppercase font-semibold">วิธีชำระเงิน</span>
                      <span className="font-bold text-sm text-slate-700">
                        {selectedOrder.payment?.provider === 'STRIPE' ? 'Stripe' : 'พร้อมเพย์คิวอาร์'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] text-slate-400 block uppercase font-semibold">ยอดรวมสุทธิ</span>
                      <span className="font-extrabold text-xl text-brand-blue-600">
                        ฿{selectedOrder.totalAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  
                  {selectedOrder.payment?.provider === 'STRIPE' && (
                    <div className="mt-2 pt-4 border-t border-slate-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-slate-700">ตรวจสอบกับระบบ Stripe</span>
                        <button
                          onClick={handleCheckStripe}
                          disabled={checkingStripe}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
                        >
                          {checkingStripe ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                          ดึงข้อมูลล่าสุด
                        </button>
                      </div>
                      
                      {stripeData && (
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-xs space-y-1.5">
                          <div className="flex justify-between">
                            <span className="text-slate-500">สถานะชำระเงิน (Session):</span>
                            <span className={\`font-bold \${stripeData.status === 'paid' ? 'text-emerald-600' : 'text-amber-600'}\`}>
                              {stripeData.status.toUpperCase()}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">ยอดที่จ่ายจริง:</span>
                            <span className="font-semibold">฿{stripeData.amountTotal}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">ช่องทาง:</span>
                            <span className="font-semibold uppercase">{stripeData.paymentMethodTypes.join(', ')}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">อีเมลลูกค้า:</span>
                            <span className="font-semibold">{stripeData.customerEmail}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
`;

content = content.replace(
  /                {\/\* Payment & Summary \*\/}[\s\S]*?<\/div>\n                <\/div>/m,
  newPaymentBlock.trim()
);

fs.writeFileSync(file, content);
console.log('done');
