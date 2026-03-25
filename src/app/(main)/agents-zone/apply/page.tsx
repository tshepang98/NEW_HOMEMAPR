"use client";

import ApplyToListForm from "@/modules/agents/components/ApplyToListForm";
import { useAgentsZoneApply } from "@/modules/agents/hooks/useAgentsZoneApply";

export default function AgentsZoneApplyPage() {
  const { ready, planLabel } = useAgentsZoneApply();

  if (!ready) return null;

  return <ApplyToListForm selectedPlanLabel={planLabel} />;
}

