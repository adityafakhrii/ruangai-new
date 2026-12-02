"use client";

import { useState } from "react";
import {
  AdminOverviewV1,
  type AdminOverviewV1Props,
} from "@/components/admin/AdminOverviewV1";
import {
  AdminOverviewV2,
  type AdminOverviewV2Props,
} from "@/components/admin/AdminOverviewV2";

export function AdminOverviewSwitcher({
  v1Props,
  v2Props,
}: {
  v1Props: AdminOverviewV1Props;
  v2Props: AdminOverviewV2Props;
}) {
  const [version, setVersion] = useState<"v2" | "v1">("v2");

  return (
    <div className="space-y-4">
      {/* Temporary V2 / V1 Comparison Toggle */}
      <div className="flex justify-end">
        <div
          role="group"
          aria-label="Pilih versi tampilan ringkasan"
          className="inline-flex items-center gap-1 rounded-full border border-[#e3e0d8] bg-pure-white p-1 text-xs shadow-2xs"
        >
          <span className="px-2.5 font-medium text-slate-body">Tampilan</span>
          <button
            type="button"
            onClick={() => setVersion("v2")}
            aria-pressed={version === "v2"}
            className={`min-h-9 cursor-pointer rounded-full px-3.5 py-1.5 font-semibold transition-colors ${
              version === "v2"
                ? "bg-cerulean-deep text-pure-white"
                : "text-slate-body hover:text-charcoal-ink"
            }`}
          >
            V2
          </button>
          <button
            type="button"
            onClick={() => setVersion("v1")}
            aria-pressed={version === "v1"}
            className={`min-h-9 cursor-pointer rounded-full px-3.5 py-1.5 font-semibold transition-colors ${
              version === "v1"
                ? "bg-cerulean-deep text-pure-white"
                : "text-slate-body hover:text-charcoal-ink"
            }`}
          >
            V1
          </button>
        </div>
      </div>

      {version === "v2" ? (
        <AdminOverviewV2 {...v2Props} />
      ) : (
        <AdminOverviewV1 {...v1Props} />
      )}
    </div>
  );
}
