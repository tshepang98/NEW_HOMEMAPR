"use client";

// src/app/(owner)/sell/register/page.tsx
// Handles USER/OWNER landing on /sell/register
// Calls POST /owners/register then redirects to /sell/new

import { useEffect }            from "react";
import { useRouter }            from "next/navigation";
import Link                     from "next/link";
import { Loader2, CheckCircle2, Home, ArrowRight } from "lucide-react";
import { useOwnerRegistration } from "@/modules/owners/hooks/useOwnerRegistration";
import { useAuthStore }         from "@/shared/store/auth.store";

export default function SellRegisterPage() {
  const router     = useRouter();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const _hydrated  = useAuthStore((s) => s._hydrated);

  const { loading, error, success, registerOwner } = useOwnerRegistration();

  useEffect(() => {
    if (!_hydrated || !isLoggedIn) return;
    registerOwner().then((ok) => {
      if (ok) setTimeout(() => router.push("/sell/new"), 1500);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [_hydrated, isLoggedIn]);

  if (_hydrated && !isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
        <div className="text-center max-w-sm">
          <h1 className="text-[20px] font-bold text-gray-900 mb-2">Sign in to continue</h1>
          <p className="text-[14px] text-gray-500 mb-6">You need an account to list your property.</p>
          <div className="flex flex-col gap-2.5">
            <Link href="/register?next=/sell/register"
              className="flex items-center justify-center gap-2 h-11 bg-[#1B4332] text-white text-[14px] font-semibold rounded-xl hover:bg-[#1B4332]/90 transition-all">
              Create free account <ArrowRight size={14} strokeWidth={2} />
            </Link>
            <Link href="/login?next=/sell/register"
              className="flex items-center justify-center h-11 border border-gray-200 text-gray-700 text-[14px] font-medium rounded-xl hover:bg-gray-50 transition-all">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <div className="text-center max-w-sm">
        {loading && (
          <>
            <div className="w-14 h-14 rounded-2xl bg-[#1B4332]/10 flex items-center justify-center mx-auto mb-4">
              <Loader2 size={24} className="text-[#1B4332] animate-spin" strokeWidth={2} />
            </div>
            <h1 className="text-[20px] font-bold text-gray-900 mb-1" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
              Setting up your account
            </h1>
            <p className="text-[14px] text-gray-400">Just a moment...</p>
          </>
        )}

        {success && !loading && (
          <>
            <div className="w-14 h-14 rounded-2xl bg-green-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={24} className="text-green-600" strokeWidth={2} />
            </div>
            <h1 className="text-[20px] font-bold text-gray-900 mb-1" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
              Ready to list!
            </h1>
            <p className="text-[14px] text-gray-400">Taking you to create your listing...</p>
          </>
        )}

        {error && !loading && (
          <>
            <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <Home size={24} className="text-gray-400" strokeWidth={1.75} />
            </div>
            <h1 className="text-[20px] font-bold text-gray-900 mb-2" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
              Something went wrong
            </h1>
            <p className="text-[14px] text-gray-500 mb-5">{error}</p>
            <div className="flex flex-col gap-2.5">
              <button onClick={() => registerOwner().then((ok) => { if (ok) router.push("/sell/new"); })}
                className="h-11 bg-[#1B4332] text-white text-[14px] font-semibold rounded-xl hover:bg-[#1B4332]/90 transition-all">
                Try again
              </button>
              <Link href="/sell/new"
                className="flex items-center justify-center h-11 border border-gray-200 text-gray-700 text-[14px] font-medium rounded-xl hover:bg-gray-50 transition-all">
                Skip and continue
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}