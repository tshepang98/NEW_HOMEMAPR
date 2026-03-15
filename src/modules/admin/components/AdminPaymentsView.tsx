// src/modules/admin/components/AdminPaymentsView.tsx
"use client";

import { useAdminPayments } from "../hooks/useAdminPayments";
import AdminTable from "./AdminTable";
import AdminPagination from "./AdminPagination";
import type { AdminPayment, PaymentStatus } from "../types/admin.types";

const statusColors: Record<PaymentStatus, string> = {
  PENDING:  "bg-yellow-100 text-yellow-700",
  PAID:     "bg-green-100 text-green-700",
  FAILED:   "bg-red-100 text-red-600",
  REFUNDED: "bg-blue-100 text-blue-700",
};

export default function AdminPaymentsView() {
  const { payments, meta, loading, error, query, setQuery } = useAdminPayments();

  const columns = [
    { key: "agent",     label: "Agent",
      render: (row: AdminPayment) => `${row.agent.firstName} ${row.agent.lastName}`
    },
    { key: "plan",      label: "Plan",
      render: (row: AdminPayment) => row.plan.name
    },
    { key: "amount",    label: "Amount",
      render: (row: AdminPayment) => `R${Number(row.amount).toLocaleString("en-ZA")}`
    },
    { key: "status",    label: "Status",
      render: (row: AdminPayment) => (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[row.status]}`}>
          {row.status}
        </span>
      )
    },
    { key: "createdAt", label: "Date",
      render: (row: AdminPayment) => new Date(row.createdAt).toLocaleDateString("en-ZA")
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Payments</h1>
      <AdminTable columns={columns} data={payments} loading={loading} error={error} keyField="id" />
      <AdminPagination
        page={query.page ?? 1}
        totalPages={meta?.totalPages ?? 1}
        onPage={(p) => setQuery({ ...query, page: p })}
      />
    </div>
  );
}