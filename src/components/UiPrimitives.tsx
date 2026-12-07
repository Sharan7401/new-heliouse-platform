import React from 'react';
import { X, Download, Printer, FileSpreadsheet, TrendingUp, TrendingDown } from 'lucide-react';

export function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  let cls = 'bg-[#F5F5F4] text-[#525252] border-[#E8E8E8]';
  let dot = 'bg-[#737373]';

  if (
    ['active', 'delivered', 'completed', 'paid', 'verified', 'accepted', 'settled', 'received', 'approved'].includes(s)
  ) {
    cls = 'bg-[#EDF7ED] text-[#2F7F32] border-[#C8E6C9]';
    dot = 'bg-[#2F7F32]';
  } else if (['preparing', 'pending', 'pending approval', 'scheduled', 'low stock', 'partially paid', 'in transit', 'processing', 'partial'].includes(s)) {
    cls = 'bg-[#FFF4E5] text-[#B45309] border-[#FDE68A]';
    dot = 'bg-[#FA9E24]';
  } else if (['new', 'sent', 'on delivery', 'out for delivery', 'ready'].includes(s)) {
    cls = 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]';
    dot = 'bg-[#2563EB]';
  } else if (['cancelled', 'blocked', 'expired', 'overdue', 'out of stock', 'rejected', 'inactive', 'offline'].includes(s)) {
    cls = 'bg-[#FEECEE] text-[#B5121A] border-[#F9C6CB]';
    dot = 'bg-[#B5121A]';
  }

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium whitespace-nowrap ${cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  );
}

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: string;
  trendUp?: boolean;
  icon: React.ReactNode;
  tint?: 'rose' | 'amber' | 'green' | 'blue' | 'purple';
  onClick?: () => void;
}

const TINT_MAP = {
  rose: { card: 'bg-[#FFF9F9]', icon: 'bg-[#FEECEE] text-[#B5121A]' },
  amber: { card: 'bg-[#FFFDF7]', icon: 'bg-[#FEF3C7] text-[#D97706]' },
  green: { card: 'bg-[#F8FCF8]', icon: 'bg-[#DCFCE7] text-[#2F7F32]' },
  blue: { card: 'bg-[#F8FAFF]', icon: 'bg-[#DBEAFE] text-[#2563EB]' },
  purple: { card: 'bg-[#FAF8FF]', icon: 'bg-[#EDE9FE] text-[#6D28D9]' },
};

export function KpiCard({ title, value, subtitle, trend, trendUp, icon, tint = 'rose', onClick }: KpiCardProps) {
  const palette = TINT_MAP[tint];
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-[#E8E8E8] ${palette.card} p-4 shadow-card transition hover:border-[#D4D4D4] ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${palette.icon}`}>
          {icon}
        </div>
        {trend && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              trendUp ? 'bg-[#EDF7ED] text-[#2F7F32]' : 'bg-[#FEECEE] text-[#B5121A]'
            }`}
          >
            {trendUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {trend}
          </span>
        )}
      </div>
      <div className="mt-3 text-[12.5px] font-medium text-[#6B6B6B]">{title}</div>
      <div className="mt-1 font-heading text-[22px] font-extrabold tracking-tight text-[#141414]">
        {value}
      </div>
      {subtitle && <div className="mt-0.5 text-[11.5px] text-[#6B6B6B]">{subtitle}</div>}
    </div>
  );
}

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }: ModalProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
      <div className={`w-full ${maxWidth} rounded-2xl border border-[#E8E8E8] bg-white shadow-elevated`}>
        <div className="flex items-start justify-between border-b border-[#E8E8E8] px-5 py-4">
          <div>
            <h3 className="font-heading text-[17px] font-bold text-[#141414]">{title}</h3>
            {subtitle && <p className="mt-0.5 text-[12.5px] text-[#6B6B6B]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#6B6B6B] hover:bg-[#F5F5F4] hover:text-[#141414]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

export function ExportButtons({
  onCSV,
  onExcel,
  onPrint,
}: {
  onCSV: () => void;
  onExcel?: () => void;
  onPrint?: () => void;
}) {
  return (
    <div className="flex items-center gap-2 no-print">
      <button
        type="button"
        onClick={onCSV}
        className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E8E8] bg-white px-3 py-2 text-[12.5px] font-medium text-[#141414] hover:bg-[#F5F5F4]"
      >
        <Download className="h-3.5 w-3.5 text-[#6B6B6B]" />
        CSV
      </button>
      {onExcel && (
        <button
          type="button"
          onClick={onExcel}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E8E8] bg-white px-3 py-2 text-[12.5px] font-medium text-[#141414] hover:bg-[#F5F5F4]"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-[#2F7F32]" />
          Excel
        </button>
      )}
      {onPrint && (
        <button
          type="button"
          onClick={onPrint}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E8E8] bg-white px-3 py-2 text-[12.5px] font-medium text-[#141414] hover:bg-[#F5F5F4]"
        >
          <Printer className="h-3.5 w-3.5 text-[#6B6B6B]" />
          Print / PDF
        </button>
      )}
    </div>
  );
}
