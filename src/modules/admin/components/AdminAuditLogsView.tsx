// src/modules/admin/components/AdminAuditLogsView.tsx
"use client";

import { useAuditLogs } from "../hooks/useAuditLogs";
import AdminTable from "./AdminTable";
import AdminPagination from "./AdminPagination";
import type { AdminAuditLog } from "../types/admin.types";
import Select from "@/shared/components/ui/Select";

export default function AdminAuditLogsView() {
  const { logs, meta, loading, error, query, setQuery } = useAuditLogs();

  const columns = [
    { key: "user",      label: "User",
      render: (row: AdminAuditLog) => row.user?.email ?? "—"
    },
    { key: "action",    label: "Action" },
    { key: "entity",    label: "Entity" },
    { key: "entityId",  label: "Entity ID",
      render: (row: AdminAuditLog) => (
        <span className="font-mono text-xs text-gray-400">{row.entityId.slice(0, 8)}...</span>
      )
    },
    { key: "createdAt", label: "Time",
      render: (row: AdminAuditLog) => new Date(row.createdAt).toLocaleString("en-ZA")
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Audit Logs</h1>
        <div className="min-w-[220px]">
          <Select
            label={undefined}
            placeholder="All Entities"
            value={query.entity ?? ""}
            onChange={(e) => setQuery({ ...query, entity: e.target.value || undefined, page: 1 })}
            options={[
              { value: "User", label: "User" },
              { value: "Agent", label: "Agent" },
              { value: "Property", label: "Property" },
              { value: "Subscription", label: "Subscription" },
            ]}
          />
        </div>
      </div>
      <AdminTable columns={columns} data={logs} loading={loading} error={error} keyField="id" />
      <AdminPagination
        page={query.page ?? 1}
        totalPages={meta?.totalPages ?? 1}
        onPage={(p) => setQuery({ ...query, page: p })}
      />
    </div>
  );
}