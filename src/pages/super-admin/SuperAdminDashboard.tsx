import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChefHat,
  Clock,
  Crown,
  Flame,
  Pause,
  Play,
  RotateCcw,
  ShoppingBag,
  Store,
  Truck,
  Wallet,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { KpiCard, StatusBadge } from '../../components/UiPrimitives';

const SALES_SERIES: Record<string, { label: string; sales: number }[]> = {
  'This Week': [
    { label: 'Mon', sales: 5200 },
    { label: 'Tue', sales: 6100 },
    { label: 'Wed', sales: 5800 },
    { label: 'Thu', sales: 7400 },
    { label: 'Fri', sales: 8900 },
    { label: 'Sat', sales: 7800 },
    { label: 'Sun', sales: 8480 },
  ],
  'This Month': [
    { label: '1 Jun', sales: 18500 },
    { label: '6 Jun', sales: 24200 },
    { label: '11 Jun', sales: 31800 },
    { label: '16 Jun', sales: 34500 },
    { label: '21 Jun', sales: 29400 },
    { label: '26 Jun', sales: 39800 },
    { label: '30 Jun', sales: 45680 },
  ],
  'Last Month': [
    { label: '1 May', sales: 15200 },
    { label: '6 May', sales: 19400 },
    { label: '11 May', sales: 22100 },
    { label: '16 May', sales: 25600 },
    { label: '21 May', sales: 28900 },
    { label: '26 May', sales: 33400 },
    { label: '30 May', sales: 37350 },
  ],
  'Custom Range': [
    { label: 'W1', sales: 21000 },
    { label: 'W2', sales: 27500 },
    { label: 'W3', sales: 33200 },
    { label: 'W4', sales: 45680 },
  ],
};

const CATEGORY_DATA = [
  { name: 'Poultry', value: 20450, pct: '44.8%', color: '#B5121A' },
  { name: 'Beef', value: 15230, pct: '33.3%', color: '#600B0F' },
  { name: 'Mutton', value: 10000, pct: '21.9%', color: '#E8A838' },
];

