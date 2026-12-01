export default function DashboardLoading() {
  return (
    <div className="animate-pulse space-y-8" aria-busy="true" aria-label="Memuat halaman dashboard">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2.5">
          <div className="h-8 w-52 rounded-lg bg-[#e9e6de]" />
          <div className="h-4 w-80 max-w-full rounded-md bg-[#efece5]" />
        </div>
        <div className="h-11 w-40 rounded-sm bg-[#e9e6de]" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-28 rounded-lg border border-[#e6e3db] bg-pure-white p-5"
          >
            <div className="h-3.5 w-24 rounded bg-[#efece5]" />
            <div className="mt-4 h-7 w-14 rounded bg-[#e6e3db]" />
          </div>
        ))}
      </div>

      <div className="space-y-3 rounded-lg border border-[#e6e3db] bg-pure-white p-5">
        {[1, 2, 3].map((row) => (
          <div
            key={row}
            className="flex flex-col justify-between gap-4 border-b border-whisper-border py-4 last:border-b-0 sm:flex-row sm:items-center"
          >
            <div className="space-y-2">
              <div className="h-3.5 w-44 rounded bg-[#efece5]" />
              <div className="h-5 w-72 max-w-full rounded bg-[#e6e3db]" />
              <div className="h-3.5 w-36 rounded bg-[#efece5]" />
            </div>
            <div className="h-10 w-36 rounded-sm bg-[#e6e3db]" />
          </div>
        ))}
      </div>
    </div>
  );
}
