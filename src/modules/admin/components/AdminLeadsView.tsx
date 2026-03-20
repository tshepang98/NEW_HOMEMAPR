// src/modules/admin/components/AdminLeadsView.tsx
"use client";

import { useAdminLeads } from "../hooks/useAdminLeads";
import AdminTable from "./AdminTable";
import AdminPagination from "./AdminPagination";
import type { AdminLead, LeadStatus } from "../types/admin.types";
import Select from "@/shared/components/ui/Select";

const statusColors: Record<LeadStatus, string> = {
  NEW:       "bg-blue-100 text-blue-700",
  CONTACTED: "bg-yellow-100 text-yellow-700",
  QUALIFIED: "bg-purple-100 text-purple-700",
  CLOSED:    "bg-green-100 text-green-700",
};

export default function AdminLeadsView() {
  const { leads, meta, loading, error, query, setQuery } = useAdminLeads();

  const columns = [
    { key: "name",      label: "Buyer" },
    { key: "email",     label: "Email" },
    { key: "property",  label: "Property",
      render: (row: AdminLead) => <span className="line-clamp-1">{row.property.title}</span>
    },
    { key: "status",    label: "Status",
      render: (row: AdminLead) => (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[row.status]}`}>
          {row.status}
        </span>
      )
    },
    { key: "createdAt", label: "Date",
      render: (row: AdminLead) => new Date(row.createdAt).toLocaleDateString("en-ZA")
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Leads</h1>
        <div className="min-w-[220px]">
          <Select
            label={undefined}
            placeholder="All Statuses"
            value={query.status ?? ""}
            onChange={(e) =>
              setQuery({
                ...query,
                status: e.target.value ? (e.target.value as LeadStatus) : undefined,
                page: 1,
              })
            }
            options={(["NEW", "CONTACTED", "QUALIFIED", "CLOSED"] as LeadStatus[]).map((s) => ({
              value: s,
              label: s,
            }))}
          />
        </div>
      </div>
      <AdminTable columns={columns} data={leads} loading={loading} error={error} keyField="id" />
      <AdminPagination
        page={query.page ?? 1}
        totalPages={meta?.totalPages ?? 1}
        onPage={(p) => setQuery({ ...query, page: p })}
      />
    </div>
  );
}