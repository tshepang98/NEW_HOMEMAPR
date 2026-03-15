// src/modules/admin/components/AdminDashboardView.tsx
"use client";

import { useAdminDashboard } from "../hooks/useAdminDashboard";

const statCards = [
  { key: "totalUsers",          label: "Total Users",          color: "bg-blue-50   text-blue-700"    },
  { key: "totalAgents",         label: "Total Agents",         color: "bg-purple-50 text-purple-700"  },
  { key: "totalProperties",     label: "Total Properties",     color: "bg-green-50  text-green-700"   },
  { key: "activeProperties",    label: "Active Listings",      color: "bg-emerald-50 text-emerald-700" },
  { key: "totalLeads",          label: "Total Leads",          color: "bg-yellow-50 text-yellow-700"  },
  { key: "activeSubscriptions", label: "Active Subscriptions", color: "bg-orange-50 text-orange-700"  },
  { key: "totalRevenue",        label: "Total Revenue (ZAR)",  color: "bg-rose-50   text-rose-700"    },
];

export default function AdminDashboardView() {
  const { stats, loading, error } = useAdminDashboard();

  if (loading) return <div className="p-8 text-gray-400">Loading dashboard...</div>;
  if (error)   return <div className="p-8 text-red-500">{error}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Platform Overview</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        {statCards.map(({ key, label, color }) => {
          const [bg, text] = color.split(" ");
          return (
            <div key={key} className={`rounded-xl p-5 ${bg}`}>
              <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>
              <p className={`text-2xl font-bold ${text}`}>
                {key === "totalRevenue"
                  ? `R${Number(stats?.[key as keyof typeof stats] ?? 0).toLocaleString("en-ZA")}`
                  : String(stats?.[key as keyof typeof stats] ?? 0)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}