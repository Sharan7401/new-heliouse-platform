import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { apiFetch } from '../lib/api';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sentMessage, setSentMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setSentMessage(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] bg-portal-grid p-4">
      <div className="w-full max-w-[400px] rounded-2xl border border-[#E8E8E8] bg-white p-7 shadow-elevated text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEECEE] text-[#B5121A]">
          <Mail className="h-5 w-5" />
        </div>
        <h1 className="mt-4 font-heading text-[22px] font-extrabold text-[#141414]">Reset password</h1>
        <p className="mt-1 text-[13px] text-[#6B6B6B]">We&apos;ll send you a link to reset it</p>

        {sentMessage ? (
          <div className="mt-5 rounded-xl border border-[#C8E6C9] bg-[#EDF7ED] p-4 text-[13px] text-[#2F7F32] flex items-center gap-2 text-left">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{sentMessage}</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-left">
            {error && (
              <div className="rounded-xl border border-[#F9C6CB] bg-[#FEECEE] px-3 py-2 text-[12.5px] text-[#B5121A]">
                {error}
              </div>
            )}
            <div>
              <label className="block text-[12.5px] font-semibold text-[#141414] mb-1.5">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#E8E8E8] bg-[#FAFAF8] px-3.5 py-2.5 text-[13.5px] focus:border-[#B5121A] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#B5121A] py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#8B0E14] disabled:opacity-60"
            >
              {loading ? 'Sending...' : 'Send reset link'}
            </button>
          </form>
        )}

        <Link
          to="/login"
          className="mt-6 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#6B6B6B] hover:text-[#141414]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to log in
        </Link>
      </div>
    </div>
  );
}
