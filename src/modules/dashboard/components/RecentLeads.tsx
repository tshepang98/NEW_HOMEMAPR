import Link                    from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import Card                    from "@/shared/components/ui/Card";
import Badge                   from "@/shared/components/ui/Badge";
import type { Lead }           from "@/modules/leads/types/lead.types";

interface RecentLeadsProps {
  leads:   Lead[];
  loading: boolean;
}

const STATUS_BADGE: Record<string, React.ReactElement> = {
  NEW:       <Badge variant="info"    dot>New</Badge>,
  CONTACTED: <Badge variant="warning" dot>Contacted</Badge>,
  QUALIFIED: <Badge variant="success" dot>Qualified</Badge>,
  CLOSED:    <Badge variant="default" dot>Closed</Badge>,
};

export default function RecentLeads({ leads, loading }: RecentLeadsProps) {
  return (
    <Card padding="none">
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <p className="text-sm font-semibold text-gray-900">Recent leads</p>
        <Link href="/leads" className="text-xs text-gray-400 hover:text-gray-700 flex items-center gap-1">
          View all <ArrowRight size={11} />
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 size={18} className="animate-spin text-gray-300" />
        </div>
      ) : leads.length === 0 ? (
        <div className="px-5 pb-5 text-sm text-gray-400">No leads yet.</div>
      ) : (
        <div className="divide-y divide-gray-100">
          {leads.map((lead) => (
            <div key={lead.id} className="flex items-start gap-3 px-5 py-3">
              <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-[11px] font-semibold text-gray-500">
                  {lead.name.slice(0, 2).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">{lead.name}</p>
                <p className="text-xs text-gray-400 truncate">
                  {lead.property?.title ?? "Unknown property"}
                </p>
              </div>
              {STATUS_BADGE[lead.status] ?? <Badge variant="default">{lead.status}</Badge>}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}