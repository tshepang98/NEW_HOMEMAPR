"use client";

import { useState, useEffect } from "react";
import { useRouter }           from "next/navigation";
import { Check, Loader2, AlertCircle, Zap } from "lucide-react";
import * as subscriptionService from "@/modules/subscriptions/services/subscription.service";
import { useAuthStore }         from "@/shared/store/auth.store";
import Button                   from "@/shared/components/ui/Button";
import type { Plan }            from "@/modules/subscriptions/types/subscription.types";

function formatPrice(price: string | number) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency", currency: "ZAR", maximumFractionDigits: 0,
  }).format(Number(price));
}

// Map plan names to their features
const PLAN_FEATURES: Record<string, string[]> = {
  "Basic": [
    "5 active listings",
    "Standard visibility",
    "Email enquiries",
    "Basic analytics",
  ],
  "Professional": [
    "20 active listings",
    "3 featured listing slots",
    "Priority visibility",
    "Email & WhatsApp enquiries",
    "Advanced analytics",
    "Priority support",
  ],
  "Enterprise": [
    "Unlimited listings",
    "10 featured listing slots",
    "Maximum visibility",
    "Email & WhatsApp enquiries",
    "Full analytics suite",
    "Dedicated support",
    "Custom branding",
  ],
};

// Which plans are "popular"
const POPULAR_PLANS = ["Professional", "Professional Annual"];

// Base plan name from full name
function baseName(name: string) {
  return name.replace(" Annual", "");
}

const LIST_PRIVATELY_PLAN_KEY = "hm_list_privately_plan";

export type PlanSelectorIntent = "subscribe" | "list_privately_onboarding";

type PlanSelectorProps = {
  /**
   * `subscribe` — start PayFast checkout (agents upgrading).
   * `list_privately_onboarding` — save chosen plan, continue to application (no charge yet).
   */
  intent?: PlanSelectorIntent;
  /**
   * Where to send the user after picking a plan for `list_privately_onboarding`.
   * Defaults to the legacy route.
   */
  applyPath?: string;
  /**
   * Where to send the user after login when they pick a plan but are not logged in yet.
   * Defaults to the legacy route.
   */
  loginNext?: string;
};

