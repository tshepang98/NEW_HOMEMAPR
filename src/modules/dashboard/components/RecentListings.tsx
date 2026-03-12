import Link                         from "next/link";
import { ArrowRight, Loader2 }      from "lucide-react";
import Card                         from "@/shared/components/ui/Card";
import Badge                        from "@/shared/components/ui/Badge";
import type { PropertySummary }     from "@/modules/properties/types/property.types";

interface RecentListingsProps {
  listings: PropertySummary[];
  loading:  boolean;
}

function getThumb(listing: PropertySummary): string | null {
  const raw   = listing as unknown as Record<string, unknown>;
  const media = raw.media as { url: string; isPrimary?: boolean }[] | undefined;
  return media?.find((m) => m.isPrimary)?.url ?? media?.[0]?.url ?? null;
}

function getLocation(listing: PropertySummary): string {
  const raw       = listing as unknown as Record<string, unknown>;
  const suburbObj = raw.suburb as Record<string, unknown> | undefined;
  const cityObj   = suburbObj?.city as Record<string, unknown> | undefined;
  const suburb    = (suburbObj?.name as string | undefined) ?? listing.location?.suburb ?? "";
  const city      = (cityObj?.name   as string | undefined) ?? listing.location?.city   ?? "";
  return [suburb, city].filter(Boolean).join(", ") || "—";
}

export default function RecentListings({ listings, loading }: RecentListingsProps) {
  return (
    <Card padding="none">
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <p className="text-sm font-semibold text-gray-900">Recent listings</p>
        <Link href="/my-listings" className="text-xs text-gray-400 hover:text-gray-700 flex items-center gap-1">
          View all <ArrowRight size={11} />
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 size={18} className="animate-spin text-gray-300" />
        </div>
      ) : listings.length === 0 ? (
        <div className="px-5 pb-5 text-sm text-gray-400">
          No listings yet.{" "}
          <Link href="/new-listing" className="text-gray-700 underline underline-offset-2">
            Create your first listing
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {listings.slice(0, 5).map((l) => (
            <Link
              key={l.id}
              href={`/properties/${l.id}`}
              className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden flex items-center justify-center">
                {getThumb(l)
                  ? <img src={getThumb(l)!} alt="" className="w-full h-full object-cover" />
                  : <span className="text-lg">🏠</span>
                }
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{l.title}</p>
                <p className="text-xs text-gray-400 truncate">{getLocation(l)}</p>
              </div>
              <Badge variant={l.status === "ACTIVE" ? "success" : "default"} dot>
                {l.status.charAt(0) + l.status.slice(1).toLowerCase()}
              </Badge>
            </Link>
          ))}
        </div>
      )}
    </Card>
  );
}