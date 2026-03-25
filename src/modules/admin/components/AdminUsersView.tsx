// src/modules/admin/components/AdminUsersView.tsx
"use client";

import { useState } from "react";
import { useAdminUsers } from "../hooks/useAdminUsers";
import AdminTable from "./AdminTable";
import AdminPagination from "./AdminPagination";
import type { AdminUser } from "../types/admin.types";
import type { UserRole } from "@/shared/store/auth.store";
import Select from "@/shared/components/ui/Select";
import Button from "@/shared/components/ui/Button";

export default function AdminUsersView() {
  const { users, meta, loading, error, query, setQuery, deleteUser, changeRole } = useAdminUsers();
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const columns = [
    { key: "email",      label: "Email" },
    { key: "role",       label: "Role",
      render: (row: AdminUser) => (
        <select
          value={row.role}
          onChange={(e) => changeRole(row.id, e.target.value as UserRole)}
          className="text-sm border border-gray-200 rounded px-2 py-1 bg-white"
        >
          <option value="USER">USER</option>
          <option value="AGENT">AGENT</option>
          <option value="AGENCY">AGENCY</option>
          <option value="OWNER">OWNER</option>
          <option value="ADVERTISER">ADVERTISER</option>
          <option value="ADMIN">ADMIN</option>
        </select>
      )
    },
    { key: "isVerified", label: "Verified",
      render: (row: AdminUser) => (
        row.role === "AGENT" ? (
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
              row.agent?.verified ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
            }`}
          >
            {row.agent?.verified ? "Yes" : "No"}
          </span>
        ) : (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
            N/A
          </span>
        )
      )
    },
    { key: "isDeleted",  label: "Status",
      render: (row: AdminUser) => (
        <span className={`text-xs ${row.isDeleted ? "text-red-500" : "text-gray-400"}`}>
          {row.isDeleted ? "Deleted" : "Active"}
        </span>
      )
    },
    { key: "createdAt",  label: "Joined",
      render: (row: AdminUser) => new Date(row.createdAt).toLocaleDateString("en-ZA")
    },
    { key: "actions",    label: "",
      render: (row: AdminUser) => (
        <div className="flex gap-2">
          {row.role !== "ADMIN" && !row.isDeleted && (
            <button onClick={() => setConfirmDelete(row.id)}
              className="text-xs text-red-500 hover:underline">
              Delete
            </button>
          )}
        </div>
      )
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
        <div className="flex gap-3">
          <Select
            label={undefined}
            placeholder="All Roles"
            value={query.role ?? ""}
            onChange={(e) =>
              setQuery({
                ...query,
                role: e.target.value ? (e.target.value as UserRole) : undefined,
                page: 1,
              })
            }
            options={[
              { value: "USER", label: "USER" },
              { value: "AGENT", label: "AGENT" },
              { value: "AGENCY", label: "AGENCY" },
              { value: "OWNER", label: "OWNER" },
              { value: "ADVERTISER", label: "ADVERTISER" },
              { value: "ADMIN", label: "ADMIN" },
            ]}
            className="min-w-[190px]"
          />

          <Select
            label={undefined}
            placeholder="All"
            value={query.isVerified === undefined ? "" : String(query.isVerified)}
            onChange={(e) =>
              setQuery({
                ...query,
                isVerified: e.target.value === "" ? undefined : e.target.value === "true",
                page: 1,
              })
            }
            options={[
              { value: "true", label: "Verified" },
              { value: "false", label: "Unverified" },
            ]}
            className="min-w-[190px]"
          />
        </div>
      </div>

      <AdminTable columns={columns} data={users} loading={loading} error={error} keyField="id" />
      <AdminPagination
        page={query.page ?? 1}
        totalPages={meta?.totalPages ?? 1}
        onPage={(p) => setQuery({ ...query, page: p })}
      />

      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Delete User?</h2>
            <p className="text-sm text-gray-500 mb-6">This is a soft delete — the record is kept but marked as deleted.</p>
            <div className="flex gap-3 justify-end">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setConfirmDelete(null)}
                      >
                        Cancel
                      </Button>

                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          void deleteUser(confirmDelete);
                          setConfirmDelete(null);
                        }}
                      >
                        Delete
                      </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}