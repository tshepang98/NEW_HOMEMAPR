"use client";

import { useState, useEffect, useCallback } from "react";
import { Loader2, ChevronDown } from "lucide-react";
import * as leadService from "@/modules/leads/services/lead.service";
import { useUiStore }   from "@/shared/store/ui.store";
import Badge      from "@/shared/components/ui/Badge";
import EmptyState from "@/shared/components/feedback/EmptyState";
import { usePagination } from "@/shared/hooks/usePagination";
import type { Lead, LeadStatus } from "@/modules/leads/types/lead.types";

const STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: "NEW",       label: "New"       },
  { value: "CONTACTED", label: "Contacted" },
  { value: "QUALIFIED", label: "Qualified" },
  { value: "CLOSED",    label: "Closed"    },
];

const STATUS_BADGE_VARIANT: Record<LeadStatus, "info" | "warning" | "success" | "default"> = {
  NEW:       "info",
  CONTACTED: "warning",
  QUALIFIED: "success",
  CLOSED:    "default",
};

function StatusDropdown({
  lead,
  onUpdate,
}: {
  lead:     Lead;
  onUpdate: (id: string, status: LeadStatus) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button onClick={() => setOpen((v) => !v)} className="flex items-center gap-1">
        <Badge variant={STATUS_BADGE_VARIANT[lead.status]} dot>
          {lead.status.charAt(0) + lead.status.slice(1).toLowerCase()}
        </Badge>
        <ChevronDown size={11} className="text-gray-400" />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1 w-36 bg-white rounded-lg border border-gray-200 shadow-lg z-20 overflow-hidden">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => { onUpdate(lead.id, opt.value); setOpen(false); }}
              className={`w-full text-left px-3 py-2 text-xs hover:bg-gray-50 transition-colors ${
                lead.status === opt.value ? "font-semibold text-gray-900" : "text-gray-600"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function LeadsPage() {
  const addToast = useUiStore((s) => s.addToast);

  const [leads,      setLeads]      = useState<Lead[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState<string | null>(null);
  const [total,      setTotal]      = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page,       setPage]       = useState(1);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await leadService.getLeads(page, 20);
      const d = data as unknown as Record<string, unknown>;

      if (d?.success === true) {
        // API returns { success, data: [...], meta: { total, totalPages, ... } }
        const items = Array.isArray(d.data) ? (d.data as Lead[]) : [];
        const meta  = d.meta as Record<string, unknown> | undefined;
        setLeads(items);
        setTotal((meta?.total      as number | undefined) ?? items.length);
        setTotalPages((meta?.totalPages as number | undefined) ?? 1);
      } else {
        setError((d?.message as string | undefined) ?? "Failed to load leads.");
      }
    } catch {
      setError("Could not load leads.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);

  async function handleStatusUpdate(id: string, status: LeadStatus) {
    try {
      const { data } = await leadService.updateLeadStatus(id, { status });
      const d = data as unknown as Record<string, unknown>;
      if (d?.success === true) {
        setLeads((prev) => prev.map((l) => l.id === id ? { ...l, status } : l));
        addToast("Lead status updated.", "success");
      } else {
        addToast("Failed to update status.", "error");
      }
    } catch {
      addToast("Something went wrong.", "error");
    }
  }

  const { pages, canPrev, canNext, prev, next } = usePagination({
    totalPages, currentPage: page, onPageChange: setPage,
  });

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div>
        <h1 className="text-lg font-semibold text-gray-900">Leads</h1>
        <p className="text-sm text-gray-400 mt-0.5">{total} lead{total !== 1 ? "s" : ""} total</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={22} className="animate-spin text-gray-300" />
        </div>
      ) : error ? (
        <EmptyState title="Could not load leads" description={error} />
      ) : leads.length === 0 ? (
        <EmptyState
          title="No leads yet"
          description="When buyers contact you about a listing, their details will appear here."
        />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">Property</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Message</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{lead.name}</p>
                      <p className="text-xs text-gray-400">{lead.email}</p>
                      {lead.phone && <p className="text-xs text-gray-400">{lead.phone}</p>}
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <p className="text-gray-700 truncate max-w-[160px]">
                        {lead.property?.title ?? "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="text-gray-500 truncate max-w-[200px]">{lead.message}</p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusDropdown lead={lead} onUpdate={handleStatusUpdate} />
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-xs text-gray-400">
                      {new Date(lead.createdAt).toLocaleDateString("en-ZA")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-1 px-4 py-3 border-t border-gray-100">
              <button
                onClick={prev}
                disabled={!canPrev}
                className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              {pages.map((p, i) =>
                p === "..." ? (
                  <span key={`e-${i}`} className="px-2 text-gray-400 text-sm">…</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setPage(p as number)}
                    className={`w-9 h-9 text-sm rounded-lg border transition-colors ${
                      p === page
                        ? "bg-gray-900 text-white border-gray-900"
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {p}
                  </button>
                )
              )}
              <button
                onClick={next}
                disabled={!canNext}
                className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}