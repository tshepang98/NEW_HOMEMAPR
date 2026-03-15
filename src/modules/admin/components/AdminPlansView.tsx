// src/modules/admin/components/AdminPlansView.tsx
"use client";

import { useAdminPlans } from "../hooks/useAdminPlans";

export default function AdminPlansView() {
  const { plans, loading, error } = useAdminPlans();

  if (loading) return <div className="p-8 text-gray-400">Loading plans...</div>;
  if (error)   return <div className="p-8 text-red-500">{error}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Subscription Plans</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {plans.map((plan) => (
          <div key={plan.id} className={`bg-white rounded-xl border p-5 ${!plan.isActive ? "opacity-50" : "border-gray-200"}`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="font-semibold text-gray-900">{plan.name}</p>
                <p className="text-xs text-gray-400">{plan.billingCycle}</p>
              </div>
              <p className="text-xl font-bold text-gray-900">R{Number(plan.price).toLocaleString("en-ZA")}</p>
            </div>
            <div className="text-sm text-gray-500 space-y-1">
              <p>Listings: {plan.listingLimit ?? "Unlimited"}</p>
              <p>Featured: {plan.featuredLimit ?? "Unlimited"}</p>
              <p>Status: <span className={plan.isActive ? "text-green-600" : "text-red-500"}>{plan.isActive ? "Active" : "Inactive"}</span></p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}