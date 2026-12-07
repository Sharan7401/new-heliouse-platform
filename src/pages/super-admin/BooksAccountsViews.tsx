import React, { useState } from 'react';
import {
  Bar,
  BarChart,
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
  BarChart3,
  Building2,
  FileText,
  Plus,
  Receipt,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiFetch, exportToCSV, exportToExcel } from '../../lib/api';
import { Expense, Invoice, Purchase, Quotation } from '../../types';
import { ExportButtons, KpiCard, Modal, StatusBadge } from '../../components/UiPrimitives';

const INCOME_EXPENSE_DATA = [
  { month: 'Mar', income: 32000, expense: 18000 },
  { month: 'Apr', income: 38200, expense: 19400 },
  { month: 'May', income: 41000, expense: 20100 },
  { month: 'Jun', income: 44600, expense: 20900 },
  { month: 'Jul', income: 45244, expense: 21245 },
];

const VALUATION_DATA = [
  { name: 'Poultry', value: 12400, color: '#B5121A' },
  { name: 'Beef', value: 9800, color: '#600B0F' },
  { name: 'Mutton', value: 6200, color: '#E8A838' },
];

export function BooksOverviewView({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { db } = useApp();
  const [period, setPeriod] = useState<'This Month' | 'This Quarter' | 'This Year'>('This Month');
  if (!db) return null;

  const mult = period === 'This Year' ? 12 : period === 'This Quarter' ? 3 : 1;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11.5px] text-[#6B6B6B]">Dashboard / Books &amp; Accounts</div>
          <h1 className="font-heading text-[24px] font-extrabold text-[#141414]">Books &amp; Accounts</h1>
          <p className="text-[13px] text-[#6B6B6B]">Financial overview across revenue, expenses, banking and reporting.</p>
        </div>
        <div className="flex items-center gap-1 rounded-2xl border border-[#E8E8E8] bg-white p-1">
          {(['This Month', 'This Quarter', 'This Year'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`rounded-xl px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
                period === p ? 'bg-[#9B1118] text-white' : 'text-[#525252] hover:bg-[#F5F5F4]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Revenue" value={`QAR ${(45244 * mult).toLocaleString()}`} subtitle={period} tint="green" icon={<TrendingUp className="h-4 w-4" />} />
        <KpiCard title="Total Expenses" value={`QAR ${(21245 * mult).toLocaleString()}`} subtitle={period} tint="rose" icon={<TrendingDown className="h-4 w-4" />} />
        <KpiCard title="Net Profit" value={`QAR ${(23999 * mult).toLocaleString()}`} subtitle={period} tint="rose" icon={<Wallet className="h-4 w-4" />} />
        <KpiCard title="Outstanding Receivables" value="QAR 8,043" subtitle="Awaiting payment" tint="amber" icon={<Receipt className="h-4 w-4" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-heading text-[15px] font-bold">Income vs Expense</h3>
              <p className="text-[12px] text-[#6B6B6B]">{period}</p>
            </div>
            <span className="text-[12px] font-bold text-[#2F7F32]">↗ +12.4%</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={INCOME_EXPENSE_DATA} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEFEF" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#8E8E93' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#8E8E93' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="income" name="Income" fill="#B5121A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" name="Expense" fill="#C48B8E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading text-[15px] font-bold">Recent Quotations</h3>
            <button type="button" onClick={() => onNavigate('books-quotations')} className="text-[12px] font-semibold text-[#B5121A]">
              View all →
            </button>
          </div>
          <div className="divide-y divide-[#F5F5F4]">
            {db.quotations.map((q) => (
              <div key={q.id} className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[13px] font-bold text-[#141414]">{q.id}</div>
                  <div className="text-[11.5px] text-[#6B6B6B]">{q.customerOrShop}</div>
                </div>
                <div className="text-right">
                  <div className="text-[13px] font-bold">QAR {q.amount.toLocaleString()}</div>
                  <StatusBadge status={q.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading text-[15px] font-bold">Pending Invoices</h3>
            <button type="button" onClick={() => onNavigate('books-invoices')} className="text-[12px] font-semibold text-[#B5121A]">
              View all →
            </button>
          </div>
          <div className="space-y-2.5">
            {db.invoices.filter((i) => i.balance > 0).map((inv) => (
              <div key={inv.id} className="flex items-center justify-between rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] p-3">
                <div>
                  <div className="font-bold text-[13px]">{inv.id}</div>
                  <div className="text-[11.5px] text-[#6B6B6B]">{inv.customer}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-[13px]">QAR {inv.balance.toLocaleString()}</div>
                  <StatusBadge status={inv.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading text-[15px] font-bold">Inventory Valuation</h3>
            <button type="button" onClick={() => onNavigate('books-inventory')} className="text-[12px] font-semibold text-[#B5121A]">
              Details →
            </button>
          </div>
          <div className="relative h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={VALUATION_DATA} dataKey="value" innerRadius={48} outerRadius={68} paddingAngle={3}>
                  {VALUATION_DATA.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-heading text-[16px] font-extrabold">28.4K</span>
              <span className="text-[10.5px] text-[#6B6B6B]">Total</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading text-[15px] font-bold">Financial Reports</h3>
            <button type="button" onClick={() => onNavigate('books-reports')} className="text-[12px] font-semibold text-[#B5121A]">
              All reports →
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {['Profit & Loss', 'Balance Sheet', 'Cash Flow', 'Tax Summary'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onNavigate('books-reports')}
                className="rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] p-3 text-left text-[12.5px] font-semibold hover:border-[#B5121A]"
              >
                <FileText className="h-4 w-4 text-[#B5121A] mb-1.5" />
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function QuotationsView() {
  const { db, setDbState, addToast } = useApp();
  const [tab, setTab] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ customerOrShop: 'Al Rayyan Shop', items: 10, amount: 4200 });
  if (!db) return null;
  const filtered = db.quotations.filter((q) => (tab === 'All' ? true : q.status === tab));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiFetch<Quotation>('/api/books/quotations', { method: 'POST', body: JSON.stringify(form) });
    setDbState((p) => (p ? { ...p, quotations: [created, ...p.quotations] } : p));
    setModalOpen(false);
    addToast('Quotation Created', created.id, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-[22px] font-extrabold">Quotation</h1>
        <div className="flex items-center gap-2">
          <ExportButtons onCSV={() => exportToCSV('quotations.csv', filtered as unknown as Record<string, unknown>[])} />
          <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1118] px-3.5 py-2 text-[12.5px] font-semibold text-white">
            <Plus className="h-4 w-4" /> Create Quotation
          </button>
        </div>
      </div>
      <div className="flex gap-1.5 rounded-2xl border border-[#E8E8E8] bg-white p-1.5 w-fit">
        {['All', 'Draft', 'Sent', 'Accepted', 'Expired'].map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={`rounded-xl px-3 py-1.5 text-[12.5px] font-semibold ${tab === t ? 'bg-[#9B1118] text-white' : 'text-[#525252]'}`}>{t}</button>
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase text-[#6B6B6B]">
            <tr>
              <th className="px-4 py-3">Quotation #</th>
              <th className="px-4 py-3">Customer / Shop</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3">Expiry</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F5F4]">
            {filtered.map((q) => (
              <tr key={q.id}>
                <td className="px-4 py-3 font-bold text-[#B5121A]">{q.id}</td>
                <td className="px-4 py-3 font-medium">{q.customerOrShop}</td>
                <td className="px-4 py-3 text-[#6B6B6B]">{q.created}</td>
                <td className="px-4 py-3 text-[#6B6B6B]">{q.expiry}</td>
                <td className="px-4 py-3">{q.items}</td>
                <td className="px-4 py-3 font-bold">QAR {q.amount.toLocaleString()}</td>
                <td className="px-4 py-3"><StatusBadge status={q.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Quotation">
        <form onSubmit={handleCreate} className="space-y-3">
          <input required placeholder="Customer / Shop" value={form.customerOrShop} onChange={(e) => setForm({ ...form, customerOrShop: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <input type="number" placeholder="Amount (QAR)" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <button type="submit" className="w-full rounded-xl bg-[#B5121A] py-2 text-[13px] font-semibold text-white">Create</button>
        </form>
      </Modal>
    </div>
  );
}

export function InvoicesView() {
  const { db, setDbState, addToast } = useApp();
  const [tab, setTab] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ customer: 'Al Rayyan Shop', amount: 6400 });
  if (!db) return null;
  const filtered = db.invoices.filter((i) => (tab === 'All' ? true : i.status === tab));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiFetch<Invoice>('/api/books/invoices', { method: 'POST', body: JSON.stringify(form) });
    setDbState((p) => (p ? { ...p, invoices: [created, ...p.invoices] } : p));
    setModalOpen(false);
    addToast('Invoice Created', created.id, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-[22px] font-extrabold">Invoices</h1>
        <div className="flex items-center gap-2">
          <ExportButtons onCSV={() => exportToCSV('invoices.csv', filtered as unknown as Record<string, unknown>[])} onExcel={() => exportToExcel('invoices.xls', filtered as unknown as Record<string, unknown>[])} />
          <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1118] px-3.5 py-2 text-[12.5px] font-semibold text-white">
            <Plus className="h-4 w-4" /> Create Invoice
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard title="Total Invoiced" value="QAR 94,337" tint="rose" icon={<Receipt className="h-4 w-4" />} />
        <KpiCard title="Paid" value="QAR 72,720" tint="green" icon={<Receipt className="h-4 w-4" />} />
        <KpiCard title="Outstanding" value="QAR 16,558" tint="amber" icon={<Receipt className="h-4 w-4" />} />
        <KpiCard title="Overdue" value="QAR 5,059" tint="rose" icon={<Receipt className="h-4 w-4" />} />
      </div>
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#E8E8E8] bg-white p-1.5 w-fit">
        {['All', 'Draft', 'Sent', 'Paid', 'Partially Paid', 'Overdue', 'Cancelled'].map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={`rounded-xl px-3 py-1.5 text-[12.5px] font-semibold ${tab === t ? 'bg-[#9B1118] text-white' : 'text-[#525252]'}`}>{t}</button>
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase text-[#6B6B6B]">
            <tr>
              <th className="px-4 py-3">Invoice #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Issue Date</th>
              <th className="px-4 py-3">Due Date</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Paid</th>
              <th className="px-4 py-3">Balance</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F5F4]">
            {filtered.map((inv) => (
              <tr key={inv.id}>
                <td className="px-4 py-3 font-bold text-[#B5121A]">{inv.id}</td>
                <td className="px-4 py-3 font-medium">{inv.customer}</td>
                <td className="px-4 py-3 text-[#6B6B6B]">{inv.issueDate}</td>
                <td className="px-4 py-3 text-[#6B6B6B]">{inv.dueDate}</td>
                <td className="px-4 py-3 font-bold">QAR {inv.amount.toLocaleString()}</td>
                <td className="px-4 py-3 text-[#2F7F32]">QAR {inv.paid.toLocaleString()}</td>
                <td className="px-4 py-3 font-semibold">QAR {inv.balance.toLocaleString()}</td>
                <td className="px-4 py-3"><StatusBadge status={inv.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Invoice">
        <form onSubmit={handleCreate} className="space-y-3">
          <input required placeholder="Customer / Shop" value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <input type="number" placeholder="Amount (QAR)" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <button type="submit" className="w-full rounded-xl bg-[#B5121A] py-2 text-[13px] font-semibold text-white">Create Invoice</button>
        </form>
      </Modal>
    </div>
  );
}

export function PurchasesView() {
  const { db, setDbState, addToast } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ supplier: 'Qatar Poultry Farms', items: 80, amount: 5200 });
  if (!db) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiFetch<Purchase>('/api/books/purchases', { method: 'POST', body: JSON.stringify(form) });
    setDbState((p) => (p ? { ...p, purchases: [created, ...p.purchases] } : p));
    setModalOpen(false);
    addToast('Purchase Order Created', created.id, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-[22px] font-extrabold">Purchases</h1>
        <div className="flex items-center gap-2">
          <ExportButtons onCSV={() => exportToCSV('purchases.csv', db.purchases as unknown as Record<string, unknown>[])} />
          <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1118] px-3.5 py-2 text-[12.5px] font-semibold text-white">
            <Plus className="h-4 w-4" /> Create Purchase
          </button>
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase text-[#6B6B6B]">
            <tr>
              <th className="px-4 py-3">Purchase #</th>
              <th className="px-4 py-3">Supplier</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Receiving</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F5F4]">
            {db.purchases.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-bold text-[#B5121A]">{p.id}</td>
                <td className="px-4 py-3 font-medium">{p.supplier}</td>
                <td className="px-4 py-3 text-[#6B6B6B]">{p.date}</td>
                <td className="px-4 py-3">{p.items}</td>
                <td className="px-4 py-3 font-bold">QAR {p.amount.toLocaleString()}</td>
                <td className="px-4 py-3"><StatusBadge status={p.payment} /></td>
                <td className="px-4 py-3"><StatusBadge status={p.receiving} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Purchase">
        <form onSubmit={handleCreate} className="space-y-3">
          <input required placeholder="Supplier" value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <input type="number" placeholder="Amount (QAR)" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <button type="submit" className="w-full rounded-xl bg-[#B5121A] py-2 text-[13px] font-semibold text-white">Save Purchase</button>
        </form>
      </Modal>
    </div>
  );
}

export function ExpensesView() {
  const { db, setDbState, addToast } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ category: 'Cold Chain', description: '', amount: 1500 });
  if (!db) return null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiFetch<Expense>('/api/books/expenses', { method: 'POST', body: JSON.stringify(form) });
    setDbState((p) => (p ? { ...p, expenses: [created, ...p.expenses] } : p));
    setModalOpen(false);
    addToast('Expense Recorded', created.id, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-[22px] font-extrabold">Expenses</h1>
        <div className="flex items-center gap-2">
          <ExportButtons onCSV={() => exportToCSV('expenses.csv', db.expenses as unknown as Record<string, unknown>[])} />
          <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1118] px-3.5 py-2 text-[12.5px] font-semibold text-white">
            <Plus className="h-4 w-4" /> Add Expense
          </button>
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase text-[#6B6B6B]">
            <tr>
              <th className="px-4 py-3">Expense #</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F5F4]">
            {db.expenses.map((ex) => (
              <tr key={ex.id}>
                <td className="px-4 py-3 font-bold text-[#B5121A]">{ex.id}</td>
                <td className="px-4 py-3 font-medium">{ex.category}</td>
                <td className="px-4 py-3 text-[#525252]">{ex.description}</td>
                <td className="px-4 py-3 text-[#6B6B6B]">{ex.date}</td>
                <td className="px-4 py-3 font-bold">QAR {ex.amount.toLocaleString()}</td>
                <td className="px-4 py-3">{ex.method}</td>
                <td className="px-4 py-3"><StatusBadge status={ex.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Expense">
        <form onSubmit={handleAdd} className="space-y-3">
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]">
            <option>Cold Chain</option>
            <option>Logistics</option>
            <option>Packaging</option>
            <option>Utilities</option>
          </select>
          <input required placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <input type="number" placeholder="Amount (QAR)" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <button type="submit" className="w-full rounded-xl bg-[#B5121A] py-2 text-[13px] font-semibold text-white">Save Expense</button>
        </form>
      </Modal>
    </div>
  );
}

export function AccountsInventoryView() {
  const { db } = useApp();
  if (!db) return null;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-[22px] font-extrabold">Accounts Inventory</h1>
        <ExportButtons onCSV={() => exportToCSV('accounts-inventory.csv', db.items as unknown as Record<string, unknown>[])} />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KpiCard title="Total Inventory Value" value="QAR 14,505" tint="rose" icon={<Wallet className="h-4 w-4" />} />
        <KpiCard title="Poultry" value="QAR 6,348" tint="amber" icon={<Wallet className="h-4 w-4" />} />
        <KpiCard title="Beef" value="QAR 4,997" tint="purple" icon={<Wallet className="h-4 w-4" />} />
        <KpiCard title="Mutton" value="QAR 3,161" tint="blue" icon={<Wallet className="h-4 w-4" />} />
        <KpiCard title="Stock Movement Value" value="QAR 4,385" tint="green" icon={<TrendingUp className="h-4 w-4" />} />
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase text-[#6B6B6B]">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Quantity</th>
              <th className="px-4 py-3">Avg Cost</th>
              <th className="px-4 py-3">Selling Value</th>
              <th className="px-4 py-3">Inventory Value</th>
              <th className="px-4 py-3">Movement</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F5F4]">
            {db.items.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 font-semibold">{item.name}</td>
                <td className="px-4 py-3">{item.stock} units</td>
                <td className="px-4 py-3">QAR {item.cost}</td>
                <td className="px-4 py-3">QAR {item.price}</td>
                <td className="px-4 py-3 font-bold">QAR {(item.stock * item.cost).toLocaleString()}</td>
                <td className="px-4 py-3 text-[#2F7F32]">+{item.stockIn} / -{item.sold}</td>
                <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function BanksView() {
  const { db } = useApp();
  if (!db) return null;
  return (
    <div className="space-y-5">
      <h1 className="font-heading text-[22px] font-extrabold">Banks</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard title="Total Bank Balance" value="QAR 342,159" tint="green" icon={<Building2 className="h-4 w-4" />} />
        <KpiCard title="Incoming (7d)" value="QAR 17,941" tint="blue" icon={<TrendingUp className="h-4 w-4" />} />
        <KpiCard title="Outgoing (7d)" value="QAR 12,421" tint="rose" icon={<TrendingDown className="h-4 w-4" />} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {db.bankAccounts.map((b) => (
          <div key={b.id} className="rounded-2xl border border-[#E8E8E8] bg-white p-4 shadow-card">
            <div className="text-[12px] text-[#6B6B6B]">{b.accountNumber}</div>
            <div className="font-heading text-[15px] font-bold text-[#141414] mt-0.5">{b.name}</div>
            <div className="font-heading text-[20px] font-extrabold text-[#B5121A] mt-2">QAR {b.balance.toLocaleString()}</div>
          </div>
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase text-[#6B6B6B]">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Account</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Debit</th>
              <th className="px-4 py-3">Credit</th>
              <th className="px-4 py-3">Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F5F4]">
            {db.bankTransactions.map((tx) => (
              <tr key={tx.id}>
                <td className="px-4 py-3 text-[#6B6B6B]">{tx.date}</td>
                <td className="px-4 py-3 font-mono text-[12px]">{tx.reference}</td>
                <td className="px-4 py-3 font-medium">{tx.account}</td>
                <td className="px-4 py-3">{tx.description}</td>
                <td className="px-4 py-3 text-[#B5121A]">{tx.debit ? `QAR ${tx.debit.toLocaleString()}` : '—'}</td>
                <td className="px-4 py-3 text-[#2F7F32]">{tx.credit ? `QAR ${tx.credit.toLocaleString()}` : '—'}</td>
                <td className="px-4 py-3 font-bold">QAR {tx.balance.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function FinancialReportsView() {
  const { db, addToast } = useApp();
  const [selected, setSelected] = useState('Profit & Loss');
  const reports = ['Profit & Loss', 'Balance Sheet', 'Cash Flow', 'Sales Report', 'Expense Report', 'Aging Receivables', 'Inventory Valuation', 'Tax Summary'];
  if (!db) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-[22px] font-extrabold">Financial Reports</h1>
        <ExportButtons
          onCSV={() => exportToCSV(`${selected.toLowerCase().replace(/\s+/g, '-')}.csv`, db.invoices as unknown as Record<string, unknown>[])}
          onExcel={() => exportToExcel(`${selected.toLowerCase().replace(/\s+/g, '-')}.xls`, db.invoices as unknown as Record<string, unknown>[])}
          onPrint={() => window.print()}
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {reports.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setSelected(r)}
            className={`rounded-2xl border p-4 text-left transition ${
              selected === r ? 'border-[#B5121A] bg-[#FFF7F7]' : 'border-[#E8E8E8] bg-white hover:bg-[#FAFAF8]'
            }`}
          >
            <BarChart3 className={`h-5 w-5 mb-2 ${selected === r ? 'text-[#B5121A]' : 'text-[#6B6B6B]'}`} />
            <div className="font-heading text-[14px] font-bold text-[#141414]">{r}</div>
            <div className="text-[11.5px] text-[#6B6B6B]">Click to preview</div>
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E8E8E8] bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E8E8] pb-4">
          <div>
            <h2 className="font-heading text-[18px] font-bold">{selected}</h2>
            <p className="text-[12.5px] text-[#6B6B6B]">New Heliouse Cold-Chain Trading W.L.L. · December 2026</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => addToast('Report Ready', `${selected} preview refreshed`, 'info')} className="rounded-xl border border-[#E8E8E8] px-3 py-1.5 text-[12.5px] font-medium">Preview</button>
            <button type="button" onClick={() => window.print()} className="rounded-xl bg-[#9B1118] px-3 py-1.5 text-[12.5px] font-semibold text-white">PDF / Print</button>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-[13px]">
          <div className="rounded-xl bg-[#FAFAF8] p-4">
            <div className="text-[#6B6B6B]">Gross Revenue</div>
            <div className="mt-1 font-heading text-[20px] font-extrabold text-[#141414]">QAR 45,244</div>
          </div>
          <div className="rounded-xl bg-[#FAFAF8] p-4">
            <div className="text-[#6B6B6B]">Operating Expenses</div>
            <div className="mt-1 font-heading text-[20px] font-extrabold text-[#B5121A]">QAR 21,245</div>
          </div>
          <div className="rounded-xl bg-[#FAFAF8] p-4">
            <div className="text-[#6B6B6B]">Net Margin</div>
            <div className="mt-1 font-heading text-[20px] font-extrabold text-[#2F7F32]">QAR 23,999 (53.0%)</div>
          </div>
        </div>
      </div>
    </div>
  );
}
