"use client";

import { useAuthStore } from "@/shared/store/auth.store";
import PlanSelector from "@/modules/listings/components/PlanSelector";
import Button from "@/shared/components/ui/Button";
import Link from "next/link";
import { Home, ArrowRight } from "lucide-react";

// ─── Guest CTA (not logged in) ────────────────────────────────────────────────
function GuestCTA() {
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-6">
        <Home size={28} className="text-gray-700" strokeWidth={1.5} />
      </div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-3">
        List your property on HomeMapr
      </h1>
      <p className="text-gray-500 text-sm max-w-sm mx-auto mb-8">
        Create a free account to choose your plan, submit a short application, and go live after
        approval — you&apos;re only charged when you publish.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <a href="/register?next=/list-privately">
          <Button rightIcon={<ArrowRight size={14} />}>Create free account</Button>
        </a>
        <a href="/login?next=/list-privately">
          <Button variant="secondary">Sign in</Button>
        </a>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function ListPrivatelyPage() {
  const user = useAuthStore((s) => s.user);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const _hydrated = useAuthStore((s) => s._hydrated);

  if (!_hydrated) return null;

  if (!isLoggedIn) return <GuestCTA />;

  // Admins should not create listings.
  if (user?.role === "ADMIN") {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-6">
          <Home size={28} className="text-gray-700" strokeWidth={1.5} />
        </div>
        <h1 className="text-2xl font-semibold text-gray-900 mb-3">
          Admin accounts can’t list properties
        </h1>
        <p className="text-gray-500 text-sm max-w-sm mx-auto mb-8">
          Use the admin panel to manage users, agents, properties, and subscriptions.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/admin">
            <Button>Go to admin dashboard</Button>
          </Link>
          <Link href="/properties">
            <Button variant="secondary">Browse properties</Button>
          </Link>
        </div>
      </div>
    );
  }

  // AGENT → upgrade plan / subscriptions flow
  if (user?.role === "AGENT") {
    return <PlanSelector intent="subscribe" />;
  }

  // USER → plans first, then application at /list-privately/apply
  return <PlanSelector intent="list_privately_onboarding" />;
}
