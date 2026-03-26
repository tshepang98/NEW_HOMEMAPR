"use client";

// src/app/(main)/my-enquiries/page.tsx
// Rule: page is thin — hook for data, components for UI.

import { useState }        from "react";
import Link                from "next/link";
import {
  MessageSquare, Loader2, AlertCircle,
  ArrowRight, Clock, Phone, CheckCircle,
  XCircle, PhoneCall,
} from "lucide-react";
import { useMyEnquiries }  from "@/modules/leads/hooks/useMyEnquiries";
import { formatDate }      from "@/shared/utils/format";
import { useAuthStore }    from "@/shared/store/auth.store";
import { cn }              from "@/shared/utils/cn";

// ─── Status config ────────────────────────────────────────────────────────

const STATUS_CONFIG = {
  NEW:       { label: "Awaiting response", color: "bg-blue-100 text-blue-700",   icon: Clock      },
  CONTACTED: { label: "Agent contacted",   color: "bg-amber-100 text-amber-700", icon: PhoneCall  },
  QUALIFIED: { label: "Qualified",         color: "bg-green-100 text-green-700", icon: CheckCircle },
  CLOSED:    { label: "Closed",            color: "bg-gray-100 text-gray-500",   icon: XCircle    },
} as const;

function StatusBadge({ status }: { status: keyof typeof STATUS_CONFIG }) {
  const cfg  = STATUS_CONFIG[status] ?? STATUS_CONFIG.NEW;
  const Icon = cfg.icon;
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[11.5px] font-semibold px-2.5 py-1 rounded-lg", cfg.color)}>
      <Icon size={11} strokeWidth={2} />
      {cfg.label}
    </span>
  );
}

// ─── Enquiry card ─────────────────────────────────────────────────────────

