"use client";

import { useOwnerPlans } from "@/modules/owners/hooks/useOwnerPlans";
import { useAuthStore } from "@/shared/store/auth.store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function OwnerPlansPage() {
  const { plans, loading, error } = useOwnerPlans();
  const router = useRouter();
  const _hydrated = useAuthStore((s) => s._hydrated);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const role = useAuthStore((s) => s.user?.role);

  useEffect(() => {
    if (!_hydrated) return;
    if (!isLoggedIn) {
      router.replace("/login?next=/sell/plans");
      return;
    }
    if (role === "ADMIN") router.replace("/admin");
    if (role === "AGENT") router.replace("/dashboard/new-listing");
    if (role !== "OWNER") router.replace("/sell/register");
  }, [_hydrated, isLoggedIn, role, router]);

  if (!_hydrated || !isLoggedIn || role !== "OWNER") return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold text-gray-900">Private seller plans</h1>
      <p className="text-sm text-gray-500 mt-1">Choose a plan for your private listing.</p>

      {loading ? (
        <p className="text-sm text-gray-500 mt-6">Loading plans...</p>
      ) : error ? (
        <p className="text-sm text-red-600 mt-6">{error}</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {plans.map((plan) => (
            <div key={plan.name} className="rounded-2xl border border-gray-200 bg-white p-5">
              <p className="text-lg font-semibold text-gray-900 capitalize">{plan.name}</p>
              <p className="text-sm text-gray-500 mt-1">{plan.description}</p>
              <p className="text-xl font-bold text-gray-900 mt-4">
                R{Number(plan.price).toLocaleString("en-ZA")}
              </p>
              <p className="text-xs text-gray-500 mt-1">{plan.durationMonths} months</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

