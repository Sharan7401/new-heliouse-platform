import React, { useState } from 'react';
import { X, User, MapPin, CreditCard, Clock, Phone, Truck, CheckCircle2 } from 'lucide-react';
import { Driver, Order, OrderStatus } from '../types';
import { StatusBadge } from './UiPrimitives';

interface OrderDetailDrawerProps {
  order: Order | null;
  drivers: Driver[];
  onClose: () => void;
  onUpdateOrder: (id: string, patch: Partial<Order> & { timelineNote?: string }) => Promise<void>;
}

const NEXT_STATUS_MAP: Partial<Record<OrderStatus, OrderStatus>> = {
  New: 'Accepted',
  Accepted: 'Preparing',
  Preparing: 'Ready',
  Ready: 'Out for Delivery',
  'Out for Delivery': 'Delivered',
};

export function OrderDetailDrawer({ order, drivers, onClose, onUpdateOrder }: OrderDetailDrawerProps) {
  const [assigning, setAssigning] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState('');

  if (!order) return null;
  const nextStatus = NEXT_STATUS_MAP[order.status];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[2px]">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-elevated border-l border-[#E8E8E8]">
        <div className="flex items-start justify-between border-b border-[#E8E8E8] px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-heading text-[18px] font-bold text-[#141414]">{order.id}</h3>
              <StatusBadge status={order.status} />
            </div>
            <p className="mt-0.5 text-[12.5px] text-[#6B6B6B]">
              {order.customer} · {order.shop}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E8E8E8] p-1.5 text-[#6B6B6B] hover:bg-[#F5F5F4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Customer */}
          <section className="rounded-2xl border border-[#E8E8E8] p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.07em] text-[#6B6B6B]">
              <User className="h-3.5 w-3.5 text-[#B5121A]" />
              Customer
            </div>
            <div className="flex justify-between text-[13px]">
              <span className="text-[#6B6B6B]">Name</span>
              <span className="font-medium text-[#141414]">{order.customer}</span>
            </div>
            <div className="flex justify-between text-[13px]">
              <span className="text-[#6B6B6B]">Phone</span>
              <span className="font-medium text-[#141414]">{order.phone}</span>
            </div>
          </section>

          {/* Shop & Delivery */}
          <section className="rounded-2xl border border-[#E8E8E8] p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.07em] text-[#6B6B6B]">
              <MapPin className="h-3.5 w-3.5 text-[#B5121A]" />
              Shop &amp; Delivery
            </div>
            <div className="flex justify-between text-[13px]">
              <span className="text-[#6B6B6B]">Shop</span>
              <span className="font-medium text-[#141414]">{order.shop}</span>
            </div>
            <div className="flex justify-between text-[13px]">
              <span className="text-[#6B6B6B]">Delivery Type</span>
              <span className="font-medium text-[#141414]">{order.deliveryType}</span>
            </div>
            <div className="flex justify-between gap-4 text-[13px]">
              <span className="text-[#6B6B6B] shrink-0">Address</span>
              <span className="font-medium text-[#141414] text-right">{order.address}</span>
            </div>
            <div className="flex justify-between text-[13px]">
              <span className="text-[#6B6B6B]">Slot</span>
              <span className="font-medium text-[#141414]">{order.slot}</span>
            </div>
            <div className="flex justify-between text-[13px]">
              <span className="text-[#6B6B6B]">Assigned Driver</span>
              <span className="font-medium text-[#141414]">{order.driver}</span>
            </div>
          </section>

          {/* Payment */}
          <section className="rounded-2xl border border-[#E8E8E8] p-4 space-y-2">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.07em] text-[#6B6B6B]">
              <CreditCard className="h-3.5 w-3.5 text-[#B5121A]" />
              Payment
            </div>
            <div className="text-[12px] text-[#6B6B6B] pb-1 border-b border-[#F5F5F4]">{order.itemsSummary}</div>
            <div className="flex justify-between text-[13px]">
              <span className="text-[#6B6B6B]">Method</span>
              <span className="font-medium text-[#141414]">{order.payment}</span>
            </div>
            <div className="flex justify-between text-[13px]">
              <span className="text-[#6B6B6B]">Subtotal</span>
              <span className="font-medium text-[#141414]">QAR {order.subtotal}</span>
            </div>
            <div className="flex justify-between text-[13px]">
              <span className="text-[#6B6B6B]">Delivery Fee</span>
              <span className="font-medium text-[#141414]">QAR {order.deliveryFee}</span>
            </div>
            <div className="flex justify-between text-[13px]">
              <span className="text-[#6B6B6B]">Discount</span>
              <span className="font-medium text-[#141414]">QAR {order.discount}</span>
            </div>
            <div className="flex justify-between border-t border-[#E8E8E8] pt-2 text-[14px] font-bold text-[#141414]">
              <span>Total</span>
              <span>QAR {order.amount}</span>
            </div>
          </section>

          {/* Status Timeline */}
          <section className="rounded-2xl border border-[#E8E8E8] p-4">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.07em] text-[#6B6B6B] mb-3">
              <Clock className="h-3.5 w-3.5 text-[#B5121A]" />
              Status Timeline
            </div>
            <div className="space-y-3">
              {order.timeline.map((step, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      step.completed ? 'text-[#2F7F32]' : 'text-[#D4D4D4]'
                    }`}
                  />
                  <div className="flex-1 text-[12.5px]">
                    <div className="flex justify-between font-semibold text-[#141414]">
                      <span>{step.status}</span>
                      <span className="text-[11px] font-normal text-[#8E8E93]">{step.time}</span>
                    </div>
                    <div className="text-[11.5px] text-[#6B6B6B]">{step.note}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {order.notes && (
            <section className="rounded-2xl border border-[#E8E8E8] bg-[#FAFAF8] p-3.5 text-[12.5px] text-[#525252]">
              <span className="font-semibold text-[#141414]">Order Notes: </span>
              {order.notes}
            </section>
          )}

          {assigning && (
            <div className="rounded-2xl border border-[#B5121A]/30 bg-[#FFF7F7] p-3.5 space-y-2.5">
              <div className="text-[12.5px] font-semibold text-[#141414]">Select Driver</div>
              <select
                value={selectedDriver || order.driver}
                onChange={(e) => setSelectedDriver(e.target.value)}
                className="w-full rounded-xl border border-[#E8E8E8] bg-white px-3 py-2 text-[13px]"
              >
                {drivers.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name} ({d.area} · {d.status})
                  </option>
                ))}
              </select>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAssigning(false)}
                  className="rounded-xl border border-[#E8E8E8] bg-white px-3 py-1.5 text-[12px] font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const chosen = selectedDriver || drivers[0]?.name || 'Rashid Al Mansoori';
                    await onUpdateOrder(order.id, { driver: chosen, timelineNote: `Assigned to ${chosen}` });
                    setAssigning(false);
                  }}
                  className="rounded-xl bg-[#B5121A] px-3 py-1.5 text-[12px] font-semibold text-white"
                >
                  Confirm Driver
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[#E8E8E8] px-5 py-3.5 bg-[#FAFAF8]">
          <a
            href={`tel:${order.phone}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E8E8] bg-white px-3 py-2 text-[12.5px] font-medium text-[#141414] hover:bg-[#F5F5F4]"
          >
            <Phone className="h-3.5 w-3.5" />
            Contact
          </a>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAssigning((a) => !a)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E8E8] bg-white px-3 py-2 text-[12.5px] font-medium text-[#141414] hover:bg-[#F5F5F4]"
            >
              <Truck className="h-3.5 w-3.5" />
              Assign Driver
            </button>
            {nextStatus && (
              <button
                type="button"
                onClick={() => onUpdateOrder(order.id, { status: nextStatus })}
                className="rounded-xl bg-[#B5121A] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#8B0E14]"
              >
                Mark {nextStatus}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
