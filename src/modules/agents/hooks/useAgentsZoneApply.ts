"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/shared/store/auth.store";

const PLAN_KEY = "hm_list_privately_plan";

type PlanPayload = { id?: string; name?: string };

export function useAgentsZoneApply() {
  const router = useRouter();
  const _hydrated = useAuthStore((s) => s._hydrated);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const user = useAuthStore((s) => s.user);

  const plan = useMemo(() => {
    if (!_hydrated || !isLoggedIn || !user || user.role !== "USER") {
      return { hasPlanId: false, planLabel: null as string | null };
    }

    try {
      const raw = sessionStorage.getItem(PLAN_KEY);
      if (!raw) return { hasPlanId: false, planLabel: null as string | null };
      const parsed = JSON.parse(raw) as PlanPayload;
      return { hasPlanId: Boolean(parsed?.id), planLabel: parsed?.name ?? null };
    } catch {
      return { hasPlanId: false, planLabel: null as string | null };
    }
  }, [_hydrated, isLoggedIn, user]);

  useEffect(() => {
    if (!_hydrated) return;

    if (!isLoggedIn) {
      router.replace("/login?next=/agents-zone/apply");
      return;
    }

    // Admins never use agent onboarding.
    if (user?.role === "ADMIN") {
      router.replace("/admin");
      return;
    }

    // Verified/role agents should go straight to their agent workflow.
    if (user?.role === "AGENT") {
      router.replace("/dashboard/new-listing");
      return;
    }

    // Owner onboarding is under /sell/*.
    if (user?.role === "OWNER") {
      router.replace("/sell/register");
      return;
    }

    // Only USER can apply from the Agents zone.
    if (user?.role !== "USER") {
      router.replace("/agents-zone");
      return;
    }

    // USER can apply from this route only when their chosen plan exists in sessionStorage.
    if (!plan.hasPlanId) {
      router.replace("/agents-zone");
      return;
    }
  }, [_hydrated, isLoggedIn, router, user?.role, plan.hasPlanId]);

  return { ready: Boolean(_hydrated && isLoggedIn && user?.role === "USER" && plan.hasPlanId), planLabel: plan.planLabel };
}

