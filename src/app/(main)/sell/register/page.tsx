"use client";

import Link from "next/link";
import Button from "@/shared/components/ui/Button";
import { useOwnerRegistration } from "@/modules/owners/hooks/useOwnerRegistration";
import { useAuthStore } from "@/shared/store/auth.store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function OwnerRegisterPage() {
  const { loading, error, success, registerOwner } = useOwnerRegistration();
  const router = useRouter();
  const _hydrated = useAuthStore((s) => s._hydrated);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const role = useAuthStore((s) => s.user?.role);

  useEffect(() => {
    if (!_hydrated) return;
    if (!isLoggedIn) {
      router.replace("/login?next=/sell/register");
      return;
    }
    if (role === "ADMIN") {
      router.replace("/admin");
      return;
    }
    if (role === "AGENT") {
      router.replace("/dashboard/new-listing");
      return;
    }
    if (role === "OWNER") {
      router.replace("/sell/dashboard");
    }
  }, [_hydrated, isLoggedIn, role, router]);

  if (!_hydrated || !isLoggedIn || role === "OWNER" || role === "ADMIN") return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold text-gray-900">Become a private seller</h1>
      <p className="text-sm text-gray-500 mt-1">
        Register your owner profile to create and publish private listings.
      </p>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6">
        <p className="text-sm text-gray-700 mb-4">
          This will create your owner profile and unlock owner-specific listing flows.
        </p>
        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
        {success && <p className="text-sm text-green-600 mb-3">{success}</p>}

        <div className="flex items-center gap-3">
          <Button onClick={() => void registerOwner()} loading={loading}>
            Register as owner
          </Button>
          <Link href="/sell/plans" className="text-sm text-gray-700 hover:text-gray-900 underline">
            View owner plans
          </Link>
        </div>

        <div className="mt-6 text-sm text-gray-600">
          <span className="font-medium text-gray-900">Agents?</span> Join our{" "}
          <Link href="/agents-zone" className="text-gray-900 hover:underline underline-offset-2">
            Agents Zone
          </Link>{" "}
          to apply for verification.
        </div>
      </div>
    </div>
  );
}

