import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Snowflake,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';

export function LoginPage() {
  const { login, enterDemo, language, setLanguage } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/portals');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async () => {
    setError('');
    setDemoLoading(true);
    try {
      await enterDemo('super_admin');
      navigate('/portals');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo access failed');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#12090A] text-white flex flex-col justify-between">
      {/* Butcher counter atmospheric background + radial crimson/charcoal gradient */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45 bg-cover bg-center"
        style={{
          backgroundImage:
            'url("https://images.unsplash.com/photo-1551028150-64b9f398f678?auto=format&fit=crop&w=1800&q=80")',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 22% 35%, rgba(181, 18, 26, 0.28) 0%, rgba(18, 9, 10, 0.86) 52%, rgba(10, 6, 7, 0.96) 100%)',
        }}
      />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between px-6 pt-6 lg:px-14">
        <BrandLogo dark />
        <button
          type="button"
          onClick={() => setLanguage(language === 'EN' ? 'AR' : 'EN')}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-[12.5px] font-medium text-white/90 backdrop-blur hover:bg-white/10"
        >
          <Globe className="h-3.5 w-3.5 text-white/75" />
          <span>{language === 'EN' ? 'English' : 'العربية'}</span>
          <ChevronDown className="h-3.5 w-3.5 text-white/60" />
        </button>
      </div>

      {/* Main Split Content */}
      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-6 py-10 lg:grid-cols-12 lg:px-10">
        {/* Left Hero */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/85">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B5121A]" />
            QATAR · COLD-CHAIN CERTIFIED
          </div>

          <h1 className="font-heading text-[38px] sm:text-[48px] lg:text-[54px] font-extrabold leading-[1.06] tracking-tight">
            <span className="block text-white">Poultry, Beef &amp;</span>
            <span className="block text-white">Mutton.</span>
            <span className="block text-[#B5121A]">Freshness You Can</span>
            <span className="block text-[#B5121A]">Trust,</span>
            <span className="block text-white">Delivered to Your</span>
            <span className="block text-white">Doorstep.</span>
          </h1>

          <p className="max-w-lg text-[15px] leading-relaxed text-white/70">
            One premium platform uniting super admins, shops and customers — engineered for the Qatar market.
          </p>

          <div className="flex flex-wrap items-center gap-6 pt-2 text-[13px] font-medium text-white/80">
            <div className="flex items-center gap-2">
              <Snowflake className="h-4 w-4 text-[#B5121A]" />
              <span>Cold-chain certified</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#B5121A]" />
              <span>100% Halal</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#B5121A]" />
              <span>Qatar-wide delivery</span>
            </div>
          </div>
        </div>

        {/* Right Login Card */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="w-full max-w-[420px] rounded-[24px] bg-[#FAFAF8] p-7 text-[#141414] shadow-elevated border border-white/60">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-heading text-[24px] font-extrabold tracking-tight text-[#141414]">
                  Welcome back
                </h2>
                <p className="mt-0.5 text-[13px] text-[#6B6B6B]">
                  Sign in to the New Heliouse platform.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#C8E6C9] bg-[#EDF7ED] px-2.5 py-1 text-[11px] font-semibold text-[#2F7F32]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Secured
              </span>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-[#F9C6CB] bg-[#FEECEE] px-3.5 py-2.5 text-[12.5px] font-medium text-[#B5121A]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-[12.5px] font-semibold text-[#141414] mb-1.5">Email</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8E93]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@heliouse.qa"
                    className="w-full rounded-xl border border-[#E8E8E8] bg-white py-2.5 pl-10 pr-3.5 text-[13.5px] text-[#141414] placeholder:text-[#A3A3A3] focus:border-[#B5121A] focus:outline-none focus:ring-2 focus:ring-[#B5121A]/15"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[12.5px] font-semibold text-[#141414]">Password</label>
                  <Link
                    to="/forgot-password"
                    className="text-[12px] font-semibold text-[#B5121A] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8E93]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#E8E8E8] bg-white py-2.5 pl-10 pr-10 text-[13.5px] text-[#141414] placeholder:text-[#A3A3A3] focus:border-[#B5121A] focus:outline-none focus:ring-2 focus:ring-[#B5121A]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label="Show password"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E8E93] hover:text-[#141414]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <button
                  type="button"
                  onClick={() => setRememberMe((r) => !r)}
                  className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#525252]"
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full border transition ${
                      rememberMe ? 'border-[#B5121A] bg-[#B5121A] text-white' : 'border-[#D4D4D4] bg-white'
                    }`}
                  >
                    {rememberMe && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </span>
                  Remember me
                </button>
                <span className="text-[10.5px] font-bold tracking-[0.12em] text-[#A3A3A3]">256-BIT</span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[13.5px] font-semibold text-white shadow-brand transition hover:opacity-95 disabled:opacity-60"
                style={{
                  background: 'linear-gradient(135deg, #B5121A 0%, #7D1216 100%)',
                }}
              >
                <span>{submitting ? 'Signing in...' : 'Log in securely'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#E8E8E8]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A3A3A3]">
                DEMO ACCESS
              </span>
              <div className="h-px flex-1 bg-[#E8E8E8]" />
            </div>

            <button
              type="button"
              onClick={handleDemo}
              disabled={demoLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E8E8E8] bg-white py-2.5 text-[13.5px] font-semibold text-[#141414] transition hover:border-[#B5121A]/40 hover:bg-[#FFF9F9] disabled:opacity-60"
            >
              <span>{demoLoading ? 'Entering demo...' : 'Enter demo experience'}</span>
              <ArrowRight className="h-4 w-4 text-[#B5121A]" />
            </button>

            <p className="mt-3 text-center text-[11.5px] leading-relaxed text-[#8E8E93]">
              Explore the full portal selector with a one-click demo — no credentials required.
            </p>
          </div>
          <div className="mt-4 text-[11.5px] text-white/40">© 2026 New Heliouse</div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="relative z-10 px-6 pb-5 text-[11.5px] text-white/45 lg:px-14">
        © 2026 New Heliouse — Premium meat commerce, sealed.
      </div>
    </div>
  );
}
