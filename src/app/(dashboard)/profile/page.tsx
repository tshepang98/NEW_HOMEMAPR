// src/app/(dashboard)/dashboard/page.tsx
"use client";

import { useDashboard } from "@/modules/dashboard/hooks/useDashboard";
import DashboardView    from "@/modules/dashboard/components/DashboardView";

export default function DashboardPage() {
  const dashboard = useDashboard();
  return <DashboardView {...dashboard} />;
}