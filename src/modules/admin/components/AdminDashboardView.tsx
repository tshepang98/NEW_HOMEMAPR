// src/modules/admin/components/AdminDashboardView.tsx
"use client";

import { useAdminDashboard } from "../hooks/useAdminDashboard";
import StatCard from "@/modules/dashboard/components/StatCard";
import {
  Users,
  Home,
  ClipboardList,
  MessageSquare,
  Repeat,
  DollarSign,
} from "lucide-react";

export default function AdminDashboardView() {
  const { stats, loading, error } = useAdminDashboard();

  if (loading) return <div className="p-8 text-gray-400">Loading dashboard...</div>;
  if (error)   return <div className="p-8 text-red-500">{error}</div>;

  const totalRevenue = Number((stats as any)?.totalRevenue ?? 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Platform Overview</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard icon={Users} label="Total Users" value={(stats as any)?.totalUsers ?? 0} />
        <StatCard icon={Home} label="Total Agents" value={(stats as any)?.totalAgents ?? 0} />
        <StatCard icon={ClipboardList} label="Total Properties" value={(stats as any)?.totalProperties ?? 0} />
        <StatCard icon={ClipboardList} label="Active Listings" value={(stats as any)?.activeProperties ?? 0} />
        <StatCard icon={MessageSquare} label="Total Leads" value={(stats as any)?.totalLeads ?? 0} />
        <StatCard icon={Repeat} label="Active Subscriptions" value={(stats as any)?.activeSubscriptions ?? 0} />
        <StatCard
          icon={DollarSign}
          label="Total Revenue (ZAR)"
          value={`R${totalRevenue.toLocaleString("en-ZA")}`}
        />
      </div>
    </div>
  );
}