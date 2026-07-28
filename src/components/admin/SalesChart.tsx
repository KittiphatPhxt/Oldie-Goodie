'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ChartData {
  name: string;
  sales: number;
}

export default function SalesChart({ data, periodLabel }: { data: ChartData[]; periodLabel: string }) {
  return (
    <div className="h-full rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-800">ยอดขายสัปดาห์นี้</h3>
          <p className="mt-0.5 text-xs text-slate-500">นับเฉพาะคำสั่งซื้อที่ยืนยันการชำระเงินแล้ว</p>
        </div>
        <span className="w-fit rounded-lg border border-sky-100 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700">
          {periodLabel}
        </span>
      </div>
      <div className="h-[240px] w-full sm:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 5, right: 0, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis 
              dataKey="name" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
              dy={10}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
              tickFormatter={(value) => `฿${value >= 1000 ? (value / 1000) + ' พัน' : value}`}
              dx={-10}
            />
            <Tooltip
              cursor={{ fill: '#f1f5f9' }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              formatter={(value) => [`฿${Number(value ?? 0).toLocaleString()}`, 'ยอดขาย']}
            />
            <Bar dataKey="sales" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
