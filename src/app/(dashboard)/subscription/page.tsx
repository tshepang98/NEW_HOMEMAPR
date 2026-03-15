"use client";

import { useEffect, useState } from "react";
import { Loader2, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import * as subscriptionService from "@/modules/subscriptions/services/subscription.service";
import { useUiStore } from "@/shared/store/ui.store";
import Card, { CardHeader, CardTitle } from "@/shared/components/ui/Card";
import Badge  from "@/shared/components/ui/Badge";
import Button from "@/shared/components/ui/Button";
import Modal  from "@/shared/components/ui/Modal";
import type { Subscription } from "@/modules/subscriptions/types/subscription.types";

export default function SubscriptionPage() {
  const addToast = useUiStore((s) => s.addToast);

  const [sub,        setSub]        = useState<Subscription | null>(null);
  const [loading,    setLoading]    = useState(true);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [limitData,  setLimitData]  = useState<{
    currentCount:   number;
    limit:          number;
    remainingSlots: number;
  } | null>(null);

  useEffect(() => {
    Promise.all([
      subscriptionService.getMySubscription(),
      subscriptionService.checkListingLimit(),
    ]).then(([subRes, limitRes]) => {
      if (subRes.data.success)   setSub(subRes.data.data);
      if (limitRes.data.success) setLimitData(limitRes.data.data);
      setLoading(false);
    });
  }, []);

  async function handleCancel() {
    if (!sub?.id) return;
    setCancelling(true);
    try {
      const { data } = await subscriptionService.cancelSubscription(sub.id);
      if (data.success) {
        addToast("Subscription cancelled.", "info");
        setCancelOpen(false);
        setSub((s) => s ? { ...s, status: "CANCELLED" } : s);
      } else {
        addToast("message" in data ? data.message : "Failed to cancel.", "error");
      }
    } catch {
      addToast("Something went wrong.", "error");
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 size={22} className="animate-spin text-gray-300" />
      </div>
    );
  }

  if (!sub) {
    return (
      <div className="max-w-xl flex flex-col gap-6">
        <h1 className="text-lg font-semibold text-gray-900">Subscription</h1>
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <AlertCircle size={32} className="text-gray-300" strokeWidth={1.5} />
          <p className="text-sm text-gray-500">You do not have an active subscription.</p>
          <Button onClick={() => window.location.href = "/list-privately"}>
            View plans
          </Button>
        </div>
      </div>
    );
  }

  const plan     = sub.plan;
  const isActive = sub.status === "ACTIVE";
  const endDate  = sub.endDate ? new Date(sub.endDate).toLocaleDateString("en-ZA") : null;

  return (
    <div className="max-w-xl flex flex-col gap-6">
      <h1 className="text-lg font-semibold text-gray-900">Subscription</h1>

      {/* Plan card */}
      <Card>
        <CardHeader>
          <CardTitle>{plan.displayName} Plan</CardTitle>
          <Badge variant={isActive ? "success" : "error"} dot>
            {sub.status.charAt(0) + sub.status.slice(1).toLowerCase()}
          </Badge>
        </CardHeader>

        <div className="flex items-end gap-1 mb-4">
          <span className="text-3xl font-bold text-gray-900">
            {new Intl.NumberFormat("en-ZA", {
              style:                 "currency",
              currency:              "ZAR",
              maximumFractionDigits: 0,
            }).format(plan.price)}
          </span>
          <span className="text-sm text-gray-400 mb-1">/month</span>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <FeatureRow icon={<CheckCircle2 size={14} className="text-green-500" />} label={`${plan.listingLimit} listings`} />
          <FeatureRow icon={<CheckCircle2 size={14} className="text-green-500" />} label={`${plan.photoLimit} photos each`} />
          {plan.featuredListings
            ? <FeatureRow icon={<CheckCircle2 size={14} className="text-green-500" />} label="Featured listings" />
            : <FeatureRow icon={<XCircle    size={14} className="text-gray-300"  />} label="Featured listings" muted />}
          {plan.prioritySupport
            ? <FeatureRow icon={<CheckCircle2 size={14} className="text-green-500" />} label="Priority support" />
            : <FeatureRow icon={<XCircle    size={14} className="text-gray-300"  />} label="Priority support"  muted />}
        </div>

        {endDate && (
          <p className="text-xs text-gray-400 mb-4">
            {isActive ? "Renews" : "Expires"} on {endDate}
          </p>
        )}

        {isActive && (
          <Button variant="danger" onClick={() => setCancelOpen(true)}>
            Cancel subscription
          </Button>
        )}
      </Card>

      {/* Usage card */}
      {limitData && (
        <Card>
          <CardHeader>
            <CardTitle>Usage</CardTitle>
          </CardHeader>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Listings used</span>
              <span className="font-medium text-gray-900">
                {limitData.currentCount} / {limitData.limit}
              </span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gray-900 rounded-full transition-all"
                style={{ width: `${Math.min(100, (limitData.currentCount / limitData.limit) * 100)}%` }}
              />
            </div>
            <p className="text-xs text-gray-400">
              {limitData.remainingSlots} slot{limitData.remainingSlots !== 1 ? "s" : ""} remaining
            </p>
          </div>
        </Card>
      )}

      {/* Cancel modal */}
      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel subscription"
        description="Your subscription will remain active until the end of the current billing period."
        size="sm"
      >
        <div className="flex gap-3 justify-end mt-2">
          <Button variant="secondary" onClick={() => setCancelOpen(false)}>
            Keep subscription
          </Button>
          <Button variant="danger" loading={cancelling} onClick={handleCancel}>
            Yes, cancel
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function FeatureRow({
  icon,
  label,
  muted,
}: {
  icon:   React.ReactNode;
  label:  string;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <span className={`text-xs ${muted ? "text-gray-400" : "text-gray-600"}`}>{label}</span>
    </div>
  );
}