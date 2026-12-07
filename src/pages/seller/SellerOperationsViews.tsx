import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  MapPin,
  Package,
  Plus,
  Store,
  Upload,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiFetch, exportToCSV, exportToExcel } from '../../lib/api';
import { ComplianceDocument, DeliveryArea, Payout, ProductItem } from '../../types';
import { ExportButtons, KpiCard, Modal, StatusBadge } from '../../components/UiPrimitives';

/* 1. PRODUCTS */
export function SellerProductsView({ globalSearch }: { globalSearch: string }) {
  const { db, setDbState, addToast } = useApp();
  const [cat, setCat] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', sku: '', category: 'Poultry', price: 28, stock: 30 });
  if (!db) return null;

  const filtered = db.items.filter((i) => {
    if (cat !== 'All' && i.category !== cat) return false;
    if (globalSearch && !`${i.name} ${i.sku}`.toLowerCase().includes(globalSearch.toLowerCase())) return false;
    return true;
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiFetch<ProductItem>('/api/items', { method: 'POST', body: JSON.stringify(form) });
    setDbState((p) => (p ? { ...p, items: [created, ...p.items] } : p));
    setModalOpen(false);
    addToast('Product Added', created.name, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-[22px] font-extrabold">Products</h1>
        <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1118] px-3.5 py-2 text-[12.5px] font-semibold text-white">
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard title="Total" value={db.items.length} tint="rose" icon={<Package className="h-4 w-4" />} />
        <KpiCard title="Active" value={db.items.filter((i) => i.status === 'Active').length} tint="green" icon={<CheckCircle2 className="h-4 w-4" />} />
        <KpiCard title="Low Stock" value={db.items.filter((i) => i.status === 'Low Stock').length} tint="amber" icon={<AlertTriangle className="h-4 w-4" />} />
        <KpiCard title="Out of Stock" value={db.items.filter((i) => i.status === 'Out of Stock').length} tint="rose" icon={<Package className="h-4 w-4" />} />
      </div>
      <div className="flex gap-2">
        {['All', 'Poultry', 'Beef', 'Mutton'].map((c) => (
          <button key={c} type="button" onClick={() => setCat(c)} className={`rounded-xl px-3 py-1.5 text-[12.5px] font-semibold ${cat === c ? 'bg-[#9B1118] text-white' : 'bg-white border border-[#E8E8E8]'}`}>{c}</button>
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase text-[#6B6B6B]">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F5F4]">
            {filtered.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-semibold">{p.name}</td>
                <td className="px-4 py-3 font-mono text-[12px] text-[#6B6B6B]">{p.sku}</td>
                <td className="px-4 py-3">{p.category}</td>
                <td className="px-4 py-3 font-bold">QAR {p.price}</td>
                <td className="px-4 py-3">{p.stock} units</td>
                <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Product">
        <form onSubmit={handleAdd} className="space-y-3">
          <input required placeholder="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <input placeholder="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <div className="grid grid-cols-2 gap-3">
            <input type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
            <input type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} className="rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          </div>
          <button type="submit" className="w-full rounded-xl bg-[#B5121A] py-2 text-[13px] font-semibold text-white">Save Product</button>
        </form>
      </Modal>
    </div>
  );
}

/* 2. INVENTORY */
export function SellerInventoryView() {
  const { db, setDbState, addToast } = useApp();
  if (!db) return null;

  return (
    <div className="space-y-5">
      <h1 className="font-heading text-[22px] font-extrabold">Inventory</h1>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KpiCard title="Current Stock" value="174 kg" tint="green" icon={<Package className="h-4 w-4" />} />
        <KpiCard title="Low Stock" value={db.items.filter((i) => i.status === 'Low Stock').length} tint="amber" icon={<AlertTriangle className="h-4 w-4" />} />
        <KpiCard title="Out of Stock" value={db.items.filter((i) => i.status === 'Out of Stock').length} tint="rose" icon={<Package className="h-4 w-4" />} />
        <KpiCard title="Today's Stock In" value="54 kg" tint="blue" icon={<Package className="h-4 w-4" />} />
        <KpiCard title="Today's Stock Out" value="41 kg" tint="purple" icon={<Package className="h-4 w-4" />} />
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase text-[#6B6B6B]">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Opening</th>
              <th className="px-4 py-3">Stock In</th>
              <th className="px-4 py-3">Sold</th>
              <th className="px-4 py-3">Wastage</th>
              <th className="px-4 py-3">Current</th>
              <th className="px-4 py-3">Reorder</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F5F4]">
            {db.items.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 font-semibold">{item.name}</td>
                <td className="px-4 py-3">{item.openingStock}</td>
                <td className="px-4 py-3 text-[#2F7F32]">+{item.stockIn}</td>
                <td className="px-4 py-3">{item.sold}</td>
                <td className="px-4 py-3 text-[#B5121A]">{item.wastage}</td>
                <td className="px-4 py-3 font-bold">{item.stock}</td>
                <td className="px-4 py-3 text-[#6B6B6B]">{item.reorderLevel}</td>
                <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={async () => {
                      const updated = await apiFetch<ProductItem>(`/api/items/${item.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ stock: item.stock + 20, stockIn: item.stockIn + 20 }),
                      });
                      setDbState((p) => (p ? { ...p, items: p.items.map((x) => (x.id === item.id ? updated : x)) } : p));
                      addToast('Stock Updated', `${item.name} +20 units`, 'success');
                    }}
                    className="rounded-lg border border-[#E8E8E8] px-2.5 py-1 text-[12px] font-medium hover:bg-[#F5F5F4]"
                  >
                    +20 Restock
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* 3. LOW STOCK */
export function SellerLowStockView() {
  const { db, setDbState, addToast } = useApp();
  if (!db) return null;
  const lowItems = db.items.filter((i) => i.status === 'Low Stock' || i.status === 'Out of Stock');
  const expiring = db.items.filter((i) => i.expiryDays <= 3);

  return (
    <div className="space-y-5">
      <h1 className="font-heading text-[22px] font-extrabold">Low Stock &amp; Expiring Soon</h1>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card space-y-3">
          <h3 className="font-heading text-[15px] font-bold">Low &amp; Out of Stock ({lowItems.length})</h3>
          {lowItems.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] p-3.5">
              <div>
                <div className="font-semibold text-[14px]">{item.name}</div>
                <div className="text-[12px] text-[#6B6B6B]">
                  Supplier: {item.supplier} · Current: <strong>{item.stock}</strong> (Reorder at {item.reorderLevel})
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const updated = await apiFetch<ProductItem>(`/api/items/${item.id}`, {
                    method: 'PATCH',
                    body: JSON.stringify({ stock: item.stock + 30 }),
                  });
                  setDbState((p) => (p ? { ...p, items: p.items.map((x) => (x.id === item.id ? updated : x)) } : p));
                  addToast('Stock Replenished', `${item.name} updated to ${updated.stock}`, 'success');
                }}
                className="rounded-xl bg-[#9B1118] px-3 py-1.5 text-[12px] font-semibold text-white"
              >
                Update Stock (+30)
              </button>
            </div>
          ))}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card space-y-3">
          <h3 className="font-heading text-[15px] font-bold">Expiring Soon</h3>
          {expiring.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-xl border border-[#FDE68A] bg-[#FFFDF4] p-3">
              <div>
                <div className="font-semibold text-[13px]">{item.name}</div>
                <div className="text-[11.5px] text-[#B45309]">Expires in {item.expiryDays} days</div>
              </div>
              <span className="font-bold text-[12.5px]">{item.stock} units</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 4. EARNINGS */
export function SellerEarningsView() {
  const { db } = useApp();
  if (!db) return null;
  const daily = [
    { d: 'Mon', amt: 2450 },
    { d: 'Tue', amt: 2890 },
    { d: 'Wed', amt: 3120 },
    { d: 'Thu', amt: 3400 },
    { d: 'Fri', amt: 3920 },
    { d: 'Sat', amt: 2000 },
  ];
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-[22px] font-extrabold">Earnings</h1>
        <ExportButtons onCSV={() => exportToCSV('seller-earnings.csv', db.sellerTransactions as unknown as Record<string, unknown>[])} />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard title="Gross Sales" value="QAR 17,780" tint="rose" icon={<Wallet className="h-4 w-4" />} />
        <KpiCard title="Platform Commission" value="QAR 1,778" tint="amber" icon={<DollarSign className="h-4 w-4" />} />
        <KpiCard title="Refunds" value="QAR 487" tint="rose" icon={<DollarSign className="h-4 w-4" />} />
        <KpiCard title="Net Earnings" value="QAR 15,515" tint="green" icon={<Wallet className="h-4 w-4" />} />
      </div>
      <div className="rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card">
        <h3 className="font-heading text-[15px] font-bold mb-3">Daily Earnings</h3>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EFEFEF" vertical={false} />
              <XAxis dataKey="d" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="amt" fill="#9B1118" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase text-[#6B6B6B]">
            <tr>
              <th className="px-4 py-3">Txn ID</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Gross</th>
              <th className="px-4 py-3">Commission</th>
              <th className="px-4 py-3">Net</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F5F4]">
            {db.sellerTransactions.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-3 font-mono text-[12px] font-bold">{t.id}</td>
                <td className="px-4 py-3 text-[#6B6B6B]">{t.date}</td>
                <td className="px-4 py-3 font-bold text-[#B5121A]">{t.orderId}</td>
                <td className="px-4 py-3">{t.customer}</td>
                <td className="px-4 py-3">QAR {t.gross}</td>
                <td className="px-4 py-3 text-[#6B6B6B]">QAR {t.commission}</td>
                <td className="px-4 py-3 font-bold text-[#2F7F32]">QAR {t.net}</td>
                <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* 5. PAYOUTS */
export function SellerPayoutsView() {
  const { db, setDbState, addToast } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [amount, setAmount] = useState(3500);
  if (!db) return null;

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiFetch<Payout>('/api/seller/payouts', {
      method: 'POST',
      body: JSON.stringify({ amount }),
    });
    setDbState((p) => (p ? { ...p, payouts: [created, ...p.payouts] } : p));
    setModalOpen(false);
    addToast('Payout Requested', `${created.id} · QAR ${created.netPayout}`, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-[22px] font-extrabold">Payouts</h1>
        <button type="button" onClick={() => setModalOpen(true)} className="rounded-xl bg-[#9B1118] px-4 py-2 text-[12.5px] font-semibold text-white">
          Request Payout
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard title="Available Balance" value="QAR 16,799" tint="green" icon={<Wallet className="h-4 w-4" />} />
        <KpiCard title="Pending Payout" value="QAR 2,613" tint="amber" icon={<Clock className="h-4 w-4" />} />
        <KpiCard title="Paid This Month" value="QAR 13,486" tint="blue" icon={<DollarSign className="h-4 w-4" />} />
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase text-[#6B6B6B]">
            <tr>
              <th className="px-4 py-3">Payout ID</th>
              <th className="px-4 py-3">Period</th>
              <th className="px-4 py-3">Gross</th>
              <th className="px-4 py-3">Commission</th>
              <th className="px-4 py-3">Adjustments</th>
              <th className="px-4 py-3">Net Payout</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Payment Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F5F4]">
            {db.payouts.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-bold text-[#B5121A]">{p.id}</td>
                <td className="px-4 py-3">{p.period}</td>
                <td className="px-4 py-3">QAR {p.gross.toLocaleString()}</td>
                <td className="px-4 py-3">QAR {p.commission.toLocaleString()}</td>
                <td className="px-4 py-3">QAR {p.adjustments}</td>
                <td className="px-4 py-3 font-bold">QAR {p.netPayout.toLocaleString()}</td>
                <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                <td className="px-4 py-3 text-[#6B6B6B]">{p.paymentDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Request Payout">
        <form onSubmit={handleRequest} className="space-y-3">
          <label className="block text-[12.5px] font-semibold">Amount (QAR)</label>
          <input type="number" min={100} max={16799} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <button type="submit" className="w-full rounded-xl bg-[#B5121A] py-2 text-[13px] font-semibold text-white">Submit Request</button>
        </form>
      </Modal>
    </div>
  );
}

/* 6. REPORTS */
export function SellerReportsView() {
  const { db } = useApp();
  const [selected, setSelected] = useState('Sales Report');
  if (!db) return null;
  const types = ['Sales Report', 'Order Report', 'Product Performance', 'Inventory Report', 'Earnings Report', 'Cancellation Report'];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-[22px] font-extrabold">Shop Reports</h1>
        <ExportButtons
          onCSV={() => exportToCSV(`${selected.toLowerCase().replace(/\s+/g, '-')}.csv`, db.sellerTransactions as unknown as Record<string, unknown>[])}
          onExcel={() => exportToExcel(`${selected.toLowerCase().replace(/\s+/g, '-')}.xls`, db.sellerTransactions as unknown as Record<string, unknown>[])}
          onPrint={() => window.print()}
        />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {types.map((t) => (
          <button key={t} type="button" onClick={() => setSelected(t)} className={`rounded-2xl border p-4 text-left ${selected === t ? 'border-[#B5121A] bg-[#FFF7F7]' : 'border-[#E8E8E8] bg-white'}`}>
            <BarChart3 className="h-4 w-4 text-[#B5121A] mb-2" />
            <div className="font-heading text-[14px] font-bold">{t}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* 7. DOCUMENTS */
export function SellerDocumentsView() {
  const { db, setDbState, addToast } = useApp();
  if (!db) return null;

  return (
    <div className="space-y-5">
      <h1 className="font-heading text-[22px] font-extrabold">Compliance Documents</h1>
      <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFDF4] p-4 flex items-center gap-3 text-[13px] text-[#B45309]">
        <AlertTriangle className="h-5 w-5 shrink-0" />
        <span>1 compliance document (Halal &amp; Cold-Chain Inspection Cert) has expired. Please upload an updated certificate.</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {db.documents.map((doc) => (
          <div key={doc.id} className="rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#B5121A]" />
                <span className="font-heading text-[15px] font-bold">{doc.title}</span>
              </div>
              <div className="text-[12px] text-[#6B6B6B]">{doc.subtitle}</div>
              <div className="text-[11.5px] text-[#8E8E93]">File: {doc.fileName} · Exp: {doc.expiryDate}</div>
              <div className="pt-1"><StatusBadge status={doc.status} /></div>
            </div>
            <button
              type="button"
              onClick={async () => {
                const updated = await apiFetch<ComplianceDocument>(`/api/seller/documents/${doc.id}`, {
                  method: 'PATCH',
                  body: JSON.stringify({ status: 'Verified', expiryDate: '31 Dec 2027' }),
                });
                setDbState((p) => (p ? { ...p, documents: p.documents.map((d) => (d.id === doc.id ? updated : d)) } : p));
                addToast('Document Uploaded', `${doc.title} submitted for verification`, 'success');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E8E8] px-3 py-1.5 text-[12px] font-semibold hover:bg-[#F5F5F4]"
            >
              <Upload className="h-3.5 w-3.5" />
              {doc.status === 'Verified' ? 'Replace' : 'Upload'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 8. OPERATING HOURS */
export function SellerOperatingHoursView() {
  const { db, setDbState, addToast } = useApp();
  const [hours, setHours] = useState(db?.operatingHours || []);
  if (!db) return null;

  const handleSave = async () => {
    const updated = await apiFetch<typeof hours>('/api/seller/operating-hours', {
      method: 'PUT',
      body: JSON.stringify({ operatingHours: hours }),
    });
    setDbState((p) => (p ? { ...p, operatingHours: updated } : p));
    addToast('Schedule Saved', 'Operating hours updated', 'success');
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-[22px] font-extrabold">Operating Hours</h1>
        <button type="button" onClick={handleSave} className="rounded-xl bg-[#9B1118] px-4 py-2 text-[12.5px] font-semibold text-white">
          Save Schedule
        </button>
      </div>
      <div className="rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card divide-y divide-[#F5F5F4]">
        {hours.map((h, idx) => (
          <div key={h.day} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex items-center gap-3 w-40">
              <input
                type="checkbox"
                checked={h.enabled}
                onChange={(e) => {
                  const next = [...hours];
                  next[idx] = { ...h, enabled: e.target.checked };
                  setHours(next);
                }}
                className="accent-[#B5121A] h-4 w-4"
              />
              <div>
                <div className="font-semibold text-[13.5px]">{h.day}</div>
                {h.note && <div className="text-[11px] text-[#B5121A]">{h.note}</div>}
              </div>
            </div>
            <div className="flex items-center gap-2 text-[13px]">
              <input type="time" value={h.open} onChange={(e) => { const next = [...hours]; next[idx] = { ...h, open: e.target.value }; setHours(next); }} className="rounded-lg border border-[#E8E8E8] px-2.5 py-1" />
              <span className="text-[#8E8E93]">to</span>
              <input type="time" value={h.close} onChange={(e) => { const next = [...hours]; next[idx] = { ...h, close: e.target.value }; setHours(next); }} className="rounded-lg border border-[#E8E8E8] px-2.5 py-1" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 9. DELIVERY AREAS */
export function SellerDeliveryAreasView() {
  const { db, setDbState, addToast } = useApp();
  if (!db) return null;
  const enabledCount = db.deliveryAreas.filter((a) => a.enabled).length;

  return (
    <div className="space-y-5">
      <h1 className="font-heading text-[22px] font-extrabold">Delivery Areas</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard title="Enabled Areas" value={enabledCount} tint="green" icon={<MapPin className="h-4 w-4" />} />
        <KpiCard title="Disabled Areas" value={db.deliveryAreas.length - enabledCount} tint="rose" icon={<MapPin className="h-4 w-4" />} />
        <KpiCard title="Avg. Min Order" value="QAR 40" tint="amber" icon={<Wallet className="h-4 w-4" />} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {db.deliveryAreas.map((area) => (
          <div key={area.id} className="rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <div className="font-heading text-[16px] font-bold">{area.name}</div>
              <button
                type="button"
                onClick={async () => {
                  const updated = await apiFetch<DeliveryArea>(`/api/seller/delivery-areas/${area.id}`, {
                    method: 'PATCH',
                    body: JSON.stringify({ enabled: !area.enabled }),
                  });
                  setDbState((p) => (p ? { ...p, deliveryAreas: p.deliveryAreas.map((a) => (a.id === area.id ? updated : a)) } : p));
                  addToast(updated.enabled ? 'Area Enabled' : 'Area Disabled', area.name, 'info');
                }}
                className={`rounded-full px-3 py-1 text-[11.5px] font-semibold ${
                  area.enabled ? 'bg-[#EDF7ED] text-[#2F7F32]' : 'bg-[#F5F5F4] text-[#6B6B6B]'
                }`}
              >
                {area.enabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
            <div className="space-y-1.5 text-[12.5px]">
              <div className="flex justify-between"><span className="text-[#6B6B6B]">Min Order (QAR)</span><span className="font-semibold">QAR {area.minOrder}</span></div>
              <div className="flex justify-between"><span className="text-[#6B6B6B]">Delivery Fee (QAR)</span><span className="font-semibold">QAR {area.deliveryFee}</span></div>
              <div className="flex justify-between"><span className="text-[#6B6B6B]">Prep Time (min)</span><span className="font-semibold">{area.prepTime} min</span></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 10. SHOP PROFILE */
export function SellerShopProfileView() {
  const { db } = useApp();
  if (!db) return null;
  const shop = db.shops[0];
  return (
    <div className="max-w-4xl space-y-5">
      <h1 className="font-heading text-[22px] font-extrabold">Shop Profile</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card space-y-2.5">
          <div className="flex items-center gap-2 font-heading text-[15px] font-bold">
            <Store className="h-4 w-4 text-[#B5121A]" /> Shop Information
          </div>
          <div className="flex justify-between text-[13px]"><span className="text-[#6B6B6B]">Shop Code</span><span className="font-mono font-semibold">{shop.code}</span></div>
          <div className="flex justify-between text-[13px]"><span className="text-[#6B6B6B]">Shop Name</span><span className="font-semibold">{shop.name}</span></div>
          <div className="flex justify-between text-[13px]"><span className="text-[#6B6B6B]">Rating</span><span className="font-semibold">★ {shop.rating} · {shop.ordersCount} orders</span></div>
        </div>
        <div className="rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card space-y-2.5">
          <div className="font-heading text-[15px] font-bold">Contact &amp; Owner</div>
          <div className="flex justify-between text-[13px]"><span className="text-[#6B6B6B]">Owner</span><span className="font-semibold">{shop.owner}</span></div>
          <div className="flex justify-between text-[13px]"><span className="text-[#6B6B6B]">Phone</span><span className="font-semibold">{shop.phone}</span></div>
          <div className="flex justify-between text-[13px]"><span className="text-[#6B6B6B]">Zone</span><span className="font-semibold">{shop.area}, Qatar</span></div>
        </div>
      </div>
    </div>
  );
}

/* 11. SELLER SETTINGS */
export function SellerSettingsView() {
  const { db, setDbState, addToast } = useApp();
  if (!db) return null;
  const s = db.sellerSettings;

  const updateSetting = async (patch: Partial<typeof s>, label: string) => {
    const updated = await apiFetch<typeof s>('/api/settings/seller', {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    setDbState((p) => (p ? { ...p, sellerSettings: updated } : p));
    addToast('Setting Updated', label, 'info');
  };

  return (
    <div className="max-w-4xl space-y-5">
      <h1 className="font-heading text-[22px] font-extrabold">Settings</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card space-y-3">
          <h3 className="font-heading text-[15px] font-bold">Notifications</h3>
          {[
            { key: 'orderAlerts' as const, label: 'New Order Sound Alerts' },
            { key: 'lowStockAlerts' as const, label: 'Low Stock Threshold Alerts' },
            { key: 'payoutAlerts' as const, label: 'Weekly Payout Notifications' },
          ].map((item) => (
            <label key={item.key} className="flex items-center justify-between text-[13px] cursor-pointer">
              <span>{item.label}</span>
              <input type="checkbox" checked={s[item.key]} onChange={(e) => updateSetting({ [item.key]: e.target.checked }, item.label)} className="accent-[#B5121A] h-4 w-4" />
            </label>
          ))}
        </div>

        <div className="rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card space-y-3">
          <h3 className="font-heading text-[15px] font-bold">Shop Operations</h3>
          <label className="flex items-center justify-between text-[13px] cursor-pointer">
            <span>Auto-accept Incoming Orders</span>
            <input type="checkbox" checked={s.autoAcceptOrders} onChange={(e) => updateSetting({ autoAcceptOrders: e.target.checked }, 'Auto-accept toggled')} className="accent-[#B5121A] h-4 w-4" />
          </label>
          <label className="flex items-center justify-between text-[13px] cursor-pointer">
            <span>Require Driver Pickup PIN</span>
            <input type="checkbox" checked={s.requireDriverPin} onChange={(e) => updateSetting({ requireDriverPin: e.target.checked }, 'Driver PIN toggled')} className="accent-[#B5121A] h-4 w-4" />
          </label>
          <div className="flex items-center justify-between text-[13px]">
            <span>Default Prep Time (min)</span>
            <input type="number" value={s.defaultPrepTime} onChange={(e) => updateSetting({ defaultPrepTime: Number(e.target.value) }, 'Prep time updated')} className="w-20 rounded-lg border border-[#E8E8E8] px-2 py-1 text-right" />
          </div>
        </div>
      </div>
    </div>
  );
}
