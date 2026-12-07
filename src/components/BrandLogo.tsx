import React from 'react';

interface BrandLogoProps {
  dark?: boolean;
  portalLabel?: string;
  compact?: boolean;
}

export function BrandLogo({ dark = false, portalLabel, compact = false }: BrandLogoProps) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
          dark
            ? 'border-white/20 bg-white/5 text-white'
            : 'border-[#141414]/15 bg-white text-[#141414]'
        }`}
      >
        <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
          <rect x="4" y="8" width="20" height="13" rx="3" />
          <path d="M9 8V6M14 8V5M19 8V6" strokeLinecap="round" />
          <path d="M9 13l2 3M13 13l2 3M17 13l2 3" stroke="#B5121A" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="font-heading text-[16px] font-bold tracking-tight">
            <span className={dark ? 'text-white' : 'text-[#141414]'}>New </span>
            <span className="text-[#B5121A]">Heliouse</span>
          </div>
          <div className={`text-[10px] font-medium ${dark ? 'text-white/60' : 'text-[#6B6B6B]'}`}>
            Poultry, Beef &amp; Mutton
          </div>
          {portalLabel && (
            <div className="mt-0.5 text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#B5121A]">
              {portalLabel}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
