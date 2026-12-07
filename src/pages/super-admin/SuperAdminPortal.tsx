import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Building2,
  ClipboardList,
  FileCheck,
  FileSpreadsheet,
  FolderTree,
  HelpCircle,
  Image,
  Info,
  LayoutGrid,
  Mail,
  Package,
  PieChart,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Store,
  Ticket,
  Truck,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { NavSection, PortalShell } from '../../components/PortalShell';
import { LiveDemoModal } from '../../components/LiveDemoModal';
import { SuperAdminDashboard } from './SuperAdminDashboard';
import {
  BannerManagementView,
  CategoryManagementView,
  CouponManagementView,
  DriverManagementView,
  ItemsManagementView,
  OrderManagementView,
  ShopManagementView,
  UsersManagementView,
} from './ManagementViews';
import {
  AccountsInventoryView,
  BanksView,
  BooksOverviewView,
  ExpensesView,
  FinancialReportsView,
  InvoicesView,
  PurchasesView,
  QuotationsView,
} from './BooksAccountsViews';
import {
  AboutView,
  AccountDetailsView,
  ActivityLogsView,
  ContactUsView,
  FaqView,
  StaticPolicyView,
} from './SettingsViews';

const SUPER_ADMIN_SECTIONS: NavSection[] = [
  {
    title: 'MAIN',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: <LayoutGrid className="h-4 w-4" /> },
      { id: 'users', label: 'Users Management', icon: <Users className="h-4 w-4" /> },
    ],
  },
  {
    title: 'MANAGEMENT',
    items: [
      { id: 'drivers', label: 'Driver Management', icon: <Truck className="h-4 w-4" /> },
      { id: 'shops', label: 'Shop Management', icon: <Store className="h-4 w-4" /> },
      { id: 'items', label: 'Items Management', icon: <Package className="h-4 w-4" /> },
      { id: 'orders', label: 'Order Management', icon: <ClipboardList className="h-4 w-4" /> },
      { id: 'categories', label: 'Category Management', icon: <FolderTree className="h-4 w-4" /> },
      { id: 'banners', label: 'Banner Management', icon: <Image className="h-4 w-4" /> },
      { id: 'coupons', label: 'Coupon Management', icon: <Ticket className="h-4 w-4" /> },
      {
        id: 'books',
        label: 'Books & Accounts',
        icon: <BookOpen className="h-4 w-4" />,
        children: [
          { id: 'books-overview', label: 'Overview', icon: <PieChart className="h-3.5 w-3.5" /> },
          { id: 'books-quotations', label: 'Quotation', icon: <FileSpreadsheet className="h-3.5 w-3.5" /> },
          { id: 'books-invoices', label: 'Invoices', icon: <Receipt className="h-3.5 w-3.5" /> },
          { id: 'books-purchases', label: 'Purchases', icon: <ShoppingCart className="h-3.5 w-3.5" /> },
          { id: 'books-expenses', label: 'Expenses', icon: <Wallet className="h-3.5 w-3.5" /> },
          { id: 'books-inventory', label: 'Inventory', icon: <ShoppingBag className="h-3.5 w-3.5" /> },
          { id: 'books-banks', label: 'Banks', icon: <Building2 className="h-3.5 w-3.5" /> },
          { id: 'books-reports', label: 'Reports', icon: <BarChart3 className="h-3.5 w-3.5" /> },
        ],
      },
    ],
  },
  {
    title: 'SETTINGS',
    items: [
      { id: 'account-details', label: 'Current Account Details', icon: <UserCheck className="h-4 w-4" /> },
      { id: 'activity-logs', label: 'Activity Logs', icon: <Activity className="h-4 w-4" /> },
      { id: 'terms', label: 'Terms & Conditions', icon: <FileCheck className="h-4 w-4" /> },
      { id: 'privacy', label: 'Privacy Policy', icon: <ShieldCheck className="h-4 w-4" /> },
      { id: 'faq', label: 'FAQ', icon: <HelpCircle className="h-4 w-4" /> },
      { id: 'contact', label: 'Contact Us', icon: <Mail className="h-4 w-4" /> },
      { id: 'about', label: 'About', icon: <Info className="h-4 w-4" /> },
    ],
  },
];

export function SuperAdminPortal() {
  const [activeView, setActiveView] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <SuperAdminDashboard onNavigate={setActiveView} />;
      case 'users':
        return <UsersManagementView globalSearch={searchQuery} />;
      case 'drivers':
        return <DriverManagementView globalSearch={searchQuery} />;
      case 'shops':
        return <ShopManagementView globalSearch={searchQuery} />;
      case 'items':
        return <ItemsManagementView globalSearch={searchQuery} />;
      case 'orders':
        return <OrderManagementView globalSearch={searchQuery} />;
      case 'categories':
        return <CategoryManagementView />;
      case 'banners':
        return <BannerManagementView />;
      case 'coupons':
        return <CouponManagementView />;
      case 'books-overview':
        return <BooksOverviewView onNavigate={setActiveView} />;
      case 'books-quotations':
        return <QuotationsView />;
      case 'books-invoices':
        return <InvoicesView />;
      case 'books-purchases':
        return <PurchasesView />;
      case 'books-expenses':
        return <ExpensesView />;
      case 'books-inventory':
        return <AccountsInventoryView />;
      case 'books-banks':
        return <BanksView />;
      case 'books-reports':
        return <FinancialReportsView />;
      case 'account-details':
        return <AccountDetailsView />;
      case 'activity-logs':
        return <ActivityLogsView />;
      case 'terms':
        return <StaticPolicyView type="terms" />;
      case 'privacy':
        return <StaticPolicyView type="privacy" />;
      case 'faq':
        return <FaqView />;
      case 'contact':
        return <ContactUsView />;
      case 'about':
        return <AboutView />;
      default:
        return <SuperAdminDashboard onNavigate={setActiveView} />;
    }
  };

  return (
    <PortalShell
      portalTitle="SUPER ADMIN PORTAL"
      footerVersion="New Heliouse · v1.0"
      sections={SUPER_ADMIN_SECTIONS}
      activeView={activeView}
      onSelectView={setActiveView}
      searchPlaceholder="Search orders, shops, drivers..."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {renderView()}
      <LiveDemoModal />
    </PortalShell>
  );
}
