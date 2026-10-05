const fs = require('fs');
const file = 'src/app/[locale]/(shop)/checkout/CheckoutClient.tsx';
const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
const buttonCode = [
  '              <button',
  '                onClick={handleSubmitOrder}',
  '                disabled={loading}',
  '                className="w-full bg-brand-blue-600 text-white py-4 rounded-xl font-bold hover:bg-brand-blue-700 transition disabled:opacity-50 flex justify-center items-center gap-2 shadow-md hover:shadow-lg focus:ring-4 focus:ring-brand-blue-500/20 text-lg"',
  '              >',
  '                {loading && <Loader2 className="w-5 h-5 animate-spin" />}',
  '                {loading',
  "                  ? 'กำลังเชื่อมต่อระบบชำระเงิน...'",
  "                  : 'ชำระเงินด้วย Stripe'}",
  '              </button>'
];
const newLines = [...lines.slice(0, 652), ...buttonCode, ...lines.slice(668, 673), ...lines.slice(701)];
fs.writeFileSync(file, newLines.join('\n'));
console.log('done');
