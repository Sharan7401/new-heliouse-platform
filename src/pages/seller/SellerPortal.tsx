import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Boxes,
  ClipboardList,
  Clock,
  DollarSign,
  FileText,
  LayoutGrid,
  MapPin,
  Package,
  Settings,
  Store,
  Wallet,
} from 'lucide-react';
import { NavSection, PortalShell } from '../../components/PortalShell';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../lib/api';
import { SellerDashboard } from './SellerDashboard';
import { SellerOrdersView } from './SellerOrdersView';
import {
  SellerDeliveryAreasView,
  SellerDocumentsView,
  SellerEarningsView,
  SellerInventoryView,
  SellerLowStockView,
  SellerOperatingHoursView,
  SellerPayoutsView,
  SellerProductsView,
  SellerReportsView,
  SellerSettingsView,
  SellerShopProfileView,
} from './SellerOperationsViews';

const SELLER_SECTIONS: NavSection[] = [
  {
    title: 'MAIN',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: <LayoutGrid className="h-4 w-4" /> },
      { id: 'orders', label: 'Orders', icon: <ClipboardList className="h-4 w-4" /> },
    ],
  },
  {
    title: 'PRODUCTS & STOCK',
    items: [
      { id: 'products', label: 'Products', icon: <Package className="h-4 w-4" /> },
      { id: 'inventory', label: 'Inventory', icon: <Boxes className="h-4 w-4" /> },
      { id: 'low-stock', label: 'Low Stock', icon: <AlertTriangle className="h-4 w-4" /> },
    ],
  },
  {
    title: 'BUSINESS',
    items: [
      { id: 'earnings', label: 'Earnings', icon: <Wallet className="h-4 w-4" /> },
      { id: 'payouts', label: 'Payouts', icon: <DollarSign className="h-4 w-4" /> },
      { id: 'reports', label: 'Reports', icon: <BarChart3 className="h-4 w-4" /> },
    ],
  },
  {
    title: 'SHOP',
    items: [
      { id: 'documents', label: 'Documents', icon: <FileText className="h-4 w-4" /> },
      { id: 'operating-hours', label: 'Operating Hours', icon: <Clock className="h-4 w-4" /> },
      { id: 'delivery-areas', label: 'Delivery Areas', icon: <MapPin className="h-4 w-4" /> },
      { id: 'shop-profile', label: 'Shop Profile', icon: <Store className="h-4 w-4" /> },
      { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
    ],
  },
];

export function SellerPortal() {
  const { db, setDbState, addToast } = useApp();
  const [activeView, setActiveView] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  const online = db?.sellerSettings.shopOnline ?? true;

  const toggleOnline = async () => {
    if (!db) return;
    const updated = await apiFetch<typeof db.sellerSettings>('/api/settings/seller', {
      method: 'PUT',
      body: JSON.stringify({ shopOnline: !online }),
    });
    setDbState((p) => (p ? { ...p, sellerSettings: updated } : p));
    addToast(updated.shopOnline ? 'Shop Online' : 'Shop Offline', 'Storefront availability updated', 'info');
  };

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <SellerDashboard onNavigate={setActiveView} />;
      case 'orders':
        return <SellerOrdersView globalSearch={searchQuery} />;
      case 'products':
        return <SellerProductsView globalSearch={searchQuery} />;
      case 'inventory':
        return <SellerInventoryView />;
      case 'low-stock':
        return <SellerLowStockView />;
      case 'earnings':
        return <SellerEarningsView />;
      case 'payouts':
        return <SellerPayoutsView />;
      case 'reports':
        return <SellerReportsView />;
      case 'documents':
        return <SellerDocumentsView />;
      case 'operating-hours':
        return <SellerOperatingHoursView />;
      case 'delivery-areas':
        return <SellerDeliveryAreasView />;
      case 'shop-profile':
        return <SellerShopProfileView />;
      case 'settings':
        return <SellerSettingsView />;
      default:
        return <SellerDashboard onNavigate={setActiveView} />;
    }
  };

  return (
    <PortalShell
      portalTitle="SELLER / SHOP PORTAL"
      footerVersion="New Heliouse · Seller v1.0"
      sections={SELLER_SECTIONS}
      activeView={activeView}
      onSelectView={setActiveView}
      searchPlaceholder="Search orders, products, customers..."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      headerExtra={
        <button
          type="button"
          onClick={toggleOnline}
          className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition ${
            online
              ? 'border-[#C8E6C9] bg-[#EDF7ED] text-[#2F7F32]'
              : 'border-[#F9C6CB] bg-[#FEECEE] text-[#B5121A]'
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${online ? 'bg-[#2F7F32]' : 'bg-[#B5121A]'}`} />
          {online ? 'Shop Online' : 'Shop Offline'}
        </button>
      }
    >
      {renderView()}
    </PortalShell>
  );
}
