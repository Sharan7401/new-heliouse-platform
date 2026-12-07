import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  CheckCircle2,
  ChefHat,
  Clock,
  Eye,
  Package,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { KpiCard, StatusBadge } from '../../components/UiPrimitives';

const SELLER_SERIES: Record<string, { label: string; sales: number }[]> = {
  Today: [
    { label: '8AM', sales: 180 },
    { label: '9AM', sales: 245 },
    { label: '10AM', sales: 325 },
    { label: '11AM', sales: 280 },
    { label: '12PM', sales: 410 },
    { label: '1PM', sales: 350 },
    { label: '2PM', sales: 295 },
    { label: '3PM', sales: 340 },
    { label: '4PM', sales: 420 },
    { label: '5PM', sales: 385 },
    { label: '6PM', sales: 520 },
    { label: '7PM', sales: 610 },
    { label: '8PM', sales: 485 },
  ],
  'This Week': [
    { label: 'Sun', sales: 3200 },
    { label: 'Mon', sales: 3550 },
    { label: 'Tue', sales: 3420 },
    { label: 'Wed', sales: 3890 },
    { label: 'Thu', sales: 4300 },
    { label: 'Fri', sales: 4950 },
    { label: 'Sat', sales: 3850 },
  ],
  'This Month': [
    { label: 'W1', sales: 14200 },
    { label: 'W2', sales: 16800 },
    { label: 'W3', sales: 17400 },
    { label: 'W4', sales: 17780 },
  ],
};

