const fs = require('fs');
const file = 'src/app/[locale]/(shop)/checkout/CheckoutClient.tsx';
const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
const replacementCode = [
  '            <div className="rounded-xl border border-sky-200 bg-sky-50 p-4">',
  '              <div className="font-bold text-slate-800">ชำระเงินผ่าน Stripe</div>',
  '              <div className="mt-1 text-sm text-slate-600">กดยืนยันคำสั่งซื้อเพื่อเข้าสู่ระบบชำระเงินที่ปลอดภัย รองรับบัตรเครดิต, พร้อมเพย์ และช่องทางอื่นๆ</div>',
  '            </div>',
  '            {paymentError && (',
  '              <div',
  '                role="alert"',
  '                aria-live="assertive"',
  '                className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-left shadow-sm"',
  '              >',
  '                <div className="flex items-start gap-3">',
  '                  <div className="mt-0.5 rounded-full bg-rose-100 p-2 text-rose-600">',
  '                    <AlertTriangle className="h-5 w-5" />',
  '                  </div>',
  '                  <div className="min-w-0">',
  '                    <p className="font-bold text-rose-800">ไม่สามารถดำเนินการได้</p>',
  '                    <p className="mt-1 text-sm leading-relaxed text-rose-700">{paymentError}</p>',
  '                  </div>',
  '                </div>',
  '              </div>',
  '            )}'
];
const newLines = [...lines.slice(0, 329), ...replacementCode, ...lines.slice(503)];
fs.writeFileSync(file, newLines.join('\n'));
console.log('done');
