import { formatRupiah } from "@/lib/format";

interface TrendPoint {
  label: string;
  revenue: number;
  orders: number;
}

export function RevenueBarChart({ data }: { data: TrendPoint[] }) {
  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);

  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-[#e6e3db] bg-pure-white p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-charcoal-ink">
            Tren pendapatan 10 hari terakhir
          </h2>
          <p className="mt-0.5 text-xs text-slate-body">
            Akumulasi transaksi berstatus lunas per tanggal
          </p>
        </div>
        <span className="tabular-nums text-xs font-medium text-slate-body">
          Puncak harian: {formatRupiah(maxRevenue)}
        </span>
      </div>

      <div className="mt-6 overflow-x-auto pb-1">
        <div className="w-full min-w-[260px]">
          <div className="grid h-48 grid-cols-10 items-end gap-1 border-b border-whisper-border pb-3 sm:h-52 sm:gap-3">
            {data.map((point) => {
              const pct =
                point.revenue > 0
                  ? Math.max(8, Math.round((point.revenue / maxRevenue) * 100))
                  : 3;
              const hasRevenue = point.revenue > 0;

              return (
                <div
                  key={point.label}
                  className="group flex h-full flex-col items-center justify-end gap-1"
                >
                  <span className="tabular-nums text-[10px] font-semibold text-slate-body sm:opacity-0 sm:transition-opacity sm:duration-150 sm:group-hover:opacity-100">
                    {hasRevenue ? `${Math.round(point.revenue / 1000)}k` : ""}
                  </span>
                  <div
                    title={`${point.label}: ${formatRupiah(point.revenue)} (${point.orders} transaksi)`}
                    style={{ height: `${pct}%` }}
                    className={`w-full max-w-[36px] rounded-t-[6px] transition-colors duration-150 ${
                      hasRevenue
                        ? "bg-cerulean-deep group-hover:bg-vibrant-tangerine"
                        : "bg-[#eceae3]"
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-2.5 grid grid-cols-10 gap-1 text-center text-[11px] tabular-nums text-slate-body sm:gap-3">
            {data.map((point) => {
              const [day, month] = point.label.split(" ");
              return (
                <span key={point.label} className="leading-tight">
                  <span className="block font-medium text-charcoal-ink sm:inline">
                    {day}
                  </span>
                  {month ? (
                    <span className="block text-[10px] text-slate-body sm:ml-0.5 sm:inline sm:text-[11px]">
                      {month}
                    </span>
                  ) : null}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