export function SellerDashboard({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { db } = useApp();
  const [range, setRange] = useState<'Today' | 'This Week' | 'This Month'>('Today');
  const chartData = useMemo(() => SELLER_SERIES[range], [range]);
  if (!db) return null;

  const shopOrders = db.orders.filter((o) => o.shop === 'Al Rayyan Shop');
  const online = db.sellerSettings.shopOnline;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-[24px] font-extrabold tracking-tight text-[#141414]">
            Good Night, <span className="text-[#7D1216]">Al Rayyan Shop</span>
          </h1>
          <p className="mt-0.5 text-[13px] text-[#6B6B6B]">
            Here is today&apos;s shop performance and order activity.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[12.5px] text-[#6B6B6B]">
            {new Date().toLocaleDateString('en-GB', {
              weekday: 'long',
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-semibold ${
              online
                ? 'border-[#C8E6C9] bg-[#EDF7ED] text-[#2F7F32]'
                : 'border-[#F9C6CB] bg-[#FEECEE] text-[#B5121A]'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${online ? 'bg-[#2F7F32]' : 'bg-[#B5121A]'}`} />
            {online ? 'Shop Online' : 'Shop Offline'}
          </span>
        </div>
      </div>

      {/* 6 KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        <KpiCard title="Today's Orders" value={28} subtitle="Across all slots" tint="rose" icon={<ShoppingBag className="h-4 w-4" />} onClick={() => onNavigate('orders')} />
        <KpiCard title="Pending Orders" value={6} subtitle="Awaiting action" tint="amber" icon={<Clock className="h-4 w-4" />} onClick={() => onNavigate('orders')} />
        <KpiCard title="Preparing" value={4} subtitle="In kitchen" tint="blue" icon={<ChefHat className="h-4 w-4" />} onClick={() => onNavigate('orders')} />
        <KpiCard title="Completed Today" value={18} subtitle="Delivered / picked up" tint="green" icon={<CheckCircle2 className="h-4 w-4" />} onClick={() => onNavigate('orders')} />
        <KpiCard title="Today's Sales" value="QAR 3,850" subtitle="Gross revenue" tint="purple" icon={<Wallet className="h-4 w-4" />} onClick={() => onNavigate('earnings')} />
        <KpiCard title="Low Stock Items" value={7} subtitle="Needs reorder" tint="rose" icon={<AlertTriangle className="h-4 w-4" />} onClick={() => onNavigate('low-stock')} />
      </div>

      {/* Today's Sales + Order Status Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-heading text-[15px] font-bold">Today&apos;s Sales</h3>
              <p className="text-[12px] text-[#6B6B6B]">Sales performance over time</p>
            </div>
            <div className="flex items-center gap-1 rounded-xl bg-[#F5F5F4] p-1">
              {(['Today', 'This Week', 'This Month'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`rounded-lg px-3 py-1 text-[11.5px] font-semibold transition ${
                    range === r ? 'bg-[#9B1118] text-white' : 'text-[#525252]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="sellerGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B5121A" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#B5121A" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEFEF" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#8E8E93' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#8E8E93' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v) => [`QAR ${Number(v).toLocaleString()}`, 'Sales']} />
                <Area type="monotone" dataKey="sales" stroke="#9B1118" strokeWidth={2.4} fill="url(#sellerGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card">
          <h3 className="font-heading text-[15px] font-bold">Order Status Overview</h3>
          <p className="text-[12px] text-[#6B6B6B] mb-4">Click a status to view orders</p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'New', count: shopOrders.filter((o) => o.status === 'New').length || 6, bg: 'bg-[#FFF5F5] border-[#F9C6CB]', icon: <ShoppingBag className="h-4 w-4 text-[#B5121A]" /> },
              { label: 'Accepted', count: shopOrders.filter((o) => o.status === 'Accepted').length || 5, bg: 'bg-[#EFF6FF] border-[#BFDBFE]', icon: <Package className="h-4 w-4 text-[#2563EB]" /> },
              { label: 'Preparing', count: shopOrders.filter((o) => o.status === 'Preparing').length || 4, bg: 'bg-[#FFFDF4] border-[#FDE68A]', icon: <ChefHat className="h-4 w-4 text-[#D97706]" /> },
              { label: 'Ready', count: 3, bg: 'bg-[#FAF5FF] border-[#DDD6FE]', icon: <Package className="h-4 w-4 text-[#6D28D9]" /> },
              { label: 'Completed', count: 18, bg: 'bg-[#F4FAF4] border-[#C8E6C9]', icon: <CheckCircle2 className="h-4 w-4 text-[#2F7F32]" /> },
            ].map((card) => (
              <button
                key={card.label}
                type="button"
                onClick={() => onNavigate('orders')}
                className={`rounded-2xl border p-4 text-center transition hover:scale-[1.02] ${card.bg}`}
              >
                <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm">
                  {card.icon}
                </div>
                <div className="mt-2 font-heading text-[20px] font-extrabold text-[#141414]">{card.count}</div>
                <div className="text-[11.5px] font-medium text-[#525252]">{card.label}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Orders + Top Selling + Inventory Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
          <div className="flex items-center justify-between border-b border-[#E8E8E8] px-5 py-3.5">
            <h3 className="font-heading text-[15px] font-bold">Recent Orders</h3>
            <button type="button" onClick={() => onNavigate('orders')} className="text-[12px] font-semibold text-[#B5121A]">
              View All →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[10.5px] font-bold uppercase text-[#6B6B6B]">
                <tr>
                  <th className="px-4 py-2.5">Order ID</th>
                  <th className="px-4 py-2.5">Customer</th>
                  <th className="px-4 py-2.5">Amount</th>
                  <th className="px-4 py-2.5">Slot</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F5F4]">
                {shopOrders.slice(0, 5).map((o) => (
                  <tr key={o.id} className="hover:bg-[#FAFAF8]">
                    <td className="px-4 py-2.5 font-bold text-[#B5121A]">{o.id}</td>
                    <td className="px-4 py-2.5 font-medium">{o.customer}</td>
                    <td className="px-4 py-2.5 font-bold">QAR {o.amount}</td>
                    <td className="px-4 py-2.5 text-[#6B6B6B]">{o.slot}</td>
                    <td className="px-4 py-2.5"><StatusBadge status={o.status} /></td>
                    <td className="px-4 py-2.5 text-right">
                      <button type="button" onClick={() => onNavigate('orders')} className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#B5121A]">
                        <Eye className="h-3.5 w-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-3 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-[15px] font-bold">Top Selling Products</h3>
            <button type="button" onClick={() => onNavigate('products')} className="text-[12px] font-semibold text-[#B5121A]">
              View →
            </button>
          </div>
          {db.items.slice(0, 4).map((item) => (
            <div key={item.id} className="flex items-center justify-between py-1.5 border-b border-[#F5F5F4] last:border-none">
              <div>
                <div className="text-[13px] font-semibold">{item.name}</div>
                <div className="text-[11px] text-[#6B6B6B]">{item.sold} sold today</div>
              </div>
              <span className="font-bold text-[13px]">QAR {item.price}</span>
            </div>
          ))}
        </div>

        <div className="lg:col-span-3 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-[15px] font-bold">Inventory Alerts</h3>
            <button type="button" onClick={() => onNavigate('low-stock')} className="text-[12px] font-semibold text-[#B5121A]">
              Restock →
            </button>
          </div>
          {db.items
            .filter((i) => i.status !== 'Active')
            .map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-xl border border-[#FDE68A] bg-[#FFFDF4] p-2.5">
                <div>
                  <div className="text-[12.5px] font-semibold text-[#141414]">{item.name}</div>
                  <div className="text-[11px] text-[#B45309]">{item.stock} units left</div>
                </div>
                <StatusBadge status={item.status} />
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
