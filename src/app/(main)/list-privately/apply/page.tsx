"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/shared/store/auth.store";
import ApplyToListForm from "@/modules/agents/components/ApplyToListForm";

const PLAN_KEY = "hm_list_privately_plan";

export default function ListPrivatelyApplyPage() {
  const router = useRouter();
  const _hydrated = useAuthStore((s) => s._hydrated);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const user = useAuthStore((s) => s.user);

  const [ready, setReady] = useState(false);
  const [planLabel, setPlanLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!_hydrated) return;

    if (!isLoggedIn) {
      router.replace("/login?next=/list-privately/apply");
      return;
    }

    if (user?.role === "AGENT" || user?.role === "ADMIN") {
      router.replace("/list-privately");
      return;
    }

    try {
      const raw = sessionStorage.getItem(PLAN_KEY);
      if (!raw) {
        router.replace("/list-privately");
        return;
      }
      const parsed = JSON.parse(raw) as { id?: string; name?: string };
      if (!parsed?.id) {
        router.replace("/list-privately");
        return;
      }
      setPlanLabel(parsed.name ?? null);
    } catch {
      router.replace("/list-privately");
      return;
    }

    setReady(true);
  }, [_hydrated, isLoggedIn, router, user?.role]);

  if (!_hydrated || !ready) return null;

  return <ApplyToListForm selectedPlanLabel={planLabel} />;
}
