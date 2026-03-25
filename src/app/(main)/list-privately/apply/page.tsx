"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/shared/store/auth.store";
import ApplyToListForm from "@/modules/agents/components/ApplyToListForm";

const PLAN_KEY = "hm_list_privately_plan";

export default function ListPrivatelyApplyPage() {
  const router = useRouter();
  const _hydrated = useAuthStore((s) => s._hydrated);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const user = useAuthStore((s) => s.user);

  const plan = useMemo(() => {
    if (!_hydrated || !isLoggedIn || !user || user.role !== "USER") return { hasPlanId: false, planLabel: null as string | null };
    try {
      const raw = sessionStorage.getItem(PLAN_KEY);
      if (!raw) return { hasPlanId: false, planLabel: null as string | null };
      const parsed = JSON.parse(raw) as { id?: string; name?: string };
      return { hasPlanId: Boolean(parsed?.id), planLabel: parsed?.name ?? null };
    } catch {
      return { hasPlanId: false, planLabel: null as string | null };
    }
  }, [_hydrated, isLoggedIn, user]);

  useEffect(() => {
    if (!_hydrated) return;

    if (!isLoggedIn) {
      router.replace("/login?next=/list-privately/apply");
      return;
    }

    if (user?.role === "OWNER" || user?.role === "AGENCY" || user?.role === "ADVERTISER") {
      router.replace("/sell/register");
      return;
    }

    if (user?.role === "AGENT") {
      router.replace("/agents-zone");
      return;
    }

    if (user?.role === "ADMIN") {
      router.replace("/list-privately");
      return;
    }

    // USER can apply from this route only when their chosen plan exists in sessionStorage.
    if (!plan.hasPlanId) router.replace("/list-privately");
  }, [_hydrated, isLoggedIn, router, user?.role, plan.hasPlanId]);

  if (!_hydrated || !isLoggedIn || !plan.hasPlanId) return null;

  return <ApplyToListForm selectedPlanLabel={plan.planLabel} />;
}
