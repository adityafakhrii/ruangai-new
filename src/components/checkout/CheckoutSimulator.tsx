"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
  Tag,
  Timer,
  XCircle,
} from "lucide-react";
import {
  applyVoucherAction,
  settleCheckoutAction,
} from "@/app/actions/checkout";
import { formatEventDate, formatEventTime, formatRupiah } from "@/lib/format";
import { CustomRadioDot } from "@/components/ui/CustomControls";
import type { SimulatedPaymentMethod } from "@/lib/payments/provider";
import type { CheckoutOrderView, OrderStatus } from "@/types/database";

const PAYMENT_METHODS: Array<{
  id: SimulatedPaymentMethod;
  label: string;
  helper: string;
}> = [
  {
    id: "qris",
    label: "QRIS",
    helper: "Scan cepat dari semua aplikasi bank dan e-wallet",
  },
  {
    id: "va_bca",
    label: "Virtual Account BCA",
    helper: "Verifikasi otomatis via transfer BCA",
  },
  {
    id: "va_mandiri",
    label: "Virtual Account Mandiri",
    helper: "Verifikasi otomatis via Livin' by Mandiri",
  },
  {
    id: "va_bni",
    label: "Virtual Account BNI",
    helper: "Verifikasi otomatis via BNI Mobile",
  },
  {
    id: "ewallet_gopay",
    label: "GoPay / E-Wallet",
    helper: "Pembayaran instan saldo dompet digital",
  },
];

function computeSecondsLeft(expiresIso: string): number {
  return Math.max(0, Math.floor((new Date(expiresIso).getTime() - Date.now()) / 1000));
}

