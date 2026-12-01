export default function EventsCatalogLoading() {
  return (
    <div
      className="mx-auto max-w-[1380px] animate-pulse px-6 py-12 lg:px-8 lg:py-16"
      aria-busy="true"
      aria-label="Memuat jadwal event"
    >
      <div className="space-y-3">
        <div className="h-3.5 w-32 rounded bg-[#e9e6de]" />
        <div className="h-9 w-72 rounded-lg bg-[#e6e3db]" />
        <div className="h-4 w-96 max-w-full rounded bg-[#efece5]" />
      </div>

      <div className="mt-8 h-20 rounded-lg border border-[#e6e3db] bg-pure-white" />

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((card) => (
          <div
            key={card}
            className="overflow-hidden rounded-[20px] border border-[#e9e6de] bg-pure-white"
          >
            <div className="aspect-[16/9] bg-[#efece5]" />
            <div className="space-y-3 p-5">
              <div className="h-3.5 w-32 rounded bg-[#efece5]" />
              <div className="h-5 w-full rounded bg-[#e6e3db]" />
              <div className="h-4 w-4/5 rounded bg-[#efece5]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
