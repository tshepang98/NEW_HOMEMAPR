"use client";

// src/app/(main)/alerts/page.tsx
// Rule: page is thin — hook for data, inline form component for UI.

import { useState }     from "react";
import Link             from "next/link";
import {
  Bell, BellOff, Trash2, Plus, Loader2,
  AlertCircle, CheckCircle2, X,
} from "lucide-react";
import { useAlerts, type CreateAlertInput } from "@/modules/alerts/hooks/useAlerts";
import { formatPrice }  from "@/shared/utils/format";
import { useAuthStore } from "@/shared/store/auth.store";
import { cn }           from "@/shared/utils/cn";

// ─── Status badge ─────────────────────────────────────────────────────────

function AlertStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg",
      isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
    )}>
      {isActive ? <Bell size={10} strokeWidth={2.5} /> : <BellOff size={10} strokeWidth={2.5} />}
      {isActive ? "Active" : "Paused"}
    </span>
  );
}

// ─── Create alert form ────────────────────────────────────────────────────

function CreateAlertForm({
  onSubmit,
  creating,
  error,
  onClose,
}: {
  onSubmit:  (input: CreateAlertInput) => Promise<boolean>;
  creating:  boolean;
  error:     string | null;
  onClose:   () => void;
}) {
  const [name,        setName]        = useState("");
  const [listingType, setListingType] = useState("");
  const [propType,    setPropType]    = useState("");
  const [minPrice,    setMinPrice]    = useState("");
  const [maxPrice,    setMaxPrice]    = useState("");
  const [minBeds,     setMinBeds]     = useState("");
  const [success,     setSuccess]     = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const ok = await onSubmit({
      name: name.trim(),
      listingType:  listingType  || undefined,
      type:         propType     || undefined,
      minPrice:     minPrice     ? Number(minPrice)  : undefined,
      maxPrice:     maxPrice     ? Number(maxPrice)  : undefined,
      minBedrooms:  minBeds      ? Number(minBeds)   : undefined,
    });
    if (ok) { setSuccess(true); setTimeout(onClose, 1200); }
  }

  const inputCls = "w-full h-10 px-3.5 text-[13.5px] border border-gray-200 rounded-xl focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10 transition-all";
  const selectCls = "w-full h-10 px-3 text-[13.5px] border border-gray-200 rounded-xl focus:outline-none focus:border-[#1B4332] bg-white";

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm mb-8">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-[16px] font-bold text-gray-900">Create a Property Alert</h2>
        <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors">
          <X size={15} className="text-gray-500" />
        </button>
      </div>

      {success ? (
        <div className="flex items-center gap-2.5 text-green-700 bg-green-50 px-4 py-3 rounded-xl text-[13.5px] font-medium">
          <CheckCircle2 size={16} strokeWidth={2} /> Alert created! You&apos;ll be emailed when new matches appear.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-[13px] px-3 py-2.5 rounded-xl">
              <AlertCircle size={14} strokeWidth={1.75} /> {error}
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-gray-600 mb-1.5">
              Alert name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder='e.g. "3-bed house in Sandton under R3M"'
              required
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-medium text-gray-600 mb-1.5">Listing type</label>
              <select value={listingType} onChange={(e) => setListingType(e.target.value)} className={selectCls}>
                <option value="">Buy & Rent</option>
                <option value="FOR_SALE">For Sale</option>
                <option value="TO_LET">To Let</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-gray-600 mb-1.5">Property type</label>
              <select value={propType} onChange={(e) => setPropType(e.target.value)} className={selectCls}>
                <option value="">Any type</option>
                <option value="HOUSE">House</option>
                <option value="APARTMENT">Apartment</option>
                <option value="TOWNHOUSE">Townhouse</option>
                <option value="VACANT_LAND">Vacant Land</option>
                <option value="FARM">Farm</option>
                <option value="COMMERCIAL">Commercial</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-medium text-gray-600 mb-1.5">Min price (R)</label>
              <input type="number" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="0" className={inputCls} />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-gray-600 mb-1.5">Max price (R)</label>
              <input type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Any" className={inputCls} />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-gray-600 mb-1.5">Minimum bedrooms</label>
            <select value={minBeds} onChange={(e) => setMinBeds(e.target.value)} className={selectCls}>
              <option value="">Any</option>
              {[1,2,3,4,5].map((n) => <option key={n} value={n}>{n}+</option>)}
            </select>
          </div>

          <button
            type="submit"
            disabled={creating || !name.trim()}
            className="w-full h-10 bg-[#1B4332] text-white text-[14px] font-semibold rounded-xl hover:bg-[#1B4332]/90 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
          >
            {creating && <Loader2 size={14} className="animate-spin" />}
            {creating ? "Creating..." : "Create Alert"}
          </button>
        </form>
      )}
    </div>
  );
}

