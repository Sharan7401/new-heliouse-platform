import React, { useState } from 'react';
import { Check, ChefHat, Eye, PackageCheck, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../lib/api';
import { Order, OrderStatus } from '../../types';
import { StatusBadge } from '../../components/UiPrimitives';
import { OrderDetailDrawer } from '../../components/OrderDetailDrawer';

export function SellerOrdersView({ globalSearch }: { globalSearch: string }) {
  const { db, setDbState, addToast } = useApp();
  const [tab, setTab] = useState('All');
  const [slotFilter, setSlotFilter] = useState('All Slots');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'board'>('board');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  if (!db) return null;

  const q = (search || globalSearch).toLowerCase();
  const shopOrders = db.orders.filter((o) => {
    if (o.shop !== 'Al Rayyan Shop') return false;
    if (tab !== 'All') {
      if (tab === 'Ready for Pickup' && o.status !== 'Ready') return false;
      else if (tab === 'Completed' && o.status !== 'Delivered') return false;
      else if (tab !== 'Ready for Pickup' && tab !== 'Completed' && o.status !== tab) return false;
    }
    if (slotFilter !== 'All Slots' && o.slot !== slotFilter) return false;
    if (q && !`${o.id} ${o.customer} ${o.phone}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const handleUpdateOrder = async (id: string, patch: Partial<Order> & { timelineNote?: string }) => {
    const updated = await apiFetch<Order>(`/api/orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    setDbState((p) => (p ? { ...p, orders: p.orders.map((o) => (o.id === id ? updated : o)) } : p));
    addToast('Order Updated', `${id} → ${updated.status}`, 'success');
  };

  const selectedOrder = db.orders.find((o) => o.id === selectedOrderId) || null;

  const columns: { title: string; status: OrderStatus; accent: string; btnLabel?: string; next?: OrderStatus; btnCls?: string; icon?: React.ReactNode }[] = [
    { title: 'New', status: 'New', accent: 'border-t-[#B5121A]', btnLabel: 'Accept →', next: 'Accepted', btnCls: 'bg-[#467D3F] hover:bg-[#3A6834]', icon: <Check className="h-3.5 w-3.5" /> },
    { title: 'Accepted', status: 'Accepted', accent: 'border-t-[#2563EB]', btnLabel: 'Start Preparing →', next: 'Preparing', btnCls: 'bg-[#9B1118] hover:bg-[#B5121A]', icon: <ChefHat className="h-3.5 w-3.5" /> },
    { title: 'Preparing', status: 'Preparing', accent: 'border-t-[#FA9E24]', btnLabel: 'Mark Ready →', next: 'Ready', btnCls: 'bg-[#9B1118] hover:bg-[#B5121A]', icon: <PackageCheck className="h-3.5 w-3.5" /> },
    { title: 'Ready', status: 'Ready', accent: 'border-t-[#7C3AED]' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <div className="text-[11.5px] text-[#6B6B6B]">Dashboard &gt; Orders</div>
        <h1 className="font-heading text-[24px] font-extrabold text-[#141414]">Orders</h1>
        <p className="text-[13px] text-[#6B6B6B]">Manage orders belonging to your shop only.</p>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#E8E8E8] bg-white p-1.5 shadow-card">
        {['All', 'New', 'Accepted', 'Preparing', 'Ready for Pickup', 'Completed', 'Cancelled'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-xl px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
              tab === t ? 'bg-[#9B1118] text-white' : 'text-[#525252] hover:bg-[#F5F5F4]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Filter Bar + View Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 rounded-2xl border border-[#E8E8E8] bg-white p-2.5 shadow-card">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, customer or phone"
            className="flex-1 min-w-[200px] rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] px-3 py-2 text-[13px] focus:border-[#B5121A] focus:outline-none"
          />
          <select value={slotFilter} onChange={(e) => setSlotFilter(e.target.value)} className="rounded-xl border border-[#E8E8E8] bg-white px-3 py-2 text-[12.5px]">
            <option>All Slots</option>
            <option>Morning</option>
            <option>Afternoon</option>
            <option>Evening</option>
          </select>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSlotFilter('All Slots');
              setTab('All');
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-[#E8E8E8] px-3 py-2 text-[12.5px]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>

        <div className="inline-flex items-center rounded-2xl border border-[#E8E8E8] bg-white p-1 shadow-card">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`rounded-xl px-3.5 py-1.5 text-[12.5px] font-semibold ${
              viewMode === 'list' ? 'bg-[#9B1118] text-white' : 'text-[#525252]'
            }`}
          >
            List View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('board')}
            className={`rounded-xl px-3.5 py-1.5 text-[12.5px] font-semibold ${
              viewMode === 'board' ? 'bg-[#9B1118] text-white' : 'text-[#525252]'
            }`}
          >
            Board View
          </button>
        </div>
      </div>

      {viewMode === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {columns.map((col) => {
            const colOrders = shopOrders.filter((o) => o.status === col.status);
            return (
              <div
                key={col.title}
                className={`rounded-2xl border border-[#E8E8E8] border-t-[3px] ${col.accent} bg-[#FAFAF8] p-3.5 space-y-3`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-heading text-[14px] font-bold text-[#141414]">{col.title}</span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white border border-[#E8E8E8] text-[11.5px] font-bold text-[#525252]">
                    {colOrders.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {colOrders.map((ord) => (
                    <div key={ord.id} className="rounded-2xl border border-[#E8E8E8] bg-white p-4 shadow-card space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[12.5px] font-bold text-[#B5121A]">{ord.id}</span>
                        <button
                          type="button"
                          onClick={() => setSelectedOrderId(ord.id)}
                          className="text-[#8E8E93] hover:text-[#141414]"
                          aria-label={`Inspect ${ord.id}`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                      <div>
                        <div className="font-heading text-[14px] font-bold text-[#141414]">{ord.customer}</div>
                        <div className="text-[11.5px] text-[#6B6B6B]">
                          {ord.itemsCount} items · {ord.slot}
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="font-heading text-[14px] font-extrabold text-[#141414]">QAR {ord.amount}</span>
                        <StatusBadge status={ord.payment} />
                      </div>
                      {col.next && col.btnLabel && (
                        <button
                          type="button"
                          onClick={() => handleUpdateOrder(ord.id, { status: col.next })}
                          className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-[12.5px] font-semibold text-white transition ${col.btnCls}`}
                        >
                          {col.icon}
                          <span>{col.btnLabel}</span>
                        </button>
                      )}
                    </div>
                  ))}
                  {colOrders.length === 0 && (
                    <div className="rounded-xl border border-dashed border-[#E8E8E8] py-8 text-center text-[12px] text-[#8E8E93]">
                      No orders in {col.title}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase text-[#6B6B6B]">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Slot</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F5F4]">
              {shopOrders.map((o) => (
                <tr key={o.id} className="hover:bg-[#FAFAF8]">
                  <td className="px-4 py-3 font-bold text-[#B5121A]">{o.id}</td>
                  <td className="px-4 py-3 font-medium">{o.customer}</td>
                  <td className="px-4 py-3">{o.itemsCount} items</td>
                  <td className="px-4 py-3 font-bold">QAR {o.amount}</td>
                  <td className="px-4 py-3">{o.payment}</td>
                  <td className="px-4 py-3">{o.slot}</td>
                  <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                  <td className="px-4 py-3 text-[#6B6B6B]">{o.time}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedOrderId(o.id)}
                      className="rounded-lg border border-[#E8E8E8] px-2.5 py-1 text-[12px] font-semibold hover:border-[#B5121A]"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <OrderDetailDrawer
        order={selectedOrder}
        drivers={db.drivers}
        onClose={() => setSelectedOrderId(null)}
        onUpdateOrder={handleUpdateOrder}
      />
    </div>
  );
}