export function CheckoutSimulator({ initial }: { initial: CheckoutOrderView }) {
  const [status, setStatus] = useState<OrderStatus>(initial.order.status);
  const [method, setMethod] = useState<SimulatedPaymentMethod>(
    (initial.order.payment_method as SimulatedPaymentMethod) || "qris",
  );
  const [voucherInput, setVoucherInput] = useState(
    initial.order.voucher_code ?? "",
  );
  const [appliedVoucher, setAppliedVoucher] = useState<string | null>(
    initial.order.voucher_code,
  );
  const [unitPrice, setUnitPrice] = useState(initial.order.unit_price);
  const [discountAmount, setDiscountAmount] = useState(
    initial.order.discount_amount,
  );
  const [totalAmount, setTotalAmount] = useState(initial.order.total_amount);
  const [usedOriginalForVoucher, setUsedOriginalForVoucher] = useState(
    Boolean(
      initial.order.voucher_code &&
        initial.tier.original_price &&
        initial.tier.original_price > initial.tier.price,
    ),
  );
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [voucherMessage, setVoucherMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  const [isVoucherPending, startVoucherTransition] = useTransition();
  const [isSettlePending, startSettleTransition] = useTransition();

  useEffect(() => {
    if (status !== "pending") return;
    setSecondsLeft(computeSecondsLeft(initial.order.expires_at));
    const timer = window.setInterval(() => {
      const next = computeSecondsLeft(initial.order.expires_at);
      setSecondsLeft(next);
      if (next === 0) {
        setStatus("expired");
        window.clearInterval(timer);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [initial.order.expires_at, status]);

  function handleVoucherSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isVoucherPending || status !== "pending") return;
    setVoucherError(null);
    setVoucherMessage(null);

    startVoucherTransition(async () => {
      const res = await applyVoucherAction({
        orderId: initial.order.id,
        voucherCode: voucherInput,
      });
      if ("error" in res) {
        setVoucherError(res.error);
        return;
      }
      setAppliedVoucher(res.voucherCode);
      setUnitPrice(res.basePrice);
      setDiscountAmount(res.discountAmount);
      setTotalAmount(res.totalAmount);
      setUsedOriginalForVoucher(res.usedOriginalPrice);
      setVoucherMessage(
        res.usedOriginalPrice
          ? `Voucher ${res.voucherCode} memotong ${formatRupiah(res.discountAmount)} dari harga asli ${formatRupiah(res.basePrice)}.`
          : `Voucher ${res.voucherCode} berhasil diterapkan. Hemat ${formatRupiah(res.discountAmount)}.`,
      );
    });
  }

  function handleSimulateOutcome(outcome: "paid" | "failed" | "expired") {
    if (isSettlePending || status !== "pending") return;
    setActionError(null);

    startSettleTransition(async () => {
      const res = await settleCheckoutAction({
        orderId: initial.order.id,
        outcome,
        method,
      });
      if (res?.error) {
        setActionError(res.error);
        return;
      }
      if (res?.status) {
        setStatus(res.status as OrderStatus);
      }
    });
  }

  const isOnline = initial.event.format === "online";

  // Terminal states: Paid, Failed, or Expired
  if (status === "paid") {
    return (
      <div className="rounded-lg border border-[#dce9f0] bg-pure-white p-8 text-center">
        <CheckCircle2
          className="mx-auto h-10 w-10 text-status-success"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <h1 className="mt-4 text-2xl font-bold text-charcoal-ink">
          Pembayaran sudah lunas
        </h1>
        <p className="mx-auto mt-2 max-w-[50ch] text-[15px] text-slate-body">
          Tiket kamu untuk {initial.event.title} sudah aktif. Buka ruang event untuk mengakses jadwal, materi PDF, dan rekaman.
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href={
              initial.registrationId
                ? `/dashboard/events/${initial.registrationId}`
                : "/dashboard"
            }
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-vibrant-tangerine px-6 py-2.5 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
          >
            <span>Buka ruang event</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  if (status === "failed" || status === "expired") {
    const isExpired = status === "expired";
    return (
      <div className="rounded-lg border border-[#e6e3db] bg-pure-white p-8 text-center">
        {isExpired ? (
          <Clock
            className="mx-auto h-10 w-10 text-status-warning"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        ) : (
          <XCircle
            className="mx-auto h-10 w-10 text-status-danger"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        )}
        <h1 className="mt-4 text-2xl font-bold text-charcoal-ink">
          {isExpired
            ? "Batas waktu pembayaran telah berakhir"
            : "Pembayaran tidak berhasil diproses"}
        </h1>
        <p className="mx-auto mt-2 max-w-[52ch] text-[15px] text-slate-body">
          Nomor invoice {initial.order.invoice_number} dibatalkan dan reservasi kursi telah dilepas kembali. Kamu dapat membuat pesanan baru selama kuota masih tersedia.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <Link
            href={`/events/${initial.event.slug}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-vibrant-tangerine px-6 py-2.5 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep"
          >
            <span>Daftar ulang event ini</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
          <Link
            href="/events"
            className="inline-flex min-h-11 items-center rounded-full border border-[#dce3e8] bg-pure-white px-5 py-2.5 text-sm font-semibold text-charcoal-ink transition-colors hover:bg-warm-alabaster"
          >
            Lihat event lain
          </Link>
        </div>
      </div>
    );
  }

  const effectiveSeconds = secondsLeft ?? 15 * 60;
  const timerProgressPct = Math.max(
    0,
    Math.min(100, (effectiveSeconds / (15 * 60)) * 100),
  );
  const isTimerZero = effectiveSeconds <= 0;
  const minsPart = String(Math.floor(effectiveSeconds / 60)).padStart(2, "0");
  const secsPart = String(effectiveSeconds % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      {/* Honest MVP Payment Simulation Banner */}
      <div className="flex items-start gap-3 rounded-md border border-[#cde1ec] bg-[#eef7fb] px-4 py-3.5 text-sm text-cerulean-deep">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <p>
          Mode simulasi pembayaran MVP aktif. Tidak ada pemotongan dana sungguhan. Kamu dapat menguji kode voucher RUANGAI20 atau HEMAT25K lalu memicu status Lunas, Gagal, atau Kedaluwarsa di bawah.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Compact Timer with Draining Colored Outline -> Payment Methods */}
        <div className="space-y-5 lg:col-span-7">
          <div
            role="timer"
            aria-live="polite"
            className="rounded-2xl p-[2px] transition-[background] duration-500"
            style={{
              background: isTimerZero
                ? "#e3e0d8"
                : `conic-gradient(#f96e2b ${timerProgressPct}%, #e6e3db ${timerProgressPct}% 100%)`,
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] bg-pure-white px-5 py-4">
              <div className="flex items-center gap-3.5">
                <span
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-colors ${
                    isTimerZero
                      ? "bg-[#e5e7eb] text-slate-body"
                      : "bg-vibrant-tangerine text-pure-white"
                  }`}
                >
                  <Timer className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                </span>
                <div>
                  <p
                    className={`text-[11px] font-bold uppercase tracking-wider ${
                      isTimerZero ? "text-slate-body" : "text-tangerine-deep"
                    }`}
                  >
                    Batas waktu bayar
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-slate-body">
                    {isTimerZero
                      ? "Waktu pembayaran telah habis"
                      : "Selesaikan sebelum kursi dilepas otomatis"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-[auto_auto_auto_auto_auto_auto_auto] items-start gap-2 tabular-nums text-charcoal-ink">
                <div className="min-w-[30px] text-center">
                  <span className="block text-xl font-extrabold leading-none">
                    00
                  </span>
                  <span className="mt-1 block text-[9px] font-semibold uppercase tracking-wide text-slate-body">
                    Hari
                  </span>
                </div>
                <span className="pt-0.5 text-base font-bold leading-none text-cool-stone">
                  :
                </span>
                <div className="min-w-[30px] text-center">
                  <span className="block text-xl font-extrabold leading-none">
                    00
                  </span>
                  <span className="mt-1 block text-[9px] font-semibold uppercase tracking-wide text-slate-body">
                    Jam
                  </span>
                </div>
                <span className="pt-0.5 text-base font-bold leading-none text-cool-stone">
                  :
                </span>
                <div className="min-w-[30px] text-center">
                  <span className="block text-xl font-extrabold leading-none">
                    {minsPart}
                  </span>
                  <span className="mt-1 block text-[9px] font-semibold uppercase tracking-wide text-slate-body">
                    Menit
                  </span>
                </div>
                <span className="pt-0.5 text-base font-bold leading-none text-cool-stone">
                  :
                </span>
                <div className="min-w-[30px] text-center">
                  <span
                    className={`block text-xl font-extrabold leading-none ${
                      isTimerZero ? "text-slate-body" : "text-vibrant-tangerine"
                    }`}
                  >
                    {secsPart}
                  </span>
                  <span className="mt-1 block text-[9px] font-semibold uppercase tracking-wide text-slate-body">
                    Detik
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Methods Fieldset (modern-web-guidance: forms -> visible radio group for 5 options) */}
          <form
            aria-labelledby="payment-method-heading"
            onSubmit={(e) => {
              e.preventDefault();
              handleSimulateOutcome("paid");
            }}
            className="rounded-2xl border border-[#e6e3db] bg-pure-white p-6"
          >
            <fieldset>
              <legend
                id="payment-method-heading"
                className="text-lg font-semibold text-charcoal-ink"
              >
                Pilih metode pembayaran
              </legend>
              <p className="mt-1 text-sm text-slate-body">
                Pilih kanal simulasi yang ingin digunakan untuk invoice{" "}
                <span className="tabular-nums font-medium text-charcoal-ink">
                  {initial.order.invoice_number}
                </span>
              </p>

              <div className="mt-5 space-y-2.5">
                {PAYMENT_METHODS.map((item) => {
                  const checked = method === item.id;
                  return (
                    <label
                      key={item.id}
                      htmlFor={`pay-${item.id}`}
                      className={`flex min-h-14 cursor-pointer items-start gap-3.5 rounded-xl border px-4 py-3 transition-[border-color,background-color] duration-150 ${
                        checked
                          ? "border-cerulean-deep bg-[#f4fafd]"
                          : "border-[#e6e3db] bg-pure-white hover:border-cerulean-sky"
                      }`}
                    >
                      <CustomRadioDot
                        id={`pay-${item.id}`}
                        name="payment_method"
                        value={item.id}
                        checked={checked}
                        onChange={() => setMethod(item.id)}
                        className="mt-0.5"
                      />
                      <div>
                        <span className="block text-sm font-semibold text-charcoal-ink">
                          {item.label}
                        </span>
                        <span className="block text-xs text-slate-body">
                          {item.helper}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {actionError ? (
              <p
                role="alert"
                className="mt-5 flex items-center gap-2 rounded-xl bg-status-danger-bg px-3.5 py-2.5 text-sm text-status-danger"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{actionError}</span>
              </p>
            ) : null}

            {/* Primary Pay Action indicating exact amount */}
            <div className="mt-6">
              <button
                type="submit"
                disabled={isSettlePending}
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-vibrant-tangerine px-6 text-[15px] font-semibold text-pure-white transition-colors duration-150 hover:bg-tangerine-deep disabled:cursor-wait disabled:opacity-75"
              >
                <span>
                  {isSettlePending
                    ? "Memproses konfirmasi..."
                    : `Bayar ${formatRupiah(totalAmount)} (Simulasi lunas)`}
                </span>
                {!isSettlePending ? (
                  <ArrowRight
                    className="h-4 w-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            </div>

            {/* Secondary simulation state triggers */}
            <div className="mt-5 border-t border-whisper-border pt-4">
              <p className="text-xs font-medium text-slate-body">
                Uji skenario kegagalan simulasi
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={isSettlePending}
                  onClick={() => handleSimulateOutcome("failed")}
                  className="inline-flex min-h-9 cursor-pointer items-center rounded-full border border-[#e3e0d8] bg-pure-white px-4 py-1.5 text-xs font-semibold text-status-danger transition-colors hover:bg-status-danger-bg disabled:opacity-60"
                >
                  Simulasi gagal
                </button>
                <button
                  type="button"
                  disabled={isSettlePending}
                  onClick={() => handleSimulateOutcome("expired")}
                  className="inline-flex min-h-9 cursor-pointer items-center rounded-full border border-[#e3e0d8] bg-pure-white px-4 py-1.5 text-xs font-semibold text-status-warning transition-colors hover:bg-status-warning-bg disabled:opacity-60"
                >
                  Simulasi kedaluwarsa
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Right: Voucher ABOVE Order Breakdown */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-5">
          {/* Voucher Form ABOVE Ringkasan Pesanan */}
          <form
            aria-labelledby="voucher-heading"
            onSubmit={handleVoucherSubmit}
            className="rounded-2xl border border-[#e6e3db] bg-pure-white p-5"
          >
            <h2
              id="voucher-heading"
              className="flex items-center gap-2 text-base font-semibold text-charcoal-ink"
            >
              <Tag
                className="h-4 w-4 text-cerulean-deep"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Kode voucher diskon</span>
            </h2>

            <div className="mt-2.5">
              <label
                htmlFor="voucher-code"
                className="block text-xs text-slate-body"
              >
                Masukkan kode promo jika tersedia
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  id="voucher-code"
                  name="voucher_code"
                  type="text"
                  value={voucherInput}
                  onChange={(e) => {
                    setVoucherInput(e.target.value);
                    if (voucherError) setVoucherError(null);
                  }}
                  placeholder="Contoh: RUANGAI20"
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  aria-invalid={voucherError ? "true" : undefined}
                  aria-describedby={
                    voucherError
                      ? "voucher-error"
                      : voucherMessage
                        ? "voucher-status"
                        : undefined
                  }
                  className="h-11 flex-1 rounded-full border border-[#dcdfe4] bg-pure-white px-4 text-sm uppercase text-charcoal-ink placeholder:normal-case placeholder:text-cool-stone transition-colors focus:border-cerulean-deep focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isVoucherPending}
                  className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-cerulean-deep px-5 text-sm font-semibold text-pure-white transition-colors hover:bg-charcoal-ink disabled:opacity-70"
                >
                  {isVoucherPending ? "Memeriksa..." : "Terapkan"}
                </button>
              </div>

              {voucherError ? (
                <p
                  id="voucher-error"
                  role="alert"
                  className="mt-2 text-xs text-status-danger"
                >
                  {voucherError}
                </p>
              ) : null}

              {initial.tier.original_price &&
              initial.tier.original_price > initial.tier.price ? (
                <p className="mt-2 text-xs text-slate-body">
                  Potongan voucher dihitung dari Harga Asli{" "}
                  <span className="font-semibold text-charcoal-ink">
                    {formatRupiah(initial.tier.original_price)}
                  </span>
                  .
                </p>
              ) : null}

              {voucherMessage ? (
                <p
                  id="voucher-status"
                  role="status"
                  className="mt-2 text-xs font-medium text-status-success"
                >
                  {voucherMessage}
                </p>
              ) : null}
            </div>
          </form>

          <div className="rounded-2xl border border-[#e6e3db] bg-pure-white p-6">
            <div className="border-b border-whisper-border pb-4">
              <span className="text-base font-semibold text-charcoal-ink">
                Ringkasan pesanan
              </span>
            </div>

            <div className="mt-5">
              <p className="inline-flex items-center gap-2 text-xs font-medium text-slate-body">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    isOnline ? "bg-cerulean-deep" : "bg-tangerine-deep"
                  }`}
                />
                <span>
                  {isOnline
                    ? `Online · ${initial.event.meeting_platform ?? "Zoom"}`
                    : `Offline · ${initial.event.venue_city ?? "Tatap muka"}`}
                </span>
              </p>
              <h2 className="mt-1.5 text-base font-semibold leading-snug text-charcoal-ink">
                {initial.event.title}
              </h2>
              <p className="mt-1 tabular-nums text-sm text-slate-body">
                {formatEventDate(initial.event.start_at)} ·{" "}
                {formatEventTime(initial.event.start_at)}
              </p>
            </div>

            <dl className="mt-5 space-y-3 border-t border-whisper-border pt-5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-body">Paket tiket</dt>
                <dd className="font-medium text-charcoal-ink">
                  {initial.tier.name}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-body">
                  {usedOriginalForVoucher
                    ? "Harga asli (dasar voucher)"
                    : "Harga paket"}
                </dt>
                <dd className="text-right tabular-nums text-charcoal-ink">
                  {!usedOriginalForVoucher &&
                  initial.tier.original_price &&
                  initial.tier.original_price > unitPrice ? (
                    <span className="mr-2 text-xs text-cool-stone line-through">
                      {formatRupiah(initial.tier.original_price)}
                    </span>
                  ) : null}
                  <span>{formatRupiah(unitPrice)}</span>
                </dd>
              </div>
              {discountAmount > 0 ? (
                <div className="flex justify-between gap-4 text-status-success">
                  <dt>
                    Diskon {appliedVoucher ? `(${appliedVoucher})` : "voucher"}
                  </dt>
                  <dd className="tabular-nums font-medium">
                    -{formatRupiah(discountAmount)}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-4 border-t border-whisper-border pt-3 text-base">
                <dt className="font-semibold text-charcoal-ink">
                  Total pembayaran
                </dt>
                <dd className="tabular-nums font-bold text-charcoal-ink">
                  {formatRupiah(totalAmount)}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