// ─── Alert card ───────────────────────────────────────────────────────────

function AlertCard({
  alert,
  onRemove,
  onToggle,
}: {
  alert:    ReturnType<typeof useAlerts>["alerts"][number];
  onRemove: (id: string) => void;
  onToggle: (id: string) => void;
}) {
  const filters = [
    alert.listingType === "FOR_SALE" ? "For Sale" : alert.listingType === "TO_LET" ? "To Let" : null,
    alert.type ? alert.type.replace("_", " ") : null,
    alert.minBedrooms ? `${alert.minBedrooms}+ beds` : null,
    alert.minPrice || alert.maxPrice
      ? [alert.minPrice && `from ${formatPrice(alert.minPrice)}`, alert.maxPrice && `to ${formatPrice(alert.maxPrice)}`].filter(Boolean).join(" ")
      : null,
  ].filter(Boolean);

  return (
    <div className={cn(
      "bg-white rounded-2xl border p-5 transition-all",
      alert.isActive ? "border-gray-200" : "border-gray-100 opacity-60"
    )}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <p className="text-[15px] font-semibold text-gray-900 truncate">{alert.name}</p>
            <AlertStatusBadge isActive={alert.isActive} />
          </div>
          {filters.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {filters.map((f, i) => (
                <span key={i} className="text-[11.5px] text-gray-500 bg-gray-100 px-2.5 py-1 rounded-lg">
                  {f}
                </span>
              ))}
            </div>
          )}
          <p className="text-[11.5px] text-gray-400 mt-2">
            Created {new Date(alert.createdAt).toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" })}
          </p>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            onClick={() => onToggle(alert.id)}
            title={alert.isActive ? "Pause alert" : "Resume alert"}
            className="w-8 h-8 rounded-xl flex items-center justify-center border border-gray-200 text-gray-500 hover:border-[#1B4332] hover:text-[#1B4332] transition-all"
          >
            {alert.isActive ? <BellOff size={14} strokeWidth={1.75} /> : <Bell size={14} strokeWidth={1.75} />}
          </button>
          <button
            onClick={() => onRemove(alert.id)}
            title="Delete alert"
            className="w-8 h-8 rounded-xl flex items-center justify-center border border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-500 transition-all"
          >
            <Trash2 size={14} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────

export default function AlertsPage() {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const { alerts, loading, error, create, creating, createError, remove, toggle } = useAlerts();
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8 flex-wrap">
        <div>
          <h1 className="text-[26px] font-bold text-gray-900" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
            Property Alerts
          </h1>
          <p className="text-[14px] text-gray-500 mt-1">
            Get emailed when new listings match your criteria.
          </p>
        </div>
        {isLoggedIn && !showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#1B4332] text-white text-[13.5px] font-semibold rounded-xl hover:bg-[#1B4332]/90 transition-all flex-shrink-0"
          >
            <Plus size={15} strokeWidth={2.5} /> New Alert
          </button>
        )}
      </div>

      {/* Not logged in */}
      {!isLoggedIn && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
            <Bell size={24} className="text-gray-300" strokeWidth={1.5} />
          </div>
          <p className="text-[15px] font-semibold text-gray-700 mb-1">Sign in to set alerts</p>
          <p className="text-[13px] text-gray-400 mb-6">Get notified by email when new properties match your search.</p>
          <Link href="/login?next=/alerts"
            className="px-5 py-2.5 bg-[#1B4332] text-white text-[14px] font-semibold rounded-xl hover:bg-[#1B4332]/90 transition-all">
            Sign in
          </Link>
        </div>
      )}

      {isLoggedIn && (
        <>
          {/* Create form */}
          {showForm && (
            <CreateAlertForm
              onSubmit={create}
              creating={creating}
              error={createError}
              onClose={() => setShowForm(false)}
            />
          )}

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
          {!loading && !error && alerts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                <Bell size={24} className="text-gray-300" strokeWidth={1.5} />
              </div>
              <p className="text-[15px] font-semibold text-gray-700 mb-1">No alerts yet</p>
              <p className="text-[13px] text-gray-400 mb-5">Create your first alert and we&apos;ll email you when matches appear.</p>
              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#1B4332] text-white text-[14px] font-semibold rounded-xl hover:bg-[#1B4332]/90 transition-all"
              >
                <Plus size={15} strokeWidth={2.5} /> Create Alert
              </button>
            </div>
          )}

          {/* List */}
          {!loading && alerts.length > 0 && (
            <div className="space-y-3">
              {alerts.map((a) => (
                <AlertCard
                  key={a.id}
                  alert={a}
                  onRemove={remove}
                  onToggle={toggle}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}