export default function PlanSelector({
  intent = "subscribe",
  applyPath = "/list-privately/apply",
  loginNext = "/list-privately",
}: PlanSelectorProps) {
  const router     = useRouter();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);

  const [allPlans,  setAllPlans]  = useState<Plan[]>([]);
  const [billing,   setBilling]   = useState<"MONTHLY" | "YEARLY">("MONTHLY");
  const [loading,   setLoading]   = useState(true);
  const [paying,    setPaying]    = useState<string | null>(null);
  const [error,     setError]     = useState<string | null>(null);

  useEffect(() => {
    async function fetchPlans() {
      try {
        const { data } = await subscriptionService.getPlans();
        const d = data as unknown as Record<string, unknown>;
        if (d?.success === true) {
          setAllPlans(d.data as Plan[]);
        } else {
          setError((d?.message as string | undefined) ?? "Could not load plans.");
        }
      } catch {
        setError("Could not connect to server.");
      } finally {
        setLoading(false);
      }
    }
    fetchPlans();
  }, []);

  // Filter plans by billing cycle
  const plans = allPlans.filter((p) =>
    billing === "MONTHLY"
      ? p.billingCycle === "MONTHLY"
      : p.billingCycle === "YEARLY"
  );

  // Calculate monthly equivalent for yearly plans
  function monthlyEquivalent(plan: Plan): number {
    if (plan.billingCycle === "YEARLY") return Number(plan.price) / 12;
    return Number(plan.price);
  }

  // Find monthly plan for savings calculation
  function monthlySavings(plan: Plan): number | null {
    if (plan.billingCycle !== "YEARLY") return null;
    const monthlyPlan = allPlans.find(
      (p) => p.billingCycle === "MONTHLY" && p.name === baseName(plan.name)
    );
    if (!monthlyPlan) return null;
    return (Number(monthlyPlan.price) * 12) - Number(plan.price);
  }

  async function handleSelect(plan: Plan) {
    if (!isLoggedIn) {
      router.push(`/login?next=${encodeURIComponent(loginNext)}`);
      return;
    }

    if (intent === "list_privately_onboarding") {
      try {
        sessionStorage.setItem(
          LIST_PRIVATELY_PLAN_KEY,
          JSON.stringify({ id: plan.id, name: plan.name })
        );
      } catch {
        /* storage blocked — still allow application step */
      }
      router.push(applyPath);
      return;
    }

    setPaying(plan.id);
    setError(null);
    try {
      const subRes  = await subscriptionService.subscribe(plan.id);
      const subData = subRes.data as unknown as Record<string, unknown>;

      if (subData?.success !== true) {
        setError((subData?.message as string | undefined) ?? "Subscription failed.");
        return;
      }

      const sub = subData.data as { id: string };

      const payRes  = await subscriptionService.initiatePayment({ subscriptionId: sub.id });
      const payData = payRes.data as unknown as Record<string, unknown>;

      if (payData?.success === true) {
        const payload = payData.data as { payfast_url: string };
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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
          Choose your plan
        </h1>
        <p className="text-gray-500 text-sm max-w-md mx-auto mb-6">
          {intent === "list_privately_onboarding" ? (
            <>
              Pick the package that fits you. You&apos;ll submit a short application next, then
              we&apos;ll email you when you&apos;re approved. You&apos;re only charged when you
              publish after completing the listing wizard.
            </>
          ) : (
            <>
              List your property and start receiving enquiries immediately.
              Cancel anytime.
            </>
          )}
        </p>

        {/* Billing toggle */}
        <div className="inline-flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setBilling("MONTHLY")}
            className={`px-5 py-2 text-sm font-medium rounded-lg transition-all ${
              billing === "MONTHLY"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBilling("YEARLY")}
            className={`px-5 py-2 text-sm font-medium rounded-lg transition-all flex items-center gap-2 ${
              billing === "YEARLY"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Annual
            <span className="text-[10px] font-semibold bg-green-500 text-white px-1.5 py-0.5 rounded-full">
              SAVE
            </span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-8 flex items-center gap-2.5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 max-w-xl mx-auto">
          <AlertCircle size={15} className="flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Plans grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {plans.map((plan) => {
          const isPopular  = POPULAR_PLANS.includes(plan.name);
          const features   = PLAN_FEATURES[baseName(plan.name)] ?? [];
          const savings    = monthlySavings(plan);
          const monthlyEq  = monthlyEquivalent(plan);

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col bg-white rounded-2xl border shadow-sm p-6 transition-all hover:shadow-md ${
                isPopular
                  ? "border-gray-900 shadow-md ring-1 ring-gray-900/5"
                  : "border-gray-200"
              }`}
            >
              {isPopular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-gray-900 text-white text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap">
                  <Zap size={10} fill="currentColor" />
                  Most popular
                </div>
              )}

              {/* Plan name & price */}
              <div className="mb-5">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">
                  {baseName(plan.name)}
                </p>

                {billing === "YEARLY" ? (
                  <>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-gray-900">
                        {formatPrice(Math.round(monthlyEq))}
                      </span>
                      <span className="text-sm text-gray-400">/mo</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      Billed {formatPrice(plan.price)}/year
                    </p>
                    {savings != null && savings > 0 && (
                      <p className="text-xs text-green-600 font-medium mt-1">
                        Save {formatPrice(savings)} per year
                      </p>
                    )}
                  </>
                ) : (
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-gray-900">
                      {formatPrice(plan.price)}
                    </span>
                    <span className="text-sm text-gray-400">/mo</span>
                  </div>
                )}
              </div>

              {/* Features */}
              <ul className="flex flex-col gap-2.5 mb-6 flex-1">
                <li className="flex items-start gap-2 text-xs text-gray-600">
                  <Check size={13} className="text-green-500 flex-shrink-0 mt-0.5" strokeWidth={2.5} />
                  <span>
                    {plan.listingLimit == null
                      ? "Unlimited listings"
                      : `${plan.listingLimit} active listing${plan.listingLimit !== 1 ? "s" : ""}`}
                  </span>
                </li>
                {plan.featuredLimit != null && plan.featuredLimit > 0 && (
                  <li className="flex items-start gap-2 text-xs text-gray-600">
                    <Check size={13} className="text-green-500 flex-shrink-0 mt-0.5" strokeWidth={2.5} />
                    <span>{plan.featuredLimit} featured slot{plan.featuredLimit !== 1 ? "s" : ""}</span>
                  </li>
                )}
                {features.slice(2).map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs text-gray-600">
                    <Check size={13} className="text-green-500 flex-shrink-0 mt-0.5" strokeWidth={2.5} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <Button
                fullWidth
                variant={isPopular ? "primary" : "secondary"}
                loading={paying === plan.id}
                onClick={() => void handleSelect(plan)}
              >
                {!isLoggedIn
                  ? intent === "list_privately_onboarding"
                    ? "Sign in to continue"
                    : "Sign in to subscribe"
                  : intent === "list_privately_onboarding"
                    ? "Continue to application"
                    : "Get started"}
              </Button>
            </div>
          );
        })}
      </div>

      {/* Footer note */}
      <p className="text-center text-xs text-gray-400 mt-8">
        {intent === "list_privately_onboarding" ? (
          <>
            No payment until you publish. After approval, use the listing wizard — your plan is
            charged at checkout when you go live.
          </>
        ) : (
          <>
            Secure payment via PayFast. Cancel anytime — no lock-in contracts.
            {isLoggedIn && (
              <>
                {" "}Already subscribed?{" "}
                <button
                  type="button"
                  onClick={() => router.push("/new-listing")}
                  className="text-gray-600 underline underline-offset-2 hover:text-gray-900"
                >
                  Go straight to listing
                </button>
              </>
            )}
          </>
        )}
      </p>
    </div>
  );
}