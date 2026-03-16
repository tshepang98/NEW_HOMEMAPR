// src/modules/admin/components/AdminAgentsView.tsx
"use client";

import { useState } from "react";
import { Loader2, ShieldCheck, Trash2 } from "lucide-react";
import { useAdminAgents } from "../hooks/useAdminAgents";
import AdminTable      from "./AdminTable";
import AdminPagination from "./AdminPagination";
import type { AdminAgent } from "../types/admin.types";

const TABS = [
  { label: "All agents",   value: undefined       },
  { label: "Pending",      value: false            },
  { label: "Verified",     value: true             },
];

export default function AdminAgentsView() {
  const {
    agents, meta, loading, error,
    query, setQuery,
    deleteAgent, verifyAgent, verifying,
  } = useAdminAgents();

  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [activeTab,     setActiveTab]     = useState<boolean | undefined>(undefined);

  function handleTabChange(val: boolean | undefined) {
    setActiveTab(val);
    setQuery({ ...query, page: 1, verified: val });
  }

  // Count pending (unverified) agents
  const pendingCount = agents.filter((a) => !a.verified).length;

  const columns = [
    {
      key:    "name",
      label:  "Name",
      render: (row: AdminAgent) => (
        <div>
          <p className="font-medium text-gray-900">{row.firstName} {row.lastName}</p>
          <p className="text-xs text-gray-400">{row.user.email}</p>
        </div>
      ),
    },
    {
      key:    "phone",
      label:  "Phone",
      render: (row: AdminAgent) => (
        <span className="text-sm text-gray-600">{row.phone ?? "—"}</span>
      ),
    },
    {
      key:    "role",
      label:  "Role",
      render: (row: AdminAgent) => (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
          row.user.role === "AGENT"
            ? "bg-blue-50 text-blue-700"
            : "bg-gray-100 text-gray-500"
        }`}>
          {row.user.role}
        </span>
      ),
    },
    {
      key:    "verified",
      label:  "Status",
      render: (row: AdminAgent) => (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
          row.verified
            ? "bg-green-50 text-green-700"
            : "bg-amber-50 text-amber-700"
        }`}>
          {row.verified ? (
            <><ShieldCheck size={11} />Verified</>
          ) : (
            <>Pending review</>
          )}
        </span>
      ),
    },
    {
      key:    "properties",
      label:  "Properties",
      render: (row: AdminAgent) => (
        <span className="text-sm text-gray-600">{row._count?.properties ?? 0}</span>
      ),
    },
    {
      key:    "createdAt",
      label:  "Applied",
      render: (row: AdminAgent) => (
        <span className="text-sm text-gray-500">
          {new Date(row.createdAt).toLocaleDateString("en-ZA")}
        </span>
      ),
    },
    {
      key:    "actions",
      label:  "",
      render: (row: AdminAgent) => (
        <div className="flex items-center gap-2 justify-end">
          {row.verified ? (
            <button
              onClick={() => verifyAgent(row.id, row.user.id)}
              disabled={verifying === row.id}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-gray-100 text-gray-600 rounded-lg hover:bg-red-50 hover:text-red-600 disabled:opacity-50 transition-colors"
            >
              {verifying === row.id ? (
                <Loader2 size={11} className="animate-spin" />
              ) : (
                <ShieldCheck size={11} />
              )}
              {verifying === row.id ? "Updating..." : "Unverify"}
            </button>
          ) : (
            <button
              onClick={() => verifyAgent(row.id, row.user.id)}
              disabled={verifying === row.id}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-gray-900 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors"
            >
              {verifying === row.id ? (
                <Loader2 size={11} className="animate-spin" />
              ) : (
                <ShieldCheck size={11} />
              )}
              {verifying === row.id ? "Verifying..." : "Verify & activate"}
            </button>
          )}
          <button
            onClick={() => setConfirmDelete(row.id)}
            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            aria-label="Delete agent"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Agents</h1>
          {pendingCount > 0 && activeTab !== true && (
            <p className="text-sm text-amber-600 mt-0.5">
              {pendingCount} agent{pendingCount !== 1 ? "s" : ""} pending verification
            </p>
          )}
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 mb-5 bg-gray-100 p-1 rounded-xl w-fit">
        {TABS.map((tab) => (
          <button
            key={String(tab.value)}
            onClick={() => handleTabChange(tab.value)}
            className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${
              activeTab === tab.value
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab.label}
            {tab.value === false && pendingCount > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center w-4 h-4 text-[10px] font-bold bg-amber-500 text-white rounded-full">
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      <AdminTable
        columns={columns}
        data={agents}
        loading={loading}
        error={error}
        keyField="id"
      />

      <AdminPagination
        page={query.page ?? 1}
        totalPages={meta?.totalPages ?? 1}
        onPage={(p) => setQuery({ ...query, page: p })}
      />

      {/* Delete confirmation modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Delete agent?</h2>
            <p className="text-sm text-gray-500 mb-6">
              This will also soft-delete the linked user account. This cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 text-sm rounded-lg border border-gray-200 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => { deleteAgent(confirmDelete); setConfirmDelete(null); }}
                className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}