"use client";

// src/app/(auth)/reset-password/page.tsx
// Receives ?token=xxx from the reset email link
// POST /auth/reset-password

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link            from "next/link";
import { Loader2, Eye, EyeOff, CheckCircle2, AlertCircle } from "lucide-react";
import { apiClient }   from "@/shared/services/api.client";
import { API }         from "@/config/api.config";

export default function ResetPasswordPage() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const token        = searchParams.get("token") ?? "";

  const [password,   setPassword]   = useState("");
  const [confirm,    setConfirm]    = useState("");
  const [showPwd,    setShowPwd]    = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [success,    setSuccess]    = useState(false);
  const [error,      setError]      = useState<string | null>(null);

  // No token — redirect to forgot password
  useEffect(() => {
    if (!token) router.replace("/forgot-password");
  }, [token, router]);

  function validate(): string | null {
    if (password.length < 8)          return "Password must be at least 8 characters.";
    if (!/[A-Z]/.test(password))      return "Password must contain an uppercase letter.";
    if (!/[0-9!@#$%]/.test(password)) return "Password must contain a number or symbol.";
    if (password !== confirm)         return "Passwords do not match.";
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true);
    setError(null);
    try {
      const { data } = await apiClient<unknown>(
        API.auth.resetPassword(),
        { method: "POST", body: JSON.stringify({ token, password }), auth: false }
      );
      const d = data as Record<string, unknown>;
      if (d?.success === true) {
        setSuccess(true);
        setTimeout(() => router.push("/login"), 2000);
      } else {
        setError((d?.message as string) ?? "Reset failed. The link may have expired.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const strength = (() => {
    if (!password) return 0;
    let s = 0;
    if (password.length >= 8)          s++;
    if (/[A-Z]/.test(password))        s++;
    if (/[0-9]/.test(password))        s++;
    if (/[!@#$%^&*]/.test(password))   s++;
    return s;
  })();

  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"][strength];
  const strengthColor = ["", "bg-red-400", "bg-amber-400", "bg-blue-400", "bg-green-500"][strength];

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <div className="w-full max-w-[400px]">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5 justify-center">
            <div className="w-10 h-10 rounded-[12px] bg-[#1B4332] flex items-center justify-center">
              <span className="text-white text-[16px] font-bold" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>H</span>
            </div>
            <span className="text-[20px] font-semibold text-[#1B4332]" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>HomeMapr</span>
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
          {success ? (
            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-green-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={28} className="text-green-600" strokeWidth={2} />
              </div>
              <h1 className="text-[20px] font-bold text-gray-900 mb-2" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
                Password reset!
              </h1>
              <p className="text-[14px] text-gray-500 mb-1">Your password has been updated.</p>
              <p className="text-[13px] text-gray-400">Redirecting to sign in...</p>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="text-[22px] font-bold text-gray-900 mb-1" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
                  Set new password
                </h1>
                <p className="text-[14px] text-gray-500">Choose a strong password for your account.</p>
              </div>

              {error && (
                <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 text-[13px] px-4 py-3 rounded-xl mb-4">
                  <AlertCircle size={14} strokeWidth={1.75} /> {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* New password */}
                <div>
                  <label className="block text-[12.5px] font-medium text-gray-600 mb-1.5">New password</label>
                  <div className="relative">
                    <input
                      type={showPwd ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 8 characters"
                      className="w-full h-10 pl-3.5 pr-10 text-[13.5px] border border-gray-200 rounded-xl focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPwd ? <EyeOff size={15} strokeWidth={1.75} /> : <Eye size={15} strokeWidth={1.75} />}
                    </button>
                  </div>
                  {/* Strength indicator */}
                  {password && (
                    <div className="mt-2 space-y-1">
                      <div className="flex gap-1">
                        {[1,2,3,4].map((i) => (
                          <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= strength ? strengthColor : "bg-gray-200"}`} />
                        ))}
                      </div>
                      <p className="text-[11px] text-gray-400">{strengthLabel}</p>
                    </div>
                  )}
                </div>

                {/* Confirm */}
                <div>
                  <label className="block text-[12.5px] font-medium text-gray-600 mb-1.5">Confirm password</label>
                  <input
                    type={showPwd ? "text" : "password"}
                    required
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Repeat your password"
                    className={[
                      "w-full h-10 px-3.5 text-[13.5px] border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]/10 transition-all",
                      confirm && password !== confirm ? "border-red-300 focus:border-red-400" : "border-gray-200 focus:border-[#1B4332]",
                    ].join(" ")}
                  />
                  {confirm && password !== confirm && (
                    <p className="text-[11.5px] text-red-500 mt-1">Passwords do not match</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading || !password || !confirm}
                  className="w-full h-11 bg-[#1B4332] text-white text-[14px] font-semibold rounded-xl hover:bg-[#1B4332]/90 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
                >
                  {loading && <Loader2 size={15} className="animate-spin" />}
                  {loading ? "Resetting..." : "Reset password"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}