// src/modules/admin/components/AdminTable.tsx
"use client";

interface Column<T> {
  key:     string;
  label:   string;
  render?: (row: T) => React.ReactNode;
}

interface AdminTableProps<T> {
  columns:  Column<T>[];
  data:     T[];
  loading:  boolean;
  error:    string | null;
  keyField: keyof T;
}

export default function AdminTable<T>({ columns, data, loading, error, keyField }: AdminTableProps<T>) {
  if (loading) return (
    <div className="flex items-center justify-center py-16 text-gray-400">Loading...</div>
  );
  if (error) return (
    <div className="flex items-center justify-center py-16 text-red-500">{error}</div>
  );
  if (!data.length) return (
    <div className="flex items-center justify-center py-16 text-gray-400">No records found.</div>
  );

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-200">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-4 py-3 text-left font-medium">{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {data.map((row) => (
            <tr key={String(row[keyField])} className="hover:bg-gray-50 transition-colors">
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 text-gray-700">
                  {col.render ? col.render(row) : String((row as Record<string, unknown>)[col.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}