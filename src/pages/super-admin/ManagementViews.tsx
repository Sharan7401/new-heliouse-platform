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
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  FolderTree,
  Image as ImageIcon,
  Layers,
  Package,
  Plus,
  RotateCcw,
  Shield,
  ShoppingBag,
  Store,
  Tag,
  Ticket,
  Trash2,
  Truck,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiFetch, exportToCSV, exportToExcel } from '../../lib/api';
import { Banner, Category, Coupon, Driver, ManagedUser, Order, ProductItem, Shop } from '../../types';
import { ExportButtons, KpiCard, Modal, StatusBadge } from '../../components/UiPrimitives';
import { OrderDetailDrawer } from '../../components/OrderDetailDrawer';

function FilterTabs({
  tabs,
  active,
  onChange,
}: {
  tabs: string[];
  active: string;
  onChange: (t: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#E8E8E8] bg-white p-1.5 shadow-card">
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          onClick={() => onChange(tab)}
          className={`rounded-xl px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
            active === tab ? 'bg-[#9B1118] text-white' : 'text-[#525252] hover:bg-[#F5F5F4]'
          }`}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}

/* ---------------- 1. USERS MANAGEMENT ---------------- */
export function UsersManagementView({ globalSearch }: { globalSearch: string }) {
  const { db, setDbState, addToast } = useApp();
  const [tab, setTab] = useState('All Users');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '+974 55', role: 'Customer', shopOrArea: 'Al Rayyan' });

  if (!db) return null;
  const q = (search || globalSearch).toLowerCase();
  const filtered = db.users.filter((u) => {
    if (tab === 'Customers' && u.role !== 'Customer') return false;
    if (tab === 'Shop Managers' && u.role !== 'Shop Manager') return false;
    if (tab === 'Drivers' && u.role !== 'Driver') return false;
    if (tab === 'Admin Staff' && u.role !== 'Admin Staff') return false;
    if (statusFilter !== 'All' && u.status !== statusFilter) return false;
    if (q && !`${u.name} ${u.email} ${u.shopOrArea}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiFetch<ManagedUser>('/api/users', { method: 'POST', body: JSON.stringify(form) });
    setDbState((prev) => (prev ? { ...prev, users: [created, ...prev.users] } : prev));
    setModalOpen(false);
    setForm({ name: '', email: '', phone: '+974 55', role: 'Customer', shopOrArea: 'Al Rayyan' });
    addToast('User Created', `${created.name} added as ${created.role}`, 'success');
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/users/${id}`, { method: 'DELETE' });
    setDbState((prev) => (prev ? { ...prev, users: prev.users.filter((u) => u.id !== id) } : prev));
    addToast('User Removed', `Removed ${id}`, 'info');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-[22px] font-extrabold text-[#141414]">Users Management</h1>
          <p className="text-[13px] text-[#6B6B6B]">Manage customers, shop managers, drivers and admin staff.</p>
        </div>
        <div className="flex items-center gap-2">
          <ExportButtons
            onCSV={() => exportToCSV('heliouse-users.csv', filtered as unknown as Record<string, unknown>[])}
            onExcel={() => exportToExcel('heliouse-users.xls', filtered as unknown as Record<string, unknown>[])}
          />
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1118] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#B5121A]"
          >
            <Plus className="h-4 w-4" />
            Add New User
          </button>
        </div>
      </div>

      <FilterTabs tabs={['All Users', 'Customers', 'Shop Managers', 'Drivers', 'Admin Staff']} active={tab} onChange={setTab} />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KpiCard title="Total Users" value={600 + db.users.length - 10} tint="rose" icon={<Users className="h-4 w-4" />} />
        <KpiCard title="Customers" value={475} tint="blue" icon={<Users className="h-4 w-4" />} />
        <KpiCard title="Shop Managers" value={80} tint="purple" icon={<Store className="h-4 w-4" />} />
        <KpiCard title="Drivers" value={46} tint="amber" icon={<Truck className="h-4 w-4" />} />
        <KpiCard title="Admin Staff" value={4} tint="green" icon={<Shield className="h-4 w-4" />} />
      </div>

      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#E8E8E8] bg-white p-3 shadow-card">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email or area..."
          className="flex-1 min-w-[200px] rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] px-3 py-2 text-[13px] focus:border-[#B5121A] focus:outline-none"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#E8E8E8] bg-white px-3 py-2 text-[12.5px]"
        >
          <option value="All">Status: All</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Blocked">Blocked</option>
        </select>
        <button
          type="button"
          onClick={() => {
            setSearch('');
            setStatusFilter('All');
            setTab('All Users');
          }}
          className="inline-flex items-center gap-1 rounded-xl border border-[#E8E8E8] px-3 py-2 text-[12.5px] text-[#525252] hover:bg-[#F5F5F4]"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-9 overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B6B6B]">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Shop / Area</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F5F4]">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FAFAF8]">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#141414]">{u.name}</div>
                      <div className="text-[11.5px] text-[#6B6B6B]">{u.email}</div>
                    </td>
                    <td className="px-4 py-3 font-medium">{u.role}</td>
                    <td className="px-4 py-3 text-[#525252]">{u.shopOrArea}</td>
                    <td className="px-4 py-3 text-[#525252]">{u.phone}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={u.status} />
                    </td>
                    <td className="px-4 py-3 text-[#6B6B6B]">{u.joined}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(u.id)}
                        className="rounded-lg p-1.5 text-[#8E8E93] hover:bg-[#FEECEE] hover:text-[#B5121A]"
                        title="Remove user"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-3 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card space-y-3">
          <div className="flex items-center gap-2 font-heading text-[15px] font-bold">
            <Shield className="h-4 w-4 text-[#B5121A]" />
            Role &amp; Permissions
          </div>
          {[
            { role: 'Super Admin', desc: 'Full enterprise, finance & fleet control' },
            { role: 'Shop Manager', desc: 'Own shop orders, stock & payouts' },
            { role: 'Driver', desc: 'Assigned cold-chain pickups & POD' },
            { role: 'Admin Staff', desc: 'Support, coupons & order monitoring' },
          ].map((r) => (
            <div key={r.role} className="rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] p-3">
              <div className="text-[13px] font-semibold text-[#141414]">{r.role}</div>
              <div className="mt-0.5 text-[11.5px] text-[#6B6B6B]">{r.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add New User" subtitle="Create a platform user account">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <input required placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <input required type="email" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <input required placeholder="Phone (+974)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]">
              <option>Customer</option>
              <option>Shop Manager</option>
              <option>Driver</option>
              <option>Admin Staff</option>
            </select>
            <input placeholder="Shop / Area" value={form.shopOrArea} onChange={(e) => setForm({ ...form, shopOrArea: e.target.value })} className="rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-[#E8E8E8] px-4 py-2 text-[12.5px]">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#B5121A] px-4 py-2 text-[12.5px] font-semibold text-white">Create User</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ---------------- 2. DRIVER MANAGEMENT ---------------- */
export function DriverManagementView({ globalSearch }: { globalSearch: string }) {
  const { db, setDbState, addToast } = useApp();
  const [tab, setTab] = useState('All Drivers');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '+974 66', vehicle: 'Refrigerated Van', area: 'Al Rayyan' });

  if (!db) return null;
  const q = (search || globalSearch).toLowerCase();
  const filtered = db.drivers.filter((d) => {
    if (tab !== 'All Drivers' && d.status !== tab) return false;
    if (q && !`${d.name} ${d.area} ${d.plate}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiFetch<Driver>('/api/drivers', { method: 'POST', body: JSON.stringify(form) });
    setDbState((prev) => (prev ? { ...prev, drivers: [created, ...prev.drivers] } : prev));
    setModalOpen(false);
    addToast('Driver Added', `${created.name} (${created.plate})`, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-[22px] font-extrabold text-[#141414]">Driver Management</h1>
          <p className="text-[13px] text-[#6B6B6B]">Monitor cold-chain fleet, availability and compliance.</p>
        </div>
        <div className="flex items-center gap-2">
          <ExportButtons onCSV={() => exportToCSV('heliouse-drivers.csv', filtered as unknown as Record<string, unknown>[])} />
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1118] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#B5121A]"
          >
            <Plus className="h-4 w-4" />
            Add New Driver
          </button>
        </div>
      </div>

      <FilterTabs tabs={['All Drivers', 'Active', 'On Delivery', 'Offline', 'Inactive', 'Blocked']} active={tab} onChange={setTab} />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KpiCard title="Total" value={46} tint="rose" icon={<Truck className="h-4 w-4" />} />
        <KpiCard title="Active" value={12} tint="green" icon={<CheckCircle2 className="h-4 w-4" />} />
        <KpiCard title="On Delivery" value={8} tint="blue" icon={<Truck className="h-4 w-4" />} />
        <KpiCard title="Offline" value={3} tint="amber" icon={<Truck className="h-4 w-4" />} />
        <KpiCard title="Inactive / Blocked" value={24} tint="purple" icon={<Shield className="h-4 w-4" />} />
      </div>

      <div className="rounded-2xl border border-[#E8E8E8] bg-white p-3 shadow-card">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search drivers by name, plate or zone..."
          className="w-full rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] px-3 py-2 text-[13px] focus:border-[#B5121A] focus:outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B6B6B]">
            <tr>
              <th className="px-4 py-3">Driver</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Vehicle</th>
              <th className="px-4 py-3">Area</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F5F4]">
            {filtered.map((d) => (
              <tr key={d.id} className="hover:bg-[#FAFAF8]">
                <td className="px-4 py-3">
                  <div className="font-semibold text-[#141414]">{d.name}</div>
                  <div className="text-[11.5px] text-[#6B6B6B]">{d.id} · {d.deliveries} deliveries</div>
                </td>
                <td className="px-4 py-3 text-[#525252]">{d.phone}</td>
                <td className="px-4 py-3">
                  <div>{d.vehicle}</div>
                  <div className="text-[11px] text-[#8E8E93]">{d.plate}</div>
                </td>
                <td className="px-4 py-3 text-[#525252]">{d.area}</td>
                <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
                <td className="px-4 py-3 font-semibold">★ {d.rating}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={async () => {
                      const next = d.status === 'Active' ? 'Offline' : 'Active';
                      const updated = await apiFetch<Driver>(`/api/drivers/${d.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ status: next }),
                      });
                      setDbState((p) => (p ? { ...p, drivers: p.drivers.map((x) => (x.id === d.id ? updated : x)) } : p));
                      addToast('Driver Updated', `${d.name} is now ${next}`, 'info');
                    }}
                    className="rounded-lg border border-[#E8E8E8] px-2.5 py-1 text-[12px] font-medium hover:bg-[#F5F5F4]"
                  >
                    Toggle Status
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add New Driver">
        <form onSubmit={handleAdd} className="space-y-3.5">
          <input required placeholder="Driver name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <select value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]">
            <option>Refrigerated Van</option>
            <option>Cold Box Car</option>
            <option>Chilled Bike</option>
          </select>
          <input placeholder="Primary Area" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-[#E8E8E8] px-4 py-2 text-[12.5px]">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#B5121A] px-4 py-2 text-[12.5px] font-semibold text-white">Save Driver</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ---------------- 3. SHOP MANAGEMENT ---------------- */
export function ShopManagementView({ globalSearch }: { globalSearch: string }) {
  const { db, setDbState, addToast } = useApp();
  const [tab, setTab] = useState('All Shops');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', owner: '', phone: '+974 44', area: 'Al Rayyan', type: 'Partner Shop' });

  if (!db) return null;
  const q = (search || globalSearch).toLowerCase();
  const filtered = db.shops.filter((s) => {
    if (tab !== 'All Shops' && s.status !== tab) return false;
    if (q && !`${s.name} ${s.owner} ${s.area}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiFetch<Shop>('/api/shops', { method: 'POST', body: JSON.stringify(form) });
    setDbState((p) => (p ? { ...p, shops: [created, ...p.shops] } : p));
    setModalOpen(false);
    addToast('Shop Created', `${created.name} added`, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-[22px] font-extrabold text-[#141414]">Shop Management</h1>
          <p className="text-[13px] text-[#6B6B6B]">Manage partner butcheries, cold-chain hubs and verification.</p>
        </div>
        <div className="flex items-center gap-2">
          <ExportButtons onCSV={() => exportToCSV('heliouse-shops.csv', filtered as unknown as Record<string, unknown>[])} />
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1118] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#B5121A]"
          >
            <Plus className="h-4 w-4" />
            Add New Shop
          </button>
        </div>
      </div>

      <FilterTabs tabs={['All Shops', 'Active', 'Pending Approval', 'Inactive', 'Blocked']} active={tab} onChange={setTab} />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KpiCard title="Total" value={db.shops.length} tint="rose" icon={<Store className="h-4 w-4" />} />
        <KpiCard title="Active" value={db.shops.filter((s) => s.status === 'Active').length} tint="green" icon={<CheckCircle2 className="h-4 w-4" />} />
        <KpiCard title="Pending Approval" value={db.shops.filter((s) => s.status === 'Pending Approval').length} tint="amber" icon={<Store className="h-4 w-4" />} />
        <KpiCard title="Inactive" value={0} tint="blue" icon={<Store className="h-4 w-4" />} />
        <KpiCard title="Blocked" value={0} tint="purple" icon={<Shield className="h-4 w-4" />} />
      </div>

      <div className="rounded-2xl border border-[#E8E8E8] bg-white p-3 shadow-card">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search shops by name, owner or area..."
          className="w-full rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] px-3 py-2 text-[13px] focus:border-[#B5121A] focus:outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B6B6B]">
            <tr>
              <th className="px-4 py-3">Shop</th>
              <th className="px-4 py-3">Owner / Manager</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Area</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Verification</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F5F4]">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-[#FAFAF8]">
                <td className="px-4 py-3">
                  <div className="font-semibold text-[#141414]">{s.name}</div>
                  <div className="text-[11px] text-[#6B6B6B]">{s.code} · {s.type}</div>
                </td>
                <td className="px-4 py-3 font-medium">{s.owner}</td>
                <td className="px-4 py-3 text-[#525252]">{s.phone}</td>
                <td className="px-4 py-3 text-[#525252]">{s.area}</td>
                <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                <td className="px-4 py-3"><StatusBadge status={s.verification} /></td>
                <td className="px-4 py-3 text-[#6B6B6B]">{s.joined}</td>
                <td className="px-4 py-3 text-right">
                  {s.status === 'Pending Approval' ? (
                    <button
                      type="button"
                      onClick={async () => {
                        const updated = await apiFetch<Shop>(`/api/shops/${s.id}`, {
                          method: 'PATCH',
                          body: JSON.stringify({ status: 'Active', verification: 'Verified', online: true }),
                        });
                        setDbState((p) => (p ? { ...p, shops: p.shops.map((x) => (x.id === s.id ? updated : x)) } : p));
                        addToast('Shop Approved', `${s.name} is now Active`, 'success');
                      }}
                      className="rounded-lg bg-[#2F7F32] px-2.5 py-1 text-[12px] font-semibold text-white"
                    >
                      Approve
                    </button>
                  ) : (
                    <span className="text-[12px] text-[#8E8E93]">★ {s.rating}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add New Shop">
        <form onSubmit={handleAdd} className="space-y-3.5">
          <input required placeholder="Shop Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <input required placeholder="Owner / Manager Name" value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Area" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]">
              <option>Flagship Butcher</option>
              <option>Cold-Chain Hub</option>
              <option>Partner Shop</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-[#E8E8E8] px-4 py-2 text-[12.5px]">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#B5121A] px-4 py-2 text-[12.5px] font-semibold text-white">Create Shop</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ---------------- 4. ITEMS MANAGEMENT ---------------- */
export function ItemsManagementView({ globalSearch }: { globalSearch: string }) {
  const { db, setDbState, addToast } = useApp();
  const [tab, setTab] = useState('All Items');
  const [catFilter, setCatFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', sku: '', category: 'Poultry', subCategory: 'Whole Chicken', unit: '1 kg', price: 32, stock: 40 });

  if (!db) return null;
  const q = (search || globalSearch).toLowerCase();
  const filtered = db.items.filter((i) => {
    if (tab !== 'All Items' && i.status !== tab) return false;
    if (catFilter !== 'All' && i.category !== catFilter) return false;
    if (q && !`${i.name} ${i.sku} ${i.category}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiFetch<ProductItem>('/api/items', { method: 'POST', body: JSON.stringify(form) });
    setDbState((p) => (p ? { ...p, items: [created, ...p.items] } : p));
    setModalOpen(false);
    addToast('Item Added', `${created.name} (${created.sku})`, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-[22px] font-extrabold text-[#141414]">Items Management</h1>
          <p className="text-[13px] text-[#6B6B6B]">Manage poultry, beef &amp; mutton SKUs, pricing and stock levels.</p>
        </div>
        <div className="flex items-center gap-2">
          <ExportButtons
            onCSV={() => exportToCSV('heliouse-items.csv', filtered as unknown as Record<string, unknown>[])}
            onExcel={() => exportToExcel('heliouse-items.xls', filtered as unknown as Record<string, unknown>[])}
          />
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1118] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#B5121A]"
          >
            <Plus className="h-4 w-4" />
            Add New Item
          </button>
        </div>
      </div>

      <FilterTabs tabs={['All Items', 'Active', 'Low Stock', 'Out of Stock', 'Inactive']} active={tab} onChange={setTab} />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KpiCard title="Total" value={62 + db.items.length - 8} tint="rose" icon={<Package className="h-4 w-4" />} />
        <KpiCard title="Active" value={46} tint="green" icon={<CheckCircle2 className="h-4 w-4" />} />
        <KpiCard title="Low Stock" value={7} tint="amber" icon={<Package className="h-4 w-4" />} />
        <KpiCard title="Out of Stock" value={4} tint="rose" icon={<Package className="h-4 w-4" />} />
        <KpiCard title="Inactive" value={5} tint="purple" icon={<Package className="h-4 w-4" />} />
      </div>

      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#E8E8E8] bg-white p-3 shadow-card">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search items by name or SKU..."
          className="flex-1 min-w-[200px] rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] px-3 py-2 text-[13px] focus:border-[#B5121A] focus:outline-none"
        />
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="rounded-xl border border-[#E8E8E8] bg-white px-3 py-2 text-[12.5px]">
          <option value="All">Category: All</option>
          <option value="Poultry">Poultry</option>
          <option value="Beef">Beef</option>
          <option value="Mutton">Mutton</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B6B6B]">
            <tr>
              <th className="px-4 py-3">Item Details</th>
              <th className="px-4 py-3">SKU / Barcode</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Sub Category</th>
              <th className="px-4 py-3">Unit</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F5F4]">
            {filtered.map((i) => (
              <tr key={i.id} className="hover:bg-[#FAFAF8]">
                <td className="px-4 py-3 font-semibold text-[#141414]">{i.name}</td>
                <td className="px-4 py-3 font-mono text-[12px] text-[#525252]">{i.sku}</td>
                <td className="px-4 py-3">{i.category}</td>
                <td className="px-4 py-3 text-[#6B6B6B]">{i.subCategory}</td>
                <td className="px-4 py-3">{i.unit}</td>
                <td className="px-4 py-3 font-bold">QAR {i.price}</td>
                <td className="px-4 py-3"><StatusBadge status={i.status} /></td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={async () => {
                      const updated = await apiFetch<ProductItem>(`/api/items/${i.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ stock: i.stock + 25 }),
                      });
                      setDbState((p) => (p ? { ...p, items: p.items.map((x) => (x.id === i.id ? updated : x)) } : p));
                      addToast('Stock Replenished', `${i.name} +25 units`, 'success');
                    }}
                    className="rounded-lg border border-[#E8E8E8] px-2.5 py-1 text-[12px] font-medium hover:bg-[#F5F5F4]"
                  >
                    +25 Stock
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add New Item">
        <form onSubmit={handleAdd} className="space-y-3.5">
          <input required placeholder="Item Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]">
              <option>Poultry</option>
              <option>Beef</option>
              <option>Mutton</option>
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <input placeholder="Unit" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
            <input type="number" placeholder="Price (QAR)" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
            <input type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} className="rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-[#E8E8E8] px-4 py-2 text-[12.5px]">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#B5121A] px-4 py-2 text-[12.5px] font-semibold text-white">Add Item</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ---------------- 5. ORDER MANAGEMENT ---------------- */
export function OrderManagementView({ globalSearch }: { globalSearch: string }) {
  const { db, setDbState, addToast } = useApp();
  const [tab, setTab] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ customer: '', phone: '+974 55', shop: 'Al Rayyan Shop', subtotal: 160, payment: 'Card' });

  if (!db) return null;
  const q = (search || globalSearch).toLowerCase();
  const filtered = db.orders.filter((o) => {
    if (tab !== 'All' && o.status !== tab) return false;
    if (paymentFilter !== 'All' && o.payment !== paymentFilter) return false;
    if (q && !`${o.id} ${o.customer} ${o.shop}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const selectedOrder = db.orders.find((o) => o.id === selectedOrderId) || null;

  const handleUpdateOrder = async (id: string, patch: Partial<Order> & { timelineNote?: string }) => {
    const updated = await apiFetch<Order>(`/api/orders/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
    setDbState((p) => (p ? { ...p, orders: p.orders.map((o) => (o.id === id ? updated : o)) } : p));
    addToast('Order Updated', `${id} → ${updated.status}`, 'success');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiFetch<Order>('/api/orders', { method: 'POST', body: JSON.stringify(form) });
    setDbState((p) => (p ? { ...p, orders: [created, ...p.orders] } : p));
    setModalOpen(false);
    addToast('Create Order', `${created.id} created for ${created.customer}`, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-[22px] font-extrabold text-[#141414]">Order Management</h1>
          <p className="text-[13px] text-[#6B6B6B]">Track and manage every live order across Qatar shops.</p>
        </div>
        <div className="flex items-center gap-2">
          <ExportButtons
            onCSV={() => exportToCSV('heliouse-orders.csv', filtered as unknown as Record<string, unknown>[])}
            onExcel={() => exportToExcel('heliouse-orders.xls', filtered as unknown as Record<string, unknown>[])}
            onPrint={() => window.print()}
          />
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1118] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#B5121A]"
          >
            <Plus className="h-4 w-4" />
            Create Order
          </button>
        </div>
      </div>

      <FilterTabs
        tabs={['All', 'New', 'Accepted', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered', 'Cancelled']}
        active={tab}
        onChange={setTab}
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
        <KpiCard title="Total Orders" value={1240 + db.orders.length} tint="rose" icon={<ShoppingBag className="h-4 w-4" />} />
        <KpiCard title="New Order" value={64} tint="blue" icon={<ShoppingBag className="h-4 w-4" />} />
        <KpiCard title="Processing" value={38} tint="amber" icon={<ShoppingBag className="h-4 w-4" />} />
        <KpiCard title="Ready" value={22} tint="purple" icon={<ShoppingBag className="h-4 w-4" />} />
        <KpiCard title="Out for Delivery" value={31} tint="blue" icon={<Truck className="h-4 w-4" />} />
        <KpiCard title="Completed" value={1050} tint="green" icon={<CheckCircle2 className="h-4 w-4" />} />
        <KpiCard title="Cancelled" value={80} tint="rose" icon={<ShoppingBag className="h-4 w-4" />} />
      </div>

      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#E8E8E8] bg-white p-3 shadow-card">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by order ID, customer, shop..."
          className="flex-1 min-w-[200px] rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] px-3 py-2 text-[13px] focus:border-[#B5121A] focus:outline-none"
        />
        <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} className="rounded-xl border border-[#E8E8E8] bg-white px-3 py-2 text-[12.5px]">
          <option value="All">Payment: All</option>
          <option value="Card">Card</option>
          <option value="Paid">Paid</option>
          <option value="COD">COD</option>
        </select>
        <button
          type="button"
          onClick={() => {
            setSearch('');
            setPaymentFilter('All');
            setTab('All');
          }}
          className="inline-flex items-center gap-1 rounded-xl border border-[#E8E8E8] px-3 py-2 text-[12.5px]"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
        <div className="border-b border-[#E8E8E8] px-4 py-3 flex items-center justify-between">
          <div>
            <div className="font-heading text-[14px] font-bold">All Orders</div>
            <div className="text-[11.5px] text-[#6B6B6B]">{filtered.length} orders</div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B6B6B]">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Shop</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F5F4]">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-[#FAFAF8]">
                  <td className="px-4 py-3 font-bold text-[#B5121A]">{o.id}</td>
                  <td className="px-4 py-3 font-medium text-[#141414]">{o.customer}</td>
                  <td className="px-4 py-3 text-[#525252]">{o.shop}</td>
                  <td className="px-4 py-3 text-[#525252]">{o.itemsCount} items</td>
                  <td className="px-4 py-3 font-bold">QAR {o.amount}</td>
                  <td className="px-4 py-3">{o.payment}</td>
                  <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                  <td className="px-4 py-3 text-[#6B6B6B]">{o.time}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedOrderId(o.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E8E8E8] bg-white px-2.5 py-1 text-[12px] font-semibold text-[#141414] hover:border-[#B5121A] hover:text-[#B5121A]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <OrderDetailDrawer
        order={selectedOrder}
        drivers={db.drivers}
        onClose={() => setSelectedOrderId(null)}
        onUpdateOrder={handleUpdateOrder}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create New Order">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <input required placeholder="Customer Name" value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.shop} onChange={(e) => setForm({ ...form, shop: e.target.value })} className="rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]">
              {db.shops.map((s) => (
                <option key={s.id}>{s.name}</option>
              ))}
            </select>
            <select value={form.payment} onChange={(e) => setForm({ ...form, payment: e.target.value })} className="rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]">
              <option>Card</option>
              <option>Paid</option>
              <option>COD</option>
            </select>
          </div>
          <input type="number" placeholder="Subtotal (QAR)" value={form.subtotal} onChange={(e) => setForm({ ...form, subtotal: Number(e.target.value) })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-[#E8E8E8] px-4 py-2 text-[12.5px]">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#B5121A] px-4 py-2 text-[12.5px] font-semibold text-white">Create Order</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ---------------- 6. CATEGORY MANAGEMENT ---------------- */
export function CategoryManagementView() {
  const { db, setDbState, addToast } = useApp();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ 'CAT-01': true, 'CAT-02': true, 'CAT-03': true });
  const [modalOpen, setModalOpen] = useState(false);
  const [catName, setCatName] = useState('');
  const [subInput, setSubInput] = useState<Record<string, string>>({});

  if (!db) return null;

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiFetch<Category>('/api/categories', { method: 'POST', body: JSON.stringify({ name: catName }) });
    setDbState((p) => (p ? { ...p, categories: [...p.categories, created] } : p));
    setCatName('');
    setModalOpen(false);
    addToast('Category Added', created.name, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-[22px] font-extrabold text-[#141414]">Category Management</h1>
          <p className="text-[13px] text-[#6B6B6B]">Organize meat categories and cuts across all storefronts.</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1118] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#B5121A]"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 space-y-3">
          {db.categories.map((cat) => (
            <div key={cat.id} className="rounded-2xl border border-[#E8E8E8] bg-white p-4 shadow-card">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setExpanded((e) => ({ ...e, [cat.id]: !e[cat.id] }))}
                  className="flex items-center gap-2.5 text-left"
                >
                  {expanded[cat.id] ? <ChevronDown className="h-4 w-4 text-[#6B6B6B]" /> : <ChevronRight className="h-4 w-4 text-[#6B6B6B]" />}
                  <FolderTree className="h-4 w-4 text-[#B5121A]" />
                  <span className="font-heading text-[15px] font-bold text-[#141414]">{cat.name}</span>
                  <span className="rounded-full bg-[#F5F5F4] px-2 py-0.5 text-[11px] font-semibold text-[#6B6B6B]">
                    {cat.subcategories.length} subcats
                  </span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const updated = await apiFetch<Category>(`/api/categories/${cat.id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ visible: !cat.visible }),
                    });
                    setDbState((p) => (p ? { ...p, categories: p.categories.map((c) => (c.id === cat.id ? updated : c)) } : p));
                    addToast(updated.visible ? 'Category Visible' : 'Category Hidden', cat.name, 'info');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E8E8E8] px-2.5 py-1 text-[12px] font-medium"
                >
                  {cat.visible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {cat.visible ? 'Hide' : 'Show'}
                </button>
              </div>

              {expanded[cat.id] && (
                <div className="mt-3 pl-7 space-y-2.5">
                  <div className="flex flex-wrap gap-2">
                    {cat.subcategories.map((sub) => (
                      <span key={sub} className="rounded-full border border-[#E8E8E8] bg-[#FAFAF8] px-3 py-1 text-[12px] font-medium text-[#141414]">
                        {sub}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="New subcategory name..."
                      value={subInput[cat.id] || ''}
                      onChange={(e) => setSubInput({ ...subInput, [cat.id]: e.target.value })}
                      className="rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] px-3 py-1.5 text-[12.5px]"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const val = (subInput[cat.id] || '').trim();
                        if (!val) return;
                        const updated = await apiFetch<Category>(`/api/categories/${cat.id}`, {
                          method: 'PATCH',
                          body: JSON.stringify({ subcategories: [...cat.subcategories, val] }),
                        });
                        setDbState((p) => (p ? { ...p, categories: p.categories.map((c) => (c.id === cat.id ? updated : c)) } : p));
                        setSubInput({ ...subInput, [cat.id]: '' });
                        addToast('Subcategory Added', `${val} under ${cat.name}`, 'success');
                      }}
                      className="rounded-xl bg-[#FEECEE] px-3 py-1.5 text-[12px] font-semibold text-[#B5121A] hover:bg-[#B5121A] hover:text-white"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card h-fit space-y-3">
          <div className="flex items-center gap-2 font-heading text-[15px] font-bold">
            <Layers className="h-4 w-4 text-[#B5121A]" />
            Category Overview
          </div>
          <div className="flex justify-between text-[13px]">
            <span className="text-[#6B6B6B]">Total Categories</span>
            <span className="font-bold">{db.categories.length}</span>
          </div>
          <div className="flex justify-between text-[13px]">
            <span className="text-[#6B6B6B]">Total Subcategories</span>
            <span className="font-bold">{db.categories.reduce((acc, c) => acc + c.subcategories.length, 0)}</span>
          </div>
          <div className="flex justify-between text-[13px]">
            <span className="text-[#6B6B6B]">Active Storefront Groups</span>
            <span className="font-bold text-[#2F7F32]">{db.categories.filter((c) => c.visible).length}</span>
          </div>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Category">
        <form onSubmit={handleAddCategory} className="space-y-3.5">
          <input required placeholder="Category Name" value={catName} onChange={(e) => setCatName(e.target.value)} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-[#E8E8E8] px-4 py-2 text-[12.5px]">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#B5121A] px-4 py-2 text-[12.5px] font-semibold text-white">Create</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ---------------- 7. BANNER MANAGEMENT ---------------- */
export function BannerManagementView() {
  const { db, setDbState, addToast } = useApp();
  const [tab, setTab] = useState('All Banners');
  const [selectedId, setSelectedId] = useState('BNR-01');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ title: '', subtitle: '', placement: 'Home Hero', type: 'Seasonal', ctaText: 'Shop Now' });

  if (!db) return null;
  const filtered = db.banners.filter((b) => (tab === 'All Banners' ? true : b.status === tab));
  const selected = db.banners.find((b) => b.id === selectedId) || db.banners[0];

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiFetch<Banner>('/api/banners', { method: 'POST', body: JSON.stringify(form) });
    setDbState((p) => (p ? { ...p, banners: [created, ...p.banners] } : p));
    setSelectedId(created.id);
    setModalOpen(false);
    addToast('Banner Created', created.title, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-[22px] font-extrabold text-[#141414]">Banner Management</h1>
          <p className="text-[13px] text-[#6B6B6B]">Manage promotional banners across app &amp; web placements.</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1118] px-3.5 py-2 text-[12.5px] font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Add New Banner
        </button>
      </div>

      <FilterTabs tabs={['All Banners', 'Active', 'Scheduled', 'Inactive']} active={tab} onChange={setTab} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard title="Total" value={13} tint="rose" icon={<ImageIcon className="h-4 w-4" />} />
        <KpiCard title="Active" value={8} tint="green" icon={<CheckCircle2 className="h-4 w-4" />} />
        <KpiCard title="Scheduled" value={3} tint="amber" icon={<ImageIcon className="h-4 w-4" />} />
        <KpiCard title="Inactive" value={2} tint="purple" icon={<ImageIcon className="h-4 w-4" />} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase text-[#6B6B6B]">
              <tr>
                <th className="px-4 py-3">Banner</th>
                <th className="px-4 py-3">Placement</th>
                <th className="px-4 py-3">Schedule</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F5F4]">
              {filtered.map((b) => (
                <tr
                  key={b.id}
                  onClick={() => setSelectedId(b.id)}
                  className={`cursor-pointer hover:bg-[#FAFAF8] ${selected?.id === b.id ? 'bg-[#FFF7F7]' : ''}`}
                >
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[#141414]">{b.title}</div>
                    <div className="text-[11.5px] text-[#6B6B6B]">{b.type}</div>
                  </td>
                  <td className="px-4 py-3">{b.placement}</td>
                  <td className="px-4 py-3 text-[#6B6B6B]">{b.schedule}</td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId(b.id);
                      }}
                      className="text-[12px] font-semibold text-[#B5121A]"
                    >
                      Preview
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {selected && (
          <div className="xl:col-span-5 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-[15px] font-bold">Banner Preview</h3>
              <button
                type="button"
                onClick={async () => {
                  const dup = await apiFetch<Banner>('/api/banners', {
                    method: 'POST',
                    body: JSON.stringify({ ...selected, title: `${selected.title} (Copy)` }),
                  });
                  setDbState((p) => (p ? { ...p, banners: [dup, ...p.banners] } : p));
                  addToast('Banner Duplicated', dup.title, 'info');
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E8E8E8] px-2.5 py-1 text-[12px] font-medium"
              >
                <Copy className="h-3.5 w-3.5" /> Duplicate
              </button>
            </div>
            <div
              className="rounded-2xl p-6 text-white"
              style={{ background: 'linear-gradient(135deg, #B5121A 0%, #600B0F 100%)' }}
            >
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em]">
                {selected.placement}
              </span>
              <h4 className="mt-3 font-heading text-[20px] font-extrabold">{selected.title}</h4>
              <p className="mt-1 text-[13px] text-white/80">{selected.subtitle}</p>
              <span className="mt-4 inline-block rounded-xl bg-white px-3.5 py-1.5 text-[12px] font-bold text-[#B5121A]">
                {selected.ctaText}
              </span>
            </div>
            <div className="space-y-2 text-[13px]">
              <div className="flex justify-between"><span className="text-[#6B6B6B]">Type</span><span className="font-medium">{selected.type}</span></div>
              <div className="flex justify-between"><span className="text-[#6B6B6B]">Schedule</span><span className="font-medium">{selected.schedule}</span></div>
              <div className="flex justify-between"><span className="text-[#6B6B6B]">Clicks</span><span className="font-bold">{selected.clicks.toLocaleString()}</span></div>
            </div>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add New Banner">
        <form onSubmit={handleAdd} className="space-y-3.5">
          <input required placeholder="Banner Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <input required placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })} className="rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]">
              <option>Home Hero</option>
              <option>Category Strip</option>
              <option>Checkout Promo</option>
              <option>App Splash</option>
            </select>
            <input placeholder="CTA Label" value={form.ctaText} onChange={(e) => setForm({ ...form, ctaText: e.target.value })} className="rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-[#E8E8E8] px-4 py-2 text-[12.5px]">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#B5121A] px-4 py-2 text-[12.5px] font-semibold text-white">Create Banner</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ---------------- 8. COUPON MANAGEMENT ---------------- */
export function CouponManagementView() {
  const { db, setDbState, addToast } = useApp();
  const [tab, setTab] = useState('All Coupons');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ code: '', name: '', type: 'Percentage', discount: '15%', minOrder: 120 });

  if (!db) return null;
  const filtered = db.coupons.filter((c) => (tab === 'All Coupons' ? true : c.status === tab));

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiFetch<Coupon>('/api/coupons', { method: 'POST', body: JSON.stringify(form) });
    setDbState((p) => (p ? { ...p, coupons: [created, ...p.coupons] } : p));
    setModalOpen(false);
    addToast('Coupon Created', `${created.code} (${created.discount})`, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-[22px] font-extrabold text-[#141414]">Coupon Management</h1>
          <p className="text-[13px] text-[#6B6B6B]">Create promo codes, track redemptions and manage campaign limits.</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1118] px-3.5 py-2 text-[12.5px] font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Create New Coupon
        </button>
      </div>

      <FilterTabs tabs={['All Coupons', 'Active', 'Scheduled', 'Expired']} active={tab} onChange={setTab} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard title="Total" value={18} tint="rose" icon={<Ticket className="h-4 w-4" />} />
        <KpiCard title="Active" value={10} tint="green" icon={<Tag className="h-4 w-4" />} />
        <KpiCard title="Scheduled" value={3} tint="amber" icon={<Ticket className="h-4 w-4" />} />
        <KpiCard title="Expired / Inactive" value={5} tint="purple" icon={<Ticket className="h-4 w-4" />} />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase text-[#6B6B6B]">
            <tr>
              <th className="px-4 py-3">Coupon Code</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Min Order</th>
              <th className="px-4 py-3">Usage</th>
              <th className="px-4 py-3">Valid Until</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F5F4]">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-[#FAFAF8]">
                <td className="px-4 py-3 font-mono font-bold text-[#B5121A]">{c.code}</td>
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-[#525252]">{c.type}</td>
                <td className="px-4 py-3 font-bold">{c.discount}</td>
                <td className="px-4 py-3">QAR {c.minOrder}</td>
                <td className="px-4 py-3">{c.usage} / {c.limit}</td>
                <td className="px-4 py-3 text-[#6B6B6B]">{c.validUntil}</td>
                <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card">
          <h3 className="font-heading text-[15px] font-bold mb-3">Usage Overview</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={db.coupons}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEFEF" vertical={false} />
                <XAxis dataKey="code" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="usage" fill="#B5121A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="lg:col-span-5 rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card space-y-3">
          <h3 className="font-heading text-[15px] font-bold">Top Performing Coupons</h3>
          {db.coupons.slice(0, 3).map((c) => (
            <div key={c.id} className="flex items-center justify-between rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] p-3">
              <div>
                <div className="font-mono text-[13px] font-bold text-[#B5121A]">{c.code}</div>
                <div className="text-[11.5px] text-[#6B6B6B]">{c.name}</div>
              </div>
              <div className="text-right">
                <div className="font-bold text-[13px]">{c.usage} uses</div>
                <div className="text-[11px] text-[#2F7F32]">{c.discount}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create New Coupon">
        <form onSubmit={handleAdd} className="space-y-3.5">
          <input required placeholder="Code (e.g. QATAR20)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px] uppercase" />
          <input required placeholder="Campaign Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Discount (e.g. 15%)" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} className="rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
            <input type="number" placeholder="Min Order (QAR)" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })} className="rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-[#E8E8E8] px-4 py-2 text-[12.5px]">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#B5121A] px-4 py-2 text-[12.5px] font-semibold text-white">Create</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