export function SuperAdminDashboard({ onNavigate }: { onNavigate: (viewId: string) => void }) {
  const { db, liveTelemetry, livePaused, toggleLivePaused, startLiveDemo, resetDemo } = useApp();
  const [period, setPeriod] = useState<'This Week' | 'This Month' | 'Last Month' | 'Custom Range'>('This Month');

  const chartData = useMemo(() => SALES_SERIES[period] ?? SALES_SERIES['This Month'], [period]);
  if (!db) return null;

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-heading text-[24px] font-extrabold tracking-tight text-[#141414]">
              Welcome back, Admin
            </h1>
            <span className="rounded-full bg-[#FEECEE] px-2.5 py-0.5 text-[11px] font-semibold text-[#B5121A]">
              Super Admin
            </span>
          </div>
          <p className="mt-0.5 text-[13px] text-[#6B6B6B]">
            Here&apos;s what&apos;s happening with your business this month.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={startLiveDemo}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1118] px-3.5 py-2 text-[12.5px] font-semibold text-white shadow-sm hover:bg-[#B5121A]"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Start Live Demo
          </button>
          <button
            type="button"
            onClick={toggleLivePaused}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E8E8] bg-white px-3 py-2 text-[12.5px] font-medium text-[#141414] hover:bg-[#F5F5F4]"
          >
            {livePaused ? <Play className="h-3.5 w-3.5 text-[#2F7F32]" /> : <Pause className="h-3.5 w-3.5 text-[#B5121A]" />}
            {livePaused ? 'Resume' : 'Pause'}
          </button>
          <button
            type="button"
            onClick={resetDemo}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E8E8] bg-white px-3 py-2 text-[12.5px] font-medium text-[#141414] hover:bg-[#F5F5F4]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#6B6B6B]" />
            Reset
          </button>
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E8E8] bg-white px-3 py-2 text-[12.5px] font-medium text-[#141414]">
            <Calendar className="h-3.5 w-3.5 text-[#B5121A]" />
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as typeof period)}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option>This Week</option>
              <option>This Month</option>
              <option>Last Month</option>
              <option>Custom Range</option>
            </select>
          </div>
        </div>
      </div>

      {/* Live Telemetry Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 rounded-2xl border border-[#E8E8E8] bg-white p-2.5 shadow-card">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FAFAF8] px-3 py-2">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                livePaused ? 'bg-[#8E8E93]' : 'bg-[#2F7F32] animate-live-dot'
              }`}
            />
            <span className="text-[11.5px] font-bold tracking-[0.06em] text-[#2F7F32]">
              {livePaused ? 'PAUSED' : 'LIVE'}
            </span>
          </div>
          <span className="font-mono text-[10.5px] text-[#6B6B6B]">{liveTelemetry.lastTick}</span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('shops')}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-left hover:bg-[#FAFAF8]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FEECEE] text-[#B5121A]">
            <Store className="h-3.5 w-3.5" />
          </span>
          <div>
            <div className="text-[13px] font-bold text-[#141414]">{liveTelemetry.shopsOnline}</div>
            <div className="text-[10.5px] text-[#6B6B6B]">Shops Online</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('drivers')}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-left hover:bg-[#FAFAF8]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EDF7ED] text-[#2F7F32]">
            <Truck className="h-3.5 w-3.5" />
          </span>
          <div>
            <div className="text-[13px] font-bold text-[#141414]">{liveTelemetry.driversActive}</div>
            <div className="text-[10.5px] text-[#6B6B6B]">Drivers Active</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-left hover:bg-[#FAFAF8]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFF4E5] text-[#D97706]">
            <ChefHat className="h-3.5 w-3.5" />
          </span>
          <div>
            <div className="text-[13px] font-bold text-[#141414]">{liveTelemetry.ordersPreparing}</div>
            <div className="text-[10.5px] text-[#6B6B6B]">Orders Preparing</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-left hover:bg-[#FAFAF8]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EDE9FE] text-[#6D28D9]">
            <Truck className="h-3.5 w-3.5" />
          </span>
          <div>
            <div className="text-[13px] font-bold text-[#141414]">{liveTelemetry.outForDelivery}</div>
            <div className="text-[10.5px] text-[#6B6B6B]">Out for Delivery</div>
          </div>
        </button>

        <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FAFAF8] px-3 py-2">
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-[#B5121A]" />
            <div>
              <div className="text-[13px] font-bold text-[#141414]">
                QAR {liveTelemetry.todaySales.toLocaleString()}
              </div>
              <div className="text-[10.5px] text-[#6B6B6B]">Today · {liveTelemetry.tps} TPS</div>
            </div>
          </div>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <KpiCard
          title="Total Orders"
          value={(1240 + db.orders.length).toLocaleString()}
          trend="+18.4%"
          trendUp
          tint="rose"
          icon={<ShoppingBag className="h-4 w-4" />}
          onClick={() => onNavigate('orders')}
        />
        <KpiCard
          title="Pending Orders"
          value={120}
          trend="-8.6%"
          trendUp={false}
          tint="amber"
          icon={<Clock className="h-4 w-4" />}
          onClick={() => onNavigate('orders')}
        />
        <KpiCard
          title="Completed Orders"
          value="1,050"
          trend="+16.7%"
          trendUp
          tint="green"
          icon={<CheckCircle2 className="h-4 w-4" />}
          onClick={() => onNavigate('orders')}
        />
        <KpiCard
          title="Cancelled Orders"
          value={80}
          trend="-5.3%"
          trendUp={false}
          tint="rose"
          icon={<XCircle className="h-4 w-4" />}
          onClick={() => onNavigate('orders')}
        />
        <KpiCard
          title="Current Month Sales"
          value="QAR 45,680"
          trend="+22.3%"
          trendUp
          tint="purple"
          icon={<Wallet className="h-4 w-4" />}
          onClick={() => onNavigate('books-overview')}
        />
      </div>

      {/* Today's Intelligence Strip */}
      <div className="rounded-2xl border border-[#E8E8E8] bg-white p-4 shadow-card">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="h-4 w-1 rounded-full bg-[#B5121A]" />
            <h2 className="font-heading text-[14px] font-bold text-[#141414]">Today&apos;s Intelligence</h2>
          </div>
          <span className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#8E8E93]">
            LIVE INSIGHTS
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('items')}
            className="rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] p-3.5 text-left hover:border-[#B5121A]/40"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FEECEE] text-[#B5121A]">
                <Flame className="h-3.5 w-3.5" />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#8E8E93]">
                FASTEST SELLING
              </span>
            </div>
            <div className="mt-2.5 font-heading text-[14px] font-bold text-[#141414]">Chicken Whole</div>
            <div className="text-[11.5px] text-[#6B6B6B]">+18% today</div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('items')}
            className="rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] p-3.5 text-left hover:border-[#FA9E24]/50"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FEF3C7] text-[#D97706]">
                <AlertTriangle className="h-3.5 w-3.5" />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#8E8E93]">
                LOW STOCK
              </span>
            </div>
            <div className="mt-2.5 font-heading text-[14px] font-bold text-[#141414]">Mutton Curry Cut</div>
            <div className="text-[11.5px] text-[#6B6B6B]">18 kg remaining</div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('shops')}
            className="rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] p-3.5 text-left hover:border-[#6D28D9]/40"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EDE9FE] text-[#6D28D9]">
                <Crown className="h-3.5 w-3.5" />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#8E8E93]">
                TOP SHOP
              </span>
            </div>
            <div className="mt-2.5 font-heading text-[14px] font-bold text-[#141414]">Al Rayyan Shop</div>
            <div className="text-[11.5px] text-[#6B6B6B]">+24% sales today</div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className="rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] p-3.5 text-left hover:border-[#B5121A]/40"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FEECEE] text-[#B5121A]">
                <Clock className="h-3.5 w-3.5" />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#8E8E93]">
                DELIVERY ALERT
              </span>
            </div>
            <div className="mt-2.5 font-heading text-[14px] font-bold text-[#141414]">4 orders</div>
            <div className="text-[11.5px] text-[#6B6B6B]">approaching delivery SLA</div>
          </button>
        </div>
      </div>

      {/* Charts & Popular Items Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Sales Overview AreaChart */}
        <div className="lg:col-span-5 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-[15px] font-bold text-[#141414]">Sales Overview</h3>
              <p className="text-[12px] text-[#6B6B6B]">{period}</p>
            </div>
            <div className="flex items-center gap-1 rounded-xl bg-[#F5F5F4] p-1">
              {(['This Week', 'This Month', 'Last Month', 'Custom Range'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPeriod(tab)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    period === tab ? 'bg-[#9B1118] text-white' : 'text-[#525252] hover:text-[#141414]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-heading text-[26px] font-extrabold text-[#141414]">QAR 45,680</span>
            <span className="text-[12px] text-[#6B6B6B]">Total Sales</span>
          </div>

          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B5121A" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#B5121A" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEFEF" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#8E8E93' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#8E8E93' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v) => [`QAR ${Number(v).toLocaleString()}`, 'Sales']}
                  contentStyle={{ borderRadius: 12, borderColor: '#E8E8E8', fontSize: 12 }}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#9B1118"
                  strokeWidth={2.4}
                  fill="url(#salesGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sales by Category Donut */}
        <div className="lg:col-span-3 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card flex flex-col justify-between">
          <h3 className="font-heading text-[15px] font-bold text-[#141414]">Sales by Category</h3>
          <div className="relative h-48 my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={CATEGORY_DATA}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={54}
                  outerRadius={76}
                  paddingAngle={3}
                >
                  {CATEGORY_DATA.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `QAR ${Number(v).toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#8E8E93]">TOTAL</span>
              <span className="font-heading text-[15px] font-extrabold text-[#141414]">QAR 45,680</span>
            </div>
          </div>
          <div className="space-y-2 text-[12.5px]">
            {CATEGORY_DATA.map((c) => (
              <div key={c.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                  <span className="font-medium text-[#141414]">{c.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-[#141414]">QAR {c.value.toLocaleString()}</span>
                  <span className="text-[#8E8E93] w-10 text-right">{c.pct}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Popular Items */}
        <div className="lg:col-span-4 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading text-[15px] font-bold text-[#141414]">Popular Items</h3>
            <button
              type="button"
              onClick={() => onNavigate('items')}
              className="text-[12px] font-semibold text-[#B5121A] hover:underline"
            >
              View All →
            </button>
          </div>
          <div className="divide-y divide-[#F5F5F4]">
            {[
              { name: 'Chicken Whole', orders: 520, rev: 'QAR 7,800', tag: 'Poultry' },
              { name: 'Mutton Boneless', orders: 410, rev: 'QAR 6,450', tag: 'Mutton' },
              { name: 'Beef Boneless', orders: 350, rev: 'QAR 6,100', tag: 'Beef' },
              { name: 'Chicken Breast', orders: 300, rev: 'QAR 5,200', tag: 'Poultry' },
              { name: 'Mutton Chops', orders: 280, rev: 'QAR 4,800', tag: 'Mutton' },
            ].map((item) => (
              <div key={item.name} className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEECEE] text-[12px] font-bold text-[#B5121A]">
                    {item.tag[0]}
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-[#141414]">{item.name}</div>
                    <div className="text-[11.5px] text-[#6B6B6B]">{item.orders} Orders</div>
                  </div>
                </div>
                <span className="font-heading text-[13px] font-bold text-[#141414]">{item.rev}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom 3 Cards: Top Performing Shops, Recent Orders, Driver Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading text-[15px] font-bold text-[#141414]">Top Performing Shops</h3>
            <button
              type="button"
              onClick={() => onNavigate('shops')}
              className="text-[12px] font-semibold text-[#B5121A] hover:underline"
            >
              View All →
            </button>
          </div>
          <div className="divide-y divide-[#F5F5F4]">
            {db.shops.slice(0, 4).map((shop, idx) => (
              <div key={shop.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                      idx === 0
                        ? 'bg-[#FEF3C7] text-[#B45309]'
                        : idx === 1
                        ? 'bg-[#E2E8F0] text-[#475569]'
                        : idx === 2
                        ? 'bg-[#FFEDD5] text-[#C2410C]'
                        : 'bg-[#F5F5F4] text-[#6B6B6B]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div>
                    <div className="text-[13px] font-semibold text-[#141414]">{shop.name}</div>
                    <div className="text-[11.5px] text-[#6B6B6B]">{shop.ordersCount} Orders</div>
                  </div>
                </div>
                <span className="font-heading text-[13px] font-bold text-[#141414]">
                  QAR {shop.revenue.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading text-[15px] font-bold text-[#141414]">Recent Orders</h3>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="text-[12px] font-semibold text-[#B5121A] hover:underline"
            >
              View All →
            </button>
          </div>
          <div className="divide-y divide-[#F5F5F4]">
            {db.orders.slice(0, 4).map((ord) => (
              <div key={ord.id} className="flex items-center justify-between gap-2 py-3">
                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold text-[#B5121A]">{ord.id}</div>
                  <div className="truncate text-[11.5px] text-[#6B6B6B]">{ord.customer}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[12.5px] font-bold text-[#141414]">QAR {ord.amount}</span>
                  <StatusBadge status={ord.status} />
                  <span className="text-[11px] text-[#8E8E93]">{ord.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading text-[15px] font-bold text-[#141414]">Driver Summary</h3>
            <button
              type="button"
              onClick={() => onNavigate('drivers')}
              className="text-[12px] font-semibold text-[#B5121A] hover:underline"
            >
              View All →
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#E8E8E8] bg-[#FFF9F9] p-3.5">
              <div className="font-heading text-[20px] font-extrabold text-[#141414]">30</div>
              <div className="text-[11.5px] text-[#6B6B6B]">Total Drivers</div>
            </div>
            <div className="rounded-xl border border-[#E8E8E8] bg-[#F8FCF8] p-3.5">
              <div className="font-heading text-[20px] font-extrabold text-[#141414]">24</div>
              <div className="text-[11.5px] text-[#6B6B6B]">Active Drivers</div>
            </div>
            <div className="rounded-xl border border-[#E8E8E8] bg-[#FFFDF7] p-3.5">
              <div className="font-heading text-[20px] font-extrabold text-[#141414]">16</div>
              <div className="text-[11.5px] text-[#6B6B6B]">On Delivery</div>
            </div>
            <div className="rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] p-3.5">
              <div className="font-heading text-[20px] font-extrabold text-[#141414]">6</div>
              <div className="text-[11.5px] text-[#6B6B6B]">Offline</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
