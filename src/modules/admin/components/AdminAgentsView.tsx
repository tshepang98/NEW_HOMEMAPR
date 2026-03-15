// src/modules/admin/components/AdminAgentsView.tsx
"use client";

import { useState } from "react";
import { useAdminAgents } from "../hooks/useAdminAgents";
import AdminTable from "./AdminTable";
import AdminPagination from "./AdminPagination";
import type { AdminAgent } from "../types/admin.types";
import * as React from "react";

export default function AdminAgentsView() {
  const { agents, meta, loading, error, query, setQuery, deleteAgent, verifyAgent } = useAdminAgents();
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const columns = [
    { key: "name",       label: "Name",
      render: (row: AdminAgent) => `${row.firstName} ${row.lastName}`
    },
    { key: "email",      label: "Email",
      render: (row: AdminAgent) => row.user.email
    },
    { key: "phone",      label: "Phone",
      render: (row: AdminAgent) => row.phone ?? "—"
    },
    { key: "isVerified", label: "Verified",
      render: (row: AdminAgent) => (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
          row.isVerified ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
        }`}>
          {row.isVerified ? "Yes" : "No"}
        </span>
      )
    },
    { key: "createdAt",  label: "Joined",
      render: (row: AdminAgent) => new Date(row.createdAt).toLocaleDateString("en-ZA")
    },
    { key: "actions",    label: "",
      render: (row: AdminAgent) => (
        <div className="flex gap-2">
          {!row.isVerified && (
            <button onClick={() => verifyAgent(row.id)}
              className="text-xs text-blue-600 hover:underline">
              Verify
            </button>
          )}
          <button onClick={() => setConfirmDelete(row.id)}
            className="text-xs text-red-500 hover:underline">
            Delete
          </button>
        </div>
      )
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Agents</h1>

      <AdminTable columns={columns} data={agents} loading={loading} error={error} keyField="id" />
      <AdminPagination
        page={query.page ?? 1}
        totalPages={meta?.totalPages ?? 1}
        onPage={(p) => setQuery({ ...query, page: p })}
      />

      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Delete Agent?</h2>
            <p className="text-sm text-gray-500 mb-6">This also soft-deletes the linked user account.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 text-sm rounded-lg border border-gray-200 hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={() => { deleteAgent(confirmDelete); setConfirmDelete(null); }}
                className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white hover:bg-red-700">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}