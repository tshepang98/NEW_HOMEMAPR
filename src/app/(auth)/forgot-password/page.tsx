"use client";

// src/app/(auth)/forgot-password/page.tsx
// POST /auth/forgot-password — always returns 200 (never reveals if email exists)

import { useState }   from "react";
import Link            from "next/link";
import { Loader2, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import { apiClient }   from "@/shared/services/api.client";
import { API }         from "@/config/api.config";

export default function ForgotPasswordPage() {
  const [email,      setEmail]      = useState("");
  const [loading,    setLoading]    = useState(false);
  const [sent,       setSent]       = useState(false);
  const [error,      setError]      = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await apiClient(
        API.auth.forgotPassword(),
        { method: "POST", body: JSON.stringify({ email: email.trim() }), auth: false }
      );
      // API always returns 200 regardless — never reveal if email exists
      setSent(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <div className="w-full max-w-[400px]">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5 justify-center">
            <div className="w-10 h-10 rounded-[12px] bg-[#1B4332] flex items-center justify-center">
              <span className="text-white text-[16px] font-bold" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>H</span>
            </div>
            <span className="text-[20px] font-semibold text-[#1B4332]" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
              HomeMapr
            </span>
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
          {sent ? (
            // Success state
            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-green-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={28} className="text-green-600" strokeWidth={2} />
              </div>
              <h1 className="text-[20px] font-bold text-gray-900 mb-2" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
                Check your email
              </h1>
              <p className="text-[14px] text-gray-500 leading-relaxed mb-6">
                If <strong>{email}</strong> is registered, you&apos;ll receive a password reset link shortly. Check your spam folder if you don&apos;t see it.
              </p>
              <Link
                href="/login"
                className="flex items-center justify-center gap-2 w-full h-11 bg-[#1B4332] text-white text-[14px] font-semibold rounded-xl hover:bg-[#1B4332]/90 transition-all"
              >
                Back to sign in
              </Link>
            </div>
          ) : (
            // Form state
            <>
              <div className="mb-6">
                <h1 className="text-[22px] font-bold text-gray-900 mb-1" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
                  Reset your password
                </h1>
                <p className="text-[14px] text-gray-500">
                  Enter your email and we&apos;ll send you a reset link.
                </p>
              </div>

              {error && (
                <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 text-[13px] px-4 py-3 rounded-xl mb-4">
                  <AlertCircle size={14} strokeWidth={1.75} />
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[12.5px] font-medium text-gray-600 mb-1.5">
                    Email address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-10 px-3.5 text-[13.5px] border border-gray-200 rounded-xl focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10 transition-all"
                    autoFocus
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !email.trim()}
                  className="w-full h-11 bg-[#1B4332] text-white text-[14px] font-semibold rounded-xl hover:bg-[#1B4332]/90 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
                >
                  {loading && <Loader2 size={15} className="animate-spin" />}
                  {loading ? "Sending..." : "Send reset link"}
                </button>
              </form>

              <div className="mt-5 text-center">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-[13px] text-gray-500 hover:text-[#1B4332] transition-colors"
                >
                  <ArrowLeft size={13} strokeWidth={2} />
                  Back to sign in
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}