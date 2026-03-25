// src/modules/subscriptions/services/subscription.service.ts

import { apiClient } from "@/shared/services/api.client";
import { API } from "@/config/api.config";
import type {
  PlansResponse,
  ListingLimitCheck,
  PaymentInitiateRequest,
  PaymentInitiateResponse,
  ApiError,
} from "../types/subscription.types";

export async function getPlans() {
  return apiClient<PlansResponse | ApiError>(
    API.plans.list(),
    { method: "GET", auth: false }
  );
}

export async function getMySubscription() {
  return apiClient<{ success: true; data: import("../types/subscription.types").Subscription } | ApiError>(
    API.subscriptions.my(),
    { method: "GET", auth: true }
  );
}

export async function checkListingLimit() {
  return apiClient<ListingLimitCheck | ApiError>(
    API.subscriptions.listingLimit(),
    { method: "GET", auth: true }
  );
}

export async function subscribe(planId: string) {
  return apiClient<{ success: boolean; message: string } | ApiError>(
    API.subscriptions.create(),
    { method: "POST", body: JSON.stringify({ planId }), auth: true }
  );
}

export async function cancelSubscription(subscriptionId: string) {
  return apiClient<{ success: boolean; message: string } | ApiError>(
    API.subscriptions.cancel(subscriptionId),
    { method: "PATCH", auth: true }
  );
}

export async function initiatePayment(body: PaymentInitiateRequest) {
  return apiClient<PaymentInitiateResponse | ApiError>(
    API.payments.initiate(),
    { method: "POST", body: JSON.stringify(body), auth: true }
  );
}

export function submitPayFastForm(payfastData: Record<string, string>) {
  const form  = document.createElement("form");
  form.method = "POST";
  form.action = "https://www.payfast.co.za/eng/process";

  Object.entries(payfastData).forEach(([key, value]) => {
    const input = document.createElement("input");
    input.type  = "hidden";
    input.name  = key;
    input.value = value;
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
}