"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Home, ArrowRight, Users } from "lucide-react";
import { useAuthStore } from "@/shared/store/auth.store";
import Button from "@/shared/components/ui/Button";
import PlanSelector from "@/modules/listings/components/PlanSelector";

function GuestCTA() {
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-6">
        <Users size={28} className="text-gray-700" strokeWidth={1.5} />
      </div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-3">Agents Zone</h1>
      <p className="text-gray-500 text-sm max-w-sm mx-auto mb-8">
        Choose your listing package, then submit your application for verification. You&apos;re
        only charged when you publish after approval.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <a href="/register?next=/agents-zone">
          <Button rightIcon={<ArrowRight size={14} />}>Create free account</Button>
        </a>
        <a href="/login?next=/agents-zone">
          <Button variant="secondary">Sign in</Button>
        </a>
      </div>
      <div className="mt-8">
        <Link href="/list-privately" className="text-sm text-gray-600 hover:text-gray-900 underline">
          I&apos;m a private seller instead
        </Link>
      </div>
    </div>
  );
}

export default function AgentsZonePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const _hydrated = useAuthStore((s) => s._hydrated);

  useEffect(() => {
    if (!_hydrated || !isLoggedIn) return;

    if (user?.role === "AGENT") router.replace("/dashboard/new-listing");
    if (user?.role === "OWNER") router.replace("/sell/register");
    if (user?.role === "ADMIN") router.replace("/admin");
  }, [_hydrated, isLoggedIn, router, user?.role]);

  if (!_hydrated) return null;
  if (!isLoggedIn) return <GuestCTA />;

  if (!user) return null;

  if (user.role === "ADMIN") return null;
  if (user.role === "AGENT") return null;
  if (user.role === "OWNER") return null;

  // USER → pick agent package, apply at /agents-zone/apply
  return (
    <div className="pt-16">
      <div className="hidden sm:block max-w-5xl mx-auto px-4">
        <div className="flex items-center gap-2 text-gray-600 text-sm mb-2">
          <Home size={16} className="text-gray-400" strokeWidth={1.75} />
          <span>Agents onboarding</span>
        </div>
      </div>
      <PlanSelector
        intent="list_privately_onboarding"
        applyPath="/agents-zone/apply"
        loginNext="/agents-zone"
      />
    </div>
  );
}

