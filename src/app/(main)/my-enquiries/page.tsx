"use client";

import { useEffect, useState, useCallback } from "react";
import { MessageSquare, Loader2 } from "lucide-react";
import { apiClient } from "@/shared/services/api.client";
import { API }       from "@/config/api.config";
import { useAuthStore } from "@/shared/store/auth.store";
import Badge from "@/shared/components/ui/Badge";
import EmptyState from "@/shared/components/feedback/EmptyState";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Enquiry {
  id:         string;
  name:       string;
  email:      string;
  message:    string;
  status:     "NEW" | "CONTACTED" | "QUALIFIED" | "CLOSED";
  createdAt:  string;
  property?:  { id: string; title: string; address?: string };
}

const STATUS_VARIANT: Record<string, "info" | "warning" | "success" | "default"> = {
  NEW:       "info",
  CONTACTED: "warning",
  QUALIFIED: "success",
  CLOSED:    "default",
};

export default function MyEnquiriesPage() {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const role = useAuthStore((s) => s.user?.role);
  const router = useRouter();
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState<string | null>(null);

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await apiClient(
        `${API.leads.my}?page=1&limit=50`,
        { method: "GET", auth: true }
      );
      const d = data as unknown as Record<string, unknown>;
      if (d?.success === true) {
        setEnquiries(Array.isArray(d.data) ? (d.data as Enquiry[]) : []);
      } else {
        setError("Could not load your enquiries.");
      }
    } catch {
      setError("Could not load your enquiries.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Only end users (buyers) should access "My enquiries".
    // Agents/admin manage enquiries from their dashboards.
    if (!isLoggedIn) {
      setLoading(false);
      return;
    }

    if (role !== "USER") {
      router.replace(role === "ADMIN" ? "/admin" : "/dashboard");
      return;
    }

    fetchEnquiries();
  }, [isLoggedIn, role, fetchEnquiries, router]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <MessageSquare size={20} className="text-gray-700" />
        <h1 className="text-xl font-semibold text-gray-900">My enquiries</h1>
        {!loading && <span className="text-sm text-gray-400">({enquiries.length})</span>}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 size={22} className="animate-spin text-gray-300" />
        </div>
      ) : error ? (
        <EmptyState title="Could not load enquiries" description={error} />
      ) : enquiries.length === 0 ? (
        <div className="text-center py-20">
          <MessageSquare size={40} className="text-gray-200 mx-auto mb-4" strokeWidth={1.5} />
          <p className="text-gray-400 text-sm mb-2">You haven&apos;t submitted any enquiries yet.</p>
          <Link href="/properties" className="text-sm text-gray-900 font-medium underline underline-offset-2">
            Browse properties
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {enquiries.map((e) => (
            <div key={e.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:border-gray-300 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  {e.property ? (
                    <Link
                      href={`/properties/${e.property.id}`}
                      className="text-sm font-semibold text-gray-900 hover:underline truncate block"
                    >
                      {e.property.title}
                    </Link>
                  ) : (
                    <p className="text-sm font-semibold text-gray-900">Property enquiry</p>
                  )}
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(e.createdAt).toLocaleDateString("en-ZA", {
                      day: "numeric", month: "long", year: "numeric"
                    })}
                  </p>
                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">{e.message}</p>
                </div>
                <Badge variant={STATUS_VARIANT[e.status] ?? "default"} dot>
                  {e.status.charAt(0) + e.status.slice(1).toLowerCase()}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}