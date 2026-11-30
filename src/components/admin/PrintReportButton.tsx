"use client";

import { Printer } from "lucide-react";

export function PrintReportButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-10 items-center gap-2 rounded-sm border border-[#dcdfe4] bg-pure-white px-4 py-2 text-sm font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster"
    >
      <Printer className="h-4 w-4" aria-hidden="true" />
      <span>Cetak / Simpan PDF</span>
    </button>
  );
}
