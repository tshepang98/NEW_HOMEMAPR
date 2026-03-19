"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Map, Grid3x3 } from "lucide-react";
import PropertyGrid      from "@/modules/properties/components/PropertyGrid";
import PropertyMap       from "@/modules/properties/components/PropertyMap";
import { useProperties } from "@/modules/properties/hooks/useProperties";
import { useMapProperties } from "@/modules/properties/hooks/useMapProperties";
import { cn }            from "@/shared/utils/cn";

type View = "map" | "grid";

export default function PropertiesPage() {
  const router = useRouter();
  const [view, setView] = useState<View>("map");   // map first

  const {
    properties, loading, error,
    total, totalPages, page, setPage,
  } = useProperties();
  const { properties: mapProperties } = useMapProperties();

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Map */}
        <div
          className={cn(
            "relative min-h-0 flex-1",
            view === "grid" ? "hidden md:block" : "block"
          )}
        >
          <PropertyMap
            properties={mapProperties}
            onMarkerClick={(id) => router.push(`/properties/${id}`)}
            chrome={false}
            className="rounded-none border-0"
          />
        </div>

        {/* Mobile bottom toggle bar (PWA style) */}
        <div className="md:hidden">
          <div className="fixed inset-x-0 bottom-0 z-[2200] border-t border-gray-800 bg-gray-900/98 backdrop-blur">
            <div
              className="px-4 py-3"
              style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)" }}
            >
              <div className="mx-auto w-full max-w-md">
                <div className="flex items-center justify-center">
                  <div className="flex items-center overflow-hidden rounded-xl border border-gray-700 bg-white/5">
                    <button
                      type="button"
                      onClick={() => setView("map")}
                      className={cn(
                        "flex items-center gap-2 px-5 py-2 text-sm font-semibold transition-colors",
                        view === "map"
                          ? "bg-white/10 text-white"
                          : "text-gray-200 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      <Map size={16} strokeWidth={1.75} />
                      Map
                    </button>
                    <button
                      type="button"
                      onClick={() => setView("grid")}
                      className={cn(
                        "flex items-center gap-2 px-5 py-2 text-sm font-semibold transition-colors",
                        view === "grid"
                          ? "bg-white/10 text-white"
                          : "text-gray-200 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      <Grid3x3 size={16} strokeWidth={1.75} />
                      List
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Results list (right) */}
        <aside className="hidden md:flex md:flex-col md:min-h-0 w-[420px] lg:w-[480px] xl:w-[520px] flex-shrink-0 border-l border-gray-200 bg-white">
          <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
            <PropertyGrid
              properties={properties}
              loading={loading}
              error={error}
              total={total}
              totalPages={totalPages}
              page={page}
              onPageChange={setPage}
              layout="sidebar"
            />
          </div>
        </aside>

        {/* Mobile list view */}
        {view === "grid" && (
          <div className="md:hidden fixed left-0 right-0 bottom-0 z-[2100] bg-white shadow-2xl border-t">
            <div style={{ height: "calc(100vh - var(--hm-header-h, 128px))" }} className="flex flex-col">
              <div className="shrink-0 px-4 py-3 border-b flex items-center justify-between gap-3">
                <div className="text-sm font-extrabold text-gray-900">
                  {total} {total === 1 ? "result" : "results"}
                </div>
                <button
                  type="button"
                  onClick={() => setView("map")}
                  className="rounded-md bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-gray-800"
                >
                  Close
                </button>
              </div>
              <div
                className="min-h-0 flex-1 overflow-y-auto"
                style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 88px)" }}
              >
                <div className="p-4 sm:p-6">
                  <PropertyGrid
                    properties={properties}
                    loading={loading}
                    error={error}
                    total={total}
                    totalPages={totalPages}
                    page={page}
                    onPageChange={setPage}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}