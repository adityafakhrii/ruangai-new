"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Plus, Tag, Trash2 } from "lucide-react";
import {
  createVoucherAction,
  deleteVoucherAction,
  toggleVoucherAction,
} from "@/app/actions/admin";
import { CustomSelect, type SelectOption } from "@/components/ui/CustomSelect";
import {
  formatCurrencyIdr,
  formatThousandsId,
  parseThousandsId,
} from "@/lib/format";
import type { AdminVoucherRecord } from "@/lib/vouchers";

const DISCOUNT_TYPE_OPTIONS: Array<SelectOption<"percent" | "fixed">> = [
  { value: "percent", label: "Persentase (%)" },
  { value: "fixed", label: "Nominal potongan (Rp)" },
];

export function AdminVouchersClient({
  initialVouchers,
}: {
  initialVouchers: AdminVoucherRecord[];
}) {
  const [vouchers, setVouchers] =
    useState<AdminVoucherRecord[]>(initialVouchers);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">(
    "percent",
  );
  const [discountValue, setDiscountValue] = useState("20");
  const [maxUses, setMaxUses] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isPending) return;
    setError(null);
    setMessage(null);

    startTransition(async () => {
      const res = await createVoucherAction({
        code,
        discount_type: discountType,
        discount_value: parseThousandsId(discountValue),
        max_uses: maxUses.trim() ? parseThousandsId(maxUses) : null,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      if (res.voucher) {
        setVouchers((prev) => [res.voucher!, ...prev]);
        setCode("");
        setDiscountValue(
          discountType === "percent" ? "20" : formatThousandsId(25000),
        );
        setMaxUses("");
        setMessage(`Voucher ${res.voucher.code} berhasil dibuat dan aktif.`);
      }
    });
  }

  function handleToggle(id: string, currentActive: boolean) {
    setError(null);
    startTransition(async () => {
      const res = await toggleVoucherAction(id, !currentActive);
      if (res.error) {
        setError(res.error);
        return;
      }
      setVouchers((prev) =>
        prev.map((v) =>
          v.id === id ? { ...v, is_active: !currentActive } : v,
        ),
      );
    });
  }

  function handleDelete(id: string) {
    setError(null);
    startTransition(async () => {
      const res = await deleteVoucherAction(id);
      if (res.error) {
        setError(res.error);
        return;
      }
      setVouchers((prev) => prev.filter((v) => v.id !== id));
    });
  }

  return (
    <section className="rounded-xl border border-[#e6e3db] bg-pure-white p-6">
      <div className="flex items-center gap-2.5 border-b border-whisper-border pb-4">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-soft-mist text-cerulean-deep">
          <Tag className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-charcoal-ink">
            Kelola Kode Voucher Diskon
          </h2>
          <p className="text-xs text-slate-body">
            Voucher aktif langsung bisa dipakai peserta pada halaman checkout.
          </p>
        </div>
      </div>

      {/* Create Voucher Form */}
      <form
        onSubmit={handleCreate}
        className="mt-5 grid gap-4 rounded-xl border border-[#ece9e1] bg-warm-alabaster/50 p-4 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-3">
          <label
            htmlFor="vch-code"
            className="block text-xs font-medium text-charcoal-ink"
          >
            Kode voucher *
          </label>
          <input
            id="vch-code"
            type="text"
            required
            maxLength={32}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="PROMO30"
            className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3.5 text-sm uppercase text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <CustomSelect
            id="vch-type"
            label="Tipe diskon"
            value={discountType}
            options={DISCOUNT_TYPE_OPTIONS}
            onChange={(val) => {
              setDiscountType(val);
              setDiscountValue(
                val === "percent" ? "20" : formatThousandsId(25000),
              );
            }}
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="vch-value"
            className="block text-xs font-medium text-charcoal-ink"
          >
            {discountType === "percent" ? "Persen (%) *" : "Nominal (Rp) *"}
          </label>
          {discountType === "fixed" ? (
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-body">
                Rp
              </span>
              <input
                id="vch-value"
                type="text"
                inputMode="numeric"
                required
                value={discountValue}
                onFocus={(e) => {
                  if (discountValue === "0") e.currentTarget.select();
                }}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, "");
                  if (!raw) {
                    setDiscountValue("");
                    return;
                  }
                  setDiscountValue(formatThousandsId(parseThousandsId(raw)));
                }}
                placeholder="25.000"
                className="h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white pl-9 pr-3 text-sm tabular-nums text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
              />
            </div>
          ) : (
            <input
              id="vch-value"
              type="text"
              inputMode="numeric"
              required
              value={discountValue}
              onChange={(e) => {
                const raw = e.target.value.replace(/\D/g, "");
                if (!raw) {
                  setDiscountValue("");
                  return;
                }
                const clamped = Math.min(100, parseThousandsId(raw));
                setDiscountValue(String(clamped));
              }}
              placeholder="20"
              className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3 text-sm tabular-nums text-charcoal-ink focus:border-cerulean-deep focus:outline-none"
            />
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="vch-max"
            className="block text-xs font-medium text-charcoal-ink"
          >
            Batas pakai
          </label>
          <input
            id="vch-max"
            type="number"
            min={1}
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            placeholder="Tak terbatas"
            className="mt-1.5 h-11 w-full rounded-[10px] border border-[#dcdfe4] bg-pure-white px-3 text-sm tabular-nums text-charcoal-ink placeholder:text-cool-stone focus:border-cerulean-deep focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-vibrant-tangerine px-4 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep disabled:opacity-70"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Buat</span>
          </button>
        </div>
      </form>

      {error ? (
        <p
          role="alert"
          className="mt-3 rounded-lg bg-status-danger-bg px-3.5 py-2.5 text-xs text-status-danger"
        >
          {error}
        </p>
      ) : null}

      {message ? (
        <p
          role="status"
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-status-success-bg px-3.5 py-2 text-xs font-medium text-status-success"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>{message}</span>
        </p>
      ) : null}

      {/* Mobile Card List (< md) */}
      <div className="mt-5 space-y-3 md:hidden">
        {vouchers.length === 0 ? (
          <div className="rounded-xl border border-[#e6e3db] bg-pure-white px-4 py-8 text-center text-sm text-slate-body">
            Belum ada voucher dibuat.
          </div>
        ) : (
          vouchers.map((v) => (
            <article
              key={v.id}
              className="rounded-xl border border-[#e6e3db] bg-pure-white p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-base font-bold text-charcoal-ink">
                    {v.code}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-cerulean-deep">
                    {v.discount_type === "percent"
                      ? `Diskon ${v.discount_value}%`
                      : `Potongan ${formatCurrencyIdr(v.discount_value)}`}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    v.is_active
                      ? "bg-status-success-bg text-status-success"
                      : "bg-[#f3f4f6] text-slate-body"
                  }`}
                >
                  {v.is_active ? "Aktif" : "Nonaktif"}
                </span>
              </div>

              <p className="mt-2 tabular-nums text-xs text-slate-body">
                Pemakaian: {v.used_count} / {v.max_uses ?? "∞"}
              </p>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-whisper-border pt-3">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleToggle(v.id, v.is_active)}
                  className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border border-[#dcdfe4] px-4 text-xs font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster"
                >
                  {v.is_active ? "Nonaktifkan" : "Aktifkan"}
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(v.id)}
                  aria-label={`Hapus voucher ${v.code}`}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#e3e0d8] text-slate-body transition-colors hover:border-status-danger/45 hover:bg-status-danger-bg hover:text-status-danger"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Desktop Voucher List Table (>= md) */}
      <div className="mt-5 hidden overflow-x-auto rounded-lg border border-[#e6e3db] md:block">
        <table className="w-full min-w-[600px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-whisper-border bg-[#faf9f6] text-xs font-semibold text-slate-body">
              <th className="px-4 py-3">Kode voucher</th>
              <th className="px-4 py-3">Potongan</th>
              <th className="px-4 py-3">Pemakaian</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-whisper-border">
            {vouchers.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-sm text-slate-body"
                >
                  Belum ada voucher dibuat.
                </td>
              </tr>
            ) : (
              vouchers.map((v) => (
                <tr key={v.id} className="hover:bg-[#fcfbf9]">
                  <td className="px-4 py-3 font-mono text-sm font-bold text-charcoal-ink">
                    {v.code}
                  </td>
                  <td className="px-4 py-3 tabular-nums font-medium text-charcoal-ink">
                    {v.discount_type === "percent"
                      ? `Diskon ${v.discount_value}%`
                      : `Potongan ${formatCurrencyIdr(v.discount_value)}`}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-slate-body">
                    {v.used_count} / {v.max_uses ?? "∞"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        v.is_active
                          ? "bg-status-success-bg text-status-success"
                          : "bg-[#f3f4f6] text-slate-body"
                      }`}
                    >
                      {v.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleToggle(v.id, v.is_active)}
                        className="inline-flex min-h-9 cursor-pointer items-center rounded-full border border-[#dcdfe4] px-3.5 text-xs font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster"
                      >
                        {v.is_active ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(v.id)}
                        aria-label={`Hapus voucher ${v.code}`}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-slate-body transition-colors hover:bg-status-danger-bg hover:text-status-danger"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
