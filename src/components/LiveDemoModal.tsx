import React from 'react';
import { Bell, CheckCircle2, ChefHat, PackageCheck, ShoppingBag, Truck, X, Pause, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';

const STEPS = [
  { title: 'New order received', sub: 'ORD-1251 · Ahmed Khan · QAR 195', icon: ShoppingBag },
  { title: 'Notification sent', sub: 'Seller notified · badge +1', icon: Bell },
  { title: 'Order accepted', sub: 'Al Rayyan Shop accepted', icon: CheckCircle2 },
  { title: 'Preparing started', sub: '4 items · kitchen prep', icon: ChefHat },
  { title: 'Order marked ready', sub: 'Packed & ready for pickup', icon: PackageCheck },
  { title: 'Driver assigned', sub: 'Rashid Al Mansoori · En route', icon: Truck },
];

export function LiveDemoModal() {
  const { liveDemoOpen, setLiveDemoOpen, liveDemoStep, livePaused, toggleLivePaused } = useApp();
  if (!liveDemoOpen) return null;

  const progress = Math.min(100, Math.round((liveDemoStep / STEPS.length) * 100));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[3px]">
      <div className="w-full max-w-md rounded-2xl border border-[#E8E8E8] bg-white p-5 shadow-elevated">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#B5121A] animate-live-dot" />
            <h3 className="font-heading text-[16px] font-bold text-[#141414]">Live Demo Mode</h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleLivePaused}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E8E8E8] px-2.5 py-1 text-[11.5px] font-medium text-[#141414] hover:bg-[#F5F5F4]"
            >
              {livePaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
              {livePaused ? 'Resume' : 'Pause'}
            </button>
            <button
              type="button"
              onClick={() => setLiveDemoOpen(false)}
              className="rounded-lg p-1 text-[#6B6B6B] hover:bg-[#F5F5F4]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#6B6B6B]">
          SIMULATED ORDER LIFECYCLE
        </div>

        <div className="mt-3 space-y-2.5">
          {STEPS.map((step, index) => {
            const stepNum = index + 1;
            const done = liveDemoStep > stepNum || (liveDemoStep === STEPS.length && stepNum === STEPS.length);
            const active = liveDemoStep === stepNum && liveDemoStep < STEPS.length;
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 transition ${
                  active
                    ? 'border-[#B5121A]/40 bg-[#FFF5F5]'
                    : done
                    ? 'border-transparent bg-white'
                    : 'border-transparent opacity-45'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${
                      done
                        ? 'bg-[#EDF7ED] text-[#2F7F32]'
                        : active
                        ? 'bg-[#FEECEE] text-[#B5121A]'
                        : 'bg-[#F5F5F4] text-[#8E8E93]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-[#141414]">{step.title}</div>
                    <div className="text-[11.5px] text-[#6B6B6B]">{step.sub}</div>
                  </div>
                </div>
                {done && <CheckCircle2 className="h-4 w-4 text-[#2F7F32]" />}
                {active && <span className="h-2 w-2 rounded-full bg-[#B5121A] animate-live-dot" />}
              </div>
            );
          })}
        </div>

        <div className="mt-5 border-t border-[#E8E8E8] pt-3">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="text-[#6B6B6B] uppercase tracking-[0.06em]">Progress</span>
            <span className="text-[#B5121A]">{progress}%</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F5F5F4]">
            <div
              className="h-full rounded-full bg-[#B5121A] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2.5 text-center text-[11px] text-[#8E8E93]">
            Demo simulation · local data only · not live production
          </div>
        </div>
      </div>
    </div>
  );
}
