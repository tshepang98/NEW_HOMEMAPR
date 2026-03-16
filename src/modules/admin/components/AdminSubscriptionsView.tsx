// src/modules/admin/components/AdminSubscriptionsView.tsx
"use client";

import { useAdminSubscriptions } from "../hooks/useAdminSubscriptions";
import AdminTable      from "./AdminTable";
import AdminPagination from "./AdminPagination";
import type { AdminSubscription, SubscriptionStatus } from "../types/admin.types";

const STATUS_COLORS: Record<SubscriptionStatus, string> = {
  ACTIVE:    "bg-green-100 text-green-700",
  CANCELLED: "bg-gray-100 text-gray-600",
  EXPIRED:   "bg-red-100 text-red-600",
  PAST_DUE:  "bg-yellow-100 text-yellow-700",
};

export default function AdminSubscriptionsView() {
  const { subscriptions, meta, loading, error, query, setQuery } = useAdminSubscriptions();

  const columns = [
    {
      key:    "agent",
      label:  "Agent",
      render: (row: AdminSubscription) =>
        row.agent
          ? `${row.agent.firstName} ${row.agent.lastName}`
          : <span className="text-gray-400 text-xs">—</span>,
    },
    {
      key:    "plan",
      label:  "Plan",
      render: (row: AdminSubscription) =>
        row.plan?.name ?? <span className="text-gray-400 text-xs">—</span>,
    },
    {
      key:    "status",
      label:  "Status",
      render: (row: AdminSubscription) => (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
          STATUS_COLORS[row.status] ?? "bg-gray-100 text-gray-600"
        }`}>
          {row.status}
        </span>
      ),
    },
    {
      key:    "startDate",
      label:  "Start",
      render: (row: AdminSubscription) =>
        row.startDate
          ? new Date(row.startDate).toLocaleDateString("en-ZA")
          : "—",
    },
    {
      key:    "endDate",
      label:  "End",
      render: (row: AdminSubscription) =>
        row.endDate
          ? new Date(row.endDate).toLocaleDateString("en-ZA")
          : "—",
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Subscriptions</h1>
      <AdminTable
        columns={columns}
        data={subscriptions}
        loading={loading}
        error={error}
        keyField="id"
      />
      <AdminPagination
        page={query.page ?? 1}
        totalPages={meta?.totalPages ?? 1}
        onPage={(p) => setQuery({ ...query, page: p })}
      />
    </div>
  );
}