function EnquiryCard({ enquiry }: { enquiry: ReturnType<typeof useMyEnquiries>["enquiries"][number] }) {
  const p     = enquiry.property;
  const cover = p?.media?.[0]?.url;
  const loc   = p?.suburb ? `${p.suburb.name}, ${p.suburb.city?.name}` : null;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="flex gap-4 p-4 sm:p-5">
        {/* Property thumbnail */}
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden">
          {cover ? (
            <img src={cover} alt={p?.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-[10px] text-gray-400">No photo</span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            {p ? (
              <Link
                href={`/properties/${p.id}`}
                className="text-[14px] font-semibold text-gray-900 hover:text-[#1B4332] transition-colors line-clamp-1"
              >
                {p.title}
              </Link>
            ) : (
              <p className="text-[14px] font-semibold text-gray-900 line-clamp-1">Property</p>
            )}
          </div>

          {loc && <p className="text-[12px] text-gray-400 mb-2">{loc}</p>}

          <StatusBadge status={enquiry.status} />

          <p className="text-[11.5px] text-gray-400 mt-2">
            Sent {formatDate(enquiry.createdAt)}
          </p>
        </div>
      </div>

      {/* Message */}
      <div className="px-4 sm:px-5 pb-4">
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-[12px] text-gray-500 font-medium mb-1">Your message</p>
          <p className="text-[13px] text-gray-700 leading-relaxed">{enquiry.message}</p>
        </div>
      </div>

      {/* Agent contact */}
      {p?.agent && (
        <div className="px-4 sm:px-5 pb-4 border-t border-gray-50 pt-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[12px] text-gray-500">Agent</p>
              <p className="text-[13px] font-medium text-gray-800">
                {p.agent.firstName} {p.agent.lastName}
              </p>
            </div>
            {p.agent.phone && (
              <a
                href={`tel:${p.agent.phone}`}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-[#1B4332]/30 text-[#1B4332] text-[12.5px] font-semibold rounded-xl hover:bg-[#1B4332] hover:text-white transition-all"
              >
                <Phone size={12} strokeWidth={2} />
                Call
              </a>
            )}
          </div>
        </div>
      )}

      {/* View property link */}
      {p && (
        <div className="px-4 sm:px-5 pb-4">
          <Link
            href={`/properties/${p.id}`}
            className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#1B4332] hover:underline underline-offset-2"
          >
            View property <ArrowRight size={12} strokeWidth={2} />
          </Link>
        </div>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────

export default function MyEnquiriesPage() {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const [statusFilter, setStatusFilter] = useState<"" | "NEW" | "CONTACTED" | "QUALIFIED" | "CLOSED">("");
  const { enquiries, loading, error, total } = useMyEnquiries({ status: statusFilter });

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-[26px] font-bold text-gray-900" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
          My Enquiries
        </h1>
        <p className="text-[14px] text-gray-500 mt-1">
          Track all the property enquiries you&apos;ve submitted.
        </p>
      </div>

      {/* Status filter tabs */}
      {isLoggedIn && (
        <div className="flex gap-2 mb-6 flex-wrap">
          {([["", "All"], ["NEW", "New"], ["CONTACTED", "Contacted"], ["QUALIFIED", "Qualified"], ["CLOSED", "Closed"]] as const).map(([val, label]) => (
            <button
              key={val}
              onClick={() => setStatusFilter(val)}
              className={[
                "px-3.5 py-1.5 rounded-xl text-[13px] font-medium border transition-all",
                statusFilter === val
                  ? "bg-[#1B4332] text-white border-[#1B4332]"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-300",
              ].join(" ")}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Not logged in */}
      {!isLoggedIn && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
            <MessageSquare size={24} className="text-gray-300" strokeWidth={1.5} />
          </div>
          <p className="text-[15px] font-semibold text-gray-700 mb-1">Sign in to see your enquiries</p>
          <p className="text-[13px] text-gray-400 mb-6">
            Your submitted enquiries will appear here when you&apos;re logged in.
          </p>
          <Link href="/login?next=/my-enquiries"
            className="px-5 py-2.5 bg-[#1B4332] text-white text-[14px] font-semibold rounded-xl hover:bg-[#1B4332]/90 transition-all">
            Sign in
          </Link>
        </div>
      )}

      {isLoggedIn && (
        <>
          {/* Loading */}
          {loading && (
            <div className="flex justify-center py-20">
              <Loader2 size={24} className="animate-spin text-[#1B4332]" />
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 text-[13px] px-4 py-3 rounded-xl">
              <AlertCircle size={15} strokeWidth={1.75} /> {error}
            </div>
          )}

          {/* Empty */}
          {!loading && !error && enquiries.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                <MessageSquare size={24} className="text-gray-300" strokeWidth={1.5} />
              </div>
              <p className="text-[15px] font-semibold text-gray-700 mb-1">No enquiries yet</p>
              <p className="text-[13px] text-gray-400 mb-6">
                When you contact an agent about a property, it appears here.
              </p>
              <Link href="/properties"
                className="flex items-center gap-2 px-5 py-2.5 bg-[#1B4332] text-white text-[14px] font-semibold rounded-xl hover:bg-[#1B4332]/90 transition-all">
                Browse properties <ArrowRight size={14} strokeWidth={2} />
              </Link>
            </div>
          )}

          {/* Status legend */}
          {!loading && enquiries.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-5">
              {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
                const count = enquiries.filter((e) => e.status === key).length;
                if (count === 0) return null;
                const Icon = cfg.icon;
                return (
                  <span key={key} className={cn("inline-flex items-center gap-1.5 text-[11.5px] font-semibold px-2.5 py-1 rounded-lg", cfg.color)}>
                    <Icon size={11} strokeWidth={2} />
                    {cfg.label} ({count})
                  </span>
                );
              })}
            </div>
          )}

          {/* List */}
          {!loading && enquiries.length > 0 && (
            <div className="space-y-4">
              {enquiries.map((e) => (
                <EnquiryCard key={e.id} enquiry={e} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}