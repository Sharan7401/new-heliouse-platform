import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronDown, Globe, LayoutGrid, LogOut, Store } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';

export function PortalSelectorPage() {
  const { enterDemo, logout, language, setLanguage } = useApp();
  const navigate = useNavigate();

  const handleEnterPortal = async (role: 'super_admin' | 'seller') => {
    await enterDemo(role);
    navigate(role === 'super_admin' ? '/portal/super-admin' : '/portal/seller');
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-between bg-[#FAFAF8] bg-portal-grid"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 0%, rgba(181, 18, 26, 0.06) 0%, transparent 55%), linear-gradient(to right, rgba(20,20,20,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,20,20,0.03) 1px, transparent 1px)',
        backgroundSize: '100% 100%, 36px 36px, 36px 36px',
      }}
    >
      {/* Top Bar */}
      <header className="flex items-center justify-between px-6 py-5 lg:px-12">
        <BrandLogo />
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setLanguage(language === 'EN' ? 'AR' : 'EN')}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E8E8] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#141414] shadow-sm hover:bg-[#F5F5F4]"
          >
            <Globe className="h-3.5 w-3.5 text-[#6B6B6B]" />
            <span>{language === 'EN' ? 'English' : 'العربية'}</span>
            <ChevronDown className="h-3.5 w-3.5 text-[#8E8E93]" />
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E8E8] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#141414] shadow-sm hover:bg-[#FEECEE] hover:text-[#B5121A]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Log out</span>
          </button>
        </div>
      </header>

      {/* Center Content */}
      <main className="mx-auto w-full max-w-5xl px-6 py-8">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F9C6CB] bg-white px-3.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#B5121A] shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B5121A]" />
            PORTAL ACCESS
          </div>
          <h1 className="mt-4 font-heading text-[36px] sm:text-[46px] font-extrabold tracking-tight text-[#141414]">
            Choose Your <span className="text-[#7D1216]">Portal</span>
          </h1>
          <p className="mt-1.5 text-[15px] text-[#6B6B6B]">
            One Platform. <strong className="text-[#141414]">Complete Control.</strong>
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Super Admin Card */}
          <div
            onClick={() => handleEnterPortal('super_admin')}
            className="group cursor-pointer rounded-[24px] border border-[#E8E8E8] bg-white p-7 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-[#B5121A]/40 hover:shadow-elevated flex flex-col justify-between min-h-[340px]"
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEECEE] text-[#B5121A]">
                  <LayoutGrid className="h-5 w-5" />
                </div>
                <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#6B6B6B]">
                  ENTERPRISE CONTROL
                </span>
              </div>

              <h2 className="mt-6 font-heading text-[24px] font-extrabold text-[#141414]">Super Admin</h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#6B6B6B]">
                Complete control of your entire New Heliouse ecosystem — analytics, operations, finance and the driver fleet in one command interface.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {['Dashboard', 'Users', 'Shops', 'Drivers', 'Products', 'Orders', 'Finance', 'Reports'].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#E8E8E8] bg-[#FAFAF8] px-3 py-1 text-[11.5px] font-medium text-[#4B4B4B]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-7 flex items-center justify-between pt-3">
              <span className="text-[13.5px] font-bold text-[#141414] group-hover:text-[#B5121A]">
                Enter Super Admin
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#8B0E14] text-white transition group-hover:bg-[#B5121A]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </div>

          {/* Seller / Shop Portal Card */}
          <div
            onClick={() => handleEnterPortal('seller')}
            className="group relative overflow-hidden cursor-pointer rounded-[24px] border border-[#E8E8E8] bg-white p-7 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-[#B5121A]/40 hover:shadow-elevated flex flex-col justify-between min-h-[340px]"
          >
            <div
              className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20 transition group-hover:opacity-25"
              style={{
                backgroundImage:
                  'url("https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=1200&q=80")',
              }}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.92) 70%, #FFFFFF 100%)',
              }}
            />

            <div className="relative z-10">
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#B5121A]/20 bg-[#FEECEE]/80 text-[#B5121A]">
                  <Store className="h-5 w-5" />
                </div>
                <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#525252]">
                  SHOP OPERATIONS
                </span>
              </div>

              <h2 className="mt-6 font-heading text-[24px] font-extrabold text-[#141414]">
                Seller / Shop Portal
              </h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#525252]">
                Manage your shop, products, inventory, orders and earnings — and coordinate pickup with assigned riders — in a premium operational workspace.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {['Products', 'Inventory', 'Orders', 'Earnings', 'Payouts', 'Documents', 'Shop Settings'].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#E8E8E8] bg-white/90 px-3 py-1 text-[11.5px] font-medium text-[#4B4B4B]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative z-10 mt-7 flex items-center justify-between pt-3">
              <span className="text-[13.5px] font-bold text-[#141414] group-hover:text-[#B5121A]">
                Enter Seller Portal
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#8B0E14] text-white transition group-hover:bg-[#B5121A]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-5 text-center text-[12px] text-[#8E8E93]">
        Two operational web portals — customer mobile apps arrive next.
      </footer>
    </div>
  );
}
