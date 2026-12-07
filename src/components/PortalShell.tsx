import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Globe,
  LogOut,
  Menu,
  PanelLeftClose,
  Search,
  Settings,
  Store,
  User,
  Activity,
  ArrowLeftRight,
  X,
  CheckCircle2,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../context/AppContext';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  children?: { id: string; label: string; icon: React.ReactNode }[];
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

interface PortalShellProps {
  portalTitle: string;
  footerVersion: string;
  sections: NavSection[];
  activeView: string;
  onSelectView: (viewId: string) => void;
  searchPlaceholder: string;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
}

export function PortalShell({
  portalTitle,
  footerVersion,
  sections,
  activeView,
  onSelectView,
  searchPlaceholder,
  searchQuery,
  onSearchChange,
  headerExtra,
  children,
}: PortalShellProps) {
  const { user, logout, language, setLanguage, toasts, dismissToast, addToast } = useApp();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({ books: true });
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(user?.role === 'seller' ? 6 : 4);

  const notifications =
    user?.role === 'seller'
      ? [
          { title: 'New order ORD-1248 received', time: '2 min ago', desc: 'Mohammed Saad · QAR 150 (COD)' },
          { title: 'Low stock alert: Chicken Breast', time: '14 min ago', desc: '12 units remaining (reorder at 20)' },
          { title: 'Order ORD-1247 marked ready', time: '28 min ago', desc: 'Assigned to Imran Qureshi' },
          { title: 'Weekly payout PAY-409 queued', time: '1 hr ago', desc: 'QAR 2,613 scheduled for 10 Dec' },
          { title: 'Document expiring soon', time: '3 hrs ago', desc: 'Cold-Chain Audit Cert needs renewal' },
          { title: 'Customer 5★ rating received', time: '5 hrs ago', desc: 'Sara Al Kuwari rated Al Rayyan Shop' },
        ]
      : [
          { title: 'New order #ORD-1250 placed', time: 'Just now', desc: 'Ahmed Khan · Al Rayyan Shop · QAR 180' },
          { title: 'Driver Yusuf went offline', time: '12 min ago', desc: 'Umm Salal zone coverage reduced' },
          { title: 'Al Rayyan Shop updated inventory', time: '25 min ago', desc: '+14 kg Mutton Boneless stocked' },
          { title: 'Low stock alert: Chicken Breast', time: '40 min ago', desc: '7 items across shops need reorder' },
        ];

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelect = (id: string) => {
    onSelectView(id);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-[#E8E8E8]">
      <div className="flex h-16 items-center justify-between px-4 border-b border-[#E8E8E8]">
        <BrandLogo portalLabel={portalTitle} compact={collapsed} />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-[#6B6B6B] hover:bg-[#F5F5F4] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {sections.map((section) => (
          <div key={section.title}>
            {!collapsed && (
              <div className="px-3 mb-2 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#8E8E93]">
                {section.title}
              </div>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const hasChildren = Boolean(item.children?.length);
                const isGroupOpen = expandedGroups[item.id];
                const isActive =
                  activeView === item.id ||
                  Boolean(item.children?.some((c) => c.id === activeView));

                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => (hasChildren ? toggleGroup(item.id) : handleSelect(item.id))}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                        isActive && !hasChildren
                          ? 'bg-[#FEECEE] text-[#B5121A] font-semibold'
                          : isActive && hasChildren
                          ? 'bg-[#F5F5F4] text-[#141414] font-semibold'
                          : 'text-[#4B4B4B] hover:bg-[#F5F5F4] hover:text-[#141414]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="shrink-0">{item.icon}</span>
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </span>
                      {!collapsed && hasChildren && (
                        <span className="text-[#8E8E93]">
                          {isGroupOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        </span>
                      )}
                    </button>

                    {!collapsed && hasChildren && isGroupOpen && (
                      <div className="mt-1 ml-4 pl-3 border-l border-[#E8E8E8] space-y-0.5">
                        {item.children!.map((child) => {
                          const childActive = activeView === child.id;
                          return (
                            <button
                              key={child.id}
                              type="button"
                              onClick={() => handleSelect(child.id)}
                              className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-medium transition ${
                                childActive
                                  ? 'bg-[#FEECEE] text-[#B5121A] font-semibold'
                                  : 'text-[#525252] hover:bg-[#F5F5F4] hover:text-[#141414]'
                              }`}
                            >
                              <span className="shrink-0">{child.icon}</span>
                              <span className="truncate">{child.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-[#E8E8E8] px-4 py-3 text-[11px] text-[#8E8E93]">
        {collapsed ? 'v1.0' : footerVersion}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAFAF8] text-[#141414]">
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:block shrink-0 transition-all duration-200 ${collapsed ? 'w-[74px]' : 'w-[252px]'}`}>
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 w-[264px] h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E8E8E8] bg-white/95 px-4 lg:px-6 backdrop-blur">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-[#E8E8E8] p-2 text-[#525252] hover:bg-[#F5F5F4] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="hidden lg:inline-flex rounded-xl border border-[#E8E8E8] p-2 text-[#525252] hover:bg-[#F5F5F4]"
              aria-label="Toggle sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>

            {user?.role === 'seller' && (
              <div className="hidden md:inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#141414] whitespace-nowrap">
                <Store className="h-4 w-4 text-[#B5121A]" />
                <span>{user.shopName || 'Al Rayyan Shop'}</span>
              </div>
            )}

            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8E93]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] py-2 pl-9 pr-3 text-[13px] text-[#141414] placeholder:text-[#8E8E93] focus:border-[#B5121A] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {headerExtra}

            <button
              type="button"
              onClick={() => setLanguage(language === 'EN' ? 'AR' : 'EN')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E8E8] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#141414] hover:bg-[#F5F5F4]"
            >
              <Globe className="h-3.5 w-3.5 text-[#6B6B6B]" />
              <span>{language === 'EN' ? 'English' : 'العربية'}</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#8E8E93]" />
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                className="relative rounded-xl border border-[#E8E8E8] bg-white p-2 text-[#525252] hover:bg-[#F5F5F4]"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#B5121A] text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#E8E8E8] bg-white p-3 shadow-elevated z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-[#E8E8E8]">
                    <span className="font-heading text-[13.5px] font-bold">Notifications</span>
                    <button
                      type="button"
                      onClick={() => {
                        setUnreadCount(0);
                        addToast('Notifications cleared', 'All alerts marked as read', 'info');
                      }}
                      className="text-[11.5px] font-medium text-[#B5121A] hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="mt-2 max-h-72 overflow-y-auto divide-y divide-[#F5F5F4]">
                    {notifications.map((n, idx) => (
                      <div key={idx} className="py-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12.5px] font-semibold text-[#141414]">{n.title}</span>
                          <span className="text-[10.5px] text-[#8E8E93] whitespace-nowrap">{n.time}</span>
                        </div>
                        <p className="mt-0.5 text-[11.5px] text-[#6B6B6B]">{n.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-xl border border-[#E8E8E8] bg-white py-1 pl-1.5 pr-2.5 hover:bg-[#F5F5F4]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#7D1216] text-[12px] font-bold text-white">
                  {user?.avatarInitial || 'A'}
                </span>
                <div className="hidden sm:block text-left leading-tight">
                  <div className="text-[12.5px] font-semibold text-[#141414]">{user?.name || 'Admin'}</div>
                  <div className="text-[10.5px] text-[#6B6B6B]">{user?.portalLabel || 'Super Admin'}</div>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-[#8E8E93]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-[#E8E8E8] bg-white p-1.5 shadow-elevated z-50">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      handleSelect(user?.role === 'seller' ? 'shop-profile' : 'account-details');
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] text-[#141414] hover:bg-[#F5F5F4]"
                  >
                    <User className="h-4 w-4 text-[#6B6B6B]" />
                    My Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      handleSelect(user?.role === 'seller' ? 'settings' : 'account-details');
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] text-[#141414] hover:bg-[#F5F5F4]"
                  >
                    <Settings className="h-4 w-4 text-[#6B6B6B]" />
                    {user?.role === 'seller' ? 'Settings' : 'Account Settings'}
                  </button>
                  {user?.role !== 'seller' && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        handleSelect('activity-logs');
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] text-[#141414] hover:bg-[#F5F5F4]"
                    >
                      <Activity className="h-4 w-4 text-[#6B6B6B]" />
                      Activity Logs
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('/portals');
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] text-[#141414] hover:bg-[#F5F5F4]"
                  >
                    <ArrowLeftRight className="h-4 w-4 text-[#6B6B6B]" />
                    Switch Portal
                  </button>
                  <div className="my-1 border-t border-[#E8E8E8]" />
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                      navigate('/login');
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] font-medium text-[#B5121A] hover:bg-[#FEECEE]"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">{children}</main>
      </div>

      {/* Bottom-Right Stacked Toasts */}
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-80 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-start justify-between gap-2.5 rounded-2xl border border-[#E8E8E8] bg-white p-3.5 shadow-elevated"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2F7F32]" />
              <div>
                <div className="text-[13px] font-semibold text-[#141414]">{t.title}</div>
                {t.subtitle && <div className="mt-0.5 text-[11.5px] text-[#6B6B6B]">{t.subtitle}</div>}
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-[#8E8E93] hover:text-[#141414]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
