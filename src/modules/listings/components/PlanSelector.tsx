"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, AlertCircle } from "lucide-react";
import * as subscriptionService from "@/modules/subscriptions/services/subscription.service";
import { useAuthStore } from "@/shared/store/auth.store";
import Button from "@/shared/components/ui/Button";
import type { Plan } from "@/modules/subscriptions/types/subscription.types";

// API returns price as string — convert to number for formatting
function formatPrice(price: string | number) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency", currency: "ZAR", maximumFractionDigits: 0,
  }).format(Number(price));
}

export default function PlanSelector() {
  const router     = useRouter();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);

  const [plans,   setPlans]   = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [paying,  setPaying]  = useState<string | null>(null);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    async function fetchPlans() {
      try {
        const { data } = await subscriptionService.getPlans();
        const d = data as unknown as Record<string, unknown>;
        if (d?.success === true) {
          setPlans(d.data as Plan[]);
        } else {
          setError((d?.message as string | undefined) ?? "Could not load plans.");
        }
      } catch {
        setError("Could not connect to server. Please check your connection.");
      } finally {
        setLoading(false);
      }
    }
    fetchPlans();
  }, []);

  async function handleSelect(plan: Plan) {
    if (!isLoggedIn) {
      router.push("/login?next=/list-privately");
      return;
    }

    // First subscribe to the plan, then initiate payment
    setPaying(plan.id);
    setError(null);
    try {
      // Step 1: create subscription
      const subRes  = await subscriptionService.subscribe(plan.id);
      const subData = subRes.data as unknown as Record<string, unknown>;

      if (subData?.success !== true) {
        setError((subData?.message as string | undefined) ?? "Subscription failed.");
        return;
      }

      const sub = subData.data as { id: string };

      // Step 2: initiate PayFast payment
      const payRes  = await subscriptionService.initiatePayment({ subscriptionId: sub.id });
      const payData = payRes.data as unknown as Record<string, unknown>;

      if (payData?.success === true) {
        const payload = payData.data as { payfast_url: string };
        // Redirect to PayFast checkout URL
        window.location.href = payload.payfast_url;
      } else {
        setError((payData?.message as string | undefined) ?? "Payment initiation failed.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setPaying(null);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-3">
        <Loader2 size={24} className="animate-spin text-gray-400" />
        <p className="text-sm text-gray-400">Loading plans...</p>
      </div>
    );
  }

  if (!loading && plans.length === 0 && !error) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-3">
        <p className="text-sm text-gray-400">No plans available at this time.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-10">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">List your property</h1>
        <p className="text-gray-500 text-sm max-w-md mx-auto">
          Choose a plan to start listing. Your listing goes live immediately after payment.
        </p>
      </div>

      {error && (
        <div className="mb-8 flex items-center gap-2.5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 max-w-xl mx-auto">
          <AlertCircle size={15} className="flex-shrink-0" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {plans.map((plan) => {
          const isPopular = plan.name === "PLUS" || plan.name === "Standard";
          return (
            <div
              key={plan.id}
              className={`relative flex flex-col bg-white rounded-2xl border shadow-sm p-6 transition-shadow hover:shadow-md ${
                isPopular ? "border-gray-900 shadow-md" : "border-gray-200"
              }`}
            >
              {isPopular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs font-medium px-3 py-1 rounded-full whitespace-nowrap">
                  Most popular
                </div>
              )}

              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                  {plan.displayName ?? plan.name}
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatPrice(plan.price)}
                  <span className="text-sm font-normal text-gray-400">/mo</span>
                </p>
              </div>

              <ul className="flex flex-col gap-2 mb-6 flex-1">
                <PlanFeature label={`${plan.listingLimit} listings`} />
                {plan.photoLimit != null && (
                  <PlanFeature label={`${plan.photoLimit} photos per listing`} />
                )}
                {plan.featuredListings && <PlanFeature label="Featured listings" />}
                {plan.prioritySupport  && <PlanFeature label="Priority support"  />}
                {plan.featuredLimit > 0 && (
                  <PlanFeature label={`${plan.featuredLimit} featured slots`} />
                )}
              </ul>

              <Button
                fullWidth
                variant={isPopular ? "primary" : "secondary"}
                loading={paying === plan.id}
                onClick={() => handleSelect(plan)}
              >
                {isLoggedIn ? "Get started" : "Sign in to subscribe"}
              </Button>
            </div>
          );
        })}
      </div>

      {isLoggedIn && (
        <p className="text-center text-sm text-gray-400 mt-8">
          Already subscribed?{" "}
          <button
            onClick={() => router.push("/new-listing")}
            className="text-gray-900 font-medium underline underline-offset-2 hover:text-gray-700"
          >
            Go straight to listing
          </button>
        </p>
      )}
    </div>
  );
}

function PlanFeature({ label }: { label: string }) {
  return (
    <li className="flex items-center gap-2 text-xs text-gray-600">
      <Check size={13} className="text-green-500 flex-shrink-0" strokeWidth={2.5} />
      {label}
    </li>
  );
}