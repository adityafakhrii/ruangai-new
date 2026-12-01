export default function AdminLoading() {
  return (
    <div className="animate-pulse space-y-8" aria-busy="true" aria-label="Memuat panel admin">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2.5">
          <div className="h-8 w-64 rounded-lg bg-[#e9e6de]" />
          <div className="h-4 w-96 max-w-full rounded-md bg-[#efece5]" />
        </div>
        <div className="h-11 w-40 rounded-full bg-[#e9e6de]" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-28 rounded-xl border border-[#e6e3db] bg-pure-white p-5"
          >
            <div className="h-3.5 w-28 rounded bg-[#efece5]" />
            <div className="mt-4 h-7 w-20 rounded bg-[#e6e3db]" />
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[#e6e3db] bg-pure-white p-6">
        <div className="h-5 w-48 rounded bg-[#e6e3db]" />
        <div className="mt-5 space-y-4">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="h-14 rounded-lg bg-[#f5f3ee]" />
          ))}
        </div>
      </div>
    </div>
  );
}
