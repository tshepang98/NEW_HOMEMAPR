// src/modules/admin/components/AdminPropertiesView.tsx
"use client";

import { useAdminProperties } from "../hooks/useAdminProperties";
import AdminTable from "./AdminTable";
import AdminPagination from "./AdminPagination";
import type { AdminProperty, PropertyStatus, PropertyType } from "../types/admin.types";
import Select from "@/shared/components/ui/Select";

const statusColors: Record<PropertyStatus, string> = {
  ACTIVE:  "bg-green-100 text-green-700",
  DRAFT:   "bg-gray-100 text-gray-600",
  SOLD:    "bg-blue-100 text-blue-700",
  RENTED:  "bg-purple-100 text-purple-700",
  EXPIRED: "bg-red-100 text-red-600",
};

export default function AdminPropertiesView() {
  const { properties, meta, loading, error, query, setQuery, activate, deactivate, restore } = useAdminProperties();

  const columns = [
    { key: "title",   label: "Title",
      render: (row: AdminProperty) => (
        <span className="font-medium text-gray-900 line-clamp-1">{row.title}</span>
      )
    },
    { key: "agent",   label: "Agent",
      render: (row: AdminProperty) => `${row.agent.firstName} ${row.agent.lastName}`
    },
    { key: "type",    label: "Type" },
    { key: "status",  label: "Status",
      render: (row: AdminProperty) => (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[row.status]}`}>
          {row.status}
        </span>
      )
    },
    { key: "price",   label: "Price",
      render: (row: AdminProperty) => `R${Number(row.price).toLocaleString("en-ZA")}`
    },
    { key: "viewCount", label: "Views",
      render: (row: AdminProperty) => {
        const n = row.viewCount ?? 0;
        return `${n} ${n === 1 ? "view" : "views"}`;
      }
    },
    { key: "suburb",  label: "Location",
      render: (row: AdminProperty) => `${row.suburb.name}, ${row.suburb.city.name}`
    },
    { key: "actions", label: "",
      render: (row: AdminProperty) => (
        <div className="flex gap-2">
          {row.isDeleted ? (
            <button onClick={() => restore(row.id)} className="text-xs text-blue-600 hover:underline">Restore</button>
          ) : row.status === "ACTIVE" ? (
            <button onClick={() => deactivate(row.id)} className="text-xs text-yellow-600 hover:underline">Deactivate</button>
          ) : (
            <button onClick={() => activate(row.id)} className="text-xs text-green-600 hover:underline">Activate</button>
          )}
        </div>
      )
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Properties</h1>
        <div className="flex gap-3">
          <Select
            label={undefined}
            placeholder="All Statuses"
            value={query.status ?? ""}
            onChange={(e) =>
              setQuery({
                ...query,
                status: e.target.value ? (e.target.value as PropertyStatus) : undefined,
                page: 1,
              })
            }
            options={(["DRAFT", "ACTIVE", "SOLD", "RENTED", "EXPIRED"] as PropertyStatus[]).map((s) => ({
              value: s,
              label: s,
            }))}
            className="min-w-[220px]"
          />

          <Select
            label={undefined}
            placeholder="All Types"
            value={query.type ?? ""}
            onChange={(e) =>
              setQuery({
                ...query,
                type: e.target.value ? (e.target.value as PropertyType) : undefined,
                page: 1,
              })
            }
            options={(["HOUSE", "APARTMENT", "LAND", "COMMERCIAL"] as PropertyType[]).map((t) => ({
              value: t,
              label: t,
            }))}
            className="min-w-[200px]"
          />
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={!!query.isDeleted}
              onChange={(e) => setQuery({ ...query, isDeleted: e.target.checked || undefined, page: 1 })}
            />
            Show deleted
          </label>
        </div>
      </div>

      <AdminTable columns={columns} data={properties} loading={loading} error={error} keyField="id" />
      <AdminPagination
        page={query.page ?? 1}
        totalPages={meta?.totalPages ?? 1}
        onPage={(p) => setQuery({ ...query, page: p })}
      />
    </div>
  );
}