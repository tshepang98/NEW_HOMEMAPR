"use client";

import Link from "next/link";
import { useOwnerDashboard } from "@/modules/owners/hooks/useOwnerDashboard";
import { useAuthStore } from "@/shared/store/auth.store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function OwnerDashboardPage() {
  const { profile, properties, loading, error } = useOwnerDashboard();
  const router = useRouter();
  const _hydrated = useAuthStore((s) => s._hydrated);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const role = useAuthStore((s) => s.user?.role);

  useEffect(() => {
    if (!_hydrated) return;
    if (!isLoggedIn) {
      router.replace("/login?next=/sell/dashboard");
      return;
    }
    if (role === "ADMIN") router.replace("/admin");
    if (role === "AGENT") router.replace("/dashboard/new-listing");
    if (role !== "OWNER") router.replace("/sell/register");
  }, [_hydrated, isLoggedIn, role, router]);

  if (!_hydrated || !isLoggedIn || role !== "OWNER") return null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Owner dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your private seller account and listings.
          </p>
        </div>
        <Link href="/sell/plans" className="text-sm text-gray-700 underline hover:text-gray-900">
          View plans
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500 mt-6">Loading dashboard...</p>
      ) : error ? (
        <p className="text-sm text-red-600 mt-6">{error}</p>
      ) : (
        <>
          <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Profile status</p>
            <p className="text-sm font-medium text-gray-900 mt-1">
              {profile?.verified ? "Verified owner" : "Pending verification"}
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500 mb-3">My listings ({properties.length})</p>
            {properties.length === 0 ? (
              <p className="text-sm text-gray-600">
                You do not have any owner listings yet.
              </p>
            ) : (
              <div className="divide-y divide-gray-100">
                {properties.map((property) => (
                  <div key={property.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-medium text-gray-900">{property.title}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {property.status} · R{Number(property.price).toLocaleString("en-ZA")}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

