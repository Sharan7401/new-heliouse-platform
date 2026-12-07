import React, { useState } from 'react';
import { Activity, Building2, ChevronDown, HelpCircle, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiFetch, exportToCSV } from '../../lib/api';
import { ExportButtons, KpiCard, Modal } from '../../components/UiPrimitives';

export function AccountDetailsView() {
  const { db, setDbState, addToast } = useApp();
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState(db?.accountSettings);

  if (!db) return null;
  const s = db.accountSettings;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const updated = await apiFetch<typeof s>('/api/settings/account', {
      method: 'PUT',
      body: JSON.stringify(form),
    });
    setDbState((p) => (p ? { ...p, accountSettings: updated } : p));
    setEditOpen(false);
    addToast('Account Updated', 'Company identity & contact saved', 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-[22px] font-extrabold">Current Account Details</h1>
          <p className="text-[13px] text-[#6B6B6B]">Manage company identity, registration and headquarters contact.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(s);
            setEditOpen(true);
          }}
          className="rounded-xl bg-[#9B1118] px-4 py-2 text-[12.5px] font-semibold text-white"
        >
          Edit Details
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card space-y-3">
          <div className="flex items-center gap-2 font-heading text-[15px] font-bold">
            <Building2 className="h-4 w-4 text-[#B5121A]" />
            Company Information
          </div>
          <div className="flex justify-between text-[13px]"><span className="text-[#6B6B6B]">Brand Name</span><span className="font-semibold">{s.companyName}</span></div>
          <div className="flex justify-between text-[13px]"><span className="text-[#6B6B6B]">Legal Entity</span><span className="font-semibold">{s.legalName}</span></div>
          <div className="flex justify-between text-[13px]"><span className="text-[#6B6B6B]">CR Number</span><span className="font-mono">{s.crNumber}</span></div>
          <div className="flex justify-between text-[13px]"><span className="text-[#6B6B6B]">VAT / Tax ID</span><span className="font-mono">{s.vatNumber}</span></div>
        </div>

        <div className="rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-card space-y-3">
          <div className="flex items-center gap-2 font-heading text-[15px] font-bold">
            <MapPin className="h-4 w-4 text-[#B5121A]" />
            Contact &amp; Address
          </div>
          <div className="flex justify-between text-[13px]"><span className="text-[#6B6B6B]">Email</span><span className="font-semibold">{s.email}</span></div>
          <div className="flex justify-between text-[13px]"><span className="text-[#6B6B6B]">Phone</span><span className="font-semibold">{s.phone}</span></div>
          <div className="flex justify-between text-[13px]"><span className="text-[#6B6B6B]">Address</span><span className="font-medium text-right">{s.address}</span></div>
          <div className="flex justify-between text-[13px]"><span className="text-[#6B6B6B]">City / Country</span><span className="font-semibold">{s.city}, {s.country}</span></div>
        </div>
      </div>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Company Details">
        {form && (
          <form onSubmit={handleSave} className="space-y-3">
            <input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
            <input value={form.legalName} onChange={(e) => setForm({ ...form, legalName: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
            <button type="submit" className="w-full rounded-xl bg-[#B5121A] py-2 text-[13px] font-semibold text-white">Save Changes</button>
          </form>
        )}
      </Modal>
    </div>
  );
}

export function ActivityLogsView() {
  const { db } = useApp();
  const [moduleFilter, setModuleFilter] = useState('All');
  if (!db) return null;
  const filtered = db.activityLogs.filter((l) => (moduleFilter === 'All' ? true : l.module === moduleFilter));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-[22px] font-extrabold">Activity Logs</h1>
        <ExportButtons onCSV={() => exportToCSV('activity-logs.csv', filtered as unknown as Record<string, unknown>[])} />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard title="Total Activities" value={413 + db.activityLogs.length - 5} tint="rose" icon={<Activity className="h-4 w-4" />} />
        <KpiCard title="Today" value={13} tint="green" icon={<Activity className="h-4 w-4" />} />
        <KpiCard title="Active Admins" value={2} tint="blue" icon={<ShieldCheck className="h-4 w-4" />} />
        <KpiCard title="Critical Actions" value={6} tint="amber" icon={<Activity className="h-4 w-4" />} />
      </div>
      <div className="flex gap-2">
        {['All', 'Orders', 'Inventory', 'Coupons', 'Finance', 'Shops', 'Auth'].map((m) => (
          <button key={m} type="button" onClick={() => setModuleFilter(m)} className={`rounded-xl px-3 py-1.5 text-[12px] font-semibold ${moduleFilter === m ? 'bg-[#9B1118] text-white' : 'bg-white border border-[#E8E8E8] text-[#525252]'}`}>{m}</button>
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white shadow-card">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[#E8E8E8] bg-[#FAFAF8] text-[11px] font-bold uppercase text-[#6B6B6B]">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Module</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">IP Address</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F5F4]">
            {filtered.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-3 font-semibold">{l.user}</td>
                <td className="px-4 py-3">{l.action}</td>
                <td className="px-4 py-3"><span className="rounded-full bg-[#F5F5F4] px-2.5 py-0.5 text-[11.5px] font-medium">{l.module}</span></td>
                <td className="px-4 py-3 text-[#525252]">{l.description}</td>
                <td className="px-4 py-3 font-mono text-[12px] text-[#6B6B6B]">{l.ipAddress}</td>
                <td className="px-4 py-3 text-[#6B6B6B]">{l.date}</td>
                <td className="px-4 py-3 text-[#6B6B6B]">{l.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StaticPolicyView({ type }: { type: 'terms' | 'privacy' }) {
  const sections =
    type === 'terms'
      ? [
          'Platform Scope & Marketplace Operations',
          '100% Halal & Cold-Chain Certification Standards',
          'Shop Onboarding & Compliance Obligations',
          'Order Acceptance, Preparation & SLA Windows',
          'Driver Fleet Conduct & Delivery Verification',
          'Pricing, Commissions & Weekly Settlements',
          'Cancellations, Refunds & Perishable Goods Policy',
          'Governing Law (State of Qatar)',
        ]
      : [
          'Data Collection & Operational Telemetry',
          'Customer Delivery & Contact Information',
          'Payment Security & 256-Bit Encryption',
          'Shop & Driver Compliance Document Storage',
          'Retention, Audit Trails & Access Controls',
          'Contacting the New Heliouse Data Officer',
        ];

  return (
    <div className="max-w-4xl space-y-4">
      <h1 className="font-heading text-[22px] font-extrabold">
        {type === 'terms' ? 'Terms & Conditions' : 'Privacy Policy'}
      </h1>
      <div className="rounded-2xl border border-[#E8E8E8] bg-white p-6 shadow-card space-y-4">
        {sections.map((title, idx) => (
          <div key={title} className="border-b border-[#F5F5F4] pb-3 last:border-none">
            <h2 className="font-heading text-[15px] font-bold text-[#141414]">
              {idx + 1}. {title}
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-[#525252]">
              New Heliouse maintains strict cold-chain, Halal compliance, and enterprise data protection standards across all Qatar zones, partner butcheries, and refrigerated delivery fleets.
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FaqView() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const faqs = [
    { q: 'How does cold-chain temperature monitoring work?', a: 'All vans and partner hubs log chilled storage between 0°C and 4°C before dispatch.' },
    { q: 'When are seller payouts settled?', a: 'Weekly settlements are processed every Tuesday to your verified QNB or local Qatar bank account.' },
    { q: 'How do I assign a driver to an urgent order?', a: 'Open Order Management, click View on the order, and select Assign Driver from the drawer.' },
    { q: 'Can shops toggle Online / Offline status?', a: 'Yes, sellers can pause incoming orders anytime using the Shop Online pill in the top header.' },
    { q: 'What happens when stock drops below reorder level?', a: 'The item automatically flags Low Stock on both Super Admin Intelligence and Seller Alerts.' },
  ];

  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="font-heading text-[22px] font-extrabold">Frequently Asked Questions</h1>
      <div className="space-y-2.5">
        {faqs.map((f, idx) => (
          <div key={f.q} className="rounded-2xl border border-[#E8E8E8] bg-white p-4 shadow-card">
            <button type="button" onClick={() => setOpenIdx(openIdx === idx ? null : idx)} className="flex w-full items-center justify-between text-left font-heading text-[14px] font-bold">
              <span className="flex items-center gap-2"><HelpCircle className="h-4 w-4 text-[#B5121A]" /> {f.q}</span>
              <ChevronDown className={`h-4 w-4 transition ${openIdx === idx ? 'rotate-180' : ''}`} />
            </button>
            {openIdx === idx && <p className="mt-2 pl-6 text-[13px] text-[#525252]">{f.a}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactUsView() {
  const { addToast } = useApp();
  const [msg, setMsg] = useState({ subject: '', message: '' });
  return (
    <div className="max-w-4xl space-y-5">
      <h1 className="font-heading text-[22px] font-extrabold">Contact Us</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#E8E8E8] bg-white p-4 shadow-card">
          <Phone className="h-5 w-5 text-[#B5121A] mb-2" />
          <div className="font-bold text-[14px]">Operations Hotline</div>
          <div className="text-[13px] text-[#6B6B6B]">+974 4400 8820</div>
        </div>
        <div className="rounded-2xl border border-[#E8E8E8] bg-white p-4 shadow-card">
          <Mail className="h-5 w-5 text-[#B5121A] mb-2" />
          <div className="font-bold text-[14px]">Support Email</div>
          <div className="text-[13px] text-[#6B6B6B]">operations@heliouse.qa</div>
        </div>
        <div className="rounded-2xl border border-[#E8E8E8] bg-white p-4 shadow-card">
          <MapPin className="h-5 w-5 text-[#B5121A] mb-2" />
          <div className="font-bold text-[14px]">Doha HQ</div>
          <div className="text-[13px] text-[#6B6B6B]">Cold-Chain Park, Zone 55</div>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          addToast('Message Sent', 'Support team will respond within 2 hours', 'success');
          setMsg({ subject: '', message: '' });
        }}
        className="rounded-2xl border border-[#E8E8E8] bg-white p-6 shadow-card space-y-3"
      >
        <h2 className="font-heading text-[16px] font-bold">Send a Message</h2>
        <input required placeholder="Subject" value={msg.subject} onChange={(e) => setMsg({ ...msg, subject: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
        <textarea required rows={4} placeholder="How can we help?" value={msg.message} onChange={(e) => setMsg({ ...msg, message: e.target.value })} className="w-full rounded-xl border border-[#E8E8E8] px-3 py-2 text-[13px]" />
        <button type="submit" className="rounded-xl bg-[#9B1118] px-5 py-2 text-[13px] font-semibold text-white">Send Message</button>
      </form>
    </div>
  );
}

export function AboutView() {
  return (
    <div className="max-w-4xl space-y-5">
      <h1 className="font-heading text-[22px] font-extrabold">About New Heliouse</h1>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard title="Partner Shops" value={48} tint="rose" icon={<Building2 className="h-4 w-4" />} />
        <KpiCard title="Active Products" value={128} tint="amber" icon={<Building2 className="h-4 w-4" />} />
        <KpiCard title="Orders Delivered" value="12K+" tint="green" icon={<Building2 className="h-4 w-4" />} />
        <KpiCard title="Qatar Zones" value={6} tint="blue" icon={<MapPin className="h-4 w-4" />} />
      </div>
      <div className="rounded-2xl border border-[#E8E8E8] bg-white p-6 shadow-card space-y-3 text-[13.5px] leading-relaxed text-[#525252]">
        <h2 className="font-heading text-[16px] font-bold text-[#141414]">Our Mission &amp; Quality Commitment</h2>
        <p>
          New Heliouse connects Qatar&apos;s premier Halal butcheries, cold-chain hubs, and refrigerated delivery fleets in one unified enterprise platform — guaranteeing 0–4°C freshness from cut to doorstep.
        </p>
        <div className="pt-2 text-[12px] font-semibold text-[#8E8E93]">Platform Version v1.0</div>
      </div>
    </div>
  );
}
